## Qualification design: independent-domain count, readiness and retained state

**Draft scope, 2026-12-11.** This section proposes LMU-owned fixture work against source `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`; none of the new cases below has been implemented or executed by this research pass. The research used `/tmp/lmu-scale-20261211`, whose tracked worktree was clean. Runtime and Custody Keeper remain paused, including new integration or renewal tests in those projects. EF/plugin and GM mechanism implementation remains with their existing owners. This tranche changes the existing LMU consumer/native fixtures and their evidence only, except for separately approved LMU API work in the main plan.

### Keep three scale axes separate

| Axis | What is counted | What the proposed evidence can establish |
| --- | --- | --- |
| Independent activation domains | 100 or 500 simultaneous LMU runtimes, each with its own canonical authority/state and native generation files | Correct isolated admission, overlap, original outcomes and exact cleanup under a bounded many-domain workload |
| Members of one coherent closure | Actual modules selected by one GM composition and replaced as one LMU generation | A different composition/closure question; 500 domain instances do not establish a 500-member GM graph |
| Original-attempt history | Accepted attempts retained within one domain/session, including unsuccessful attempts | A different cumulative-history question; the separate proposed 64/128/256/512 cases must name their own budgets, identities and lifetime |

Do not multiply these counts into a single “modules supported” figure. Every domain below may reuse the same installed LMU implementation and the same small document capability, while its authority, canonical document, generation instances and native resources remain distinct. No 100/500-process, cross-host, fleet, durable-recovery or production-SLO claim follows.

### Reuse the existing native workload and installed harness

The starting owner is [`tests/module/adoption-workload.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/adoption-workload.ts). It already has:

- One `createNodeAuthority(id)` and document state per Host.
- A `fileOwner` that acquires a real file with `openSync(..., "wx+")`, and an independent `observeNativeFile` witness using descriptor, device and inode.
- Exact-instance native use/close, held and nested calls, publication/adoption observation, cleanup debt and explicit retry.
- An existing two-domain isolation scenario, finite churn/history controls, raw latency samples and truthful teardown evidence.

The native witness already has a rejecting control in [`adoption-workload.test.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/adoption-workload.test.ts): another inode must not satisfy an old ownership observation. Reuse it; do not introduce a second resource tracker or infer release from counters alone.

The existing [`packed-consumer.test.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/packed-consumer.test.ts) stages the workload, native authority and Host contract, relinks their deliberate public imports to the installed package, compiles against its declarations, verifies the implementation inventory, and retains the JSON report before checking its outcome. Extend this same route. A small extraction of the current private Host/file helpers is acceptable if needed to keep the fixture readable; update the explicit staged-source inventory and preserve the existing single-domain workload. Do not copy those helpers into a parallel harness or add a package/runtime dependency.

Keep the ordinary ES-only consumer compilation separate from this deliberately Node-native fixture. Use the accepted exact Node 24.22.3 and 26.12.1 inputs, the supported compiler, an immutable current candidate archive, and the unchanged retained archive where the existing harness already compares it. The retained run is historical-artifact compatibility evidence, not a newly produced retained archive. Unsupported archive/API combinations must be recorded explicitly rather than silently skipped or relabeled.

### Proposed count-bounded profile

The initial merge gate runs **one 100-domain case and one 500-domain case per selected runtime/archive combination** in the existing installed harness. Retain the existing single-domain pilot and three measured repetitions unchanged. The new domain cases establish semantics and record timings; they do not initially impose a latency ratio or claim statistical performance superiority. Repeated matched performance experiments can be selected separately if a later claim requires them.

| Parameter | Proposed selection |
| --- | --- |
| Simultaneously live domains, `N` | 100; 500 |
| Targeted cohort, `M` | `N / 5`: 20; 100 |
| Held-A cohort, `H` | `N / 10`: 10; 50 |
| Special domains, distinct from held-A | One refusal domain R, one unknown-publication domain U, one cleanup-debt domain D, one early-teardown domain T |
| Healthy churn cohort | Remaining targeted domains: `M - H - 4`, therefore 6; 46 |
| Domains kept on original A | At least `N - M`: 80; 400; one also witnesses a deliberate wrong-domain request |
| Churn | Initial A → B in the eligible targeted cohort; then four additional distinct generations per healthy churn domain |
| Update/control concurrency | At most 8 domains in one update wave |
| Useful-read concurrency | At most 16 total; no more than one ordinary read per domain at a time |
| Per-domain limits | Reuse `{ maxAttempts: 16, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 8 }` |
| Authority receipt capacity | Existing finite Node authority's 32 receipts per domain |
| Native resources | One file per active/retained generation plus one independently owned foreign sentinel file |

Use deterministic distinct domain IDs and document strings, incorporating cardinality, run identity and domain index. Each successful Host creation must occur under the existing caller-owned initial cleanup path, and every completed Host must be added immediately to the teardown inventory. Construction concurrency is bounded; avoid a `Promise.all` over 500 acquisitions that loses ownership after the first rejection.

Before acquisition, record the actual runtime, archive/lock/source identities, OS, CPU, memory and process descriptor limit where the selected platform exposes it. Reserve enough descriptor headroom for the fixture envelope, runner and foreign sentinel. An environment unable to allocate the selected profile is a **setup failure**, not a semantic pass or an automatic reduction from 500 to a smaller count. Do not raise process/system limits or reduce ordinary budgets silently.

### Independent ownership witnesses

For every acquired generation, record `(domainId, generationId, descriptor, device, inode, path)`. At barrier checkpoints, observe the live identities with the existing kernel witness. Assert distinct canonical authority objects and domain IDs, distinct active native identities, and separate per-domain directories. Descriptor numbers may be reused after close; the device/inode witness must continue to reject the original identity after reuse.

Keep an independent expected-state table in the scenario: initial strings, authorized state changes, expected heads and expected outcomes. Do not obtain expected query text by invoking the renderer or by treating the authority under test as the oracle. Use exact returned generation/document values to detect accidental cross-domain routing.

At every controlled plateau, compare the native live-file census with registered/retained generations and the explicit owner inventory. Report acquired counts as history and live counts as current ownership; they are different measures. Sample RSS/heap at fixed plateaus and retain the raw values. Neither a flat RSS sample nor a zero final fixture-file count proves absence of all process leaks.

### Exact scenario order and acceptance

1. **Construct all N domains and establish useful baseline.** Each receives a unique Host document through its actual receiver. Every domain returns its expected A report and uses its own FD. Observe exactly N live generation files plus the foreign sentinel. This is a simultaneous-domain census, not a loop that creates and destroys one runtime N times.

2. **Hold H original A operations.** Use the existing barriers; include a bound nested invocation in the held pattern. Start B in these domains, observe committed publication and useful B before releasing A, and keep the original A completions pending. Each held domain owns both exact A and B files. Existing per-domain retention limits remain unchanged; one deliberate next-update request in a held domain must refuse `retention-capacity` without acquisition. Its siblings continue useful work.

3. **Inject R's two local refusals.** First, incompatible contract revision 2 must refuse before evaluation/acquisition. Second, reuse the actual `beforeMutation` grant/basis change to produce an authority rejection after preparation. Restore the authorized grant through the owner after that attempt. R must remain useful on A; the rejected candidate's exact file closes; other domains' heads, useful values and native owners remain unchanged. These use existing refusal mechanisms; the new evidence is their isolation while hundreds of other domains are live.

4. **Make U's original publication unknown.** Select the existing `lost-ack` mode: the actual authority commits B and stores its original receipt, then loses the acknowledgement. Verify a fresh useful B result while the update reports `unknown`, with predecessor custody retained and exactly one original publish call. Do not reconcile it yet. An observed head is not a terminal attempt result. Preserve U while ordinary work and churn complete elsewhere.

5. **Retain D's actual cleanup debt.** Add A to D's existing debt control and publish B. The original completion must contain an honestly settled incomplete cleanup report, with A's real FD still live. A further update refuses the retention limit locally. D's B and unrelated domains continue serving. Do not invent process death, timeout cleanup or a new debt framework.

6. **Close only T.** Its original close must complete, its original FD must cease matching, and fresh invocation must refuse admission. All other domains remain reachable. The foreign sentinel remains open and unmodified. T stays closed for the remaining stress phase.

7. **Run four controlled churn rounds in the healthy churn cohort.** Give each transition a fresh generation and attempt ID. Await each domain's own original completion before its next transition. After every round, run a useful sweep across all N−1 serving domains, using the independent expected-state table. Keep H's A calls held, U unresolved and D's debt present throughout these rounds. The 80/400 unaffected A domains must have zero unexpected refusals/failures, no head change, no document mutation and their exact original files still live.

8. **Reject a cross-domain publication.** Submit one actual foreign request from a targeted domain to the designated untouched authority. It must return `wrong-domain`, preserve that domain's head/document/native owner, and remain usable. Record the deliberately added rejected receipt; do not claim that every metadata field in this sentinel was unchanged.

9. **Resolve the original obligations through their owners.** Reconcile U's exact attempt and verify one publish call, its original receipt and correct retirement. Clear D's selected debt flag and call the existing explicit cleanup retry; latest cleanup may succeed, but the original completion and original incomplete report must remain unchanged. Release H's A barriers; each root and bound nested continuation must finish through original A, after which its exact file closes and B remains useful.

10. **Teardown in two cohorts.** Close one deterministic half of remaining domains. Complete useful sweeps through the survivors and observe the sentinel. Then close the rest with bounded concurrency. Every original Host must reach current `ownershipReleased: true`; every recorded generation identity must fail its live witness. Close the separately owned foreign sentinel last. Remove the temporary tree only after all actual owners are discharged.

With T closed and every held/unknown/debt plateau established, the expected live generation-file count is `N - 1 + H + 2`: **111 for N=100 and 551 for N=500**, plus the foreign sentinel. Normal churn may transiently add at most one candidate per concurrent update. The configured acquisition envelope is therefore bounded by `N + H + 2 + 8` generation files, plus the sentinel; report actual plateau observations and acquisition events without pretending sampled RSS is an exact peak.

Each healthy churn domain uses five accepted attempts; each held/U/D domain uses one; R uses two; other domains use none. Thus this profile deliberately stays far below 16 attempts in any domain. Accepted-attempt totals are 44 and 284 respectively, excluding start refusals; they must not be reported as 44/284 attempts in one domain or as proof of history scaling. The foreign rejected authority request is reported separately because it is not an LMU `startUpdate` attempt in its receiving domain.

### Failure and teardown discipline

The scale driver must retain every original handle and the original failure. In `finally`, release all finite barriers, clear only the explicitly injected debt, settle the fixture authority's pending originals through its existing control when present, and reconcile unknown handles before awaiting a close that depends on them. Cleanup must use `Promise.allSettled`/bounded equivalents so one failed close does not abandon the other 499 owners.

Dispose an authority only after its runtime has discharged ownership. Preserve the original failure even if recovery later succeeds. Retain directories, unmatched native identities, unresolved original requests and cleanup errors if any owner remains; deleting evidence or force-closing borrowed FDs would manufacture success. An outer runner timeout is a failed/hung test, not physical-stop or cleanup evidence. This adds no Runtime/Keeper stop/renewal integration.

Reuse the existing native-identity rejecting control. A small scale-oracle control may additionally route one domain's query to a different real domain and require the exact domain/value oracle to reject; keep it at small cardinality and label it an intentional fixture defect, not a new many-domain result. Do not run the complete 500-domain workload repeatedly merely to demonstrate that an already proved single-owner invariant exists.

### Report shape and acceptance gate

Extend the existing installed workload receipt with a versioned `domainScale` section containing:

- Exact N/M/H, concurrency, per-domain limits, run seed, input source/archives/locks/runtime/compiler and environment/setup observations.
- Per-domain ID, expected/observed final generation, attempt and receipt counts, useful-call attempts/successes/refusals/failures, original handle outcomes and fault role.
- Every acquired native identity, live plateaus, final witness results and ownership-release facts; retain the foreign sentinel separately.
- Explicit events for B useful before original A release, original publication reconciliation, original/latest debt, early T close and sibling use after partial teardown.
- Raw phase/call timings and fixed-point memory observations, clearly separated from correctness assertions.
- Original failure, cleanup failures, remaining owner paths and unresolved requests on failure.

PASS requires every selected domain and fault case to run, all planned useful results and refusals to match, no unexpected sibling failures, and complete native teardown. Do not manufacture a green result by averaging successful domains, omitting the slowest domain, reducing N, treating an unexecuted case as passed, or hiding a failing original observation behind later recovery. The existing packed-consumer runner must save the raw report before asserting its outcome.

### Bounded readiness case: reuse the preparation owner

LMU already awaits `custody.prepare()` before installing/publishing, and source already tests failed/late native acquisition and held preparation during shutdown. The missing narrow scenario is positive useful A service while B's mandatory readiness work is still outstanding **without closing the runtime**. Extend the existing native workload/owned-runtime fixture; do not add public `ready`, `start` or health lifecycle hooks.

Select one concrete mandatory initialization for the document capability, such as loading a small generation-owned rendering/index input from its already-owned native file. Gate that step deterministically after acquisition. Before release: A must complete a useful request, B has captured custody, publication calls remain zero, and B cannot be reported ready merely because an entry object exists. After release: the prepared data must determine the first useful B result, which is checked against a handwritten expected report. A deliberately premature `prepare` return must fail that useful-result oracle. Reuse existing failed-preparation/late-close cases for custody rather than copying them into new names. Keep this case small; it need not be repeated in every one of 500 domains.

Sources: [`update-operation.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/update-operation.ts), [`owned-runtime-discriminator.test.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/owned-runtime-discriminator.test.ts), and [`generation-owner.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/hosts/generation-owner.ts), which already gates after actual GM construction under Resources custody.

### Selected retained-state evolution case, only for the identified gap

Existing cases already prove Host-state survival, stale-generation/grant/revision fences, schema incompatibility, changed preparation basis and retained generation affinity. Do not rebrand those as a migration suite. The inspected Node authority admits writes only for `schema/1`; no actual compatible state-format expansion with an old reader retained was found in the inspected workload/composed sources.

If this tranche accepts one state-evolution example, select **one additive Host-owned document change**: retain the canonical `text` and `revision` fields and add a derived line-count field used by B. A's declared reader contract ignores the new field. The migration is an explicit Host action against an expected revision and live authorization, performed atomically in the same canonical state owner; it is not performed by candidate evaluation or by LMU. No per-generation copy becomes a second authority.

The case holds A, performs the authorized additive transformation, confirms that A still reads the preserved text through its declared projection, then prepares/publishes B and checks a useful line-count report before releasing A. After publication, A's attempted protected write must receive the current receiver's stale-generation refusal; A's later read/completion keeps old code behavior while observing the state permitted by its contract. Exact A cleanup must preserve the canonical transformed record and B's owner. A candidate requiring removal of A's still-required `text` field must refuse before acquisition under the selected compatibility policy.

Keep the expected record literal, including Unicode/newline text and revision, outside implementation. Record exactly one accepted Host migration action and unchanged fields. Reuse the existing actual state owner and receiver checks, adding only this selected TEST record/projection if needed; do not create a generic migration registry, journal, rollback engine, or persistent-authority substitute. This is an in-process compatible expansion example, not crash-durable migration, mixed-version arbitrary writes, transactional rollback, or permission for retained A to write after B becomes current. If extending the shared test authority would disturb unrelated profiles, place the selected case in the existing native consumer with a narrowly typed owner extension and unchanged defaults; do not force it into the 100/500 loops.

### Hundreds of members in one GM closure: expressly excluded from this tranche

There is a legitimate public route: the existing [`closure.root.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/src/composition/closure.root.ts) uses `assemblyFor().prepare` over the selected Document/Format/Export/Summary composition, while [`closure-conformance.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/hosts/closure-conformance.ts) uses public `entriesOf`, wiring checks, smoke, isolation and actual native execution. The installed staging route preserves exact source inventories and declared public packages.

However, the present useful closure is small. Instantiating 500 independent runtimes is not a 500-member closure. Adding 500 no-op declarations, widening all types to `any`, using internal resolver APIs, or checking a fabricated plan would be a misleading substitute. Generating hundreds of typed source modules plus a fan-in root would primarily qualify GM graph construction and compiler/source tooling, not a missing LMU mechanism; it needs a selected useful graph and the GM owner's acceptance.

Therefore record **“100/500 independent domains qualified; hundreds-member coherent GM closure unexecuted and excluded.”** Keep the existing real composed-closure and two-domain cases in their current required route. If a later product actually needs a large coherent report/feature closure, select its public typed composition, actual root result, held old closure/new closure overlap and exact owner disposal then; add no fake graph to meet a number in this plan.

### OpenClaw comparison: narrow useful mechanisms and counterevidence

The comparison source is fresh pinned OpenClaw `396d1eb4c0e46639fe9b3b4a3c84ab07ace01590`. This research read source/docs; it did not execute OpenClaw or a matched competitor workload.

| Source-backed observation | Consequence for the proposed acceptance |
| --- | --- |
| Both generations must opt in to overlap, with explicit exclusions for shared/exclusive surfaces in [`server-plugin-reload-cleanup.ts`](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/server-plugin-reload-cleanup.ts#L437-L486). | Distinct domain and resource ownership must be observed, not inferred from a successor flag. LMU's unaffected-domain evidence is not uniquely competitive. |
| [Generation-overlap documentation](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/docs/plugins/manifest.md#L219-L246) requires shared data to remain compatible across separately loaded generations. | The selected additive state example is a concrete compatibility witness; it is not proof of universal migration. |
| The [config reloader](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/config-reload.ts#L1335-L1382) joins actual preparation/reconciliation before readiness. | Verify useful A while required B preparation is pending and useful B after that boundary; do not invent a second readiness API. |
| [HTTP handoff ownership](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/plugins/http-registry.ts#L25-L123) retains routes, and the [actual response](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/plugins/http-route-owner.ts#L38-L43) is `503` with `Retry-After: 1`. | A refusal is not delivery acknowledgement. This scale fixture does not qualify continuous ingress or add paused Runtime renewal work. |
| [Lifecycle error projection](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/plugins/lifecycle.ts) preserves committed application facts, and [candidate handling](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/config-reload-candidates.ts#L146-L178) distinguishes carried intent from superseded writes. | Preserve original unknown/debt outcomes at scale; do not claim that publication/completion distinctions are absent from OpenClaw. |
| [Safe-step handover](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/docs/plugins/sdk-runtime.md#L464-L514) exists under an explicit contract. | Do not describe OpenClaw as restart-only, or present this finite pin/drain fixture as model-step handover qualification. |

The potential narrow benefit is an installed, portable LMU operation with demonstrably bounded and isolated owner behavior under the selected many-domain count. A source comparison does not establish a latency, reliability, usability or scale victory over OpenClaw. There is no subjective numerical competitor score in this acceptance.

### Incremental estimates and delivery boundaries

| Work | Estimated handwritten fixture/adapter LOC | Additional test/control LOC | LMU production mechanism changes |
| --- | ---: | ---: | --- |
| Reuse/extract workload Host helpers, many-domain scenario and report | 220–360 | 50–90 including installed-harness/schema assertions | None |
| Positive required-readiness scenario and premature-return control | 40–80 | 50–90 | None |
| Optional selected additive state example in actual Host owner | 60–120 | 100–180 | None |
| Hundreds-member GM closure | Excluded; no speculative implementation budget | Excluded | None |

Estimates cover the bounded additions and retained evidence, not new framework infrastructure or the existing full delivery gates. The independent-domain work is approximately 270–450 added fixture/test LOC; readiness adds approximately 90–170; the selected state example adds approximately 160–300 only if accepted. Final source shape should follow existing module/profile limits, and a small helper extraction should replace duplication rather than hide total complexity.

Implement and review the ordinary native owner work first; run the smallest installed profile to resolve setup/semantic defects, retain failures, then execute the selected 100/500 matrix and existing affected gates. Keep the separate history experiment independent. No new Runtime/Keeper integration, no public resource/migration framework, no generic plugin SDK and no source/API claim about a 500-member coherent closure are part of this fragment.
