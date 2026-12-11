# Round 1 independent cross-review: scale, retained state and delivery

## Input and scope

- Reviewer: `lmu_contract_dx`.
- Reviewed file: `/tmp/lmu-scale-20261211/docs/reference/lmu-scale-and-continuity-plan.md`.
- Exact reviewed SHA-256: `f295bf57e92713c6aee2fcd8fd39e377f9e4f6b20490d7a269f4fbbc7eb39cc3`.
- Reviewed input: 74,966 bytes, 676 lines.
- Baseline source: `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`.
- Independent cross-review scope: sections 1–4, 6 and 8–11, with source checks of the existing native workload, Node authority, historical diagnostic and package orchestration.
- Sections 5 and 7 contain material I drafted. I read their joins for consistency but do not count that self-read as independent review of those contracts.
- No implementation, tests, dependency changes or Git/PR mutations performed. Arithmetic below was independently recalculated from the proposed profile. Primary OpenClaw excerpts were fetched at the plan's exact commit to verify the bounded comparison statements.

## Verdict

**0 P1, 2 P2. Request correction before implementation.** Both findings are concrete acceptance gaps in independently reviewed sections. No new owner permission or infrastructure is needed to correct them.

## P2-DX-01 — Healthy-domain initial transition is missing from the exact scenario

**Location:** section 6.2 churn selection; section 6.4 step 7 (line 345) and accepted-attempt census (line 355).

The parameter table and census require five transitions per healthy churn domain: initial A → B and four additional generations. However, the exact sequence starts B only in the held-A cohort at step 2, the unknown domain at step 4 and the cleanup-debt domain at step 5. R remains on A and T closes. Step 7 gives the remaining healthy domains only four transitions. No preceding step publishes their initial B.

The counts differ materially:

| N | Healthy churn domains | Attempts from the literal four-round sequence | Claimed attempts with five transitions |
| ---: | ---: | ---: | ---: |
| 100 | 6 | `10 + 1 + 1 + 2 + 4*6 = 38` | `10 + 1 + 1 + 2 + 5*6 = 44` |
| 500 | 46 | `50 + 1 + 1 + 2 + 4*46 = 238` | `50 + 1 + 1 + 2 + 5*46 = 284` |

This would either fail the advertised acceptance census or silently test a different workload. Both versions stay within the finite limits, so budget assertions alone will not reveal the mistaken selection.

**Smallest correction:** explicitly publish and complete initial B once in every healthy churn domain before the four additional rounds, with useful B and expected-head/native-owner assertions. Keep concurrency at eight and retain H/U/D obligations throughout. Update the exact step text so the parameter table, generated IDs and expected totals describe the same sequence. A distinct initial transition within step 7 is sufficient; no new phase framework is needed.

**Acceptance of the correction:** the planned trace names five accepted transitions per healthy domain, one per held/U/D domain and two in R; the totals are exactly 44 and 284, with fresh start refusals and the foreign authority request recorded separately.

## P2-DX-02 — The migration authorization/revision contract has no rejecting evidence

**Location:** section 6.8, specifically the selected migration contract (line 390) and acceptance description (lines 392–394).

The plan requires the additive Host migration to run against an expected revision and live authorization, atomically in the existing canonical owner. Its prescribed execution contains one valid migration, retained reads, a stale-generation A write after publication and a candidate that would remove required `text`. Those last two controls do not exercise the migration action's own revision or authorization checks.

A migration implementation that ignores `expectedRevision`, or one that ignores a revoked grant, can pass every currently specified S4 observation because the only migration call supplies current valid inputs. This matters at the Host-owned irreversible state transition: the text promises conditional authority, while the test would establish only successful transformation.

The existing source has actual checks available to reuse: `tests/module/native-node-authority.ts` binds publication basis to document/grant revisions and checks generation, grant, schema and expected revision in its receiver. `write()` currently replaces `{revision, text}`. A narrowly typed additive migration extension must preserve those owner conditions rather than merely compute a derived field outside the owner.

**Smallest correction:** add two rejecting calls to this same small S4 case, before the one accepted migration:

1. With live authorization but a stale expected revision, migration refuses; the exact canonical document record and accepted-migration effect count remain unchanged.
2. With the current expected revision but revoked authorization, migration refuses; the exact canonical document record and accepted-migration effect count remain unchanged. Restore authorization through the actual owner before the positive call. Any deliberate grant metadata change is reported separately from document immutability.

Then execute the one successful migration and existing A → B → C path. Keep the expected transformed record literal independent of the implementation and observe the actual canonical record, not only a B result that could recompute the field without migration. Do not add a generic migration suite, journal or second state store.

**Acceptance of the correction:** the selected scenario has zero accepted migration effects after both refusals, exactly one after the authorized/current-revision call, and the same retained-read/current-effect/native-cleanup evidence already required. Deliberately omitting either condition would fail its specific oracle.

## Non-blocking clarification

The history rows H=64/128/256/512 need an explicit link to their selected authority capacity. The inspected scratch diagnostic already uses `consumer-authority.ts` with matching configurable capacity and in-memory owners. The native scale authority instead hard-codes 32 receipts and the domain scale runtime uses 16 attempts. Those profiles are intentionally distinct, but the plan should say explicitly which owner/limits the installed history regression uses so implementation does not accidentally reuse the 32-receipt native fixture and count later refusals as successful history. This is a clarification, not a third P2: the referenced retained diagnostic already identifies a legitimate matching-capacity mechanism.

## Reviewed conclusions without findings

- The independent-domain, coherent-closure and per-runtime history axes are correctly separated. Excluding hundreds-member GM construction is explicit and preserves the other owner's lane; no fake graph or no-op module count is selected.
- The domain roles sum to N. Held/unknown/debt/T-close plateau counts `N - 1 + H + 2` correctly give 111 and 551 generation files, plus the independent sentinel. The stated generation acquisition envelope is a conservative bound, not a claimed exact peak.
- The per-domain 16-attempt, one-candidate, one-retained-predecessor, eight-work limits are adequate for the corrected scale sequence. The foreign wrong-domain request is correctly separated from LMU accepted attempts and its extra rejected authority receipt is acknowledged.
- The cleanup policy preserves failure, waits on actual owners, uses bounded/all-settled teardown, and retains unmatched resources/evidence. An owner failure in one domain does not authorize abandonment of the other domains or a false aggregate pass.
- S1's direct existing Owner flag removes the demonstrated inner historical scan without introducing an index, eviction or new public owner. The retained diagnostic supports the source diagnosis and clearly separates timings from qualification/SLA claims.
- Readiness remains under `prepare()` and the original custody. A useful data-dependent B oracle plus premature-readiness rejecting control is a suitable bounded test; no new readiness API is selected.
- The A → B → C case explicitly requires a separate sufficient retention limit and cannot accidentally inherit the domain campaign's one-predecessor limit. It preserves old read behavior, current receiver fencing and exact-generation cleanup; arbitrary mixed-version writes and crash-durable migration remain excluded.
- The private delivery chain includes reviewed source, required PR checks, merge, resulting-main checks, original CI archive bytes, separate retention identity, exact example/tutorial pins, installed new-contract proof and final main verification. It does not stop after the first code merge or mutate legacy archive provenance.
- The plan uses one operation feature and existing Ports/Resources/testing/package mechanisms. No speculative Host SDK, global coordinator, migration engine, subscriber registry or new Runtime/Keeper work is required.
- OpenClaw source at `396d1eb4c0e46639fe9b3b4a3c84ab07ace01590` supports the plan's limited observations: manifest opt-in generation overlap/resource constraints, startup readiness joining, carried-intent/superseded handling, and HTTP 503 with Retry-After during the selected handoff. The plan does not convert these source readings into an executed competitor benchmark.

## Evidence consulted

- Plan input and source listed above.
- `tests/module/adoption-workload.ts`, `tests/module/adoption-workload.test.ts`, `tests/module/native-node-authority.ts`, `tests/module/host-contract.ts`, `tests/module/packed-consumer.test.ts`.
- `src/features/update-operation/application/update-operation.ts`, `operation-state.ts`, `generation.ts` and `invocation.ts` from the inspected baseline context.
- `docs/research/evidence/lmu-scale-plan-20261211/history-diagnostic.tar.xz`, embedded original README: finite history inputs, matching authority capacity, resource limits, independent behavior assertions and preserved failures.
- Pinned OpenClaw `docs/plugins/manifest.md` lines 219–246; `src/gateway/config-reload.ts` lines 1335–1382; `src/gateway/config-reload-candidates.ts` lines 146–178; `src/plugins/http-route-owner.ts` lines 38–43. Source blobs observed respectively: `20acd3e3946f35b3f81c6ab382fa155880103324`, `d630cf37b155fb07e1c0605bd33f6bd1de6489fe`, `211d45c90e8ea45f525daa08312197c5acc3251b`, `3d670f361086ee5b4e0949ceed8aaad2b67c3be7`.

No runtime or hosted result was newly executed in this review. The original draft hash, not a later corrected plan, is the input for this verdict. A later correction must receive its own reviewed hash and resolution record.

## Later working-copy observation, outside the R1 verdict

While this report was being saved, the canonical plan changed to SHA-256 `9ba6769e0f4564bc4661389ecee61e02304ac7f8d87098454c4893b532c3f76b`. Its step 7 now explicitly publishes/completes the healthy cohort's initial B before four additional generations. This addresses the specific missing transition identified by P2-DX-01; the original reviewed hash and finding remain preserved above. The coordinator has also accepted P2-DX-02 for correction. This note is not a full review or approval of the changed plan; the frozen corrected input receives the requested focused R2 separately.
