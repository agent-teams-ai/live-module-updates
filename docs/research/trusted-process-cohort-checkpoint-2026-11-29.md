# Trusted document process cohorts: source checkpoint, 2026-11-29

## Latest checkpoint after executor recovery

The executor returned and the original workspace survived. This commit preserves all 32 changed/new source files captured from `/workspace/scratch/8441fee0867a/lmu-process-cohort` on top of archive retention `aa2cf77ca3cebbf9f26ca0f9930d4008eed357a0`.

**This is an incomplete source-preparation checkpoint, not a passing G campaign.** The actual selected package-input update, generated/frozen lock validation, final combined native campaign and complete pipeline review are still pending.

The formerly unacknowledged inert-launch patch is now confirmed present: `cohort-owner.ts` SHA256 `68c0852275d266858c69b0d7a65c262cb2c5705514a21029d24e90b4c08fe48b`, `cohort-owner-check.ts` SHA256 `bb9d7d932376c742ce1956d43f55c15dc4b9fa092d20dc6a98e22db31deae311`. Its narrow post-recovery validation remains pending.

The bridge capacity correction described below has also been applied after recovery and is captured in this commit: `scenario-support.ts` SHA256 `262cf0cbeefcf923335143ef088ac7827db1f98cddb4906863a14f105555ec1c`. A real HostClient discriminator and independent review are being completed. Its mere presence does not close the finding.

The full pre-outage 46-file quality census is retained in [its original evidence file](evidence/g-source-quality-before-restoration-20261129.json). Preserve its original source hashes; it is not a qualification of the later bridge or inert-launch modifications.

Temporary directories and their native tools were cleared during recovery. Reestablish the actual pinned inputs before execution. The existing selected dependency pins remain unchanged until the prepared qualified TEST input is installed and its lock is verified.

## Earlier interruption record

The following record was prepared at executor loss. Its statements about unpublished source, unapplied bridge changes and the unknown final patch describe that interruption, superseded only by the explicit restored observations above.

## Status and source custody

**G qualification remains incomplete.** The executor became unavailable before the combined final native campaign. This checkpoint preserves the completed delivery, the authenticated producer input and the exact unfinished work. It is not a G PASS, a production executor qualification or managed admission.

The active implementation worktree was `/workspace/scratch/8441fee0867a/lmu-process-cohort`, local branch `feat/trusted-process-cohort`, initially based on `2da70bb7b299838422c743ffc9e6e618bf346f99`. Current-main PR #23 changes were integrated into that dirty worktree without discarding G changes. The complete implementation was **not pushed** before executor loss. Recover and inspect that worktree; do not replace it with the remote archive-only checkpoint.

Remote `feat/trusted-process-cohort` contains archive retention commit `aa2cf77ca3cebbf9f26ca0f9930d4008eed357a0`, tree `67a24fef87ee655cab71a3ecddc42ca8def77ae7`, based on actual main `4fe978240de0da631cd8f718a45086fb20d7473c`. Its three files preserve the actual hosted packages and producer receipt. Selected development pins remain unchanged in that retention commit. This document is a subsequent continuation record.

## Completed delivery: finite installed management history

[PR #23](https://github.com/agent-teams-ai/live-module-updates/pull/23) was independently reviewed and merged through the ordinary squash route as `4fe978240de0da631cd8f718a45086fb20d7473c`.

The exact reviewed PR head `a5c63395a0107f4c21f45e663a248f344fb1ffbd` passed 128 native tests and 46 headless tests, with zero skips. All three resulting-main workflows were separately observed successful:

| Workflow on actual merged main | Original run | Result |
| --- | --- | --- |
| Native library checks | [46259306204](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46259306204) | SUCCESS |
| Packed headless fixture qualification | [46259306222](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46259306222) | SUCCESS |
| Repository admission | [46259306419](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46259306419) | SUCCESS within its configured, not managed-qualified, scope |

The fix retains installed management after the original pre-effect acquisition-capacity refusal. It preserves original replay, disable/remove, exact cleanup custody and fail-closed handling of unknown SQL or incomplete cleanup. Its actual capacity witness reaches 64 acquisitions through normal native operations. These completed results are independent of unfinished G.

## Authenticated captured-content producer

The reviewed `copyContent()` candidate was applied without changing the shared EF #70 branch or its workflow. Dedicated source-preparation branch `prep/copycontent-g-source-20261129` has commit `a57167cd5ec067ad8f7c6379ba15937ef25fe698`, sole parent `3d8a0f7af9ba2e976308536e10c40052e61f0f1c`, tree `1b86c627a6429893bbb96420ca385376b03e1597`.

Original [Package conformance 46261229994/1](https://github.com/agent-teams-ai/extension-foundation/actions/runs/46261229994) completed successfully. Package-conformance job `141341162176` and collector `141341599524` succeeded. Workflow blob `82ada605aac8d54d6276441b828d915f349c9d6d` was unchanged; the producing push skips package-admission under its existing policy.

The actual downloaded artifact `15309903411` is 32,990 bytes, ZIP SHA256 `485edc6fcc6adc25ea5cd243ce1b789ffeb7c2227218fea99b8505644d7faf66`. Its node-artifact archive is 21,422 bytes, SHA256 `9f86a7464506a5532f5d9df7f54a58339f6d2b98d3bb264fe86c51f44cd70ab9`; SRI is `sha512-xtxyslaiqDp7GmItakG8sphxQmOfpqigGc24C9jJqJvoJXIf5nX+uLE6OsU2s6wIdUwNAKhWKmxb2C23On0jCQ==`.

The unchanged core archive SHA256 is `69e28e28eb7e134598903cbc09edd637599f69a4681581b2e93d4af388ef6802`. Node-artifact retains its sole runtime dependency `es-module-lexer@3.0.5`. Both hosted archives and the complete verified producer receipt are retained in [the source-specific fixture directory](../../tests/module/fixtures/ef/a57167cd5ec067ad8f7c6379ba15937ef25fe698/producer-qualification.json).

The campaign qualified Node 26.12.1 and 24.22.3, TypeScript 7.0.2 and pnpm 11.18.0. Both runtimes produced the same archive bytes. The native custody cases, 21 signed/transport rejection cases, nine captured-content corruption refusals, UTF-8/BOM preservation and independent buffer copies passed. The emitted original-buffer-alias defect was rejected specifically by `ef.transfer.copy-isolation`, followed by exact restoration and a passing baseline.

An independent verifier reconstructed 146 source inputs and all 11 node-artifact conformance inputs. Their digests match the authenticated collected proof. This is qualified private TEST producer evidence for preparation. Actual EF #70 acceptance, post-acceptance source reconciliation, managed admission and accepted dependent adoption remain separate prerequisites.

## Implemented and reviewed G mechanisms in the local worktree

The local implementation retains the Campaign as the sole owner of original child processes. The replaceable serving Host keeps PostgreSQL authority and Resources claims; it does not adopt processes by PID.

Confirmed changes include:

- Stop before readiness joins the original acquisition before terminating and joining that same original launch, removing the circular wait.
- Readiness binds the captured ChildProcess, real PID, lock inode and asset descriptor. Capture/protocol failures retain native debt and capacity.
- Receiver validation checks independently supplied trusted facts, complete ordered closure and exact bytes before asset acquisition or evaluation.
- Durable native binding is recorded only after the original Host verifier/staging cleanup; successor recovery cleans the exact prior epoch/binding without adopting the old callable.
- The existing qualified document-stream consumer is reused across the process boundary. Native invocations retain original cancellation and finalization.
- Two outstanding 8 KiB chunk slots and 1 MiB retained replay history are enforced. The zero-byte terminal demand remains possible after exactly 64 results of 16 KiB.
- One canonical parsed-operation digest binds original reserve/launch meaning. Lookup joins the exact retained success or negative result instead of synthesizing success from readiness/disposition.
- A bounded journal retains 64 original reservation attempts, including refusals. Freeing capacity does not change an original refusal. A lost response beyond the finite journal budget remains explicitly unknown.
- An ambiguous write callback failure retains the original effect Promise and pending capacity. A later genuine observation may recover its binding; a broken transport retains unresolved custody.
- Native child census uses the kernel children file when available, with a live-parent/start-identity checked PPid census when that file is absent. Missing or inaccessible identity is not converted into an empty child set.

Independent review reproduced and then verified the corrections for conflicting-payload reconciliation, missing negative launch outcomes, lost reservation refusals, ambiguous writes and the terminal-demand boundary. The review of protocol/owner/proxy is scoped; the unresolved bridge defect below blocks approval of the complete pipeline.

### Completed local checks and their limits

| Check | Actual result and scope |
| --- | --- |
| Root, Foundation and Stack compiler resolution | Initialized TypeScript 7.0.2 |
| Whole strict test TypeScript project | PASS at the last confirmed owner/proxy checkpoint |
| Seven affected owner/proxy files, stock typed lint | PASS, 200 rules, zero diagnostics |
| Full native fixture source census | PASS, 46 files, 200 rules, zero diagnostics; before/after source hashes equal |
| Source dependency graph and quality topology | PASS; dynamic evaluation permitted only in the narrow evaluator boundary |
| Composed package staging after stream-contract extraction | Eight actual archives; strict declarations, FMS/CMS, source graph, 19-file typed quality and ten required negative controls passed |
| Actual process fixture census | Two tests passed, including a real retained child and naturally missing children-file fallback |
| Original native-owner baseline and emitted controls | Earlier four positive cases and two rejecting emitted mutants passed; these are not a fresh all-cases result for later changes |
| New original-outcome scenario | Real owner, real proxy and native children passed; seven entries, expected protocol-debt control, complete fixture cleanup |
| New reservation-history scenario | 64 original receipts passed; exact old refusal survives capacity release, overflow remains unknown, complete fixture cleanup |

The helper now declares six positive owner cases and two emitted controls. A complete rerun of that final emitted set together with all G scenarios was **not completed**.

## Provisional native campaign and environment evidence

Unix socket creation is explicitly denied by this executor. Local TCP is allowed. A separately labelled diagnostic overlay used the actual PostgreSQL 19.0 engine over private loopback TCP with the original durability settings; it did not claim the selected hosted Unix/Desktop profile.

Diagnostic snapshot 2 reached the real PostgreSQL server, registry, signed cold installation, a real Campaign-owned child A and useful rendering. It then failed the independent live-child oracle because `/proc/PID/task/PID/children` is absent in this runtime. No complete G scenario row was credited. Cleanup recorded `hosts: false` for the same missing census; native cohorts, bridges, PostgreSQL, orphan SQL clients and registry were settled. That failure was retained and motivated the subsequently passing real native census fix.

The diagnostic used Node 24.22.3, TypeScript 7.0.2, PostgreSQL 19.0 (Debian `19.0-2.pgdg13+1`), ORAS 1.4.0, Cosign 3.1.6 and Distribution 3.1.2. Its original archive bytes matched the later authenticated producer artifact, but the earlier run keeps its original provisional provenance.

Snapshots 3 and 4 stopped at genuine stock lint findings before starting PostgreSQL; those findings were fixed. Snapshot 5 matched the complete live source-quality census, then its nested linter was killed by SIGKILL. A retry of the same immutable diagnostic with one linter thread ended with Node exit 137 before progress. Neither attempt establishes native success. The executor then reported `unavailable` and rejected process creation with an exec-server transport failure. Resource pressure is a plausible explanation, not a proven kernel OOM verdict.

## Remaining blocking bridge correction

`HostClient.#nativeRequest` currently counts stop/cancel capacity across the entire serving Host. Its global limit of one conflicts with the accepted per-child reserve: A and B may each need one original stop/cancel. The second concurrently admitted control can be refused before reaching the native owner, and the proxy then retains that refusal. Direct owner saturation tests bypass this bridge and cannot qualify it.

The agreed correction, **not applied before executor loss**, is:

1. Keep bounded active counters per full acquisition key and Host totals. Per child: data 4, initialization/cancel/stop 1; per Host: data 8, initialization 1, cancel 2, stop 2.
2. Give read-only lookup its explicit one-per-acquisition/four-per-Host query capacity. Held data must not consume original-control observation capacity.
3. Run admitted native operations concurrently. Serialize only actual reply write callbacks per lane, retaining each original completion and enforcing a finite refusal-write reserve.
4. Remove an idle accounting entry only after every original operation and its actual write callback settle. This is transient capacity accounting, not eviction of the original receipt history.
5. Add a real HostClient discriminator: hold A, publish useful B, release A, pause captured A when its original stop reaches the bridge, then require B's stop to reach the owner and settle while A remains live/charged. Resume A and join the same original close/dispositions.

## One mutation with unknown acknowledgement

A final small patch was sent to retain the first authorized `launch` refusal after an inert reservation was already stopped, using the existing single launch slot without changing phase/resources. It also added an `inertLaunch()` lost-reply subcase. The apply-patch call returned no result before executor loss. **Its filesystem effect and all subsequent checks are unknown.**

On recovery, inspect `cohort-owner.ts` for the retained resolved `invalid-state` launch in the `entry.phase !== "reserved"` branch, and inspect `cohort-owner-check.ts` for `inertLaunch()`. Reconcile the actual files before editing or claiming a check. The preceding confirmed checkpoint is the one described above.

## Exact continuation order

1. Restore access to the original worktree and preserve its dirty state. Inspect the uncertain last mutation. Read the complete final source census and the independent review records before selecting a source snapshot.
2. Implement and independently review the bridge correction and its real HostClient discriminator.
3. Finish the concrete candidate-input update using retention commit `aa2cf77ca3cebbf9f26ca0f9930d4008eed357a0`. Preserve the old `c0a8f273...` receipt. New authenticated workflow proof positions are core 17 / artifact 18; the historical workflow positions were 16 / 17. Do not forge old proof coordinates.
4. Finish the real pnpm 11.25.0 lock generation and frozen installation. A lock-only operation was started but its completion was not observed. No completed generated lock or frozen-validation PASS is claimed.
5. Run the six emitted owner positives, two owner mutants, G integration cases and misbound-reply mutant on one immutable snapshot. Preserve original failures and complete teardown evidence. Then run the unchanged full hosted native Unix/PostgreSQL/Desktop profile and preceding campaigns on the final candidate source.
6. Publish the complete independently reviewed source to this existing branch and use one G draft PR if no existing one has appeared. Keep accepted upstream adoption and final-source delivery gates explicit. Do not claim completion from queued/skipped workflows or partial diagnostic rows.

The local evidence root is `/workspace/scratch/d8838da6524f`. Key records are `g-independent-source-review.json`, `g-additional-reservation-review.json`, `ef-copycontent-hosted-conformance.json`, `cohort-provisional/live-source-quality.json` and `cohort-provisional/attempt-5/source-quality-before-copy.json`. Prepared candidate input files are under `lmu-g-candidate-inputs`; their native lock validation is unfinished. These paths identify the interrupted executor's files and are not a claim that those unpublished source bytes are present in this Git branch.

Public LMU production files were unchanged. G remains a finite trusted cooperating TEST profile; no hostile-code containment, general supervisor, native-owner restart or production adoption is claimed.
