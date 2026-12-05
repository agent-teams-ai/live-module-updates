# Trusted document process cohorts: source checkpoint, 2026-11-29

## Preparation proof refresh, 2026-12-01

The current private TEST input now binds the joined EF candidate's original
producer evidence. This is a proof-only preparation refresh, not the final
rebind to an accepted EF producer. The joined LMU preparation starts from #24
`318384c2dacfedbd2ca66792a5e0e7a2d83507fe` and incorporates these exact inputs:

| Joined input | Source retained for this preparation |
| --- | --- |
| Main navigation and execution handoff | `1cec6a1b93016d3ae92fe0b2c03764b4e5a770d4` |
| #26 author reproduction and timings | `4d555b3b492be5d28a10119de0bc5850392c1ce9` |
| #27 fixed-content Browser/Desktop J2 | `1094febe951cfdc7adfee4bbdb3a2d0258d47dd5` |
| #28 H1.0 custody and procfs regression | `7551d22ad7ae61026ae4a879c5ac9d4ae24d5d6b` |

These are immutable input coordinates, not a claim that the joined candidate
has passed native qualification. The two merge conflicts preserve both sides:
source coverage includes G's stream ports/use-cases and J2's desktop guest;
the process fixture imports retain G's native-child census and #28's narrow
process-state regression. The original flock/cleanup tests, G publication-order
barrier, H1.0 custody cases and J2 HTTP boundary remain in the joined source.

The ordinary LMU delivery order is #28 → #26 → #27 → #24, with actual resulting-main
verification after each merge. Final #24 acceptance additionally requires
accepted EF #70, then EF #75 and the accepted-source consumer qualification.
This provisional joined campaign does not change either prerequisite.

| Producer observation | Exact evidence |
| --- | --- |
| Joined source and tree | `592344ee15f4483f0f27ba8ed81f1dfb2f19d2f9`; tree `2a6c9dac73cdf8a12b62b6d965ccfd87fb3a4f3f` |
| Original successful push | [Package conformance 46743433913/1](https://github.com/agent-teams-ai/extension-foundation/actions/runs/46743433913/attempts/1); conformance job `142986501665`, collector `142991115294` |
| Reviewed workflow and proof layout | Blob `a9c6465c42652e707c468f3037c7d3ac88d66ad9`; core step 17, node-artifact step 18, already supported by the unchanged receipt helper |
| Collected source-input binding | Both proofs bind `sha256:9d6ce0849468f0825855889d730cd75cbe351e231f690975d58ce5bd48a6d220`; the 146 selected source inputs and both conformance fingerprints were independently reconstructed |
| Downloaded archive | [Artifact 15538369108](https://github.com/agent-teams-ai/extension-foundation/actions/runs/46743433913/artifacts/15538369108), 32,990 bytes; ZIP SHA256 `7d01330a24c4317680806068ebc278ff3fda2d3cfd3f4aca716462cfde4d4a5a` |

Both downloaded package archives were compared byte for byte with the existing
retained inputs; their SHA256 and SHA512 SRI also match. Core remains 11,189 bytes,
SHA256 `69e28e28eb7e134598903cbc09edd637599f69a4681581b2e93d4af388ef6802`.
Node-artifact remains 21,422 bytes, SHA256
`9f86a7464506a5532f5d9df7f54a58339f6d2b98d3bb264fe86c51f44cd70ab9`.
The original archive paths, retention commits, dependency URLs, lockfile, native
tool pins and historical producer packets are unchanged. The preceding
`29ef754e` preparation receipt remains in
[the original #24 source](https://github.com/agent-teams-ai/live-module-updates/blob/318384c2dacfedbd2ca66792a5e0e7a2d83507fe/tests/module/fixtures/ef/package-inputs.json).

Only the active [producer input record](../../tests/module/fixtures/ef/package-inputs.json)
selects the new source/run/artifact coordinates and authentic collected proofs.
The producing push deliberately skips online package-admission; its success
does not establish managed enrollment, a published package or accepted G
adoption. The record's provisional claim and acceptance prerequisites remain
unchanged.

The updated LMU source still requires its own original full native, packed and
repository-admission results. Verify that the retained `ef-operation` and
`postgres-authority` evidence contains this exact producer-input record and
its digest; do not carry the prior 130/130 and 46/46 verdicts to a new head.
After accepted EF #70/#75 delivery, perform the final accepted-source rebind,
repeat the applicable consumer qualification, satisfy ordinary repository
review/protection and verify resulting main. All historical results below
retain their original source and scope.

## Native procfs exit observation correction

Original [native run 46267477361/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46267477361) on source `cf165f4e9292522585ef27f68d4ad7c92303755c` passed the corrected B6 baseline and all six controls in both Node and Chromium, plus all 15 EF cases and both EF controls. **The enclosing native job failed: 129 tests, 128 passed, one failed, zero skipped.** The PostgreSQL campaign stopped in the installed process-loss case when reading `/proc/PID/status` returned `ESRCH`; no complete PG/G result is credited for that run. Headless [46267477312/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46267477312) passed 46/46, and admission passed within its configured scope. The [original failure and repair receipt](evidence/pr24-procfs-exit-repair.json) preserves the stack and exact source/run/artifact identity.

[Linux procfs documentation](https://docs.kernel.org/filesystems/proc.html#process-specific-subdirectories) explains that an already opened descriptor may report `ESRCH` after its process exits. A controlled native Node 24.22.3 witness confirmed this: it opened the live captured child's status, terminated and joined that same original ChildProcess, observed `ESRCH` on the held descriptor and `ENOENT` on a fresh path read, then closed the descriptor. This was actual kernel behavior, without mocks or PID rediscovery.

The correction recognizes only `ENOENT` and `ESRCH` as `gone` in the process-state observer. A companion correction skips a disappeared individual `/proc` entry in the PPid fallback scan. Its global optional-file absence classifier remains `ENOENT`-only; both live-parent identity checks, parent start-time comparison, strict status parsing and all original capture/close/cleanup joins remain unchanged. Permission, assertion, I/O and unknown errors still fail. An absent process observation does not prove original resource or SQL settlement.

Both exact patches received independent source approval. The existing native process-census tests passed 2/2 with zero skips, including the actual PPid fallback. The strict TypeScript 7.0.2 test project and the two changed files' stock typed quality passed: 200 rules, one thread, zero diagnostics. The native witness and these actual checks are retained in the [targeted validation receipt](evidence/pr24-procfs-native-validation.json). This new source still requires its own unchanged full hosted qualification; preceding failures retain their original scope.

## Delayed-publication baseline arrangement correction

Original [native run 46266262501/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46266262501) on source `36306bc1f75a1402207471ceefbd69bd56249d36` passed the corrected Foundation fixture and all 15 EF cases plus both original emitted controls. The selected PostgreSQL/Unix/Desktop campaign again completed 48 positive and ten rejecting rows, including G and all original cleanup. Its [exact-source verification](evidence/pr24-native-36306bc/hosted-native-verification.json) retains these subresults.

**The encompassing native job remained unsuccessful: 129 tests, 127 passed, two failed, zero skipped.** The existing Node B6 baseline rejected at `b6.original-request-custody`; its parent supplied the second failure. The [original failure excerpt](evidence/pr24-native-36306bc/original-two-failures.log) has no individual operation outcomes, and the same oracle labels two assertions. It cannot establish which assertion failed or prove that C published first in that particular run. No Node B6 negative-control result is credited for a campaign that stopped at its baseline. Same-source headless [46266262502/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46266262502) passed 46/46 without skips; admission succeeded within its configured scope.

Source review found an invalid arrangement assumption: starting B before C does not order their asynchronous GM preparations, which include WebCrypto hashing. Both native authorities retain delayed requests in actual publication order. C reaching publication first is therefore a legal schedule even though the old baseline unconditionally requires B's commit and C's rejection. The correction holds C at the existing preparation barrier, starts both operations, observes B's original unknown publication, then releases C before the unchanged observation of two unknown requests and their original resolution. It retains concurrent starts and the same strict publication, receipt-count, call-count and useful-output oracles.

The source patch is independently reviewed. The local executor became unavailable again before a controlled native reproduction, so no local C-first witness or post-patch native PASS is claimed. The corrected source requires its own successful original runs of the unchanged hosted workflows; the two preceding failed runs retain their original verdicts. Public LMU source, native authority semantics, package bytes, mutation oracles and workflow gates are unchanged.

## Original hosted campaign and enclosing gate correction

On exact source `cc3afc41123fa72835238bdaf86ae2908a7c4748`, original [native run 46264685787/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46264685787) executed the selected Unix/PostgreSQL/Desktop profile. Its PostgreSQL campaign completed all 58 rows: 48 positive results and ten correctly rejected defects, including all six G integration cases, its reply-binding control, six native-owner cases and two owner controls. Eight public authority laws used distinct original Node processes. All ten sandboxed Electron 45.5.0 sessions joined their original exits; original Xvfb teardown completed. PostgreSQL 19.0 used the actual Unix socket and required durability settings. All 46 quality inputs and 40 native source identities matched that exact commit. The [scoped provider verification](evidence/pr24-native-cc3afc4/hosted-native-verification.json) retains the source, artifact digest, native identities, cleanup evidence and limits of this result.

**The encompassing native job failed: 129 tests, 126 passed, three failed, zero skipped.** The original [failure excerpts](evidence/pr24-native-cc3afc4/original-three-failures.log) remain failures. The synthetic Foundation fixture omitted two newly governed stream-contract directories. Separately, the EF evaluation-debit mutant found two copies of its required unique source expression; its parent then correctly reported that only one of two native defect controls had executed. The same-source headless [run 46264685802/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46264685802) passed all 46 tests with zero skips; repository admission also succeeded within its existing configured scope.

This correction copies the two governed directories into the disposable fixture and factors the identical evaluation cost into one pure helper used by both evaluation paths. The existing mutation selector, required first native oracle, atomic budget reservation, authority timing, once-only debit and no-refund behavior remain unchanged. Independent source review approved both corrections. Targeted checks passed: feature-module tests 12/12; the complete EF native E2E 18/18, including 15 native cases and both emitted controls at their original exact oracles. Stock typed quality, strict TypeScript 7 and the build passed. See the [fixture repair receipt](evidence/pr24-feature-module-fixture-repair.json) and [EF repair receipt](evidence/pr24-ef-loader-repair.json).

The corrected source requires its own unchanged hosted gates. Earlier failures are not relabelled, and the successful PostgreSQL subcampaign does not substitute for a successful enclosing native job. EF #70 acceptance and post-acceptance source reconciliation/qualification remain prerequisites for accepted dependent adoption; this PR remains a preparation branch.

## Earlier checkpoint before hosted G qualification

The executor recovered and the original workspace survived. Source checkpoint `d026e6fa17f770390411ea9339a129f2fe092200` preserves the recovered G implementation on top of qualified archive retention `aa2cf77ca3cebbf9f26ca0f9930d4008eed357a0` and actual main `4fe978240de0da631cd8f718a45086fb20d7473c`.

**The complete G profile remains under qualification.** This preparation branch now selects the authenticated EF candidate archive and its exact source-bound receipt. Accepted main and the shared EF #70 branch remain unchanged. Post-EF70-acceptance reconciliation and accepted dependent adoption remain separate requirements.

The first authorized launch after an inert stop now retains its original `invalid-state` result without changing phase/resources. Its actual post-recovery observations test passed with eight original entries and complete fixture cleanup; the two changed files passed all 200 stock typed rules. Exact source SHA256: owner `68c0852275d266858c69b0d7a65c262cb2c5705514a21029d24e90b4c08fe48b`, owner-check `bb9d7d932376c742ce1956d43f55c15dc4b9fa092d20dc6a98e22db31deae311`.

The per-acquisition bridge correction is applied and independently approved: `scenario-support.ts` SHA256 `262cf0cbeefcf923335143ef088ac7827db1f98cddb4906863a14f105555ec1c`. Its real HostClient discriminator requires B's complete native stop while A remains charged and physically stopped. This preparation includes that scenario; full execution is recorded separately.

The actual pnpm 11.25.0 frozen installation passed all 267 supply-chain entries. All 27 installed node-artifact files match the authenticated archive byte for byte. Current and historical receipt layouts passed, while an unknown workflow and incorrect proof position were rejected. The old active receipt is preserved in its original `c0a8f273...` directory. See the [native input validation](g-resume-inputs/native-input-validation.json) and [independent source review](g-resume-inputs/independent-final-source-review.json).

A fresh isolated source copy with a physical consumer-local dependency store passed the complete `check:fast`: compiler floor, FMS, topology, coverage scope and all four strict Stack compiler projects. Full Foundation checks then passed with zero diagnostics, including source dependencies, source coverage, suppression governance, DEV_ONLY and REGISTRY. The original shared worktree's linked dependency layout had correctly failed the coverage containment rule; no policy was relaxed to pass it. The exact source census and original logs are retained in [the final source gate receipt](g-resume-inputs/final-source-gate/validation.json).

Diagnostic snapshot 6 passed all six emitted native-owner scenarios and both required emitted controls, with native teardown complete. Its first G integration scenario then exposed a test-precondition error: an already used generation was rejected before the intended attempt-capacity boundary. The scenario now uses fresh D/E generations; production refusal precedence was preserved. The later G diagnostic passed all six integration scenarios and the emitted misbound-reply control. It reused the exact unchanged emitted runtime/library/native sources after hash verification, with fresh isolated PostgreSQL, registry and original process owners. Every cleanup field, including the temporary fixture, completed. Its original result SHA256 is `47e91b37dac964d4ca6f327430980fe83e758f6bd7502b7a11076bc11aaf82c3`; [snapshot 6](evidence/g-native-diagnostic-6.json) and [snapshot 7](evidence/g-native-diagnostic-7.json) retain their separate original verdicts and provenance. The unchanged hosted Unix/PostgreSQL/Desktop profile remains a separate required result.

The original pre-outage [46-file source-quality census](evidence/g-source-quality-before-restoration-20261129.json) and failed diagnostic evidence retain their exact old scope. They are not relabelled as a qualification of later source edits. The private TCP diagnostic is not a substitute for the selected hosted native profile.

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
