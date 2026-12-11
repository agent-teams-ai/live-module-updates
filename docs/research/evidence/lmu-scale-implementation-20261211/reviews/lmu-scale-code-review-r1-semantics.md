# LMU scale implementation review — round 1, semantics

Date: 2026-12-11. Reviewer: `/root/lmu_contract_semantics`.

**Verdict on the captured input: 0 P1, 2 P2.** Both P2 findings concern preservation
of failure evidence in new qualification paths. I found no new publication owner,
unbounded coordinator, early resource release caused by `firstPublication`, or
cross-project contract contradiction in the reviewed consumer changes.

This is a read-only independent source review. I did not run additional tests or
edit the reviewed lane. My own production/history/feature tests were excluded
from independent approval. The parent owns final exact-source installed/native
qualification and reviews of those files.

## Input identity and scope

The shared worktree base at capture was
`8d677b0c222176d66f0397b57161d92b3977537c`. The snapshot includes both committed
and then-uncommitted stable files. Exact inputs are retained at
`/tmp/lmu-scale-code-review-r1-semantics-inputs/`.

Manifest SHA-256:
`452517e355e2eb5a4b9e329f53af0d282db28dfda3f8109a7dc857047d7515fd`.

| Reviewed file | SHA-256 |
| --- | --- |
| `tests/module/consumer-contract.ts` | `983c0cdf3028ed1bc18521c894d36ce229d09da3af40aefc2e4b8f0de537cd71` |
| `tests/module/publication-contract.ts` | `ad7cb7ab003b5d2a810eb89dc2afe1d5a706b1901cdf995421a18f89c43878f6` |
| `tests/module/host-cases.ts` | `4d53c7706f5ffcaafc54cf0bb658be0a8ce9dccc023c0c9962450b26995a4a0c` |
| `tests/module/packed-consumer.test.ts` | `d2cce6d9a92251c26732344e4e064efb3a94391bf25e8eeac088465c98f89529` |
| `tests/module/adoption-workload.ts` | `9f49e59376fb421e1fc581a9c70e03ac4ef13234a7a89ceb605fa3deb576d199` |
| `tests/module/adoption-workload-host.ts` | `84828c4a628e268b697f52f4bfe1bd732daa162f593216154355e95069924449` |
| `tests/module/domain-scale-workload.ts` | `351124577ed9b7be60f99725a4963470eca330a0458ec3ed2b8597f2e0472e7c` |
| `tests/module/domain-scale-workload.test.ts` | `b858fbf21a291a2e3df03b599ef2a40e97fc968902814bbbeda9e4eb61640a7c` |
| `tests/module/state-readiness-workload.ts` | `a27867bfc36900b478440c543dd320f160cb93360310b272df16fa39887a9394` |
| `tests/module/native-node-authority.ts` | `966e52828a9d1ca0234f7c8588e0f0a66f41f3932b3ea860f50ed90dfe523211` |
| `tests/module/host-contract.ts` | `a2be9911f71d9e42eb93a8d4981dda541d865bed12a28ca942fc1440953daca6` |
| `docs/architecture/agent-module-reference.md` | `dbaf7042d5d41aaf0c9047953f516beaf91715beebf658efd790031fbf774617` |
| `docs/architecture/cooperative-operation-usage.md` | `9a8b29427ffee9e9cd270eeea1f631162cc12149901a99bd93aa10342359f17a` |
| `docs/tutorials/first-live-update.md` | `c186269ad144c81ccabb532dfedfa9f6025f78fb2cce9be349cce9c5aa1ed527` |
| `package.json` | `c94999c7e26829d2cebb87d3b5fb55221a04787b46a31a5e0a9ef74f9ce24388` |

## SEM-CODE-R1-01 — P2: installed history drops nested primary/cleanup failures

Source: `tests/module/packed-consumer.test.ts:180–190`, especially the generated
catch at line 185. `runHistoryWorkload` deliberately throws an `AggregateError`
containing both its original assertion/failure and teardown failures. A retained
ownership failure can also carry the current snapshot in `Error.cause`.

The generated `run-history.mjs` reduces every Error to `cause.stack ??
cause.message`. An AggregateError's stack does not contain its `errors` array or
the members' `cause` objects. Therefore a genuine wrong receipt plus a teardown
failure becomes only “bounded history workload or teardown failed” and the
aggregate stack in the persisted row. The runner continues and retains four
rows, but discards the facts needed to distinguish the primary defect from
remaining ownership. This conflicts with the plan's explicit preservation of
primary and teardown failures.

**Smallest correction:** retain the generated Node runner's caught Error through
`node:util.inspect` with a suitable explicit depth, or reuse an already present
bounded recursive error formatter that includes AggregateError members and
causes. This is test-report formatting; it needs no public API, source-workload
dependency, retry or second cleanup mechanism. Preserve the existing per-row
continue-and-report behavior.

Validation should target one caught AggregateError with distinct primary and
cleanup messages and a retained-owner cause; the stored string should contain
all three. A broad installed rerun is not required merely to establish that
formatter correction; the final existing installed gate still applies.

## SEM-CODE-R1-02 — P2: state/readiness teardown can discard its collected report

Source: `tests/module/state-readiness-workload.ts:34–53`, especially line51;
the calling `finally` at 239 and sequential case assembly at 245.

`finish` collects original scenario and cleanup failures in `CaseReport`, then
calls `authority.dispose()` and `rmSync(directory, ...)` outside a catch when
native ownership is discharged. If either of these final actions throws, the
exception escapes the scenario's `finally`; its collected `CaseReport` is never
returned. `runStateReadinessWorkload` then rejects before returning the other
case reports. The installed wrapper fails before `retainWorkload` can write the
structured partial evidence. For example, an original useful-result assertion
followed by a released-directory removal error loses the useful-result failure
and aborts the remaining selected cases.

**Smallest correction:** catch disposal and removal errors into `report.failures`,
preserve the existing primary entries, set `outcome: failed`, and retain the
directory path when final teardown cannot complete. Dispose only under the
already-established actual ownership condition; keep the final operations owned
and explicit. No new lifecycle abstraction is needed. If authority disposal
itself fails, do not remove the evidence tree behind that failure.

A narrow teardown-error discriminator can confirm that the report returns with
both original and final-cleanup facts and that subsequent cases remain possible.
No repeated timing/scale campaign is needed solely for this branch correction.

## Closed semantic concerns on this input

- The ordinary 0.2 consumer directly awaits the new field, then independently
  checks useful B and only then releases the held A operation. The shared
  optional TEST wait callback is used once and retains a genuine 0.1 owner
  notification recipe. It is not feature detection or a new production callback.
- Native Host cases replace polling of the same original publication fact.
  Lost-ACK and delayed cases explicitly expect unknown and reconcile the original
  handle. Current-head and useful-result checks remain separate; no unknown
  receipt is promoted from a head observation.
- Current/retained installations use genuine artifact bytes and declarations.
  The old declaration control requires one precise TS2339 diagnostic at the new
  property. Current consumer compilation checks installed declarations and the
  exact staged source inventory, without a source fallback or declaration shim.
- Docs distinguish first actual observation, latest inspect/reconcile knowledge,
  useful adoption, original completion and actual authority/native custody.
  Unknown is immutable as the first result; initial send/preparation states are
  not promised observations. The tutorial honestly retains its historical 0.1
  transcript and defers the new archive pin to the delivery ledger.
- Scale starts at most 8 domain actions per wave and limits fresh sweeps to 16.
  Held-A attempts wait for first/useful milestones, not their own held completion.
  The 10/50 held roots and bounded children remain separately described. Healthy
  cohorts execute initial B plus 4 further transitions; totals 44/284 and native
  plateaus 111/551 agree with the selected role census.
- Cross-domain correctness is checked against handwritten per-domain text and
  revision expectations. The additional wrong-domain invocation discriminator
  must reject a genuinely different native domain. Foreign receipts are rejected
  by the existing authority owner; no extra registry is introduced.
- The selected Node expansion uses the same canonical record, real generation/
  grant/expected-revision checks and a new state revision/basis. It preserves the
  old document projection, recomputes line count on later writes, and checks the
  literal Unicode/newline outcomes. Incompatible text removal is refused before
  acquisition while held A still requires it. There is no second migration store.
- Scale teardown releases original gates, reconciles original unknowns, joins
  actual close/retry and retains unresolved resources/paths. Artifact/native
  timing and fixed-point memory observations are explicitly limited; they are
  not a coherent 500-module closure or process-wide leak/SLA claim.

## Review limits and next round

I did not independently approve my S1/S2 production or history implementation.
The parent reported a passing local installed run with an acknowledged staged
source getter difference; I do not treat it as execution of every final byte.
The final exact-source CI/install remains required. Recheck only the two material
corrections and any additional changes in round 2, then use the final exact-head
gates for release readiness. Runtime/Keeper and plugin/EF implementation remain
outside this change.
