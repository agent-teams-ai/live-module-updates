# Round 2 focused correction review: scale and retained state

## Exact input and scope

- Reviewer: `lmu_contract_dx`.
- Frozen input: `/tmp/lmu-scale-plan-r2.md`.
- SHA-256: `0bf9b7c0d6dbbdc42b4a389eadc0bc9e34f30e96430dfe2abd42e375335ffc3e`.
- Input size: 77,767 bytes; 684 lines.
- Baseline source: `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`, inspected in `/tmp/lmu-scale-20261211`.
- Prior review: `/tmp/lmu-scale-plan-review-r1-dx.md`, whose original input was SHA-256 `f295bf57e92713c6aee2fcd8fd39e377f9e4f6b20490d7a269f4fbbc7eb39cc3`.

This is the requested focused correction review of the two R1 DX P2 findings, the historical-authority capacity clarification, and their joins to scope, evidence and delivery. It independently covers the relevant material in sections 4, 6 and 8–11. Sections 5 and 7 contain material I drafted; checking their joins is not counted as independent review of those contracts. No implementation, tests, dependency changes or Git/PR mutations were performed.

## Verdict

**0 P1, 0 P2 in this focused corrected input. Both R1 DX P2 findings are resolved at plan level.** This verdict establishes the selected requirements and executable acceptance sequence; it is not evidence that the proposed implementation or installed/native campaigns have already passed.

## Resolution of P2-DX-01: initial B and actual campaign counts

Section 6.4 step 7 now explicitly publishes the initial B in every healthy churn domain, awaits its original completion and useful B result, and only then performs four additional distinct generations. The transition count is therefore five per healthy domain, consistent with section 6.2 and the final census.

| N | Held cohort H | Healthy cohort M−H−4 | Accepted attempts | Stable generation files with T closed |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 10 | 6 | `10 + 1 + 1 + 2 + 5*6 = 44` | `100 − 1 + 10 + 2 = 111` |
| 500 | 50 | 46 | `50 + 1 + 1 + 2 + 5*46 = 284` | `500 − 1 + 50 + 2 = 551` |

The terms outside healthy churn are one accepted attempt in each held domain, one in U, one in D, and two in R. Initial construction, retention-capacity start refusals, T teardown and the direct foreign authority request do not add LMU accepted attempts. The foreign rejected receipt remains reported separately. Each domain stays below `maxAttempts: 16`; the count is not misrepresented as history within one coordinator. Update concurrency remains bounded at eight. The separate sentinel is excluded from the generation-file totals and included explicitly in resource observations.

The originally missing transition is now in the executable sequence, rather than only in a parameter table or claimed result. **P2-DX-01 resolved.**

## Resolution of P2-DX-02: rejecting migration controls

Section 6.8 now prescribes rejecting owner actions for stale expected revision and revoked live grant before the one accepted transformation. The actual canonical document and accepted-migration effect count are snapshotted after deliberate grant setup; each rejection must preserve both, with zero accepted migration effects. Grant metadata changes are accounted for separately, and the real owner restores authorization before success.

This supplies the missing evidence for the two conditional permissions of the transformation. The later retained-A write refusal and incompatible-removal candidate remain separate controls and are no longer standing in for migration permission checks. Exactly one accepted migration is required, and the observed canonical record must contain the derived field; a B result that merely recalculates it outside the owner is insufficient.

The two negative controls must remain orthogonal in implementation: live grant with stale revision, and revoked grant with current revision, each under the current generation and unchanged compatible schema. Otherwise one invalid condition could mask the other. This is the execution meaning of the two selected controls, not a request for a larger migration framework. Code review should inspect their inputs and refusal assertions directly.

The earlier grant-setup ambiguity is removed by requiring the document snapshot after grant setup. The positive path then proves that the owner is capable of accepting the action with valid inputs. **P2-DX-02 resolved.**

## New state-profile details and source consistency

The selected profile is now concrete: the existing in-process Node Map authority, compiled and executed through the installed Node-native consumer on both supported Node versions. It does not add a Chromium expansion claim or a durable migration claim. A narrowly typed TEST record/projection must leave unrelated default profiles unchanged.

The handwritten record sequence is internally consistent:

| Observation | Text | Revision | Stored line count |
| --- | --- | ---: | ---: |
| Ordinary authorized setup write | `first\nδεύτερο😀\n` | 1 | Expansion not yet present |
| One accepted expansion | Same exact text | 2 | 3 |
| Authorized C text write | `changed\n尾` | 3 | 2 |

Here `\n` denotes a newline and the defined count includes a trailing empty segment. The expected values are literals independent of the transformation. The C write must atomically recompute the stored derived field, which specifically addresses the baseline Node `write()` behavior that otherwise replaces only `{revision, text}`. Held A reads the compatible current text/revision through its original projection after C; the plan does not falsely promise a frozen old state snapshot. A protected write remains fenced by the current receiver, and A cleanup must preserve both the canonical transformed record and C's exact native owner.

`maxAttempts: 4`, one candidate, two retained predecessors and eight active work slots are adequate for this selected sequence. B and C are two accepted updates; the incompatible-removal candidate is a third accepted start that can reach compatibility. The three Host migration actions are receiver actions, not LMU update attempts. With A retained, C may temporarily require both A and B retirement capacity. Awaiting C's original completion discharges B before the removal candidate reserves C; this avoids accidental early retention-capacity refusal. Source `terminal()` joins an attempt's own predecessor cleanup, so C completion can settle while A remains held by B's earlier update. The 100/500-domain campaign retains its separate one-predecessor limit.

## Historical-capacity clarification

Section 4.1 explicitly selects the existing configurable `createConsumerAuthority` helper with matching finite runtime/history inputs and in-process owners. That helper accepts a receipt capacity parameter. The separate native scale authority's hard-coded 32 receipts and the domain campaign's 16 attempts are neither reused for the H=64/128/256/512 rows nor silently increased.

The history regression continues to require all original historical snapshots, handles, completions and receipts, plus the new first observation only after the artifact provides it. Capacity refusal must occur before acquisition while useful current calls remain available. The source optimization does not authorize historical eviction or unlimited renewal. Timing remains diagnostic, and native-resource proof stays in its separate installed/native lanes. The R1 non-blocking clarification is resolved.

## Scope and claim joins

- The domain scale gate still selects one 100-domain and one 500-domain case for the freshly packed 0.2.0 archive on each selected runtime. Legacy 0.1.0 retains its existing W5 evidence; it does not acquire a retrospective new-API or scale claim.
- Hundreds of independent domains remain distinct from hundreds of members in a coherent GM closure. The latter is expressly unexecuted and excluded, while the existing real composed closure remains required.
- Readiness stays under existing `prepare()` custody with a data-dependent useful result and a premature-readiness rejecting control. No public lifecycle hook, Host SDK, migration registry or new global owner is introduced.
- Sections 8–9 preserve finite budgets, actual original owners, known receipt versus current head versus useful adoption, original outcomes and explicit recovery. The state case does not reopen paused Runtime/Keeper or another agent's plugin/EF/GM implementation.
- Sections 10–11 still require concrete implementation, installed/native results, independent code review, expected-head merge, actual resulting-main checks, original successful CI archive retention, exact tutorial pins and final installed proof. They do not label this reviewed plan as implemented or qualified.

## Evidence consulted for this focused review

- Frozen R2 sections 4.1, 6.2–6.9, 8–9 and the implementation/delivery/acceptance joins in sections 10–11.
- Original R1 review and its preserved original-input hash and later-working-copy note.
- `tests/module/native-node-authority.ts`: canonical owner record, document/grant revision basis, 32-receipt bound, current-generation/grant/schema/revision permission checks, and baseline document replacement.
- `tests/module/consumer-authority.ts`: explicit finite configurable receipt capacity and in-process historical owner.
- `src/features/update-operation/application/update-operation.ts`: retirement budget and start ordering, original predecessor association, refresh and capacity gates.
- `src/features/update-operation/application/operation-state.ts`: per-attempt predecessor cleanup and completion terminality.

No runtime result, performance sample or hosted check was newly executed by this review. Implementation and delivery remain pending until their own exact-input evidence exists.
