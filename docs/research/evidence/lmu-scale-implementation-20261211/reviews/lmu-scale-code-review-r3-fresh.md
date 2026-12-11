# LMU scale and continuity implementation — fresh independent review R3

Date: 2026-12-11. Reviewer: `/root/lmu_fresh_final_review`.

**Verdict: 0 remaining P1 / 0 remaining P2 findings in the reviewed implementation.** The small production changes implement the selected observation and history contracts without adding another authority or lifecycle owner. The selected native and installed qualification drivers preserve the distinction between original results, current knowledge, useful work and actual resource custody. The documented delivery remains incomplete until the final source/main checks and immutable 0.2 artifact/tutorial steps are performed.

This is a fresh independent source review. I authored none of the implementation, tests, plan or prior corrections. I did not edit the repository, run a new test campaign, mutate Git/PR state, or provide GitHub `APPROVED`. The verdict applies to the exact source below, not future evidence commits or unreviewed retention/tutorial changes.

## 1. Exact inputs and review scope

- Source: **`48ed7704ae9e1a35837e544b4ba71ccb5df1f905`**.
- Comparison baseline: **`43c03c7a66776b80e0348d4fe7b51032e8b97a8c`**.
- Repository: `/tmp/lmu-scale-20261211`.
- Immutable review copies: `/tmp/lmu-scale-code-review-r3-fresh-inputs/`.
- Repository input manifest: `manifest.json`, SHA-256 **`b2026e7090089f332d10b26a56005761f161776d9e5e1fa9ed823eb1ab56cf5a`**. All 47 copied repository files were independently byte-compared with the frozen Git objects after review.
- Prior review/validation record manifest: `supplemental-manifest.json`, SHA-256 **`7c1156aef2b9b5cf00e258335eed9cf279e4f630b0eadd2987c16a96598cbc13`**.
- Organization quality-standard snapshot provenance: `external-manifest.json`, SHA-256 **`47cda5ed41df1b0f407b4e4c7897852b7e18f03255ad279fa61ff57bf912bfd9`**. Relevant organization live-update-first, source-quality, scope and evidence rules were consulted through the official GitHub route; this external snapshot is not an LMU commit member.

The review covers all three changed production files, changed feature tests and their relevant unchanged lifetime/invocation/normalization context, the shared native owner, S3/W5/S4 drivers, installed current/legacy gates, public usage and entry routes, package identity, and the plan's scope/acceptance/delivery joins. Supporting unchanged files were consulted for the relevant contracts; their inclusion is not a claim to have newly audited every earlier profile in the repository. Prior R2 reports and their record indexes were read for attribution; their executions are not my executions.

Applicable authority remains `AGENTS.md`, source ownership, ADR-0001, the LMU-only continuation and the existing usage contracts. The actual ADR-0005 quiescent-renewal section supports the plan's future-boundary statement. Runtime/Custody Keeper development, including new TEST integration, remains paused until the literal owner instruction “ГО”. No plugin/EF/GM/product implementation or public registry release is admitted by this review.

## 2. Production correctness

### S1: remove the redundant inner history scan

`operation-state.ts` moves the existing `candidateSlot` field to the existing `Owner` base. `update-operation.ts` initializes the initial owner's flag to false and clears the exact owner's flag only after its existing control returns `forgotten`. The previous search for that same object in the attempt map is removed from `forget` and its callers.

The owner and attempt maps, generation identities, original handles, cleanup snapshots and receipts remain retained. Candidate and retirement admission still use their original conditions. Incomplete cleanup, pending preparation/publication and retained work are not converted into forgotten custody. The change removes the demonstrated nested scan; it does not make the entire runtime constant-time or change finite-history semantics. The maintained history driver checks all four selected limits, every original replay before/after close, refusal before acquisition, current useful work at capacity and exactly-once owner release.

### S2: observe the first actual publication fact

The one-shot resolver is allocated before exposing the frozen handle. The actual settlement points match the public contract:

| Path | First observation | Preserved boundary |
| --- | --- | --- |
| Definitive failed baseline/planning/preparation without publication | `not-requested` | Final decision is established; candidate cleanup may still be pending or incomplete. |
| Accepted normalized committed/rejected/refused result | That normalized publication object | Request/receipt binding remains validated by the existing copy functions. |
| Actual unknown result, call failure or malformed/unbound result | Normalized `unknown` | Possible publication and original custody are retained. |
| Initial send state or preparation state | No settlement | Assigning the initial `unknown`/`not-requested` cannot manufacture a response. |
| Explicit lookup overtaking publish | Its actual normalized observation | Original publish remains an independently owned live call. |
| Later response, explicit recovery or successor | Original first result stays fixed | Current state and observation issues remain separately inspectable. |

Known result settlement precedes avoidable adoption/retirement callbacks, while the Promise's continuations do not run synchronously inside the resolver. Same-payload replay returns the original handle and Promise. The field initiates no publication, lookup, retry, cancellation or cleanup. The unchanged `publicationResponsePending`/`reconcileFlight` accounting still guards actual authority calls, and shutdown still waits for those actual calls even when logical outcome is known.

I checked the focused tests plus additions to existing operation, budget, ownership, recovery, shutdown and native overlap cases. They cover real held preparation, held publication, explicit unknown, lost acknowledgement, unbound publish/lookup receipts, rejection/refusal before delayed cleanup, original replay, superseded B, adoption failure and both authority-flight orders. The tests and docs do not treat the new field as proof of current head, useful adoption or actual release.

## 3. Installed consumer and old-artifact boundary

The shared `consumer-contract.ts` scenario remains compatible with actual 0.1 declarations. Its optional TEST-only wait callback changes only the held A→B observation seam. The default retains the old notification recipe; the supplied path uses the raw existing authority. `publication-contract.ts` directly awaits the required new property and verifies that this wait ran exactly once. There is no optional property detection, cast or fallback that could conceal missing API support.

`packed-consumer.test.ts` stages public-entry imports into separate artifact-only installations, checks lock integrity and member bytes, and asserts that TypeScript consumes installed declarations and only the explicit consumer implementation sources. Ordinary declarations remain strict ES-only; Node-native workload compilation remains a distinct route. The new property probe requires precisely the old declaration's TS2339 after the old ordinary baseline has succeeded. Both compiled and native current-API executions must reproduce the same useful result. Existing variance, private-import and optional-peer checks remain present.

The independent-pin case retains identical shared scenario bytes in both consumers. Only A changes its ordinary installed dependency after its coordinator closes; B's accepted lock, installed bytes and useful result remain unchanged. This is honest independent package-upgrade evidence, separate from application-generation replacement.

The root package remains private and becomes 0.2.0. The composed TEST manifest's LMU dependency now matches that providing package; other owner pins are not changed. New `UpdateHandle` structural implementations may require the required field, which the plan explicitly records. No mandatory platform or organization runtime dependency is added to the ordinary public entry.

## 4. Qualification drivers and independent oracles

### S3 scale and finite history are separate claims

The driver creates 100/500 independent canonical authorities, document states and native owner inventories under bounded construction/update/read waves. The expected useful strings and revisions are specified independently of renderer output or authority reads. Exact descriptor/device/inode observations distinguish live original resources from descriptor reuse. The small wrong-domain oracle test invokes two real native Hosts and rejects the other domain's otherwise valid response.

The selected arithmetic is consistent: 10/50 held domains, 6/46 healthy churn domains with five accepted transitions each, 44/284 total accepted attempts, and the expected 111/551 live-generation plateau after the separate teardown domain closes. The acquired generation counts are 143/783. These are domain totals; no driver presents them as one runtime's history depth. H=64/128/256/512 is tested by the separate finite-history workload.

Held A roots and their nested continuations remain bound to A while B is useful. Unknown U remains unreconciled during sibling churn and publishes only once. D preserves its original incomplete cleanup report after explicit retry. Compatibility and retention refusals happen before extra acquisition. Half teardown is followed by useful survivor work. The foreign native sentinel stays distinct and survives generation cleanup. A profile that cannot obtain configured descriptor headroom fails setup instead of reducing N or modifying the limits.

### S4 readiness and compatible retained reads

Readiness gates actual generation-owned file initialization. The positive case obtains useful A while preparation is pending with zero publication calls, then uses the initialized B data. The deliberate premature-return case is rejected by the useful-result oracle, after which the original finite gate is released for cleanup. The entered-gate wait also observes final no-publication if acquisition fails before initialization begins.

The additive state case uses the same canonical Node authority record and existing generation/grant/revision fences. Rejected stale-revision and revoked-grant expansions preserve the record. One accepted expansion advances revision/basis and stores the line count. Handwritten Unicode/newline expectations qualify that result and C's later recomputation. A remains held through useful B and C, B retires, incompatible field removal refuses before acquisition, and A's bound nested read still follows its old projection while its stale effect refuses. This demonstrates the selected in-process additive policy; it does not claim durable migration, arbitrary old writes or a large coherent GM graph.

## 5. Review corrections and remaining diagnostic limits

The earlier material correction paths are present in the frozen implementation:

- The focused first-publication tests preserve both the primary and cleanup failures through their small local helper.
- The installed history runner formats bounded AggregateError members and causes instead of keeping only an outer stack, without adding Node ambient requirements to the portable history source.
- Every fallible post-open initialization step is inside the shared original-descriptor cleanup boundary. Compound initialization/close failure retains both original errors and unresolved descriptor/path metadata.
- Candidate preparation remembers that compound failure when no owner was returned and reports incomplete custody. S3, W5 and S4 retain these unregistered acquisitions separately from exact registered native witnesses; empty returned-owner inventories no longer imply release.
- S3/W5 authority disposal requires logical release, no unresolved acquisition and absent exact native witnesses. S4 has the corresponding conservative complete-inventory predicate and catches final authority/path actions in the original case report.
- The W5 held-B wait observes unsuccessful original completion as well as useful adoption. It still compiles against 0.1 and cannot strand the compound-failure control before finalization.
- Installed workload reports are saved before asserting their outcome, so failed rows are not silently relabeled as passed after explicit cleanup.

The parent's additional directory-removal attention point was checked. S3 and W5 both mark removal failure as failed and preserve its cleanup error. S3 also returns all exact file paths in its final identity inventories. W5 sets `retainedResourceEvidence` for unresolved custody, not for a removal-only failure after native release; the selected real filesystem error remains in `cleanupFailures`. A separately structured removal-only directory field could make diagnostics more uniform, but the current path does not fabricate a pass, lose the primary failure, or falsely release a native owner. I did not establish a P1/P2 requiring a new correction or a broader fault framework from this asymmetry.

This review does not claim exhaustive resilience to arbitrary failures of every test diagnostic function, nor safe unlimited serialization of foreign error graphs. The selected controls remain bounded and purpose-specific.

## 6. Practical contracts, scope and delivery

README, the tutorial and agent reference expose three practical entry routes: add a module to an existing qualified Host, build the first Host, or add an independent domain using that Host. They preserve one owner of state, publication, generation lifetime and composition. The public usage contract explains all first-publication outcomes and directs original recovery through the existing runbooks; it does not make every module reconstruct a coordinator.

The plan consistently separates independent domains from members of a coherent closure and from history depth. It expressly excludes hundreds-member GM closure qualification, unlimited history, continuous coordinator handoff, public npm release and product admission. The retained tutorial still names its actual 0.1 archive and compatible example pin and warns that it cannot provide the 0.2 field. README labels older qualification as historical. The single ledger leaves final retention/tutorial publication unfinished instead of treating source version or an earlier CI checkpoint as the delivery result.

The OpenClaw comparison is explicitly pinned source research with no matched executed benchmark or invented superiority score. This R3 implementation review did not newly execute or re-audit that competitor. The independent human author trial remains separate; machine or agent reproduction is not represented as human DX acceptance.

## 7. Validation attribution and handoff

I executed only read-only source/diff inspection, exact-input copying/hash verification, and creation of this review artifact. I did not rerun the already-owned broad qualification. The prior R2 semantic, DX and author reports are retained with their own scopes and exclusions, and the correction packet summaries distinguish intentional failed workload reports from passing probes. Those reports do not substitute for root's current exact-head CI verification.

The source review is complete with **0 P1 / 0 P2**. The root workflow must still establish the concrete delivery facts: final applicable source checks, reviewed expected-head merge, successful resulting-main checks, preservation of original successful-producer 0.2 archive bytes/provenance, the separately pinned published tutorial installation, and checks/review of any retention or documentation successor. The old 0.1 archives must remain byte-identical. This report makes no claim that those later actions have already happened and gives no approval to future source changes by implication.
