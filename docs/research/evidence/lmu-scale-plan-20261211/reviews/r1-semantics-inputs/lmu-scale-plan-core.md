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

Execution status at this initial draft: research and scratch-only history
experiments complete; production implementation, plan reviews, new qualification
and merge pending. Update the ledger in section 11 with actual commit/run inputs.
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
| Large coherent composition | Treat separately from domain count; reuse actual GM composition if a bounded fixture is justified; never infer this result from the independent-domain campaign | Existing GM public API; no GM implementation change |
| Mandatory readiness and retained reads | Add only concrete missing selected scenarios; continue to use existing readiness, receiver fence and state-owner contracts | Host owns state policy; LMU joins actual preparation/work |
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
| S4 | Mandatory readiness and concrete A/B/C retained-state scenario | Existing ports; S2 for observation | 100–240 test | 4 / 8 / 7 |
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
