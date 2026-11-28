CREATE SCHEMA test_lmu_authority;

CREATE TABLE test_lmu_authority.domains (
  domain_id text PRIMARY KEY CHECK (length(domain_id) BETWEEN 1 AND 128),
  generation_id text NOT NULL,
  head_revision bigint NOT NULL DEFAULT 0 CHECK (head_revision >= 0),
  basis_revision bigint NOT NULL DEFAULT 0 CHECK (basis_revision >= 0),
  state_revision bigint NOT NULL DEFAULT 0 CHECK (state_revision >= 0),
  owner_epoch bigint NOT NULL DEFAULT 0 CHECK (owner_epoch >= 0),
  enabled boolean NOT NULL DEFAULT true
);

CREATE TABLE test_lmu_authority.intents (
  domain_id text NOT NULL REFERENCES test_lmu_authority.domains,
  attempt_id text NOT NULL,
  generation_id text NOT NULL,
  owner_epoch bigint NOT NULL,
  request jsonb NOT NULL,
  phase text NOT NULL CHECK (phase IN ('accepted', 'preparing', 'settled', 'interrupted')),
  receipt jsonb,
  PRIMARY KEY (domain_id, attempt_id),
  UNIQUE (domain_id, generation_id),
  CHECK ((phase = 'settled') = (receipt IS NOT NULL))
);

CREATE UNIQUE INDEX one_pending_intent ON test_lmu_authority.intents (domain_id)
  WHERE phase IN ('accepted', 'preparing');

CREATE FUNCTION test_lmu_authority.snapshot(d test_lmu_authority.domains)
RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_build_object('domainId', d.domain_id,
    'head', jsonb_build_object('generationId', d.generation_id, 'revision', 'head/' || d.head_revision),
    'basis', 'basis/' || d.basis_revision, 'stateRevision', d.state_revision::text,
    'ownerEpoch', d.owner_epoch::text, 'enabled', d.enabled);
$$;

CREATE FUNCTION test_lmu_authority.valid_request(r jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_typeof(r) = 'object' AND
    r ?& ARRAY['domainId','attemptId','candidate','expectedHead','basis'] AND
    r - ARRAY['domainId','attemptId','candidate','expectedHead','basis'] = '{}'::jsonb AND
    jsonb_typeof(r->'domainId') = 'string' AND jsonb_typeof(r->'attemptId') = 'string' AND
    jsonb_typeof(r->'basis') = 'string' AND
    (r->>'domainId') ~ '^[A-Za-z0-9:/._-]{1,128}$' AND
    (r->>'attemptId') ~ '^[A-Za-z0-9:/._-]{1,128}$' AND
    (r->>'basis') ~ '^basis/[0-9]+$' AND
    jsonb_typeof(r->'candidate') = 'object' AND
    (r->'candidate') ?& ARRAY['generationId','closureId','contract','profile'] AND
    (r->'candidate') - ARRAY['generationId','closureId','contract','profile'] = '{}'::jsonb AND
    jsonb_typeof(r#>'{candidate,generationId}') = 'string' AND
    jsonb_typeof(r#>'{candidate,closureId}') = 'string' AND
    jsonb_typeof(r#>'{candidate,profile}') = 'string' AND
    (r#>>'{candidate,generationId}') ~ '^[A-Z][A-Z0-9_-]{0,31}$' AND
    r#>>'{candidate,closureId}' = 'fixture/' || (r#>>'{candidate,generationId}') AND
    r#>'{candidate,contract}' = '{"id":"document-operation","revision":"1"}'::jsonb AND
    r#>>'{candidate,profile}' = 'cooperative-operation-v1' AND
    jsonb_typeof(r->'expectedHead') = 'object' AND
    (r->'expectedHead') ?& ARRAY['generationId','revision'] AND
    (r->'expectedHead') - ARRAY['generationId','revision'] = '{}'::jsonb AND
    jsonb_typeof(r#>'{expectedHead,generationId}') = 'string' AND
    jsonb_typeof(r#>'{expectedHead,revision}') = 'string' AND
    (r#>>'{expectedHead,generationId}') ~ '^[A-Z][A-Z0-9_-]{0,31}$' AND
    (r#>>'{expectedHead,revision}') ~ '^head/[0-9]+$';
$$;

CREATE FUNCTION test_lmu_authority.acquire(id text) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains;
BEGIN
  IF id IS NULL OR id !~ '^[A-Za-z0-9:/._-]{1,128}$' THEN RAISE EXCEPTION 'invalid domain'; END IF;
  INSERT INTO test_lmu_authority.domains(domain_id,generation_id) VALUES(id,'A') ON CONFLICT DO NOTHING;
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  UPDATE test_lmu_authority.domains SET owner_epoch=owner_epoch+1, state_revision=state_revision+1
    WHERE domain_id=id RETURNING * INTO d;
  -- This is a Host disposition, not a fabricated LMU PublicationReceipt. The
  -- row lock/epoch fence proves a prior unfinished request can no longer win.
  UPDATE test_lmu_authority.intents SET phase='interrupted'
    WHERE domain_id=id AND receipt IS NULL AND phase IN ('accepted','preparing');
  RETURN test_lmu_authority.snapshot(d);
END;
$$;

CREATE FUNCTION test_lmu_authority.accept(id text, epoch bigint, r jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents; reason text;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF FOUND THEN
    IF i.request <> r THEN RETURN jsonb_build_object('status','refused','reason','attempt-payload-mismatch'); END IF;
    RETURN jsonb_build_object('status','replayed','phase',i.phase,'receipt',i.receipt);
  END IF;
  IF test_lmu_authority.valid_request(r) IS NOT TRUE OR r->>'domainId' <> id THEN reason := 'invalid-request';
  ELSIF d.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF NOT d.enabled THEN reason := 'disabled';
  ELSIF r->'expectedHead' <> (test_lmu_authority.snapshot(d)->'head') OR r->>'basis' <> 'basis/' || d.basis_revision THEN reason := 'stale-basis';
  ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.intents WHERE domain_id=id AND phase IN ('accepted','preparing')) THEN reason := 'pending-intent';
  ELSIF (SELECT count(*) FROM test_lmu_authority.intents WHERE domain_id=id) >= 32 THEN reason := 'intent-capacity';
  ELSIF r#>>'{candidate,generationId}' = 'A' OR EXISTS(SELECT 1 FROM test_lmu_authority.intents WHERE domain_id=id AND generation_id=r#>>'{candidate,generationId}') THEN reason := 'generation-reused';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  INSERT INTO test_lmu_authority.intents VALUES(id,r->>'attemptId',r#>>'{candidate,generationId}',epoch,r,'accepted',NULL);
  RETURN jsonb_build_object('status','accepted');
END;
$$;

CREATE FUNCTION test_lmu_authority.prepare(id text, epoch bigint, r jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF d.owner_epoch IS DISTINCT FROM epoch OR i.request IS DISTINCT FROM r OR i.owner_epoch IS DISTINCT FROM epoch
    OR i.phase <> 'accepted' OR NOT d.enabled OR r->'expectedHead' <> (test_lmu_authority.snapshot(d)->'head')
    OR r->>'basis' <> 'basis/' || d.basis_revision THEN
    RETURN jsonb_build_object('status','refused','reason','preparation-not-admitted');
  END IF;
  UPDATE test_lmu_authority.intents SET phase='preparing' WHERE domain_id=id AND attempt_id=r->>'attemptId';
  RETURN jsonb_build_object('status','prepared');
END;
$$;

-- Only the test fault injector holds this native blocker. No plugin work or
-- retirement runs in the publication transaction in the normal path.
CREATE FUNCTION test_lmu_authority.test_barrier(phase text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE selected text := current_setting('test_lmu.barrier_phase',true);
DECLARE key text := current_setting('test_lmu.barrier_key',true);
BEGIN
  IF selected = phase AND key ~ '^[1-9][0-9]{0,8}$' THEN PERFORM pg_advisory_xact_lock(key::bigint); END IF;
END;
$$;

CREATE FUNCTION test_lmu_authority.publish(id text, epoch bigint, r jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents; original_head jsonb; result jsonb; reason text;
BEGIN
  PERFORM test_lmu_authority.test_barrier('before-row');
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  PERFORM test_lmu_authority.test_barrier('after-row');
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF i.request IS NOT NULL AND i.request <> r THEN
    RETURN jsonb_build_object('status','refused','request',r,'reason','attempt-payload-mismatch');
  END IF;
  IF i.receipt IS NOT NULL THEN RETURN i.receipt; END IF;
  IF test_lmu_authority.valid_request(r) IS NOT TRUE OR r->>'domainId' <> id THEN reason := 'invalid-request';
  ELSIF d.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF i.request IS NULL THEN RETURN jsonb_build_object('status','unknown');
  ELSIF i.phase = 'accepted' THEN RETURN jsonb_build_object('status','unknown');
  ELSIF i.phase = 'interrupted' OR i.owner_epoch IS DISTINCT FROM epoch THEN reason := 'intent-not-admitted';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','request',r,'reason',reason); END IF;
  original_head := test_lmu_authority.snapshot(d)->'head';
  IF r->'expectedHead' <> original_head THEN reason := 'head-conflict';
  ELSIF r->>'basis' <> 'basis/' || d.basis_revision THEN reason := 'basis-conflict';
  ELSIF NOT d.enabled THEN reason := 'disabled';
  END IF;
  IF reason IS NULL THEN
    UPDATE test_lmu_authority.domains SET generation_id=r#>>'{candidate,generationId}',
      head_revision=head_revision+1,state_revision=state_revision+1 WHERE domain_id=id RETURNING * INTO d;
    result := jsonb_build_object('status','committed','request',r,'previousHead',original_head,'head',test_lmu_authority.snapshot(d)->'head');
  ELSE
    result := jsonb_build_object('status','rejected','request',r,'previousHead',original_head,'reason',reason);
  END IF;
  UPDATE test_lmu_authority.intents SET phase='settled',receipt=result WHERE domain_id=id AND attempt_id=r->>'attemptId';
  RETURN result;
END;
$$;

CREATE FUNCTION test_lmu_authority.control(id text, epoch bigint, action text) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  IF d.owner_epoch IS DISTINCT FROM epoch THEN RAISE EXCEPTION 'stale-owner'; END IF;
  IF action IS NULL OR action NOT IN ('disable','basis') THEN RAISE EXCEPTION 'unsupported control'; END IF;
  UPDATE test_lmu_authority.domains SET enabled=CASE WHEN action='disable' THEN false ELSE enabled END,
    basis_revision=basis_revision+1,state_revision=state_revision+1 WHERE domain_id=id RETURNING * INTO d;
  RETURN test_lmu_authority.snapshot(d);
END;
$$;

CREATE FUNCTION test_lmu_authority.interrupt_intent(id text, epoch bigint, r jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  IF d.owner_epoch IS DISTINCT FROM epoch THEN RAISE EXCEPTION 'stale-owner'; END IF;
  UPDATE test_lmu_authority.intents SET phase='interrupted'
    WHERE domain_id=id AND request=r AND receipt IS NULL AND phase IN ('accepted','preparing');
  RETURN jsonb_build_object('status','interrupted');
END;
$$;
