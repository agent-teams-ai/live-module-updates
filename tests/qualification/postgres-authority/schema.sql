CREATE SCHEMA test_lmu_authority;

CREATE TABLE test_lmu_authority.domains (
  domain_id text PRIMARY KEY CHECK (length(domain_id) BETWEEN 1 AND 128),
  generation_id text NOT NULL,
  head_revision bigint NOT NULL DEFAULT 0 CHECK (head_revision >= 0),
  basis_revision bigint NOT NULL DEFAULT 0 CHECK (basis_revision >= 0),
  state_revision bigint NOT NULL DEFAULT 0 CHECK (state_revision >= 0),
  owner_epoch bigint NOT NULL DEFAULT 0 CHECK (owner_epoch >= 0),
  enabled boolean NOT NULL DEFAULT true,
  profile text NOT NULL DEFAULT 'pure-document' CHECK (profile IN ('pure-document','signed-document')),
  current_source_id text,
  active_acquisition_id text
);

CREATE TABLE test_lmu_authority.intents (
  domain_id text NOT NULL REFERENCES test_lmu_authority.domains,
  attempt_id text NOT NULL,
  generation_id text,
  owner_epoch bigint NOT NULL,
  request jsonb NOT NULL,
  phase text NOT NULL CHECK (phase IN ('accepted', 'preparing', 'settled', 'interrupted')),
  receipt jsonb,
  kind text NOT NULL DEFAULT 'publication' CHECK (kind IN ('publication','management')),
  binding jsonb,
  PRIMARY KEY (domain_id, attempt_id),
  UNIQUE (domain_id, generation_id),
  CHECK ((phase = 'settled') = (receipt IS NOT NULL))
);

CREATE UNIQUE INDEX one_pending_intent ON test_lmu_authority.intents (domain_id)
  WHERE phase IN ('accepted', 'preparing');

CREATE TABLE test_lmu_authority.installations (
  domain_id text NOT NULL REFERENCES test_lmu_authority.domains,
  source_id text NOT NULL, artifact_id text NOT NULL, generation_id text NOT NULL,
  installation jsonb NOT NULL, description jsonb NOT NULL, removed boolean NOT NULL DEFAULT false,
  PRIMARY KEY(domain_id,source_id), UNIQUE(domain_id,artifact_id), UNIQUE(domain_id,generation_id)
);
CREATE TABLE test_lmu_authority.acquisitions (
  domain_id text NOT NULL REFERENCES test_lmu_authority.domains,
  acquisition_id text NOT NULL, owner_epoch bigint NOT NULL, selection jsonb NOT NULL,
  basis_revision bigint NOT NULL, head jsonb NOT NULL,
  disposition text NOT NULL CHECK (disposition IN ('held','ready','active','retained','disposed')),
  description jsonb, native_binding jsonb, original_cleanup jsonb, current_cleanup jsonb,
  PRIMARY KEY(domain_id,acquisition_id)
);
ALTER TABLE test_lmu_authority.domains ADD FOREIGN KEY(domain_id,current_source_id)
  REFERENCES test_lmu_authority.installations(domain_id,source_id);
ALTER TABLE test_lmu_authority.domains ADD FOREIGN KEY(domain_id,active_acquisition_id)
  REFERENCES test_lmu_authority.acquisitions(domain_id,acquisition_id);

CREATE FUNCTION test_lmu_authority.snapshot(d test_lmu_authority.domains)
RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_build_object('domainId', d.domain_id,
    'head', jsonb_build_object('generationId', d.generation_id, 'revision', 'head/' || d.head_revision),
    'basis', 'basis/' || d.basis_revision, 'stateRevision', d.state_revision::text,
    'ownerEpoch', d.owner_epoch::text, 'enabled', d.enabled,
    'profile',d.profile,'currentSource',d.current_source_id);
$$;

CREATE FUNCTION test_lmu_authority.management_snapshot(d test_lmu_authority.domains)
RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_build_object('head',test_lmu_authority.snapshot(d)->'head','basis','basis/'||d.basis_revision,
    'enabled',d.enabled,'currentSource',d.current_source_id);
$$;
CREATE FUNCTION test_lmu_authority.acquisition_snapshot(a test_lmu_authority.acquisitions)
RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT a.selection || jsonb_build_object('ownerEpoch',a.owner_epoch::text,'disposition',a.disposition,
    'description',a.description,'nativeBinding',a.native_binding,'originalCleanup',a.original_cleanup,'currentCleanup',a.current_cleanup);
$$;
CREATE FUNCTION test_lmu_authority.installed_state(id text) RETURNS jsonb LANGUAGE sql STABLE AS $$
  SELECT jsonb_build_object('installations',coalesce((SELECT jsonb_agg(installation||jsonb_build_object('description',description,'removed',removed)
      ORDER BY source_id COLLATE "C") FROM test_lmu_authority.installations WHERE domain_id=id),'[]'::jsonb),
    'acquisitions',coalesce((SELECT jsonb_agg(test_lmu_authority.acquisition_snapshot(a) ORDER BY acquisition_id COLLATE "C")
      FROM test_lmu_authority.acquisitions a WHERE domain_id=id),'[]'::jsonb));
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

CREATE FUNCTION test_lmu_authority.valid_id(value jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_typeof(value)='string' AND (value#>>'{}') ~ '^[A-Za-z0-9:/._-]{1,128}$';
$$;
CREATE FUNCTION test_lmu_authority.valid_publication_binding(value jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_typeof(value)='object' AND value ?& ARRAY['sourceId','acquisitionId']
    AND value-ARRAY['sourceId','acquisitionId']='{}'::jsonb
    AND test_lmu_authority.valid_id(value->'sourceId') AND test_lmu_authority.valid_id(value->'acquisitionId');
$$;
CREATE FUNCTION test_lmu_authority.valid_reference(r jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE item jsonb;
BEGIN
  IF octet_length(r::text)>16384 OR jsonb_typeof(r) IS DISTINCT FROM 'object' OR NOT r ?& ARRAY['repository','digest','transport','signatureBytes','publisherId','publisherKeyDigest','expected']
    OR r-ARRAY['repository','digest','transport','signatureBytes','publisherId','publisherKeyDigest','expected'] <> '{}'::jsonb THEN RETURN false; END IF;
  IF jsonb_typeof(r->'repository') IS DISTINCT FROM 'string' OR length(r->>'repository') NOT BETWEEN 1 AND 1024
    OR (r->>'repository') !~ '^[A-Za-z0-9.-]+(:[0-9]{1,5})?/[a-z0-9][a-z0-9/._-]*$'
    OR jsonb_typeof(r->'digest') IS DISTINCT FROM 'string' OR (r->>'digest') !~ '^sha256:[a-f0-9]{64}$'
    OR jsonb_typeof(r->'publisherKeyDigest') IS DISTINCT FROM 'string' OR (r->>'publisherKeyDigest') !~ '^sha256:[a-f0-9]{64}$'
    OR test_lmu_authority.valid_id(r->'publisherId') IS NOT TRUE
    OR r->>'transport' NOT IN ('https','loopback-http') OR jsonb_typeof(r->'transport') IS DISTINCT FROM 'string'
    OR r->'expected' <> '{"target":"node/linux/x64","scope":"lmu/installed-document","contract":"lmu/document-view","revision":1,"loader":"lmu-document-view-v1"}'::jsonb
    OR jsonb_typeof(r->'signatureBytes') IS DISTINCT FROM 'array' THEN RETURN false; END IF;
  IF jsonb_array_length(r->'signatureBytes') > 65536 THEN RETURN false; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(r->'signatureBytes') LOOP
    IF jsonb_typeof(item) <> 'number' OR (item#>>'{}') !~ '^[0-9]{1,3}$' THEN RETURN false; END IF;
    IF (item#>>'{}')::numeric > 255 THEN RETURN false; END IF;
  END LOOP;
  RETURN true;
END;
$$;
CREATE FUNCTION test_lmu_authority.valid_installation(r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_typeof(r)='object' AND r ?& ARRAY['artifactId','sourceId','generation','reference']
    AND r-ARRAY['artifactId','sourceId','generation','reference']='{}'::jsonb
    AND test_lmu_authority.valid_id(r->'artifactId') AND test_lmu_authority.valid_id(r->'sourceId')
    AND jsonb_typeof(r->'generation')='string' AND (r->>'generation') ~ '^[A-Z][A-Z0-9_-]{0,31}$'
    AND test_lmu_authority.valid_reference(r->'reference');
$$;
CREATE FUNCTION test_lmu_authority.valid_management(r jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE action text; item jsonb; previous text;
BEGIN
  IF octet_length(r::text)>24576 OR jsonb_typeof(r) IS DISTINCT FROM 'object' THEN RETURN false; END IF;
  IF test_lmu_authority.valid_request(jsonb_build_object('domainId',r->'domainId','attemptId',r->'attemptId',
    'expectedHead',r->'expectedHead','basis',r->'basis','candidate','{"generationId":"A","closureId":"fixture/A","contract":{"id":"document-operation","revision":"1"},"profile":"cooperative-operation-v1"}'::jsonb)) IS NOT TRUE
    OR jsonb_typeof(r->'action') IS DISTINCT FROM 'string' THEN RETURN false; END IF;
  action := r->>'action';
  IF action='install' THEN RETURN r-ARRAY['domainId','attemptId','expectedHead','basis','action','installation']='{}'::jsonb
    AND test_lmu_authority.valid_installation(r->'installation'); END IF;
  IF action='enable' THEN RETURN r-ARRAY['domainId','attemptId','expectedHead','basis','action','sourceId']='{}'::jsonb
    AND test_lmu_authority.valid_id(r->'sourceId'); END IF;
  IF action='disable' THEN RETURN r-ARRAY['domainId','attemptId','expectedHead','basis','action']='{}'::jsonb; END IF;
  IF action IS DISTINCT FROM 'remove' OR r-ARRAY['domainId','attemptId','expectedHead','basis','action','sourceIds'] <> '{}'::jsonb
    OR jsonb_typeof(r->'sourceIds') IS DISTINCT FROM 'array' THEN RETURN false; END IF;
  IF jsonb_array_length(r->'sourceIds') NOT BETWEEN 1 AND 8 THEN RETURN false; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(r->'sourceIds') LOOP
    IF test_lmu_authority.valid_id(item) IS NOT TRUE OR (previous IS NOT NULL AND previous COLLATE "C" >= (item#>>'{}') COLLATE "C") THEN RETURN false; END IF;
    previous := item#>>'{}';
  END LOOP;
  RETURN true;
END;
$$;
CREATE FUNCTION test_lmu_authority.valid_acquisition(r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT octet_length(r::text)<=1536 AND jsonb_typeof(r)='object' AND r ?& ARRAY['acquisitionId','purpose','artifactId','sourceId','generation','commandId','path']
    AND r-ARRAY['acquisitionId','purpose','artifactId','sourceId','generation','commandId','path']='{}'::jsonb
    AND test_lmu_authority.valid_id(r->'acquisitionId') AND test_lmu_authority.valid_id(r->'artifactId') AND test_lmu_authority.valid_id(r->'sourceId')
    AND jsonb_typeof(r->'generation')='string' AND (r->>'generation') ~ '^[A-Z][A-Z0-9_-]{0,31}$'
    AND jsonb_typeof(r->'path')='string' AND length(r->>'path') BETWEEN 1 AND 512 AND left(r->>'path',1)='/'
    AND ((r->>'purpose'='bootstrap' AND r->'commandId'='null'::jsonb)
      OR (r->>'purpose' IN ('install','prepare') AND test_lmu_authority.valid_id(r->'commandId')));
$$;
CREATE FUNCTION test_lmu_authority.valid_native_binding(r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT octet_length(r::text)<=512 AND jsonb_typeof(r)='object' AND r ?& ARRAY['campaignId','launchId','stopId']
    AND r-ARRAY['campaignId','launchId','stopId']='{}'::jsonb AND test_lmu_authority.valid_id(r->'campaignId')
    AND test_lmu_authority.valid_id(r->'launchId') AND test_lmu_authority.valid_id(r->'stopId');
$$;
CREATE FUNCTION test_lmu_authority.valid_native_disposition(r jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE k jsonb; observed jsonb; field text;
BEGIN
  IF jsonb_typeof(r) IS DISTINCT FROM 'object' OR NOT r ?& ARRAY['key','binding','neverLaunched','processExited','captureSettled','assetReleased','stagingCleared']
    OR r-ARRAY['key','binding','neverLaunched','processExited','captureSettled','assetReleased','stagingCleared','observed'] <> '{}'::jsonb
    OR test_lmu_authority.valid_native_binding(r->'binding') IS NOT TRUE THEN RETURN false; END IF;
  k := r->'key';
  IF jsonb_typeof(k) IS DISTINCT FROM 'object' OR NOT k ?& ARRAY['domainId','ownerEpoch','acquisitionId','generation']
    OR k-ARRAY['domainId','ownerEpoch','acquisitionId','generation'] <> '{}'::jsonb
    OR test_lmu_authority.valid_id(k->'domainId') IS NOT TRUE OR test_lmu_authority.valid_id(k->'acquisitionId') IS NOT TRUE
    OR jsonb_typeof(k->'ownerEpoch') IS DISTINCT FROM 'string' OR (k->>'ownerEpoch') !~ '^[1-9][0-9]*$'
    OR jsonb_typeof(k->'generation') IS DISTINCT FROM 'string' OR (k->>'generation') !~ '^[A-Z][A-Z0-9_-]{0,31}$' THEN RETURN false; END IF;
  FOREACH field IN ARRAY ARRAY['neverLaunched','processExited','captureSettled','assetReleased','stagingCleared'] LOOP
    IF jsonb_typeof(r->field) IS DISTINCT FROM 'boolean' THEN RETURN false; END IF;
  END LOOP;
  IF NOT r ? 'observed' THEN RETURN true; END IF;
  observed := r->'observed';
  IF r->'neverLaunched' <> 'false'::jsonb OR jsonb_typeof(observed) IS DISTINCT FROM 'object'
    OR NOT observed ?& ARRAY['pid','lockDevice','lockInode'] OR observed-ARRAY['pid','lockDevice','lockInode'] <> '{}'::jsonb THEN RETURN false; END IF;
  FOREACH field IN ARRAY ARRAY['pid','lockDevice','lockInode'] LOOP
    IF jsonb_typeof(observed->field) IS DISTINCT FROM 'number' OR (observed->>field) !~ '^[0-9]+$' THEN RETURN false; END IF;
    IF (observed->>field)::numeric > 9007199254740991 THEN RETURN false; END IF;
  END LOOP;
  RETURN (observed->>'pid')::numeric BETWEEN 1 AND 2147483647;
END;
$$;
CREATE FUNCTION test_lmu_authority.native_disposition_complete(r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT r->'captureSettled'='true'::jsonb AND r->'assetReleased'='true'::jsonb AND r->'stagingCleared'='true'::jsonb
    AND ((r->'neverLaunched'='true'::jsonb AND r->'processExited'='false'::jsonb AND NOT r ? 'observed')
      OR (r->'neverLaunched'='false'::jsonb AND r->'processExited'='true'::jsonb AND r ? 'observed'));
$$;
CREATE FUNCTION test_lmu_authority.native_disposition_matches(a test_lmu_authority.acquisitions, r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT a.native_binding IS NOT NULL AND r->'binding'=a.native_binding
    AND r->'key'=jsonb_build_object('domainId',a.domain_id,'ownerEpoch',a.owner_epoch::text,
      'acquisitionId',a.acquisition_id,'generation',a.selection->>'generation');
$$;
CREATE FUNCTION test_lmu_authority.valid_cleanup(r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT octet_length(r::text)<=2560 AND jsonb_typeof(r)='object' AND r ?& ARRAY['complete','settled','assetReleased','stagingCleared']
    AND r-ARRAY['complete','settled','assetReleased','stagingCleared','stagingDebt','native']='{}'::jsonb
    AND jsonb_typeof(r->'complete')='boolean' AND jsonb_typeof(r->'settled')='boolean'
    AND jsonb_typeof(r->'assetReleased')='boolean' AND jsonb_typeof(r->'stagingCleared')='boolean'
    AND (NOT r ? 'native' OR test_lmu_authority.valid_native_disposition(r->'native'))
    AND (NOT r ? 'stagingDebt' OR (r->'stagingCleared'='false'::jsonb AND jsonb_typeof(r->'stagingDebt')='object'
      AND (r->'stagingDebt') ?& ARRAY['path','reason'] AND (r->'stagingDebt')-ARRAY['path','reason']='{}'::jsonb
      AND jsonb_typeof(r#>'{stagingDebt,path}')='string' AND length(r#>>'{stagingDebt,path}') BETWEEN 1 AND 1024
      AND left(r#>>'{stagingDebt,path}',1)='/' AND jsonb_typeof(r#>'{stagingDebt,reason}')='string'
      AND length(r#>>'{stagingDebt,reason}') BETWEEN 1 AND 1024));
$$;
CREATE FUNCTION test_lmu_authority.cleanup_complete(r jsonb) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT r-ARRAY['native']='{"complete":true,"settled":true,"assetReleased":true,"stagingCleared":true}'::jsonb
    AND (NOT r ? 'native' OR test_lmu_authority.native_disposition_complete(r->'native'));
$$;
-- One bounded immutable planner receipt in the existing installation description.
CREATE FUNCTION test_lmu_authority.valid_plugin_plan(r jsonb, f jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE p jsonb; e jsonb; k text;
BEGIN
  IF jsonb_typeof(r) IS DISTINCT FROM 'object' OR NOT r ? 'canonical' OR r-'canonical' <> '{}'::jsonb
    OR jsonb_typeof(r->'canonical') IS DISTINCT FROM 'string' OR octet_length(r->>'canonical')>4096 THEN RETURN false; END IF;
  BEGIN p := (r->>'canonical')::jsonb; EXCEPTION WHEN invalid_text_representation THEN RETURN false; END;
  IF jsonb_typeof(p) IS DISTINCT FROM 'object' OR NOT p ?& ARRAY['policy','snapshot','window','scope','target','expectedRevision','roots','peerBindings','entries','optional']
    OR p-ARRAY['policy','snapshot','window','scope','target','expectedRevision','roots','peerBindings','entries','optional'] <> '{}'::jsonb
    OR p->'policy' IS DISTINCT FROM '{"engine":"pubgrub/65355b4a1192c5a0fadb81f301e6dea713ae78d8","semver":"7.8.5","adapter":"c3-private-spike-v1"}'::jsonb
    OR p->'peerBindings' IS DISTINCT FROM '{}'::jsonb OR p->'optional' IS DISTINCT FROM '[]'::jsonb
    OR jsonb_typeof(p->'entries') IS DISTINCT FROM 'array' OR jsonb_typeof(p->'roots') IS DISTINCT FROM 'array' THEN RETURN false; END IF;
  IF jsonb_array_length(p->'entries')<>1 OR jsonb_array_length(p->'roots')<>1 THEN RETURN false; END IF;
  FOREACH k IN ARRAY ARRAY['snapshot','window','scope','target','expectedRevision'] LOOP
    IF jsonb_typeof(p->k) IS DISTINCT FROM 'string' OR length(p->>k) NOT BETWEEN 1 AND 256 THEN RETURN false; END IF;
  END LOOP;
  e := p#>'{entries,0}';
  IF jsonb_typeof(e) IS DISTINCT FROM 'object' OR NOT e ?& ARRAY['publisher','id','version','target','digest']
    OR e-ARRAY['publisher','id','version','target','digest'] <> '{}'::jsonb THEN RETURN false; END IF;
  FOREACH k IN ARRAY ARRAY['publisher','id','version','target','digest'] LOOP
    IF jsonb_typeof(e->k) IS DISTINCT FROM 'string' OR length(e->>k) NOT BETWEEN 1 AND 256 THEN RETURN false; END IF;
  END LOOP;
  RETURN e->'publisher'=f->'publisher' AND e->'digest'=f->'digest' AND e->'target'=f->'target' AND p->'target'=f->'target'
    AND p#>'{roots,0}'=jsonb_build_object('id',e->'id','range','^1.0.0');
END $$;

CREATE FUNCTION test_lmu_authority.valid_description(r jsonb, reference jsonb) RETURNS boolean LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE f jsonb; item jsonb; a jsonb;
BEGIN
  IF octet_length(r::text)>(CASE WHEN r ? 'planning' THEN 6144 ELSE 2048 END) OR jsonb_typeof(r) IS DISTINCT FROM 'object' OR NOT r ?& ARRAY['facts','contributionId','capability','asset','omitted']
    OR r-ARRAY['facts','contributionId','capability','asset','omitted','planning'] <> '{}'::jsonb
    OR test_lmu_authority.valid_id(r->'contributionId') IS NOT TRUE OR r->'capability' IS DISTINCT FROM '"read-document"'::jsonb THEN RETURN false; END IF;
  f := r->'facts'; a := r->'asset';
  IF r ? 'planning' AND test_lmu_authority.valid_plugin_plan(r->'planning',f) IS NOT TRUE THEN RETURN false; END IF;
  IF jsonb_typeof(f) IS DISTINCT FROM 'object' OR NOT f ?& ARRAY['repository','digest','publisher','publisherKeyDigest','target','scope','contract','revision','loader','entry','files','signatureProfile','executableProfile']
    OR f-ARRAY['repository','digest','publisher','publisherKeyDigest','target','scope','contract','revision','loader','entry','files','signatureProfile','executableProfile'] <> '{}'::jsonb
    OR (f-ARRAY['entry','files','signatureProfile','executableProfile','publisher']) IS DISTINCT FROM
      ((reference->'expected')||jsonb_build_object('repository',reference->'repository','digest',reference->'digest','publisherKeyDigest',reference->'publisherKeyDigest'))
    OR f->'publisher' IS DISTINCT FROM reference->'publisherId' OR f->'signatureProfile' IS DISTINCT FROM '"cosign-direct-key"'::jsonb
    OR f->'executableProfile' IS DISTINCT FROM '"self-contained-esm-v1"'::jsonb
    OR jsonb_typeof(f->'entry') IS DISTINCT FROM 'string' OR length(f->>'entry') NOT BETWEEN 1 AND 512
    OR jsonb_typeof(f->'files') IS DISTINCT FROM 'array' OR jsonb_typeof(r->'omitted') IS DISTINCT FROM 'array' THEN RETURN false; END IF;
  IF jsonb_array_length(f->'files') NOT BETWEEN 1 AND 64 OR jsonb_array_length(r->'omitted') > 64 THEN RETURN false; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(f->'files') LOOP
    IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR NOT item ?& ARRAY['path','digest','size','kind'] OR item-ARRAY['path','digest','size','kind'] <> '{}'::jsonb
      OR jsonb_typeof(item->'path') IS DISTINCT FROM 'string' OR length(item->>'path') NOT BETWEEN 1 AND 512
      OR jsonb_typeof(item->'digest') IS DISTINCT FROM 'string' OR (item->>'digest') !~ '^sha256:[a-f0-9]{64}$'
      OR item->>'kind' NOT IN ('module','asset') OR jsonb_typeof(item->'kind') IS DISTINCT FROM 'string'
      OR jsonb_typeof(item->'size') IS DISTINCT FROM 'number' OR (item->>'size') !~ '^[0-9]{1,7}$' THEN RETURN false; END IF;
    IF (item->>'size')::numeric > 1048576 THEN RETURN false; END IF;
  END LOOP;
  FOR item IN SELECT value FROM jsonb_array_elements(r->'omitted') LOOP
    IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR NOT item ?& ARRAY['id','contract','revision','reason'] OR item-ARRAY['id','contract','revision','reason'] <> '{}'::jsonb
      OR test_lmu_authority.valid_id(item->'id') IS NOT TRUE OR test_lmu_authority.valid_id(item->'contract') IS NOT TRUE
      OR item->>'reason' NOT IN ('unknown-contract','unsupported-revision') OR jsonb_typeof(item->'reason') IS DISTINCT FROM 'string'
      OR jsonb_typeof(item->'revision') IS DISTINCT FROM 'number' OR (item->>'revision') !~ '^[0-9]{1,10}$' THEN RETURN false; END IF;
    IF (item->>'revision')::numeric > 2147483647 THEN RETURN false; END IF;
  END LOOP;
  RETURN jsonb_typeof(a)='object' AND a ?& ARRAY['path','digest','size'] AND a-ARRAY['path','digest','size']='{}'::jsonb
    AND a->'path'='"note.txt"'::jsonb AND (f->'files') @> jsonb_build_array(a||'{"kind":"asset"}'::jsonb)
    AND (NOT r ? 'planning' OR (f->'files') @> '[{"path":"release.json","kind":"asset"}]'::jsonb)
    AND EXISTS(SELECT 1 FROM jsonb_array_elements(f->'files') value WHERE value->'path'=f->'entry' AND value->>'kind'='module');
END;
$$;

CREATE FUNCTION test_lmu_authority.acquire(id text, selected_profile text DEFAULT 'pure-document') RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains;
BEGIN
  IF id IS NULL OR id !~ '^[A-Za-z0-9:/._-]{1,128}$' THEN RAISE EXCEPTION 'invalid domain'; END IF;
  IF selected_profile IS NULL OR selected_profile NOT IN ('pure-document','signed-document') THEN RAISE EXCEPTION 'invalid profile'; END IF;
  INSERT INTO test_lmu_authority.domains(domain_id,generation_id,profile,enabled)
    VALUES(id,'A',selected_profile,selected_profile='pure-document') ON CONFLICT DO NOTHING;
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  IF d.profile <> selected_profile THEN RAISE EXCEPTION 'profile mismatch'; END IF;
  UPDATE test_lmu_authority.domains SET owner_epoch=owner_epoch+1, state_revision=state_revision+1
    WHERE domain_id=id RETURNING * INTO d;
  -- This is a Host disposition, not a fabricated LMU PublicationReceipt. The
  -- row lock/epoch fence proves a prior unfinished request can no longer win.
  UPDATE test_lmu_authority.intents SET phase='interrupted'
    WHERE domain_id=id AND kind='publication' AND receipt IS NULL AND phase IN ('accepted','preparing');
  UPDATE test_lmu_authority.intents SET phase='settled',receipt=jsonb_build_object('kind','management','status','rejected',
      'request',request,'reason','owner-lost','previous',test_lmu_authority.management_snapshot(d),'current',test_lmu_authority.management_snapshot(d))
    WHERE domain_id=id AND kind='management' AND receipt IS NULL AND phase IN ('accepted','preparing');
  -- Physical acquisitions survive takeover as held evidence. Epoch fencing
  -- does not prove native cleanup, even when an unfinished command is rejected.
  RETURN test_lmu_authority.snapshot(d);
END;
$$;

CREATE FUNCTION test_lmu_authority.accept(id text, epoch bigint, r jsonb, selected_binding jsonb DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents; reason text;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF FOUND THEN
    IF i.kind <> 'publication' OR i.request <> r OR i.binding IS DISTINCT FROM selected_binding THEN
      RETURN jsonb_build_object('status','refused','reason','attempt-payload-mismatch'); END IF;
    RETURN jsonb_build_object('status','replayed','phase',i.phase,'receipt',i.receipt);
  END IF;
  IF test_lmu_authority.valid_request(r) IS NOT TRUE OR r->>'domainId' <> id THEN reason := 'invalid-request';
  ELSIF d.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF NOT d.enabled THEN reason := 'disabled';
  ELSIF r->'expectedHead' <> (test_lmu_authority.snapshot(d)->'head') OR r->>'basis' <> 'basis/' || d.basis_revision THEN reason := 'stale-basis';
  ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.intents WHERE domain_id=id AND phase IN ('accepted','preparing')) THEN reason := 'pending-intent';
  ELSIF (SELECT count(*) FROM test_lmu_authority.intents WHERE domain_id=id) >= (CASE WHEN d.profile='signed-document' THEN 24 ELSE 32 END) THEN reason := 'intent-capacity';
  ELSIF r#>>'{candidate,generationId}' = 'A' OR (d.profile='signed-document' AND r#>>'{candidate,generationId}'=d.generation_id)
    OR EXISTS(SELECT 1 FROM test_lmu_authority.intents WHERE domain_id=id AND generation_id=r#>>'{candidate,generationId}') THEN reason := 'generation-reused';
  ELSIF d.profile='pure-document' AND selected_binding IS NOT NULL THEN reason := 'unexpected-installation-binding';
  ELSIF d.profile='signed-document' AND (test_lmu_authority.valid_publication_binding(selected_binding) IS NOT TRUE OR NOT EXISTS(
    SELECT 1 FROM test_lmu_authority.installations WHERE domain_id=id AND source_id=selected_binding->>'sourceId'
      AND generation_id=r#>>'{candidate,generationId}' AND NOT removed)) THEN reason := 'invalid-installation-binding';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  INSERT INTO test_lmu_authority.intents(domain_id,attempt_id,generation_id,owner_epoch,request,phase,binding)
    VALUES(id,r->>'attemptId',r#>>'{candidate,generationId}',epoch,r,'accepted',selected_binding);
  RETURN jsonb_build_object('status','accepted');
END;
$$;

CREATE FUNCTION test_lmu_authority.prepare(id text, epoch bigint, r jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF d.owner_epoch IS DISTINCT FROM epoch OR i.kind <> 'publication' OR i.request IS DISTINCT FROM r OR i.owner_epoch IS DISTINCT FROM epoch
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
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents; a test_lmu_authority.acquisitions; original_head jsonb; result jsonb; reason text;
BEGIN
  PERFORM test_lmu_authority.test_barrier('before-row');
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  PERFORM test_lmu_authority.test_barrier('after-row');
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF i.request IS NOT NULL AND (i.kind <> 'publication' OR i.request <> r) THEN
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
  ELSIF d.profile='signed-document' THEN
    SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=i.binding->>'acquisitionId';
    IF a.owner_epoch IS DISTINCT FROM epoch OR a.disposition IS DISTINCT FROM 'ready' OR a.selection->>'purpose' IS DISTINCT FROM 'prepare'
      OR a.selection->>'sourceId' IS DISTINCT FROM i.binding->>'sourceId' OR a.selection->>'commandId' IS DISTINCT FROM r->>'attemptId'
      OR a.selection->>'generation' IS DISTINCT FROM r#>>'{candidate,generationId}' OR a.basis_revision <> d.basis_revision OR a.head <> original_head
      OR NOT EXISTS(SELECT 1 FROM test_lmu_authority.installations WHERE domain_id=id AND source_id=i.binding->>'sourceId' AND NOT removed)
      THEN reason := 'candidate-acquisition-not-ready'; END IF;
  END IF;
  IF reason IS NULL THEN
    IF d.profile='signed-document' THEN
      UPDATE test_lmu_authority.acquisitions SET disposition='retained'
        WHERE domain_id=id AND acquisition_id=d.active_acquisition_id AND disposition='active';
      UPDATE test_lmu_authority.acquisitions SET disposition='active' WHERE domain_id=id AND acquisition_id=a.acquisition_id;
    END IF;
    UPDATE test_lmu_authority.domains SET generation_id=r#>>'{candidate,generationId}',
      head_revision=head_revision+1,state_revision=state_revision+1,
      current_source_id=CASE WHEN profile='signed-document' THEN i.binding->>'sourceId' ELSE current_source_id END,
      active_acquisition_id=CASE WHEN profile='signed-document' THEN a.acquisition_id ELSE active_acquisition_id END
      WHERE domain_id=id RETURNING * INTO d;
    result := jsonb_build_object('status','committed','request',r,'previousHead',original_head,'head',test_lmu_authority.snapshot(d)->'head');
  ELSE
    result := jsonb_build_object('status','rejected','request',r,'previousHead',original_head,'reason',reason);
  END IF;
  UPDATE test_lmu_authority.intents SET phase='settled',receipt=result WHERE domain_id=id AND attempt_id=r->>'attemptId';
  RETURN result;
END;
$$;

CREATE FUNCTION test_lmu_authority.management_receipt(r jsonb, previous jsonb, d test_lmu_authority.domains, reason text DEFAULT NULL)
RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
  SELECT jsonb_build_object('kind','management','request',r,'previous',previous,'current',test_lmu_authority.management_snapshot(d))
    || CASE WHEN reason IS NULL THEN '{"status":"applied"}'::jsonb ELSE jsonb_build_object('status','rejected','reason',reason) END;
$$;

CREATE FUNCTION test_lmu_authority.manage(id text, epoch bigint, r jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents; installed test_lmu_authority.installations;
  reason text; previous jsonb; receipt jsonb; action text;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF FOUND THEN
    IF i.kind <> 'management' OR i.request <> r THEN RETURN jsonb_build_object('status','refused','reason','attempt-payload-mismatch'); END IF;
    RETURN jsonb_build_object('status','replayed','phase',i.phase,'receipt',i.receipt);
  END IF;
  action := r->>'action';
  IF test_lmu_authority.valid_management(r) IS NOT TRUE OR r->>'domainId' <> id THEN reason := 'invalid-management-request';
  ELSIF d.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF d.profile <> 'signed-document' THEN reason := 'wrong-profile';
  ELSIF (SELECT count(*) FROM test_lmu_authority.intents WHERE domain_id=id) >= (CASE WHEN action IN ('disable','remove') THEN 32 ELSE 24 END) THEN reason := 'intent-capacity';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  previous := test_lmu_authority.management_snapshot(d);
  IF r->'expectedHead' <> (previous->'head') OR r->>'basis' <> 'basis/'||d.basis_revision THEN reason := 'stale-basis';
  ELSIF action='install' THEN
    IF EXISTS(SELECT 1 FROM test_lmu_authority.intents WHERE domain_id=id AND phase IN ('accepted','preparing')) THEN
      RETURN jsonb_build_object('status','refused','reason','pending-intent');
    ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.intents WHERE domain_id=id AND kind='management' AND request->>'action'='install'
      AND (request#>'{installation,artifactId}'=r#>'{installation,artifactId}' OR request#>'{installation,sourceId}'=r#>'{installation,sourceId}'
        OR request#>'{installation,generation}'=r#>'{installation,generation}')) THEN reason := 'installation-identity-reused';
    ELSE
      INSERT INTO test_lmu_authority.intents(domain_id,attempt_id,owner_epoch,request,phase,kind)
        VALUES(id,r->>'attemptId',epoch,r,'accepted','management');
      UPDATE test_lmu_authority.domains SET state_revision=state_revision+1 WHERE domain_id=id;
      RETURN jsonb_build_object('status','accepted');
    END IF;
  ELSIF action='enable' THEN
    SELECT * INTO installed FROM test_lmu_authority.installations WHERE domain_id=id AND source_id=r->>'sourceId';
    IF installed.source_id IS NULL OR installed.removed THEN reason := 'source-not-installed';
    ELSIF d.current_source_id IS NOT NULL AND d.current_source_id <> installed.source_id THEN reason := 'enable-cannot-change-generation';
    ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.acquisitions WHERE domain_id=id AND disposition <> 'disposed') THEN reason := 'enable-requires-quiescence';
    ELSE
      UPDATE test_lmu_authority.domains SET enabled=true,current_source_id=installed.source_id,generation_id=installed.generation_id,
        head_revision=head_revision+CASE WHEN current_source_id IS NULL THEN 1 ELSE 0 END,
        basis_revision=basis_revision+1,state_revision=state_revision+1 WHERE domain_id=id RETURNING * INTO d;
    END IF;
  ELSIF action='disable' THEN
    UPDATE test_lmu_authority.domains SET enabled=false,basis_revision=basis_revision+1,state_revision=state_revision+1 WHERE domain_id=id RETURNING * INTO d;
  ELSIF action='remove' THEN
    IF d.enabled THEN reason := 'remove-requires-disabled';
    ELSIF EXISTS(SELECT 1 FROM jsonb_array_elements_text(r->'sourceIds') source WHERE NOT EXISTS(
      SELECT 1 FROM test_lmu_authority.installations WHERE domain_id=id AND source_id=source AND NOT removed)) THEN reason := 'source-not-installed';
    ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.acquisitions WHERE domain_id=id AND disposition <> 'disposed' AND (r->'sourceIds') ? (selection->>'sourceId')) THEN reason := 'source-held';
    ELSE
      UPDATE test_lmu_authority.installations SET removed=true WHERE domain_id=id AND (r->'sourceIds') ? source_id;
      UPDATE test_lmu_authority.domains SET basis_revision=basis_revision+1,state_revision=state_revision+1 WHERE domain_id=id RETURNING * INTO d;
    END IF;
  END IF;
  receipt := test_lmu_authority.management_receipt(r,previous,d,reason);
  INSERT INTO test_lmu_authority.intents(domain_id,attempt_id,owner_epoch,request,phase,kind,receipt)
    VALUES(id,r->>'attemptId',epoch,r,'settled','management',receipt);
  RETURN receipt;
END;
$$;

CREATE FUNCTION test_lmu_authority.begin_acquisition(id text, epoch bigint, chosen jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; a test_lmu_authority.acquisitions; i test_lmu_authority.intents;
  installed test_lmu_authority.installations; reason text; purpose text;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=chosen->>'acquisitionId';
  IF FOUND THEN
    IF a.selection <> chosen THEN RETURN jsonb_build_object('status','refused','reason','acquisition-payload-mismatch'); END IF;
    RETURN jsonb_build_object('status','replayed','acquisition',test_lmu_authority.acquisition_snapshot(a));
  END IF;
  purpose := chosen->>'purpose';
  IF test_lmu_authority.valid_acquisition(chosen) IS NOT TRUE THEN reason := 'invalid-acquisition';
  ELSIF d.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF d.profile <> 'signed-document' THEN reason := 'wrong-profile';
  ELSIF (SELECT count(*) FROM test_lmu_authority.acquisitions WHERE domain_id=id) >= 64 THEN reason := 'acquisition-capacity';
  ELSIF purpose='bootstrap' AND EXISTS(SELECT 1 FROM test_lmu_authority.acquisitions WHERE domain_id=id AND owner_epoch <> epoch AND disposition <> 'disposed') THEN reason := 'unresolved-prior-acquisition';
  ELSIF purpose <> 'install' AND NOT d.enabled THEN reason := 'disabled';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  IF purpose <> 'install' THEN
    SELECT * INTO installed FROM test_lmu_authority.installations WHERE domain_id=id AND source_id=chosen->>'sourceId';
    IF installed.source_id IS NULL OR installed.removed OR installed.artifact_id <> chosen->>'artifactId'
      OR installed.generation_id <> chosen->>'generation' THEN reason := 'source-not-installed'; END IF;
  END IF;
  IF reason IS NULL AND purpose='bootstrap' THEN
    IF chosen->>'sourceId' IS DISTINCT FROM d.current_source_id OR chosen->>'generation' <> d.generation_id THEN reason := 'bootstrap-not-current';
    ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=d.active_acquisition_id AND disposition <> 'disposed') THEN reason := 'active-acquisition-held'; END IF;
  ELSIF reason IS NULL THEN
    SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=chosen->>'commandId';
    IF i.owner_epoch IS DISTINCT FROM epoch OR i.request->'expectedHead' IS DISTINCT FROM test_lmu_authority.snapshot(d)->'head'
      OR i.request->>'basis' IS DISTINCT FROM 'basis/'||d.basis_revision THEN reason := 'acquisition-intent-not-current';
    ELSIF purpose='install' AND (i.kind <> 'management' OR i.phase <> 'accepted' OR i.request->>'action' <> 'install'
      OR i.request#>>'{installation,sourceId}' <> chosen->>'sourceId' OR i.request#>>'{installation,artifactId}' <> chosen->>'artifactId'
      OR i.request#>>'{installation,generation}' <> chosen->>'generation') THEN reason := 'install-acquisition-not-admitted';
    ELSIF purpose='prepare' AND (i.kind <> 'publication' OR i.phase <> 'preparing' OR i.binding->>'sourceId' IS DISTINCT FROM chosen->>'sourceId'
      OR i.binding->>'acquisitionId' IS DISTINCT FROM chosen->>'acquisitionId' OR i.generation_id <> chosen->>'generation') THEN reason := 'prepare-acquisition-not-admitted';
    ELSIF EXISTS(SELECT 1 FROM test_lmu_authority.acquisitions WHERE domain_id=id AND chosen->>'commandId' IS NOT NULL
      AND acquisitions.selection->>'commandId'=chosen->>'commandId') THEN reason := 'command-acquisition-reused';
    END IF;
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  INSERT INTO test_lmu_authority.acquisitions(domain_id,acquisition_id,owner_epoch,selection,basis_revision,head,disposition)
    VALUES(id,chosen->>'acquisitionId',epoch,chosen,d.basis_revision,test_lmu_authority.snapshot(d)->'head','held') RETURNING * INTO a;
  UPDATE test_lmu_authority.domains SET state_revision=state_revision+1 WHERE domain_id=id;
  RETURN jsonb_build_object('status','accepted','acquisition',test_lmu_authority.acquisition_snapshot(a));
END;
$$;

CREATE FUNCTION test_lmu_authority.ready_acquisition(id text, epoch bigint, acquisition text, description jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; a test_lmu_authority.acquisitions; installed test_lmu_authority.installations;
  reference jsonb; reason text; purpose text;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=acquisition;
  IF a.description IS NOT NULL THEN
    IF a.description <> description THEN RETURN jsonb_build_object('status','refused','reason','acquisition-description-mismatch'); END IF;
    RETURN jsonb_build_object('status','replayed','acquisition',test_lmu_authority.acquisition_snapshot(a));
  END IF;
  purpose := a.selection->>'purpose';
  IF d.owner_epoch IS DISTINCT FROM epoch OR a.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF a.disposition IS DISTINCT FROM 'held' THEN reason := 'acquisition-not-held';
  ELSIF a.basis_revision <> d.basis_revision OR a.head <> test_lmu_authority.snapshot(d)->'head' THEN reason := 'acquisition-basis-changed';
  ELSIF purpose <> 'install' AND NOT d.enabled THEN reason := 'disabled';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  IF purpose='install' THEN
    SELECT request#>'{installation,reference}' INTO reference FROM test_lmu_authority.intents
      WHERE domain_id=id AND attempt_id=a.selection->>'commandId' AND kind='management' AND phase='accepted';
  ELSE
    SELECT * INTO installed FROM test_lmu_authority.installations WHERE domain_id=id AND source_id=a.selection->>'sourceId' AND NOT removed;
    reference := installed.installation->'reference';
    IF description IS DISTINCT FROM installed.description THEN reason := 'verified-description-changed'; END IF;
  END IF;
  IF test_lmu_authority.valid_description(description,reference) IS NOT TRUE THEN reason := 'invalid-verified-description';
  ELSIF description ? 'planning' THEN
    IF ((description#>>'{planning,canonical}')::jsonb)->>'scope' IS DISTINCT FROM id
      OR (purpose='install' AND ((description#>>'{planning,canonical}')::jsonb)->>'expectedRevision' IS DISTINCT FROM 'basis/'||a.basis_revision::text)
    THEN reason := 'planning-basis-mismatch'; END IF;
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  UPDATE test_lmu_authority.acquisitions SET description=ready_acquisition.description,
    disposition=CASE WHEN purpose='bootstrap' THEN 'active' ELSE 'ready' END WHERE domain_id=id AND acquisition_id=acquisition RETURNING * INTO a;
  UPDATE test_lmu_authority.domains SET active_acquisition_id=CASE WHEN purpose='bootstrap' THEN acquisition ELSE active_acquisition_id END,
    state_revision=state_revision+1 WHERE domain_id=id;
  RETURN jsonb_build_object('status','accepted','acquisition',test_lmu_authority.acquisition_snapshot(a));
END;
$$;

-- The trusted Host calls this only after captured verification and its original
-- staging cleanup have joined. It binds an inert Campaign reservation, before
-- any cohort filesystem setup or launch. This is not an additional grant.
CREATE FUNCTION test_lmu_authority.bind_native_acquisition(id text, epoch bigint, acquisition text, binding jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; a test_lmu_authority.acquisitions; reason text;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=acquisition;
  IF a.native_binding IS NOT NULL THEN
    IF a.native_binding <> binding THEN RETURN jsonb_build_object('status','refused','reason','native-binding-mismatch'); END IF;
    RETURN jsonb_build_object('status','replayed','acquisition',test_lmu_authority.acquisition_snapshot(a));
  END IF;
  IF d.owner_epoch IS DISTINCT FROM epoch OR a.owner_epoch IS DISTINCT FROM epoch THEN reason := 'stale-owner';
  ELSIF test_lmu_authority.valid_native_binding(binding) IS NOT TRUE THEN reason := 'invalid-native-binding';
  ELSIF a.selection->>'purpose' NOT IN ('bootstrap','prepare') OR a.description IS NULL
    OR a.disposition NOT IN ('ready','active') OR a.original_cleanup IS NOT NULL OR a.current_cleanup IS NOT NULL THEN reason := 'native-acquisition-not-ready';
  ELSIF a.basis_revision <> d.basis_revision OR a.head <> test_lmu_authority.snapshot(d)->'head' THEN reason := 'acquisition-basis-changed';
  ELSIF NOT d.enabled THEN reason := 'disabled';
  END IF;
  IF reason IS NOT NULL THEN RETURN jsonb_build_object('status','refused','reason',reason); END IF;
  UPDATE test_lmu_authority.acquisitions SET native_binding=binding
    WHERE domain_id=id AND acquisition_id=acquisition RETURNING * INTO a;
  UPDATE test_lmu_authority.domains SET state_revision=state_revision+1 WHERE domain_id=id;
  RETURN jsonb_build_object('status','accepted','acquisition',test_lmu_authority.acquisition_snapshot(a));
END;
$$;

CREATE FUNCTION test_lmu_authority.cleanup_acquisition(id text, epoch bigint, acquisition text, cleanup jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; a test_lmu_authority.acquisitions; disposed boolean;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=acquisition;
  IF a.current_cleanup=cleanup OR a.original_cleanup=cleanup THEN
    RETURN jsonb_build_object('status','replayed','acquisition',test_lmu_authority.acquisition_snapshot(a));
  END IF;
  IF d.owner_epoch IS DISTINCT FROM epoch OR a.owner_epoch IS DISTINCT FROM epoch THEN RETURN jsonb_build_object('status','refused','reason','stale-owner'); END IF;
  IF test_lmu_authority.valid_cleanup(cleanup) IS NOT TRUE THEN RETURN jsonb_build_object('status','refused','reason','invalid-cleanup'); END IF;
  IF (a.native_binding IS NULL AND cleanup ? 'native') OR (a.native_binding IS NOT NULL
    AND test_lmu_authority.native_disposition_matches(a,cleanup->'native') IS NOT TRUE) THEN
    RETURN jsonb_build_object('status','refused','reason','native-cleanup-mismatch'); END IF;
  IF a.disposition='disposed' THEN RETURN jsonb_build_object('status','refused','reason','cleanup-already-complete'); END IF;
  disposed := test_lmu_authority.cleanup_complete(cleanup);
  UPDATE test_lmu_authority.acquisitions SET original_cleanup=coalesce(original_cleanup,cleanup),current_cleanup=cleanup,
    disposition=CASE WHEN disposed THEN 'disposed' ELSE disposition END WHERE domain_id=id AND acquisition_id=acquisition RETURNING * INTO a;
  UPDATE test_lmu_authority.domains SET state_revision=state_revision+1 WHERE domain_id=id;
  RETURN jsonb_build_object('status','accepted','acquisition',test_lmu_authority.acquisition_snapshot(a));
END;
$$;

-- Current authority may join private cleanup of the exact prior operation.
-- Nothing here changes its original epoch, callable, head or command receipt.
CREATE FUNCTION test_lmu_authority.recover_native_cleanup(id text, epoch bigint, prior_epoch bigint, acquisition text, binding jsonb, cleanup jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; a test_lmu_authority.acquisitions;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=acquisition;
  IF d.owner_epoch IS DISTINCT FROM epoch OR a.owner_epoch IS DISTINCT FROM prior_epoch OR prior_epoch >= epoch THEN
    RETURN jsonb_build_object('status','refused','reason','stale-recovery-owner'); END IF;
  IF a.native_binding IS NULL OR a.native_binding IS DISTINCT FROM binding THEN
    RETURN jsonb_build_object('status','refused','reason','native-binding-mismatch'); END IF;
  IF test_lmu_authority.valid_cleanup(cleanup) IS NOT TRUE
    OR test_lmu_authority.native_disposition_matches(a,cleanup->'native') IS NOT TRUE
    OR test_lmu_authority.cleanup_complete(cleanup) IS NOT TRUE THEN
    RETURN jsonb_build_object('status','refused','reason','native-recovery-incomplete'); END IF;
  IF a.current_cleanup=cleanup OR a.original_cleanup=cleanup THEN
    RETURN jsonb_build_object('status','replayed','acquisition',test_lmu_authority.acquisition_snapshot(a)); END IF;
  IF a.disposition='disposed' THEN RETURN jsonb_build_object('status','refused','reason','cleanup-already-complete'); END IF;
  UPDATE test_lmu_authority.acquisitions SET original_cleanup=coalesce(original_cleanup,cleanup),current_cleanup=cleanup,disposition='disposed'
    WHERE domain_id=id AND acquisition_id=acquisition RETURNING * INTO a;
  UPDATE test_lmu_authority.domains SET state_revision=state_revision+1 WHERE domain_id=id;
  RETURN jsonb_build_object('status','accepted','acquisition',test_lmu_authority.acquisition_snapshot(a));
END;
$$;

CREATE FUNCTION test_lmu_authority.finalize_install(id text, epoch bigint, r jsonb, acquisition text, outcome jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains; i test_lmu_authority.intents; a test_lmu_authority.acquisitions; reason text; result_receipt jsonb; previous jsonb;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  SELECT * INTO i FROM test_lmu_authority.intents WHERE domain_id=id AND attempt_id=r->>'attemptId';
  IF i.kind IS DISTINCT FROM 'management' OR i.request IS DISTINCT FROM r OR r->>'action' IS DISTINCT FROM 'install' THEN
    RETURN jsonb_build_object('status','refused','reason','install-intent-mismatch'); END IF;
  IF i.receipt IS NOT NULL THEN RETURN i.receipt; END IF;
  IF d.owner_epoch IS DISTINCT FROM epoch OR i.owner_epoch IS DISTINCT FROM epoch THEN RETURN jsonb_build_object('status','refused','reason','stale-owner'); END IF;
  IF i.phase <> 'accepted' THEN RETURN jsonb_build_object('status','unknown'); END IF;
  SELECT * INTO a FROM test_lmu_authority.acquisitions WHERE domain_id=id AND acquisition_id=acquisition;
  previous := test_lmu_authority.management_snapshot(d);
  IF r->'expectedHead' <> previous->'head' OR r->>'basis' <> 'basis/'||d.basis_revision THEN reason := 'stale-basis';
  ELSIF a.owner_epoch IS DISTINCT FROM epoch OR a.selection->>'commandId' IS DISTINCT FROM r->>'attemptId'
    OR a.selection->>'purpose' IS DISTINCT FROM 'install' OR a.selection->>'sourceId' IS DISTINCT FROM r#>>'{installation,sourceId}'
    OR a.selection->>'artifactId' IS DISTINCT FROM r#>>'{installation,artifactId}' OR a.selection->>'generation' IS DISTINCT FROM r#>>'{installation,generation}' THEN reason := 'install-acquisition-mismatch';
  ELSIF outcome->>'status'='failed' AND outcome-ARRAY['status','reason']='{}'::jsonb AND jsonb_typeof(outcome->'reason')='string'
    AND length(outcome->>'reason') BETWEEN 1 AND 256 THEN reason := outcome->>'reason';
  ELSIF outcome->>'status' IS DISTINCT FROM 'verified' OR outcome-ARRAY['status','description'] <> '{}'::jsonb
    OR test_lmu_authority.valid_description(outcome->'description',r#>'{installation,reference}') IS NOT TRUE THEN reason := 'invalid-install-outcome';
  ELSIF a.description IS DISTINCT FROM outcome->'description' OR a.disposition <> 'disposed' THEN reason := 'install-verification-not-settled';
  ELSE
    INSERT INTO test_lmu_authority.installations(domain_id,source_id,artifact_id,generation_id,installation,description)
      VALUES(id,r#>>'{installation,sourceId}',r#>>'{installation,artifactId}',r#>>'{installation,generation}',r->'installation',outcome->'description');
    UPDATE test_lmu_authority.domains SET state_revision=state_revision+1 WHERE domain_id=id RETURNING * INTO d;
  END IF;
  result_receipt := test_lmu_authority.management_receipt(r,previous,d,reason);
  UPDATE test_lmu_authority.intents SET phase='settled',receipt=result_receipt WHERE domain_id=id AND attempt_id=r->>'attemptId';
  RETURN result_receipt;
END;
$$;

CREATE FUNCTION test_lmu_authority.control(id text, epoch bigint, action text) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE d test_lmu_authority.domains;
BEGIN
  SELECT * INTO STRICT d FROM test_lmu_authority.domains WHERE domain_id=id FOR UPDATE;
  IF d.owner_epoch IS DISTINCT FROM epoch THEN RAISE EXCEPTION 'stale-owner'; END IF;
  IF d.profile <> 'pure-document' THEN RAISE EXCEPTION 'signed control requires original management command'; END IF;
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
    WHERE domain_id=id AND kind='publication' AND request=r AND receipt IS NULL AND phase IN ('accepted','preparing');
  RETURN jsonb_build_object('status','interrupted');
END;
$$;
