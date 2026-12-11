---
id: docs.reference.lmu-scale-and-continuity-plan
type: reference
status: active
owner: live-module-updates/maintainers
summary: Bounded plan for large-scale LMU adoption, publication observation, finite history cost and cross-project qualification.
---

# LMU scale and continuity plan

## 1. Outcome, authority and current status

This is the single execution and review plan for the owner's next LMU-only
increment: make repeated live replacement practical for projects with hundreds
of independently owned modules, close demonstrated contract/DX gaps, retain the
small portable mechanism, and deliver tested code through reviewed PRs to main.
The owner requested a Draft PR, detailed planning, repeated independent review,
implementation, E2E qualification, corrections and merge. This document does not
turn a proposal or a local experiment into a completed qualification.

Baseline: `43c03c7a66776b80e0348d4fe7b51032e8b97a8c` (PR #64). That main has
139/139 native tests on each exact Node 24.22.3 and 26.12.1, plus its Docs,
source, admission and installed-package gates. PR #63 delivered the bounded
W0–W8 adoption tranche; PR #64 clarified usage/authoring contracts. Their evidence
remains historical and immutable. Neither qualifies the new API or scale cases.

Current execution status: research, three planning review rounds and three
implementation review rounds are complete. S1–S5 source and fixture changes are
implemented. Reviewed source, final evidence head and resulting main passed
159/159 native tests on each exact runtime, with no remaining P1/P2. PR #65 and
the original-archive retention PR #66 are merged and their resulting main checks
passed. The final retained-current consumer/tutorial, independent reviews and
fresh published installation are recorded in section 11.7. This committed record
binds the pre-merge inputs; the final delivery receipt on its associated PR
records the subsequent exact-head checks, actual merge and resulting-main result.
Update the ledger with actual commit/run inputs rather than predicting them.
Do not create a second status spreadsheet, issue tracker or mutable rule copy.

Current authority is [AGENTS](../../AGENTS.md), the
[LMU-only continuation](../plans/competitive-extension-implementation-plan.md#lmu-only-continuation--2026-12-11),
[ADR-0001](../decisions/0001-cooperative-update-profile.md),
[usage contracts](../architecture/cooperative-operation-usage.md),
[source ownership](../architecture/source-ownership.md), and the
[maintained authoring reference](../architecture/agent-module-reference.md).
Accepted ADRs and sealed evidence are not edited to retroactively claim a new
contract. New implementation remains one FMS feature with one operation owner.

## 2. Exact scope and ownership

| Item | Decision for this increment | Owner / constraint |
| --- | --- | --- |
| Repeated historical-owner scans | Remove the demonstrated inner scan; preserve every historical identity, handle and receipt | LMU private operation state |
| Observing first publication outcome | Add one passive `UpdateHandle.firstPublication` Promise using the existing `PublicationState` union | LMU owns observation of its existing owner calls |
| Many independent domains | Qualify 100 and 500 bounded domains through installed package and actual native FD ownership | TEST orchestration; each domain keeps its own authority, state and budgets |
| Long finite history | Qualify 64/128/256/512 retained attempts and refusal at capacity while useful invocation continues | Existing runtime limits and replay contract |
| Large coherent composition | Hundreds-member closure expressly excluded; retain the existing useful composed proof and do not infer a large graph result from domain count | Existing GM public API; no GM implementation change |
| Mandatory readiness and retained reads | Add concrete mandatory-readiness and additive Host-owned retained-state cases; use existing ports and receiver fences | Host owns state policy; LMU joins actual preparation/work |
| Author experience | Three entry paths in existing documentation, real consumer polling/wrapper removal, installed declaration checks | Existing tutorial and reference owners |
| Package delivery | New private version for the public API; original CI-produced archive retained with source identity; historical 0.1.0 stays reproducible | No public npm release implied |
| Plugins / permissions / registry / resolution | Reuse current contracts and exact accepted dependencies; no implementation or pin changes in the other owner's repository | EF/plugin and GM owners |
| Runtime / Custody Keeper / continuous coordinator handoff | No development or new integration work; remain paused until the literal owner instruction “ГО” | Existing AGENTS boundary |
| Product integration | No migration of a real product, managed admission, rollout defaults or production capacity promise | Separate accepting product owner |

No new event bus, global scheduler, generic migration engine, adapter registry,
Host SDK, graph resolver, lifecycle framework, dependency or telemetry backend.
Do not add timeout-based custody release, automatic business retry, automatic
publication reconciliation, eviction of original evidence, or a second live
coordinator for one authority domain. Keep the ordinary core free of Node/DOM/GM
runtime requirements. Reuse existing test infrastructure only when its native
semantics are actually the same; Node Map, browser Storage and PostgreSQL remain
different authority implementations, not one generic mock.

### 2.1 Three scale axes and claims

1. **Independent domains:** N independent coordinators represent independently
   replaceable capabilities; simultaneous distinct state, authority and resource
   identities are the useful isolation claim. N does not mean one coherent graph.
2. **Modules in one coherent closure:** the selected owner replaces the complete
   coherent composition, retaining its old work. This needs graph/closure-specific
   evidence and cannot be inferred from N independent domains.
3. **History in one runtime:** H distinct accepted identities stay retained for
   exact replay. This is independent of the number of currently active modules.
   Finite capacity remains explicit; capacity refusal must not stop useful work.

Numbers in this plan select qualification inputs, not production defaults. Actual
workload, payload size, active work, retained generations, resource and durable
history budgets remain explicit per consumer. A process-level FD or memory limit
cannot be raised silently to make a chosen row pass. Record host environment and
actual limits with every run; adjust an unrepresentative campaign only with a
reviewed explanation, preserving its failed evidence.

## 3. Why these changes, and what the comparison does support

Primary comparison input is OpenClaw commit
`396d1eb4c0e46639fe9b3b4a3c84ab07ace01590`, observed 2026-12-11. This is source
research, not an executed performance or reliability comparison. OpenClaw already
has useful overlap/readiness/cleanup mechanisms; a claim that it merely restarts
plugins would be false.

| Primary source | Observed useful behavior | Practical LMU decision |
| --- | --- | --- |
| [Plugin manifest](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/docs/plugins/manifest.md#L219-L246) | Overlap is an opt-in with resource eligibility, rather than an unconditional promise for every plugin | Keep explicit readiness, retained-access and exclusive-resource contracts; do not claim arbitrary plugin hot replacement |
| [Config reload](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/config-reload.ts#L1335-L1382) | Reload work has actual preparation/lifecycle joining | Prove useful A while mandatory B preparation remains held, then useful B after actual readiness |
| [Reload candidates](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/config-reload-candidates.ts#L146-L178) | Carried-forward work depends on preserved intent | Keep exact attempt binding and receipts; do not turn concurrent CAS into FIFO/latest-wins or silently retry business work |
| [HTTP owner](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/plugins/http-route-owner.ts#L38-L43) | A transition can return 503 with Retry-After | Distinguish resource-safe rejection/retention from unconditional continuous acceptance |

The attainable advantages here are reusable, independently qualified contracts:
one portable mechanism across separate Hosts; exact publication uncertainty;
original immutable outcome versus explicit recovery; native retained-resource
proof; a passive observation that removes real consumer glue; and bounded scale
without extra coordinator architecture. Each is useful on its own. Do not assign
unsupported ten-point superiority scores or compare our local diagnostic timings
against unexecuted OpenClaw code.

## 4. Implementation lanes and order

| Lane | Work | Depends on | Approximate changed/new LOC | Complexity / expected reliability / confidence (1–10) |
| --- | --- | --- | ---: | --- |
| S0 | Canonical plan, source research, retained diagnostic, three plan review passes | Current baseline | 550–850 docs plus retained evidence | 3 / 9 / 9 |
| S1 | Move existing private candidate flag to Owner, remove historical inner scan; bounded regression | Reviewed semantics | 8–25 production, 100–200 test | 2 / 9 / 9 |
| S2 | First actual publication observation and adverse cases; real consumer adoption | Reviewed public contract | 35–100 production, 180–340 test, 10–40 consumer | 3 / 9 / 8 |
| S3 | Reuse native workload fixture; 100/500-domain campaign and history rows | S1; S2 if first observation used | 100–170 moved test, 300–500 new test | 4 / 8 / 8 |
| S4 | Mandatory readiness and concrete A/B/C retained-state scenario | Existing ports; S2 for observation | 250–470 test | 4 / 8 / 7 |
| S5 | Three author entry paths, package 0.2.0 current/legacy qualification, exact archive retention and tutorial install | S2–S4 qualified | 100–220 test/tool, 120–220 docs | 4 / 9 / 8 |
| S6 | Repeated independent review, exact-head native/packed/Docs/admission, merge, main and retained-install verification | All lanes | Corrections driven by findings | 4 / 9 / 8 |

These are estimates, not implementation quotas. An extraction must remove concrete
same-semantics duplication and not grow a generalized infrastructure package.
Record actual footprint and explain any material expansion before adding it.
Production change should remain small even when test/evidence volume is larger.

### 4.1 Historical-owner performance contract

The baseline `refresh` visits all owners and `forget` then scans all attempts to
clear the flag belonging to that same owner. Already-forgotten controls return
`forgotten` again. Thus a settled history performs an avoidable O(H²) nested scan
per refresh. Useful `invoke` does not traverse history; full `inspect` intentionally
materializes H historical snapshots.

Selected fix: move the existing private `candidateSlot` field from `Attempt` to
its existing `Owner` base. Initialize the initial owner with false. After the
original control actually returns `forgotten`, clear that owner's flag directly.
Remove the now-unused coordinator argument from `forget` and every call site.
No new index, historical compaction, identity reuse or public field is introduced.

A shorter alternative checks the current snapshot and skips already-forgotten
owners, but still scans the attempt map on every first forget and adds snapshots.
The direct flag removes the inner search completely. Both scratch variants kept
correctness oracles; the direct variant is the selected smaller state model.

| H | Baseline final-update median, ms | Baseline full inspect, ms | Baseline useful invoke, ms |
| ---: | ---: | ---: | ---: |
| 64 | 0.157 | 0.047 | 0.00306 |
| 128 | 0.604 | 0.093 | 0.00323 |
| 256 | 2.304 | 0.198 | 0.00351 |
| 512 | 7.797 | 0.409 | 0.00345 |

At H=512, the same scratch diagnostic measured final-update medians 0.460 ms
for skip-forgotten and 0.221 ms for direct Owner flag; whole-history construction
was 1,915 / 288 / 144 ms respectively (baseline / skip / direct). These are
three reordered local trials with one warm-up, Node26.12.1/TS7.0.2, in-memory
owners, shared executor noise and harness assertions. They establish a useful
source diagnosis, not an SLA, native resource proof or stable speed-up factor.
Retain raw trials, input hashes, patches, first compile failure and ENOSPC recovery.

The history harness reuses the existing in-memory `createConsumerAuthority` helper with matching finite runtime/history inputs. It does not reuse the native scale authority's 32-receipt limit or raise that limit. History uses explicit in-process owners; native resource proof remains in the separate installed/native lanes. First-publication replay is added only after S2 and only for the new providing artifact.

Required behavior checks reuse existing budget/ownership/shutdown cases:

- All H snapshots and exact original handle, completion, first observation and
  receipt replay remain available before and after close; changed binding refuses.
- Capacity refuses a fresh update before acquisition while current useful calls
  still return their independent expected value.
- Failed-candidate cleanup debt retains candidate capacity; predecessor debt
  retains retirement capacity; explicit retry never rewrites original outcomes.
- Unknown publication, pending actual publish/lookup, late/partial preparation
  and held work retain the original owner until the existing contract permits release.
- Initial-only close, multiple cleanup completions and repeated no-debt recovery
  release each original native/in-memory owner exactly once as appropriate.
- Timing is recorded diagnostically. No flaky wall-clock speed threshold or
  assertion of a private loop count is a correctness gate.

## 5. Public observation and consumer integration

The precise S2 contract, acceptance cases and package compatibility route are
specified below. The original owner APIs and receipt normalization remain the
only publication mechanism. This public addition needs updated JSDoc and the
existing usage contract; it does not create a second publication state machine.


### 5.1. Problem and chosen public surface

The ordinary installed consumer currently wraps `authority.publish` to release a private one-shot Promise before A retires. The native Host contract suite polls `handle.inspect().publication` for the same positive committed milestone. Waiting for `handle.completion` instead would wait for the held A work that the consumer has not yet released. LMU already owns the normalized original-attempt publication facts; consumers should not have to reconstruct this particular observation from authority wrappers or timer polling.

Add exactly one readonly field to the existing public `UpdateHandle`:

```ts
readonly firstPublication: Promise<PublicationState>;
```

Reuse the existing `PublicationState` discriminated union. Do not introduce another outcome enum, `UpdateSnapshot` return value, subscriber registry, generic event bus, callback API, polling utility or publication controller. The field observes one existing attempt; it does not initiate any action.

`PublicationState` is sufficient because the result describes publication knowledge only. Returning a full `UpdateSnapshot` would add unrelated adoption, work and cleanup facts captured at an incidental earlier moment. Callers obtain current details through `inspect()`, the result of an explicit `reconcile()`, and the existing original `completion`. The existing handle binds the observation to its original request. A Host that transports or aggregates observations retains its domain identity and the original handle/attempt identity; an `attemptId` alone is not globally unique.

### 5.2. Exact meaning of “first” and “actual”

The Promise fulfills once with the first normalized publication observation actually received by LMU for this attempt, or with the final no-publication outcome. Eligible observations are:

1. An actual returned publication result, including an explicit `unknown`.
2. A synchronous throw, asynchronous rejection, or malformed/unbound publication result normalized by the existing rules to `unknown`.
3. A result or failure from a lookup that an owner actually initiated through `handle.reconcile()`, including a known original receipt or an explicit unknown result.
4. A completed planning/preparation path that definitively will not issue a publication request, represented by `not-requested`.

The field does not wait only for a known terminal decision. An actually observed `unknown` fulfills the Promise and remains its original result. This lets the caller handle uncertainty without first arranging another action that the Promise itself would otherwise be waiting for. Later knowledge belongs to `inspect()` and explicit `reconcile()`.

The following are not eligible observations:

- The initial `not-requested` state while planning or preparation can still progress.
- Assigning `publication = { status: "unknown" }` when LMU sends the publication request.
- Reading `inspect()` or the current canonical head.
- Calling `reconcile()` before this attempt has a publication request, when the existing implementation returns a snapshot without calling lookup.
- An observer timeout, abandoned wait, cancellation request or unrelated successor.

“First” is the first eligible normalized observation processed for the original attempt, not network send order or wall-clock order. Both publish and explicit lookup must be eligible: the existing native `lookup-overtakes-publish` case proves that lookup can establish the committed original receipt while the original publish call still uses borrowed Host infrastructure.

The Promise itself does not call `publish`, `lookup`, `reconcile`, retry, rollback or close. It does not create a replacement attempt. Domain/head/request/receipt validation continues to use the existing owner contracts and normalization functions.

### 5.3. Fulfillment, immutability and ownership

Expected protocol outcomes fulfill with the existing union; they do not reject the Promise to signal refusal, uncertainty or failed preparation. A throw from an authority call remains an `unknown` observation with the existing optional cause. The first observation preserves the existing readonly/frozen publication state and copied receipt boundaries. Opaque `cause` values retain their existing contract; this change does not promise arbitrary deep immutability or safe serialization of foreign error objects.

Same-payload replay returns the original handle and therefore the exact same `firstPublication` Promise. A changed payload is still rejected by the existing start contract. Later receipts, reconciliation, C superseding B, observer mutation attempts and cleanup retries cannot rewrite the first result.

`not-requested` from this Promise is final for this attempt, unlike the initial state visible through `inspect()`. Read its reason from the original handle's `planning` or `preparation` facts. Do not add a second mutable reason record. A planning or preparation failure can yield this result before the failed candidate's native cleanup settles; the result does not imply cleanup success.

`committed` proves the validated original receipt. It does not promise that its generation is still current when the caller resumes, that useful adoption passed, that previous work finished, or that authority/native resources were released. A later C can already be current. An accepted original receipt can coexist with an actual publish or lookup call that still retains borrowed infrastructure.

`unknown` can coexist with a useful B invocation and a canonical B head. It neither permits a blind retry nor proves that publication failed. A Host may use its existing original-attempt recovery policy to invoke `reconcile()`; this field supplies no new policy. Keep failed business invocation retry separate from update reconciliation.

The Promise is not a deadline. If real preparation never settles, or publication remains in flight and no explicit lookup produces an observation, it can remain pending. Abandoning a caller's wait does not change work admission, original calls, custody, budgets or physical cleanup.

### 5.4. Implementation locations and event hooks

Use the existing feature and public entry. Expected owning files are `application/models.ts`, `application/operation-state.ts`, `application/update-operation.ts`, the usage contract, and focused feature/module consumers. A new role, feature, package or runtime dependency is unnecessary.

Create the per-attempt Promise/resolution state before invoking callbacks that can expose or reenter the operation. Store the Promise on the existing frozen handle. Its retained storage is bounded by the existing finite attempt limit. Reuse the normalized publication object, preserving original receipt ownership; do not maintain a second authority history.

| Existing transition | Observation action | Required preservation |
| --- | --- | --- |
| `startUpdate` refuses before creating a handle | No new object or Promise | Existing `StartUpdateResult` unchanged |
| Accepted attempt cannot obtain a valid initial authority snapshot | Fulfill `not-requested` after planning failure is fixed and pending preparation ends | Preserve the original cause; do not acquire candidate custody |
| `prepare(...).finally` finishes a definitive no-publication path | Fulfill `not-requested` once actual preparation decision is over | Cleanup may remain pending or indebted |
| `acceptReceipt` accepts committed/rejected/refused | Fulfill with that normalized state if no eligible observation was recorded | Original request binding, receipt checks, adoption and retirement stay owned by existing code |
| `uncertain` handles an actual publish/lookup result or error | Fulfill the normalized unknown state if first | Do not resolve from the initial send-state assignment |
| A later response contradicts a known original outcome | Preserve first result and existing `observationIssue` handling | Never replace original knowledge with the later response |
| Initial `requestPublication` state setup | Do not fulfill | Publication remains genuinely in flight |
| `reconcile` is a pre-publication no-op | Do not fulfill | No lookup was performed |
| `inspect`, close initiation, observer abandonment | Do not manufacture an observation | Existing lifecycle transitions remain decisive |

Capture the eligible state after normalization and before avoidable external reentrancy through adoption/provider callbacks. Resolution is a one-shot observation; it must not add a callback whose exception can interfere with publication or cleanup. Do not derive eligibility from `publication.status !== "not-requested"` in generic `refresh`: that would incorrectly expose the initial unknown state as an actual response.

### 5.5. Adversarial acceptance table

Use existing feature fixtures and the original native authority-overlap discriminator. Prefer explicit preparation, publication, lookup, work and cleanup gates over timer sleeps. Every pending assertion must be tied to an entered real gate and paired with eventual release/cleanup. Preserve primary and teardown failures. Do not grow another generic test runner.

| ID | Scenario and independent facts | Required first observation and later behavior |
| --- | --- | --- |
| FP01 | Hold a real A call, prepare and commit B, obtain a fresh useful B result before releasing A | `committed` resolves while A is alive and completion is pending; release A, then retain exact final cleanup assertions |
| FP02 | Refuse compatibility before owner acquisition | Final `not-requested`; planning reason retained; no prepare/evaluation/publication |
| FP03 | Throw during planning or authority baseline read | Final `not-requested`; original planning cause retained |
| FP04 | Fail preparation after real acquisition; hold its cleanup or return cleanup debt | Final `not-requested` before cleanup completion; truthful native ownership/debt still observed |
| FP05 | Hold successful preparation before readiness | Promise remains pending; initial `not-requested` is not delivered |
| FP06 | Call `reconcile()` during FP05, before publication request exists | No lookup is called and first observation remains pending |
| FP07 | Hold original publish before an actual response; do not call lookup | Initial `unknown` does not fulfill the Promise; after releasing the call its normalized response does |
| FP08 | Return explicit unknown without a terminal receipt yet | First result is unknown; no fabricated rejection or custody release; later original resolution is inspected separately |
| FP09 | Commit B, then lose acknowledgement by throw/rejection | First result unknown; actual B remains useful; explicit reconcile proves original committed receipt; first unknown object stays unchanged |
| FP10 | Lookup proves commit while original publish response remains held | First result committed from actual lookup; logical progress does not release the actual publish/borrowed-infrastructure hold |
| FP11 | Explicit lookup first returns unknown while original publish is held, then publish commits | First result unknown; latest inspect becomes committed; no original-result rewrite |
| FP12 | Original publish resolves before an already-started lookup finishes | First publish observation available; pending lookup still retains actual authority infrastructure |
| FP13 | Return malformed or wrong-request publication/lookup result | Existing normalization yields unknown with issue/cause; do not accept unbound receipt as progress |
| FP14 | Definite rejection/refusal after candidate preparation, with delayed/incomplete candidate cleanup | First definite publication result available; cleanup ownership/debt remains separate |
| FP15 | B first yields unknown, then C is current, then B reconciles | First B observation stays unknown; B's latest receipt still describes B; C cannot satisfy B; existing superseded adoption behavior preserved |
| FP16 | Close while preparation is held | No immediate invented cancellation result; once preparation settles on the no-publication path, first result is final not-requested; original owner remains accountable |
| FP17 | Close with a still-possible publication | Close cannot manufacture rejection/not-requested; actual response or explicit lookup supplies observation; real calls/custody remain retained |
| FP18 | Replay the exact original request before and after observation | Same handle, same Promise and same fulfilled result; changed payload still refuses |
| FP19 | Observer reads/mutates received structural state, abandons wait, or attaches a rejecting continuation | Original receipt/custody and other observers unchanged; no added action by the Promise |
| FP20 | B commits, but adoption is held, fails or is superseded | First publication remains the committed original fact; no promise of useful B or rollback |

Retain existing authority-call counts where applicable to prove that observation does not initiate another publication or lookup. New tests must fail against deliberate premature fulfillment at initial unknown/not-requested, discarded unknown, receipt-from-current-head substitution and resolution tied to retirement. A small number of focused controls may cover several table rows; do not create a duplicate mutant framework.


## 6. Selected native scale, readiness and retained-state cases

### 6.1 Reuse the existing native workload and installed harness

The starting owner is [`tests/module/adoption-workload.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/adoption-workload.ts). It already has:

- One `createNodeAuthority(id)` and document state per Host.
- A `fileOwner` that acquires a real file with `openSync(..., "wx+")`, and an independent `observeNativeFile` witness using descriptor, device and inode.
- Exact-instance native use/close, held and nested calls, publication/adoption observation, cleanup debt and explicit retry.
- An existing two-domain isolation scenario, finite churn/history controls, raw latency samples and truthful teardown evidence.

The native witness already has a rejecting control in [`adoption-workload.test.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/adoption-workload.test.ts): another inode must not satisfy an old ownership observation. Reuse it; do not introduce a second resource tracker or infer release from counters alone.

The existing [`packed-consumer.test.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/packed-consumer.test.ts) stages the workload, native authority and Host contract, relinks their deliberate public imports to the installed package, compiles against its declarations, verifies the implementation inventory, and retains the JSON report before checking its outcome. Extend this same route. A small extraction of the current private Host/file helpers is acceptable if needed to keep the fixture readable; update the explicit staged-source inventory and preserve the existing single-domain workload. Do not copy those helpers into a parallel harness or add a package/runtime dependency.

Keep the ordinary ES-only consumer compilation separate from this deliberately Node-native fixture. Use the accepted exact Node 24.22.3 and 26.12.1 inputs, the supported compiler, an immutable current candidate archive, and the unchanged retained archive where the existing harness already compares it. The retained run is historical-artifact compatibility evidence, not a newly produced retained archive. Unsupported archive/API combinations must be recorded explicitly rather than silently skipped or relabeled.

### 6.2 Count-bounded profile

The initial merge gate runs **one 100-domain case and one 500-domain case for the freshly packed 0.2.0 archive on each selected runtime** in the existing installed harness. The legacy 0.1.0 archive keeps its existing W5 workload, rather than acquiring a retrospective scale claim; the newly retained 0.2.0 archive receives the specified installed new-contract proof without gratuitously rerunning every native workload under another label. Retain the existing single-domain pilot and three measured repetitions unchanged. The new domain cases establish semantics and record timings; they do not initially impose a latency ratio or claim statistical performance superiority. Repeated matched performance experiments can be selected separately if a later claim requires them.

| Parameter | Proposed selection |
| --- | --- |
| Simultaneously live domains, `N` | 100; 500 |
| Targeted cohort, `M` | `N / 5`: 20; 100 |
| Held-A cohort, `H` | `N / 10`: 10; 50 |
| Special domains, distinct from held-A | One refusal domain R, one unknown-publication domain U, one cleanup-debt domain D, one early-teardown domain T |
| Healthy churn cohort | Remaining targeted domains: `M - H - 4`, therefore 6; 46 |
| Domains kept on original A | At least `N - M`: 80; 400; one also witnesses a deliberate wrong-domain request |
| Churn | Initial A → B in the eligible targeted cohort; then four additional distinct generations per healthy churn domain |
| Update/control concurrency | At most 8 domains entering/observing a transition in one wave; original held completions are joined later |
| Fresh ordinary sweep/read concurrency | At most 16 fresh ordinary calls total and one per domain; explicitly bounded held-A roots/descendants and adoption calls are separate |
| Per-domain limits | Reuse `{ maxAttempts: 16, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 8 }` |
| Authority receipt capacity | Existing finite Node authority's 32 receipts per domain |
| Native resources | One file per active/retained generation plus one independently owned foreign sentinel file |

The deliberately held cohort contains at most H original A roots (50 in the largest row) and at most H registered nested children during release. Up to 16 fresh ordinary calls and up to 8 generation-bound adoption probes can coexist; every domain still respects maxActiveWork=8. These finite categories must not be counted against a shared 16-call semaphore that would prevent establishing H=50. The eight-domain update wave waits for the relevant first observation/useful milestone for held or unknown roles, retains their original handles, and joins their still-pending completion only at the specified release/reconciliation step. Healthy sequential churn may await completion. Do not make wave progress depend on completion of work intentionally held until a later phase; no new global scheduler is required.

Use deterministic distinct domain IDs and document strings, incorporating cardinality, run identity and domain index. Each successful Host creation must occur under the existing caller-owned initial cleanup path, and every completed Host must be added immediately to the teardown inventory. Construction concurrency is bounded; avoid a `Promise.all` over 500 acquisitions that loses ownership after the first rejection.

Before acquisition, record the actual runtime, archive/lock/source identities, OS, CPU, memory and process descriptor limit where the selected platform exposes it. Reserve enough descriptor headroom for the fixture envelope, runner and foreign sentinel. An environment unable to allocate the selected profile is a **setup failure**, not a semantic pass or an automatic reduction from 500 to a smaller count. Do not raise process/system limits or reduce ordinary budgets silently.

### 6.3 Independent ownership witnesses

For every acquired generation, record `(domainId, generationId, descriptor, device, inode, path)`. At barrier checkpoints, observe the live identities with the existing kernel witness. Assert distinct canonical authority objects and domain IDs, distinct active native identities, and separate per-domain directories. Descriptor numbers may be reused after close; the device/inode witness must continue to reject the original identity after reuse.

Keep an independent expected-state table in the scenario: initial strings, authorized state changes, expected heads and expected outcomes. Do not obtain expected query text by invoking the renderer or by treating the authority under test as the oracle. Use exact returned generation/document values to detect accidental cross-domain routing.

At every controlled plateau, compare the native live-file census with registered/retained generations and the explicit owner inventory. Report acquired counts as history and live counts as current ownership; they are different measures. Sample RSS/heap at fixed plateaus and retain the raw values. Neither a flat RSS sample nor a zero final fixture-file count proves absence of all process leaks.

### 6.4 Exact scenario order and acceptance

1. **Construct all N domains and establish useful baseline.** Each receives a unique Host document through its actual receiver. Every domain returns its expected A report and uses its own FD. Observe exactly N live generation files plus the foreign sentinel. This is a simultaneous-domain census, not a loop that creates and destroys one runtime N times.

2. **Hold H original A operations.** Use the existing barriers; include a bound nested invocation in the held pattern. Start B in these domains, observe committed publication and useful B before releasing A, and keep the original A completions pending. Each held domain owns both exact A and B files. Existing per-domain retention limits remain unchanged; one deliberate next-update request in a held domain must refuse `retention-capacity` without acquisition. Its siblings continue useful work.

3. **Inject R's two local refusals.** First, incompatible contract revision 2 must refuse before evaluation/acquisition. Second, reuse the actual `beforeMutation` grant/basis change to produce an authority rejection after preparation. Restore the authorized grant through the owner after that attempt. R must remain useful on A; the rejected candidate's exact file closes; other domains' heads, useful values and native owners remain unchanged. These use existing refusal mechanisms; the new evidence is their isolation while hundreds of other domains are live.

4. **Make U's original publication unknown.** Select the existing `lost-ack` mode: the actual authority commits B and stores its original receipt, then loses the acknowledgement. Verify a fresh useful B result while the update reports `unknown`, with predecessor custody retained and exactly one original publish call. Do not reconcile it yet. An observed head is not a terminal attempt result. Preserve U while ordinary work and churn complete elsewhere.

5. **Retain D's actual cleanup debt.** Add A to D's existing debt control and publish B. The original completion must contain an honestly settled incomplete cleanup report, with A's real FD still live. A further update refuses the retention limit locally. D's B and unrelated domains continue serving. Do not invent process death, timeout cleanup or a new debt framework.

6. **Close only T.** Its original close must complete, its original FD must cease matching, and fresh invocation must refuse admission. All other domains remain reachable. The foreign sentinel remains open and unmodified. T stays closed for the remaining stress phase.

7. **Publish the initial B in every healthy churn domain, then run four controlled additional rounds there.** Await the initial B's original completion and assert its useful B result before starting the four rounds. This is five accepted transitions per healthy domain. Give each transition a fresh generation and attempt ID. Await each domain's own original completion before its next transition. After every round, run a useful sweep across all N−1 serving domains, using the independent expected-state table. Keep H's A calls held, U unresolved and D's debt present throughout these rounds. The 80/400 unaffected A domains must have zero unexpected refusals/failures, no head change, no document mutation and their exact original files still live.

8. **Reject a cross-domain publication.** Submit one actual foreign request from a targeted domain to the designated untouched authority. It must return `wrong-domain`, preserve that domain's head/document/native owner, and remain usable. Record the deliberately added rejected receipt; do not claim that every metadata field in this sentinel was unchanged.

9. **Resolve the original obligations through their owners.** Reconcile U's exact attempt and verify one publish call, its original receipt and correct retirement. Clear D's selected debt flag and call the existing explicit cleanup retry; latest cleanup may succeed, but the original completion and original incomplete report must remain unchanged. Release H's A barriers; each root and bound nested continuation must finish through original A, after which its exact file closes and B remains useful.

10. **Teardown in two cohorts.** Close one deterministic half of remaining domains. Complete useful sweeps through the survivors and observe the sentinel. Then close the rest with bounded concurrency. Every original Host must reach current `ownershipReleased: true`; every recorded generation identity must fail its live witness. Close the separately owned foreign sentinel last. Remove the temporary tree only after all actual owners are discharged.

With T closed and every held/unknown/debt plateau established, the expected live generation-file count is `N - 1 + H + 2`: **111 for N=100 and 551 for N=500**, plus the foreign sentinel. Normal churn may transiently add at most one candidate per concurrent update. The configured acquisition envelope is therefore bounded by `N + H + 2 + 8` generation files, plus the sentinel; report actual plateau observations and acquisition events without pretending sampled RSS is an exact peak.

Each healthy churn domain uses five accepted attempts; each held/U/D domain uses one; R uses two; other domains use none. Thus this profile deliberately stays far below 16 attempts in any domain. Accepted-attempt totals are 44 and 284 respectively, excluding start refusals; they must not be reported as 44/284 attempts in one domain or as proof of history scaling. The foreign rejected authority request is reported separately because it is not an LMU `startUpdate` attempt in its receiving domain.

### 6.5 Failure and teardown discipline

The scale driver must retain every original handle and the original failure. In `finally`, release all finite barriers, clear only the explicitly injected debt, settle the fixture authority's pending originals through its existing control when present, and reconcile unknown handles before awaiting a close that depends on them. Cleanup must use `Promise.allSettled`/bounded equivalents so one failed close does not abandon the other 499 owners.

Dispose an authority only after its runtime has discharged ownership. Preserve the original failure even if recovery later succeeds. Retain directories, unmatched native identities, unresolved original requests and cleanup errors if any owner remains; deleting evidence or force-closing borrowed FDs would manufacture success. An outer runner timeout is a failed/hung test, not physical-stop or cleanup evidence. This adds no Runtime/Keeper stop/renewal integration.

Reuse the existing native-identity rejecting control. A small scale-oracle control may additionally route one domain's query to a different real domain and require the exact domain/value oracle to reject; keep it at small cardinality and label it an intentional fixture defect, not a new many-domain result. Do not run the complete 500-domain workload repeatedly merely to demonstrate that an already proved single-owner invariant exists.

### 6.6 Report shape and acceptance gate

Extend the existing installed workload receipt with a versioned `domainScale` section containing:

- Exact N/M/H, concurrency, per-domain limits, run seed, input source/archives/locks/runtime/compiler and environment/setup observations.
- Per-domain ID, expected/observed final generation, attempt and receipt counts, useful-call attempts/successes/refusals/failures, original handle outcomes and fault role.
- Every acquired native identity, live plateaus, final witness results and ownership-release facts; retain the foreign sentinel separately.
- Explicit events for B useful before original A release, original publication reconciliation, original/latest debt, early T close and sibling use after partial teardown.
- Raw phase/call timings and fixed-point memory observations, clearly separated from correctness assertions.
- Original failure, cleanup failures, remaining owner paths and unresolved requests on failure.

PASS requires every selected domain and fault case to run, all planned useful results and refusals to match, no unexpected sibling failures, and complete native teardown. Do not manufacture a green result by averaging successful domains, omitting the slowest domain, reducing N, treating an unexecuted case as passed, or hiding a failing original observation behind later recovery. The existing packed-consumer runner must save the raw report before asserting its outcome.

### 6.7 Bounded readiness case: reuse the preparation owner

LMU already awaits `custody.prepare()` before installing/publishing, and source already tests failed/late native acquisition and held preparation during shutdown. The missing narrow scenario is positive useful A service while B's mandatory readiness work is still outstanding **without closing the runtime**. Extend the existing native workload/owned-runtime fixture; do not add public `ready`, `start` or health lifecycle hooks.

Select one concrete mandatory initialization for the document capability, such as loading a small generation-owned rendering/index input from its already-owned native file. Gate that step deterministically after acquisition. Before release: A must complete a useful request, B has captured custody, publication calls remain zero, and B cannot be reported ready merely because an entry object exists. After release: the prepared data must determine the first useful B result, which is checked against a handwritten expected report. A deliberately premature `prepare` return must fail that useful-result oracle. Reuse existing failed-preparation/late-close cases for custody rather than copying them into new names. Keep this case small; it need not be repeated in every one of 500 domains.

Sources: [`update-operation.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/update-operation.ts), [`owned-runtime-discriminator.test.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/owned-runtime-discriminator.test.ts), and [`generation-owner.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/hosts/generation-owner.ts), which already gates after actual GM construction under Resources custody.

### 6.8 Selected retained-state evolution case

Existing cases already prove Host-state survival, stale-generation/grant/revision fences, schema incompatibility, changed preparation basis and retained generation affinity. Do not rebrand those as a migration suite. The inspected Node authority admits writes only for `schema/1`; no actual compatible state-format expansion with an old reader retained was found in the inspected workload/composed sources.

This tranche selects **one additive Host-owned document change**: retain the canonical `text` and `revision` fields and add a derived line-count field used by B. A's declared reader contract ignores the new field. The migration is one explicit Host action against the current receiver permission and expected document revision, performed atomically in the same canonical record: preserve text, add the derived line count, and increment the document revision exactly once. The revision already participates in publication basis, so a candidate prepared against pre-expansion facts cannot silently publish against expanded state. Later authorized text writes recompute the derived field in that same record when expansion is present. Candidate evaluation and LMU do not perform the transformation. No per-generation copy becomes a second authority.

The case holds A, performs the authorized additive transformation, confirms that A still reads the preserved text through its declared projection, then prepares/publishes B and checks a useful line-count report before releasing A. Publish a distinct compatible C through the same owner while A remains held, verify a fresh useful C report and B retirement, and only then release A. Use maxAttempts=4, maxCandidates=1, maxRetainedPredecessors=2 and maxActiveWork=8 for this small case. Await C's original completion (which joins B retirement, not A's still-held work) before the incompatible-removal attempt, so that attempt reaches compatibility instead of an earlier retention-capacity refusal. These selected limits do not change the scale campaign's existing one-retained-predecessor limit. After publication, A's attempted protected write must receive the current receiver's stale-generation refusal; A's later read/completion after C keeps old code behavior while observing the state permitted by its contract. Exact A cleanup must preserve the canonical transformed record and C's owner. A candidate requiring removal of A's still-required `text` field must refuse before acquisition under the selected compatibility policy.

Use the existing Node Map authority for this selected in-process expansion case, compiled and executed through the installed Node-native consumer on both supported Node versions. No new Chromium expansion or durable migration claim is added. Keep the same canonical owner: a narrow TEST-only expansion/projection on its existing record is sufficient; browser defaults and the existing Node defaults remain unchanged.

Before the successful transformation, exercise two rejecting owner actions: one stale expected revision with a live grant (expect revision-conflict), and one revoked live grant with the current expected revision (expect grant-denied). Snapshot the canonical document and effect count after each explicit grant setup, then assert the rejected action changes neither and has accepted-migration count zero. Account for owner grant metadata changes separately. Restore permission through the same owner before the accepted action.

Fix the handwritten oracle as follows: an ordinary authorized setup write changes seed to `first\nδεύτερο😀\n` at revision 1. Define line count as the number of newline-delimited segments including a trailing empty segment, therefore 3. The single accepted expansion preserves that text and produces revision 2 with lineCount 3. B and C both give a useful report using that stored field. An authorized C text write to `changed\n尾` produces revision 3 and lineCount 2 atomically; held A then reads this compatible current text/revision through its old projection and its protected write is refused as stale-generation. The expected values remain literals, independent of the transformation implementation.

Keep the expected record literal, including Unicode/newline text and revision, outside implementation. Record exactly one accepted Host migration action and unchanged fields. Reuse the existing actual state owner and receiver checks, adding only this selected TEST record/projection if needed; do not create a generic migration registry, journal, rollback engine, or persistent-authority substitute. This is an in-process compatible expansion example, not crash-durable migration, mixed-version arbitrary writes, transactional rollback, or permission for retained A to write after B becomes current. If extending the shared test authority would disturb unrelated profiles, place the selected case in the existing native consumer with a narrowly typed owner extension and unchanged defaults; do not force it into the 100/500 loops.

### 6.9 Hundreds of members in one GM closure: expressly excluded

There is a legitimate public route: the existing [`closure.root.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/src/composition/closure.root.ts) uses `assemblyFor().prepare` over the selected Document/Format/Export/Summary composition, while [`closure-conformance.ts`](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/hosts/closure-conformance.ts) uses public `entriesOf`, wiring checks, smoke, isolation and actual native execution. The installed staging route preserves exact source inventories and declared public packages.

However, the present useful closure is small. Instantiating 500 independent runtimes is not a 500-member closure. Adding 500 no-op declarations, widening all types to `any`, using internal resolver APIs, or checking a fabricated plan would be a misleading substitute. Generating hundreds of typed source modules plus a fan-in root would primarily qualify GM graph construction and compiler/source tooling, not a missing LMU mechanism; it needs a selected useful graph and the GM owner's acceptance.

Therefore record **“100/500 independent domains qualified; hundreds-member coherent GM closure unexecuted and excluded.”** Keep the existing real composed-closure and two-domain cases in their current required route. If a later product actually needs a large coherent report/feature closure, select its public typed composition, actual root result, held old closure/new closure overlap and exact owner disposal then; add no fake graph to meet a number in this plan.


## 7. Consumer paths and immutable private delivery


### 7.1. Exact removal opportunities

The following consumers require different observations. Only the matching semantics are converted.

| Existing source | Current mechanism | Planned treatment |
| --- | --- | --- |
| `tests/module/consumer-contract.ts`, ordinary held A → B | Private `published` deferred plus authority wrapper, then useful B before A release | The selected narrow TEST wait seam lets the current-API caller use the raw authority and direct Promise while the legacy caller keeps its old-compatible wait |
| `tests/module/host-cases.ts`, `heldCohort` and `receiverFence` | Poll `handle.inspect().publication.status === "committed"` | Await first observation, assert committed, continue the same native witness and semantic assertions in both Node and Chromium |
| Same file, lost/pending publication cases | Timer-based waiting for an actually returned unknown or committed response | Convert only predicates whose meaning is exactly an eligible first response; retain explicit native gates for outstanding calls and repeated/latest-state questions |
| `tests/qualification/composed-document/hosts/live-cases.ts`, `published()` | Native mutation notification and canonical head; deliberately works during lost ACK | Keep this separate. The lost-ack-through-successor scenario needs useful B while original publication is unknown |
| `tests/module/adoption-workload.ts` | Generation-bound adoption predicate and useful result | Keep the useful-adoption observation; first publication cannot replace that fact |

Remove a `turns()` delay only if its original purpose was solely to let the publication observation catch up, and replace it with the actual semantic/native witness. Do not remove unrelated gate or lifetime observations just because the new Promise exists. Do not turn a one-shot unknown result into “wait until committed” by spinning on the already-fulfilled Promise.

### 7.2. Smallest safe split of the installed ordinary example

The current packed harness compiles the same `consumer-contract.ts` against both current declarations and retained `0.1.0` declarations. Its independent-pin case also requires the common source bytes and useful baseline result to match. Adding an unconditional `.firstPublication` reference to that file would break genuine old-artifact regression.

**Selected: one explicit TEST wait callback.** Keep one `runOrdinaryConsumer` scenario and add only `waitForPublication?: (handle: UpdateHandle) => Promise<void>` at its existing held A → B wait. Undefined selects the existing legacy notification; a supplied function selects raw authority plus that function. A small `publication-contract.ts` caller directly awaits the new field and asserts committed. Preserve sealed historical sources/archives and use identical maintained baseline bytes for the old/new independent-pin proof. Current maintained source need not remain byte-identical to today's main forever.

Source inspection found one tightly localized difference: the wait at the held A → B transition. Acquisition, useful oracle, retained nested A, B → C exact-instance disposal, initial failure and final close do not differ. Copying those parts into a second first-use implementation would create real maintenance duplication. Supplying one callback at this TEST seam avoids it without moving Host policy into the library. The selected change is approximately 10–25 shared-scenario lines plus a 20–40 line current-API caller; do not create a separate full scenario.

Implement the selected seam with these strict boundaries:

1. The shared scenario references only existing public `UpdateHandle` and old-compatible contracts. It never reads `.firstPublication`. Thus its current maintained source still compiles against genuine retained `0.1.0` declarations.
2. Undefined selects the historical old-compatible notification explicitly. When a callback is supplied, pass `native.authority` directly; do not create or execute the old publication wrapper, and do not await both strategies.
3. `publication-contract.ts` calls the shared scenario with a function that directly awaits `handle.firstPublication`, asserts committed for this positive normal case, and records that the new wait actually ran. Keep its result distinct from the baseline result. No property-existence detection, cast, optional chaining or fallback is allowed in the new-API caller.
4. Keep all existing useful/native-owner assertions in the shared scenario unchanged in meaning. Existing feature/native fixtures cover first unknown, explicit reconciliation, failure and flight-order cases; do not copy all those suites into the small installed caller.
5. Both independently pinned consumers receive the same maintained `consumer-contract.ts` bytes and run its legacy-compatible entry. Only the new-providing installed input receives positive execution of the new caller. The old input receives a precise separate compiler rejection for the unavailable field after its valid baseline passes.
6. This seam is local TEST/example code and is not an LMU package export. Reject any expansion into a strategy object, generic observer manager, second state store, wrapper lifecycle or policy callbacks beyond this wait. Keep native FD/listener claims in the existing Node/Chromium suite.

Convert the real publication polling in the existing native Host cases as well. That supplies an independently implemented Node/Chromium integration use, while the ordinary new-API caller supplies external installed-declaration/runtime proof. Two runs of the same ordinary scenario are not two independent Host integrations. Reuse the existing authority helper and public eight-law implementation; do not create another authority implementation, business capability framework or Host SDK.

### 7.3. Tutorial routes and maintenance

Update the existing installed tutorial and agent module reference. Do not create another onboarding framework, status ledger or duplicate contract specification. The three entry routes are:

| Reader task | Read and change | Does not need to be recreated |
| --- | --- | --- |
| Add a module to an already qualified Host | Its useful semantic contract, ordinary implementation, input/output ownership, accepted work shape, ports and applicable positive/rejecting cases; use the existing Portable Document/Format/Export/Summary source route | Authority, LMU coordinator, publication/recovery policy or lifecycle for every helper |
| Build the first Host for a selected profile | The three Host ports, initial ownership transfer, receiver-side state/effects, finite budgets, native ownership and existing authority contract kit | LMU's update operation, GM composition semantics or Resources ownership |
| Add another activation domain using that Host profile | Explicit domain/session identities, actual authority/state/native owners, existing Host composition and sibling isolation evidence | A copied generic updater or a new global module registry |

Distinguish an activation domain from each GM module inside a coherent replacement closure. Adding a domain does not choose cross-domain atomicity, shared transaction semantics or global budgets. Reuse an adapter package only after at least two independent consumers demonstrate the same actual semantics; two workload instances are not that product-level proof.

For the new-API tutorial, install the newly retained archive and the exact separately pinned maintained example source, including `publication-contract.ts`. The preferred current-API entry runs the one useful scenario through its explicit first-publication wait; the legacy-compatible entry remains available for the old regression. They share the same installed package and authority helper. Keep the legacy archive's guide/source identities accessible; an old archive must never be presented as providing the new field.

Explain the five first-observation outcomes beside the call, plus the separation between publication, useful adoption, retained work and release. Show explicit handling of unknown, not an unconditional “published successfully” log. Link the existing original-attempt runbooks and compact consumer declaration. The module route should not inherit the complete first-Host tutorial as mandatory boilerplate.

A fresh-context reproduction is useful only against the newly published exact inputs after the instructions materially change. Preserve actual tooling/provisioning, source/archive/lock identities, failures and correction. It remains agent evidence unless an actual human trial is performed; the independent human issue is not closed by this work.



### 7.4. Package identity and compatibility boundary

Use private package version **`0.2.0`** for this new public field, with `private: true` preserved. This is the selected package identity for this implementation plan. It is a private additive API delivery, not public npm release, stable production SPI admission or a runtime support expansion. Exact source, archive path and integrity remain necessary identifiers even with a new version.

Preserve both existing `0.1.0` archive directories, their bytes, provenance, receipts, historical source identities and accepted runtime claims. In particular, the dual-runtime archive from producer `31e19fb825d8652bd709a30ec292fe281bf1edb9`, retained through `e525b13352b2f17c3e04750797ec4fe899eacd5b`, remains a legacy input with no `firstPublication` contract.

The source change is not free of compatibility obligations merely because the field is additive. `UpdateHandle` is an exported interface: handwritten structural stubs or adapters that claim to implement it may need adjustment. Find actual repository constructions and exported assignments; update only those legitimate owners. Do not add fake resolved Promises to satisfy the compiler, and do not broaden this into downstream product adoption.

### 7.5. Installed test structure

Extend the existing `packed-consumer.test.ts` route and `copyConsumerSource` staging. Keep strict ES-only ordinary declarations, exact public imports, optional peer isolation and actual runtime execution. No source alias, declaration shim, fallback implementation or generated substitute for the new API is allowed.

| Installed input | Positive proof | Negative/boundary proof |
| --- | --- | --- |
| Freshly packed current producer (`0.2.0`) | Existing legacy-compatible ordinary scenario, optional Resources consumer, public authority laws and existing workload; additional `publication-contract.ts` compiles and executes against the installed field | Existing private-import and variance controls; first-observation race/ownership cases belong to the changed source/native campaign |
| Original retained dual-runtime `0.1.0` | Existing legacy-compatible ordinary scenario and unchanged applicable regression route still compile/run against its real old declarations/bytes | Stage the focused new-API reference as a separate expected-failure compiler case: require the precise missing `firstPublication` property diagnostic after a valid old installation, with no unrelated errors |
| Newly retained current private archive after its retention merge | Verify exact artifact/lock/member inventory; compile and execute `publication-contract.ts` and existing public test entry outside source aliases on the supported runtime inputs | No fallback to producer source or legacy recipe; archive identity must be the newly retained bytes |

The maintained baseline scenario does not mention `firstPublication`, so it continues compiling against both old and new installed declarations. Only the new contract file references the field. A minimal standalone negative probe may name that same public property to keep the expected compiler diagnostic census exact; it must compile against the real old declarations after valid setup. Keep baseline and new-API result records distinct. Do not relabel a passing baseline as new-API coverage.

Keep `independentPins` meaningful: both A and B still use identical legacy-compatible scenario source. A's old → new dependency change runs after its old coordinator closes; B's original lock, installed inventory and useful result stay unchanged. New-API use belongs only to the appropriately installed current input. Library pin upgrade and live application-generation replacement remain separate operations.

Once the new archive is retained, keep the old archive as an explicit legacy row rather than silently replacing its identity in every historical regression. The fixed test input descriptors may distinguish freshly packed, newly retained current, and retained legacy roles. They are fixture input metadata, not another product capability registry. Reuse staging, compilation and inventory helpers; do not duplicate entire installed harnesses or rerun unrelated native profiles solely for another label.

Retain a precise capability boundary control against old declarations. Do not expect the new field to exist on the old runtime, patch that runtime, or compile the old negative against new source declarations. Verify a valid old baseline first so download/setup failure cannot satisfy the expected rejection.


## 8. Continuity boundaries and future decisions

Ordinary A→B→C replacement inside one runtime can continue serving fresh work
while older admitted work retains its generation. Exhausting `maxAttempts`
refuses further fresh updates before acquisition; it does not itself close the
invocation boundary. Both properties belong in this increment's concrete tests.

Replacing the coordinator itself remains the selected
[ADR-0005 quiescent renewal](../decisions/0005-postgresql-authority-reference.md)
profile: seal new admission, join actual work, outstanding publication and
cleanup, close ingress and original process, then let a fresh process/epoch
reconstruct the same canonical head. There is one live runtime per authority
domain. The durable intent/acquisition limits in that profile survive renewal;
a new local coordinator is not unlimited durable history.

| Alternative | Useful result | Cost / why not implemented here |
| --- | --- | --- |
| Larger explicit finite budget plus S1 optimization | More qualified updates within the same accepted contract | Selected current option; still finite, no historical eviction |
| Bounded outer queue during quiescence | Could accept a bounded amount of work while execution is paused | New outer owner, byte/work/cancellation budgets and policy for prolonged unknown/debt; does not guarantee continuous execution |
| Hot transfer of coordinator ownership | Could preserve a stable ingress while coordinator ownership changes | Needs a selected handoff contract for admission, original handles, receipts, cleanup and effect fences; cannot run two coordinators on one domain |
| History eviction / external historical owner | Could change memory-growth behavior | Changes exact replay and identity-window contract, needs explicit durability/retention owner and failure semantics |

Record these as future decisions, not TODOs silently pulled into S1–S6. A concrete
product requirement for uninterrupted coordinator replacement, an observed
unacceptable finite-history bound, or a durable replay requirement is a trigger
for a separate owner/profile proposal. Runtime/Keeper work still needs the
explicit “ГО”; generic completion instructions do not change that pause. Do not
claim whole-system production readiness or unlimited live updates from this PR.

## 9. Failure policy, invariants and useful evidence

### 9.1 Preserve original outcomes

A `committed` receipt says what the authority committed for one attempt. It does
not promise that the generation is still current, that a product's useful probe
passed, that old work retired, or that every original authority call settled.
`firstPublication`, original `completion`, current `inspect`, useful adoption and
resource release must remain separately observable. Explicit recovery may improve
current state without rewriting historical outcomes.

No effect-level retry is added. A command may have performed an externally owned
effect before returning failed; its owner chooses idempotency and retry policy.
Retained code keeps its original continuation and nested generation, but reads
through a live state port follow that port's actual contract. Compatibility must
cover all still-permitted retained accesses, not only the freshly current module.

Do not treat a timer, abandoned observer, closed admission, settled wrapper,
failed generation lookup, global current-head read, or candidate cleanup count
as proof of actual original native-owner release. Reuse FD identity (descriptor,
device, inode) and browser listener witnesses; ensure closing one owner cannot
mistakenly count a reused descriptor or another registration.

### 9.2 Evidence layers and exact identities

| Layer | What it proves | What it does not prove |
| --- | --- | --- |
| Source proof and scratch comparison | Mechanism and bounded cost diagnosis; alternative comparison | Hosted/native qualification or product SLA |
| Strict authored source / public declarations | Selected TypeScript contracts, optional dependency boundaries and intended rejecting diagnostics | Useful runtime behavior |
| Installed ordinary current + legacy package | Actual package exports, byte identity, public consumer behavior and old pin independence | Native cleanup or private new API on old declarations |
| Native Node/Chromium and composed reference | Actual selected resource/authority/closure behavior and concrete useful outcomes | Arbitrary plugins, product rollout or every state-migration policy |
| 100/500 independent domains | Selected bounded isolation, useful work and native teardown under one process | A 500-module coherent graph or unlimited domain admission |
| Main CI and retained archive install | Reviewed merged source produced and retained a reproducible private artifact | Public npm availability or managed/production admission |

Every execution packet must bind source SHA/tree or local diff, exact runtime and
compiler, dependency/lock hashes, command/exit, expected scenario census, outputs,
original failures and artifact bytes. Preserve failed runs and setup failures with
their actual scope; a corrected rerun does not erase them. Never label queue,
running, skipped, cancelled, neutral or source-only review as PASS.

Correctness gates use independent expected values/counts and known original owner
identities. Performance samples are diagnostic only: separate cold setup, first
useful result, publication, old retirement and final cleanup. Include work counts,
concurrency and active resource observations alongside elapsed time. No broad
benchmark framework, tracing backend or generated-only expected oracle.

## 10. Execution, review and delivery procedure

### P0 — publish a concrete plan before production work

1. Use the repository's Docs Protocol find/preview/reviewed-digest/apply route.
   Retain the command receipts and do not overwrite accepted ADR or sealed evidence.
2. Publish this complete initial plan and bounded research packet to a Draft PR
   on the exact baseline. Keep implementation status honest in the PR body.
3. Review round 1: independent semantic, consumer/DX and qualification/scope
   readers inspect the complete draft against current source. Capture severity,
   exact location, evidence, correction and any deliberate remaining limitation.
4. Correct material findings. Review round 2 must examine the changed decisions,
   not merely repeat approval of the old text. Review round 3 uses a fresh
   cross-lane acceptance reading: ownership, adverse races, package lifecycle,
   duplicated helpers, selected scale axes and paused-owner scope.
5. A disagreement that changes a contract is resolved in this document before
   implementation. Routine bounded implementation choices are already authorized;
   do not ask the user to approve textual edits or the existing merge route.

### P1 — implement small mechanisms and real consumers

1. Implement S1 without history removal; run relevant existing lifetime/budget/
   shutdown cases and the bounded history regression. Compare diagnostic results
   using the same retained harness and exact production patch.
2. Implement S2 at actual observation sites. Test racing publication and explicit
   lookup before changing consumer glue. Preserve all original authority holds.
3. Replace the selected actual polling route. Keep deliberate canonical-head
   observation in lost-ACK composed cases, and useful-adoption callbacks, because
   those observe different facts. Do not rename all events to publication.
4. Extract only the shared native workload Host/FD primitives needed by existing
   W5 and S3. Keep old W5 semantics and output fields; the new campaign has its
   own explicit scenario census. Extend installation inventory/compiler coverage
   for every new staged source.
5. Add the selected readiness/state cases to their existing owning Host scenarios,
   with handwritten outcomes. Ensure all exits join/clean original resources;
   avoid test success that leaves pending work or cleanup debt behind.
6. Update JSDoc, usage, tutorial and agent reference once at their existing owners.
   Link the nine-field adoption declaration; do not fork it into another contract.

### P2 — local verification and repeated implementation review

1. Run `pnpm docs:protocol:check`; full `pnpm check` remains the repository gate.
   Use exact accepted Node/TS/development pins and current FMS/source-quality scope.
   Missing native platform tools are not replaced by stubs or test-only success.
2. Run focused local functional/installed checks where available. Hosted CI owns
   the exact native PostgreSQL, Electron and Chromium campaigns; wait for their
   real results before merge. Record which local checks did/did not execute.
3. Independent code review round 1 covers publication races, history capacity,
   cleanup/authority custody and retained state. Another reader covers test-oracle
   independence, package lifecycle and cross-project portability.
4. Fix actionable findings and add only regression tests that discriminate the
   reported error. Round 2 inspects the material corrections and revised evidence.
5. Final round performs an installed-consumer/readiness walk-through from public
   documentation, checks no old declaration falsely acquires the new API, audits
   scenario counts and verifies the exact diff that will merge. Agent execution
   is agent evidence, not independent human approval or a production customer.
6. Preserve every review round's scope and exact reviewed input; no invented
   APPROVED, no self-review labeled independent, no hidden findings suppression.

### P3 — merge source, retain actual artifact, verify final delivery

1. Push each useful commit immediately. Update the Draft PR with implemented
   behavior, pending gates and review findings. Do not modify another owner's PR.
2. At the final source head, require native Node24 and Node26 success, full current
   and legacy installed checks, Docs/source/declaration/quality gates, repository
   admission and identity. Inspect review threads and fixes; preserve protections.
3. Verify the actual connected account and live applicable rulesets. Use the
   existing maintainer exception only if effective for that actor, exactly as
   AGENTS requires. Optional quota-exhausted review services are neutral, not an
   independent approval; a required gate is never waived as a convenience.
4. Remove Draft only after ready, merge the full reviewed expected head through
   the official route, then verify main commit/tree/author and await actual main
   CI results. A successful PR run does not substitute for resulting main.
5. Retain the exact new private 0.2.0 CI archive bytes and provenance from a
   successful producer run. Do not regenerate/repack an archive and call it the
   CI-produced artifact. Keep old 0.1.0 archive/provenance byte-for-byte unchanged.
6. Archive retention and tutorial pins may require a narrow follow-up PR because
   producer SHA/run and retained commit are only known after source qualification.
   Record the producer, retention and example-source identities separately; do
   not construct a self-referential commit pin or stop after only the first merge.
7. Qualify the current and retained 0.2.0 new-contract consumer, legacy 0.1 baseline,
   unchanged sibling pin, and the actual published tutorial install. Main checks
   must cover the final retention/pin diff too. Record all URLs/hashes/run IDs.
8. Complete the ledger only after these concrete results. Public registry release,
   paused Runtime/Keeper and real product integrations remain explicitly excluded,
   rather than quietly declared completed by this library deliverable.

## 11. Acceptance and review ledger

This is the only live status ledger for this increment. Add concise dated rows
with exact inputs, findings/corrections and evidence links as work happens.

| Item | Required result | Current status / evidence |
| --- | --- | --- |
| S0 baseline research | Pinned LMU/OpenClaw sources, bounded alternatives, retained raw diagnostic and original failures | Completed locally; [retained packet](../research/evidence/lmu-scale-plan-20261211/README.md) |
| Plan round 1 | Independent semantic, DX and scope critiques of full plan | Completed: 0 P1; 7 P2 observations covering 6 unique corrections; all corrected, see section 11.2 |
| Plan round 2 | Material correction review with explicit resolutions | Original findings resolved; one further bounded-concurrency clarification corrected and verified in round 3 |
| Plan round 3 | Fresh cross-lane acceptance/scope read | Completed: fresh reviewer 0 P1 / 0 P2 on corrected input, see section 11.2 |
| S1 history | No inner scan; full finite replay/capacity/custody regression | Implemented and qualified on reviewed source 48ed7704, including installed H64/128/256/512; successful main delivery is recorded below |
| S2 first observation | Exact contract and complete adverse observation coverage | Implemented and qualified on reviewed source 48ed7704; original observation, actual authority-flight and primary/cleanup controls passed |
| S3 selected scale | Installed 100/500-domain useful/isolated/native teardown rows; H64/128/256/512 | Final source passed installed 100/500 with 44/284 attempts and 111/551 plateaus; actual acquisition/disposal corrections reviewed and qualified |
| S4 readiness/state | Concrete useful before/after readiness and selected retained access/effect policy | Final source passed all three installed cases and preserves final-disposal/compound-acquisition failures and actual custody |
| S5 DX/version | Three entry paths; actual consumer simplification; 0.2 versus 0.1 public declaration/package proof | Source/version/routes delivered; all three local installed roles passed; an independent reader executed the published retained 0.2 guide, strict public declarations and empty-cache offline reinstall; exact inputs and final delivery receipt are joined in section 11.7 |
| Code review rounds | Independent initial review, correction review, final installed-consumer audit | Completed R1/R2/R3; all material findings corrected; fresh independent final source audit: 0 remaining P1/P2, see section 11.5 |
| Source PR / main | Exact reviewed head merged, both native runtimes and required checks passed on result | Delivered: PR #65, main 67bea1f3, both runtimes 159/159 and all applicable checks passed; see section 11.6 |
| Artifact retention / tutorial | Original successful CI-produced 0.2 archive retained; published install and final main verified | Original archive delivered by PR #66 at main 2f027518, both runtimes 159/159; retained-current harness and published installation independently verified; see section 11.7 and its associated PR receipt for final-head/main delivery |

### 11.1 Completion criteria

The in-scope result is complete when each selected lane and all required review,
installed/native, merge, main and retention results above have actual evidence;
no actionable P1/P2 finding remains; documentation states the selected guarantees
and limitations accurately; and another project can use the delivered contracts
without copying LMU internals or introducing a second capability owner.

### 11.2 Planning review observations

The initial Draft is PR #65, source checkpoint `a863df22635acec9392c18ea45b6c07b5a77c9b0`.
Its plan SHA-256 is `f295bf57e92713c6aee2fcd8fd39e377f9e4f6b20490d7a269f4fbbc7eb39cc3`.
The initial local `pnpm docs:protocol:check` passed: 61 documents, compiler-floor,
FMS, topology, source scope and all four strict compiler projects. This is not new
runtime qualification. Raw output is retained with the research packet.

Round 1 cross-reviews independently covered the sections each reader had not
authored. [Semantic review](../research/evidence/lmu-scale-plan-20261211/reviews/lmu-scale-plan-review-r1-semantics.md)
retains its exact four input fragments; [DX cross-review](../research/evidence/lmu-scale-plan-20261211/reviews/lmu-scale-plan-review-r1-dx.md)
read the initial assembled input; [author cross-review](../research/evidence/lmu-scale-plan-20261211/reviews/lmu-scale-plan-review-r1-author.md)
read the stated corrected working-copy hash. Their verdicts are respectively
0 P1/5 P2, 0 P1/2 P2, and 0 P1/0 P2. Repeated observation of the missing healthy
initial B is one unique correction, not two different defects.

| Finding | Concrete correction | Review disposition |
| --- | --- | --- |
| SEM-R1-01 | Explicit Node A-held-through-B→C case, retention 2, C completion before incompatible removal | Round 2 resolved |
| SEM-R1-02 | Same-record authorized expected-revision expansion advances basis; later writes recompute line count; literal state oracle | Round 2 resolved |
| SEM-R1-03 / DX-01 | Healthy initial B before four extra rounds, exact totals 44/284 | Round 2 resolved |
| SEM-R1-04 | Hundreds-member GM closure consistently excluded | Round 2 resolved |
| SEM-R1-05 | Correct ADR-0005 filename | Round 2 resolved |
| DX-02 | Orthogonal stale-revision and revoked-grant migration controls, no accepted effect or document change | Round 2 resolved |
| SEM-R2 concurrency | Separate H held roots/descendants from 16 fresh reads; wave progress uses first/useful observation rather than held completion | Round 3 resolved |

Round 2's frozen plan input is SHA-256
`0bf9b7c0d6dbbdc42b4a389eadc0bc9e34f30e96430dfe2abd42e375335ffc3e`.
Retain each exact review report and its actual scope; none is implementation
approval or a substitute for native/installed execution. The corrected plan received the fresh cross-lane reading before production edits.

Round 2 reports: [semantics](../research/evidence/lmu-scale-plan-20261211/reviews/lmu-scale-plan-review-r2-semantics.md)
and [DX](../research/evidence/lmu-scale-plan-20261211/reviews/lmu-scale-plan-review-r2-dx.md).
[Round 3 fresh review](../research/evidence/lmu-scale-plan-20261211/reviews/lmu-scale-plan-review-r3-fresh.md)
checked input SHA-256 `5e398aa376c8f567266cfe790a98bde1dc13ec676c0ffc0bac1f0fdf19d1d152`
and found 0 P1 / 0 P2. It independently verified the concurrency correction,
source-contract joins, current/legacy boundary and complete artifact delivery.
The corrected Docs check also passed (61 documents). These are planning gates;
they do not label unimplemented runtime behavior as qualified.

### 11.3 Initial implementation observations

Core/consumer checkpoint `6808069fe70b7658a56cdd0e45a510d388654366` implements
the reviewed observation and private history change with package version 0.2.0.
Checkpoint `8d677b0c222176d66f0397b57161d92b3977537c` adds the focused observation,
authority-flight and history tests. Subsequent native scale/state and installed
staging are a coherent next checkpoint, not silently attributed to those earlier
source SHAs.

Local verification retains original failures: four initial history failures were
an oracle's JSON property-order comparison, corrected to full request/head facts;
a scale TS7022 inference error was corrected with the explicit expected-count
type; the post-change diagnostic first hit a TS2877 import-path setup error, then
used relative paths without changing production. Corrected focused execution was
60/60, followed by 4/4 history checks after a review correction that gates authority
disposal on actual ownership release. Five isolated incorrect-publication controls
failed their intended assertions; the unchanged controls passed.

The unchanged diagnostic method on the actual production change measured H=512
final-update median 0.1414 ms and history construction 57.673 ms locally. Earlier
baseline values were 7.797 ms and 1,915.381 ms. Inputs and shared-executor/JIT noise
remain explicit; this is source diagnosis, not a stable speed-up factor or SLA.

Local installed run06 passed current0.2 plus original legacy0.1: direct publication
compiled/native execution, exact old-declaration TS2339, all history rows, both
domain counts, three state/readiness cases, original W5 and independent pins.
The runner recorded the prior two-read Node document getter while the working
copy was simplified to one capture during that run. Therefore the PASS belongs
to its staged hashes; the final one-read getter receives the exact-head hosted
campaign before merge. No platform gate is replaced by this local observation.

The [initial implementation packet](../research/evidence/lmu-scale-implementation-20261211/README.md)
retains the original local inputs and failures. Full hosted run 48884315765 on
`755421ad05d623dd0f62ee7a67b0cff4a758b47c` failed with 148/153 tests on each
runtime: the current composed TEST manifest still requested old LMU 0.1, and
the newly added observation assertion masked an existing negative custody oracle.
The exact current dependency was corrected to 0.2.0; the combined original oracle
still requires first unknown, latest unknown and independent native A/B custody.

Checkpoint `a3a4b9e36ffd836f23e9acaaf47a9f964c3f5db7` passed complete hosted
[run 48885908827](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48885908827):
**155/155** on each Node 24.22.3 / 26.12.1, zero failures/cancellations/skips/TODOs,
plus the aggregate native gate, portable authoring reference, admission, identity
and CodeQL. This result belongs to that checkpoint, before the later compound
acquisition-custody correction; it is not claimed as qualification of future bytes.

### 11.4 Implementation review and failure-path corrections

Three independent cross-lane R1 reviews each found 0 P1/2 P2: six observations
cover five unique findings because two readers found the same S4 final-disposal
escape. Their exact inputs, exclusions and findings are preserved in
[semantics](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r1-semantics.md),
[author](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r1-author.md)
and [DX](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r1-dx.md).

| Finding | Correction and targeted discriminator |
| --- | --- |
| Original first-publication test failure masked by cleanup failure | A local test helper retains both original errors; actual held preparation and successful owner release still occur in before/after fault probes |
| Installed history report drops aggregate members/causes | Bounded Node formatter in the existing generated runner preserves primary, cleanup and nested ownership diagnostics; all four rows retain the selected markers |
| S4 final disposal/removal escapes structured case reporting | Final action errors stay in the original case, retain its directory and allow later cases to report; actual source and two final-action fault profiles verify all three cases |
| S3 logical release alone permits authority disposal | Require logical release and every independent exact native file witness to be closed |
| Shared file acquisition fails after open before its owner is returned | Cover write/stat/identity/registration under exact descriptor cleanup and preserve both original and cleanup errors |
| R2: acquisition and its cleanup both fail before caller assignment | TEST-only typed error carries unresolved descriptor/path and original causes; existing preparation custody reports incomplete cleanup; S3, S4 and the shared W5 caller retain the unresolved census and forbid disposal/path removal |

R2 also checks that failed candidate initialization cannot leave the test driver
waiting forever for a never-entered readiness or useful-adoption milestone.
S4 uses its original first-publication observation; the legacy-compatible W5
caller uses its original completion. Neither path introduces a timeout, retry,
new production API or second lifecycle owner. Real A/B S4 file-failure probes
return all three failed reports, retain both causes and exact still-open native
descriptors, and never manufacture ownership release. The independent fault
probe explicitly recovers only its injected descriptors after preserving those
observations. Later shared-helper comment changes remain separate source hashes.

### 11.5 Final source review and qualification

All three R2 cross-reviews report zero remaining P1/P2 in their independent
correction scopes: [semantics](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r2-semantics.md),
[author](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r2-author.md)
and [DX](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r2-dx.md).
Each excludes approval of its own implementation and binds the actual commands
and unchanged inputs. The original preliminary R2 findings remain visible.

The [fresh R3 reviewer](../research/evidence/lmu-scale-implementation-20261211/reviews/lmu-scale-code-review-r3-fresh.md)
independently read the complete relevant implementation, installed-package gates
and practical contract/delivery documentation. Its 47-file input snapshot was
byte-compared with immutable source
`48ed7704ae9e1a35837e544b4ba71ccb5df1f905`; verdict **0 P1 / 0 P2**.
No implementation authorship, new test execution or GitHub approval is attributed
to that review. Additional review-evidence/ledger commits require their own
diff review and applicable checks; they do not silently change that source input.

Full native [run 48888033121](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48888033121)
passed **159/159** tests on each exact Node 24.22.3 / 26.12.1, with zero failures,
cancellations, skips or TODOs. Jobs are Node24
[150347158104](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48888033121/job/150347158104)
and Node26
[150347158137](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48888033121/job/150347158137);
the aggregate native gate, portable reference, admission, identity and CodeQL
also passed. Local Docs Protocol (61 documents), compiler-floor, FMS, topology,
source-scope and all four strict compiler projects passed on that same source.

Final evidence-head/main checks were subsequent delivery gates; section 11.6
records their result. The R3 source verdict does not by itself establish archive
retention or a published tutorial installation. Agent review does not complete
the separate human trial #46. The original 0.1 inputs remain unchanged.

### 11.6 Source merge and original successful-main archive

[PR #65](https://github.com/agent-teams-ai/live-module-updates/pull/65) merged the
reviewed final head `6645ca4bc73a0898a90e1a00776a22b423448c0a` as
`67bea1f3b8a914e9fa10e649191bf61c4f86299a`. Its actual tree
`7d305281c3359a8b56b358c668f7001392f6226a` equals the reviewed tree. Final-head
[run 48890998677](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48890998677)
and resulting-main
[run 48892338429](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48892338429)
each passed 159/159 on both exact runtimes, with zero failure/cancel/skip/TODO;
the native aggregate, portable reference, admission and Actions CodeQL passed.
The original source commits and final author match the canonical owner; the
merge used the verified existing maintainer review exception, with no separate
GitHub approval claimed. An initial merge request waited for the identity
check retriggered by a PR-description edit; it was retried only after success.
Optional Cubic returned neutral for its quota and is not counted as a review.

The [retained original 0.2 archive](../../tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/README.md)
contains 32,474 bytes, SHA-256
`2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05`.
Both original provider ZIP digests matched. All four ordinary/PostgreSQL/runtime
TGZ copies are byte-identical; all 41 members, actual package/source/lock inputs,
first-publication declarations and exact 64 PostgreSQL rows were checked.
The raw source receipts remain unchanged beside the archive. The provenance is
an unsigned verification record; no local pack supplies the retained bytes.

The [retention review](../research/evidence/lmu-scale-retention-20261211/review.md)
independently verified the original ZIPs, provider/source/runtime identities,
package members, locks and exact PostgreSQL rows, then all eight staged retention
inputs: **0 remaining P1 / 0 remaining P2**. All ten historical retention files
remain unchanged. Local Docs Protocol and fast source/compiler gates passed.

[PR #66](https://github.com/agent-teams-ai/live-module-updates/pull/66) merged
reviewed head `2b5211da6af6ef164f726e94a6966d39a5949d3a` as
`2f02751878869634353806d83ce2420bac1ef6a0`. Its actual tree
`277e66cdea7d48ca45558ab13236be88756fb90b` matches the reviewed retention tree.
The final-head [run 48894823427](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48894823427)
and resulting-main [run 48895819728](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48895819728)
each passed 159/159 on both runtimes, with zero failure/cancel/skip/TODO. The other
applicable gates passed. Actual main jobs are Node24
[150374002996](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48895819728/job/150374002996)
and Node26
[150374003098](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48895819728/job/150374003098),
with aggregate 150376508173. Source and final commit attribution were verified;
the existing maintainer review exception was used without weakening protections.

The actual merged retention SHA now pins the final ordinary/publication/testing
consumer route; the compatible example source remains separately pinned to
`67bea1f3b8a914e9fa10e649191bf61c4f86299a`. At that retention checkpoint, clean published installation, final consumer
review and resulting-main qualification remained separate delivery steps; section
11.7 records their next evidence boundary. There is no guessed retention SHA,
self-referential placeholder or public npm release.

### 11.7 Retained-current installed consumer and tutorial

The final follow-up extends the existing installed harness with one fixed
`retained-current` input. It uses actual retention commit
`2f02751878869634353806d83ce2420bac1ef6a0`, original source/archive directory
`67bea1f3b8a914e9fa10e649191bf61c4f86299a`, and the already verified SHA-256/SRI.
The existing ordinary/publication/testing consumers are reused. The shared
installed-byte verifier now enumerates every ordinary package file and refuses
symlinks or nonordinary members before requiring exact inventory equality.
Legacy coordinates and `independentPins(fresh, retained)` remain unchanged.

The focused local installed campaign passed all three actual artifact inputs
under Node 26.12.1, npm 11.21.3, pnpm 11.28.10 and TypeScript 7.0.2. The new retained
profile compiled and executed ordinary/publication consumers in both compiled
and native-TypeScript modes, reproduced 42→63→84 with retained A42 and nested A,
and passed the existing eight public authority laws. Its receipt records direct
publication awaiting and an unchanged ordinary result. It retains exactly two
consumer locks, its TGZ and its packed-consumer receipt. Resources, W5, history,
100/500 scale and state campaigns remain with the already selected original
roles; no such unexecuted campaign is reported as a retained-current success.
The genuine legacy archive still produces only the expected new-property
TS2339 after a valid baseline, and the existing independent-pin proof passed.

The tutorial downloads four maintained consumer files from the separate producer
source pin and runs `runPublicationConsumer()` directly. Its expected useful
result stays unchanged. It verifies archive SHA-256/SRI before installation and
the actual installed lock identity afterward; the historical 0.1 recipe remains
linked. Original observation, current knowledge, useful adoption and actual
retirement/custody remain separate contracts.

Local qualification used explicitly recorded dirty input hashes; it is not
final-head or Node 24 proof. The [delivery evidence packet](../research/evidence/lmu-retained-current-delivery-20261211/README.md)
retains its 59 original output/input files and manifest in a 60-member archive.
The previous output tree remains excluded from this new PASS claim.

The final independent [harness review](../research/evidence/lmu-retained-current-delivery-20261211/final-harness-review.md)
and [guide review](../research/evidence/lmu-retained-current-delivery-20261211/final-guide-review.md)
found **0 actionable P1 / 0 actionable P2**. They bind the exact source/guide
hashes, including the complete installed inventory and unchanged independent-pin
proof. Neither reviewer authored these final changes or executed the local test.
The actual five published files at
`7f9f744173bac0d7e276de63e0c572d79890dd4f` equal those reviewed inputs; its production
source tree remains `d245806aca9a8871abb9bf332d6cdd0686a2dd5a`.

A fresh reader started only from the immutable published tutorial at that commit,
without producer source checkout access. The untouched setup downloaded all four
maintained consumer sources and the original retained archive over HTTPS. The
clean install reproduced all eleven useful-result fields, including 42→63→84,
held/nested A, exact cleanup and refusal recovery, then passed all eight public
authority laws with eight disposals. Separate strict TypeScript 7.0.2 checking
resolved the installed public declarations under the ES2024-only library profile.
An additional independent directory with no node_modules and an initially empty
cache completed offline npm ci from the vendored TGZ and lock, then reproduced
both useful and authority outputs. The reader's report and raw packet preserve
its tool-path and extra-export-probe mistakes separately from the unchanged
published recipe. This is actual Node 26.12.1/npm 11.21.3 agent reproduction,
not Node 24 proof, human trial #46, public npm release or product adoption.

#### Final delivery receipt boundary

This section and its packet are a pre-merge evidence snapshot. The
[PR associated with the immutable published checkpoint](https://github.com/agent-teams-ai/live-module-updates/commit/7f9f744173bac0d7e276de63e0c572d79890dd4f)
carries the continuation of this delivery record: complete reviewed final head,
actual required check/run/job identities, fresh actor and effective rulesets,
expected-head squash result, verified actual main/tree/author and successful
resulting-main checks. Its final main artifact audit must inspect the actual
retained-current receipt and both consumer locks on each runtime, preserving the
three artifact roles. The pre-merge packet does not anticipate these results.
Completion still requires every concrete result in section 11.1; a green source
checkpoint or local install alone cannot satisfy that boundary.
