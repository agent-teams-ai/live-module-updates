# LMU scale plan — semantic correction review, round 2

Reviewer: `/root/lmu_contract_semantics`.

Reviewed frozen input: `/tmp/lmu-scale-plan-r2.md`.

Verified SHA-256:
`0bf9b7c0d6dbbdc42b4a389eadc0bc9e34f30e96430dfe2abd42e375335ffc3e`.

Scope: verify all five SEM round-1 corrections in the assembled plan, recheck
first-publication/finite-history lifetime joins, and inspect the changed scale
and retained-state selection for contradictions. Reference source remains LMU
`43c03c7a66776b80e0348d4fe7b51032e8b97a8c`. No production edits, Git mutations,
test execution or new performance experiments were performed for this review.

## Result

**All five original SEM P2 findings are resolved in this frozen input. No P1
found. One new narrow P2 remains in the count-bounded scale wording.**

Root acknowledged the new P2 and supplied a concrete correction for the next
revision. This report does not claim that the proposed correction is already
present in the reviewed hash; the fresh round-3 reader should check its bytes.

## Resolution of the five round-1 findings

| ID | Result | Evidence in the frozen plan |
| --- | --- | --- |
| SEM-R1-01 — conditional A/B-only state case and missing retention room | Resolved | Scope row 50 and section 6.8 select the case. Line 394 explicitly retains A through useful B and C, selects maxAttempts=4 / maxCandidates=1 / maxRetainedPredecessors=2 / maxActiveWork=8, and waits for C's original completion before the removal attempt. This permits compatibility to run without conflating the small case with the scale profile's one-predecessor budget. |
| SEM-R1-02 — migration/basis and derived-field contract unspecified | Resolved | Lines 392 and 396 select the existing Node Map owner and one atomic record action using current receiver permission plus expected document revision. Revision advances and therefore changes existing publication basis. Later authorized text writes recompute lineCount in that record. Lines 398–400 add stale-revision and revoked-grant rejecting actions, separate grant metadata, exact text/newline/revision values and literal expected counts. No second state store or generic migration mechanism is introduced. |
| SEM-R1-03 — healthy cohort initial B absent from ordered steps | Resolved | Step 7 at line 347 explicitly publishes initial healthy B, waits for its completion/useful result, then performs four additional transitions. The five attempts per healthy domain produce the stated 44/284 totals at line 357. |
| SEM-R1-04 — core allowed a large GM closure while case scope excluded it | Resolved | Core row 49 and section 6.9 both expressly exclude the hundreds-member closure campaign and retain the existing real composed proof. Independent-domain evidence does not acquire a graph-size claim. |
| SEM-R1-05 — wrong ADR-0005 filename | Resolved | Line 504 now points to `0005-postgresql-authority-reference.md`. The surrounding renewal description retains actual joins, single-owner admission and durable bounds surviving local renewal. |

The original missing-case assembly observation is also resolved: sections
6.1–6.9 now contain the native count profile, exact fault/census sequence, real
ownership witnesses, teardown, readiness and selected state case.

## New finding: SEM-R2-01 — P2, distinguish fresh-call concurrency from retained original work

**Location:** section 6.2, especially lines 310, 315–317, together with step 2
at line 337 and the later useful sweeps at line 347.

The profile intentionally holds H=N/10 original A operations. At N=500 that is
50 simultaneously retained roots. The table nevertheless says useful-read
concurrency is “at most 16 total,” while useful B/sweep and automatic adoption
calls also occur. A reader implementing that limit around every invocation's
original Promise cannot establish the required 50-held plateau: the first 16
would occupy the limiter until the deliberately later release. Conversely, a
report claiming 16 total active calls would undercount the owned originals.

The eight-domain update wave needs the same distinction. It limits the bounded
start/first-observation/useful-milestone work; it cannot mean at most eight
unsettled original update completions while the scenario deliberately keeps
50 held-A updates and an unknown publication outstanding. Waiting for those
original completions inside the waves would prevent reaching the intended
plateau and later cleanup phase.

**Concrete correction accepted by root for the next revision:**

- The 16-call limit applies to fresh ordinary sweep/read calls only.
- H held original roots and at most H registered nested children are separately
  bounded, with up to eight automatic adoption calls in the selected waves.
- The eight-domain wave joins admission/first-observation/useful milestones;
  retained/unknown original handles remain in the existing teardown inventory
  and are joined only after their actual barriers/outcomes can settle.
- Keep the per-domain maxActiveWork=8 invariant. Record the actual owned work
  census, rather than presenting the fresh-call limiter as a bound on all work.
- Add no global scheduler, queue, generic semaphore framework or new lifecycle
  mechanism. This is a precise fixture bound and sequencing clarification.

This finding concerns the executable profile and truthful bound description,
not a production LMU defect. The original five corrected decisions do not need
to be reopened.

## Rechecked semantic joins

### First publication

Sections 5.2–5.4 still distinguish actual normalized owner observations from the
initial sent-state `unknown` and initial `not-requested`. Before-request reconcile
is explicitly ineligible. Actual publish/lookup results, normalized failures and
final no-publication paths provide the observation. The first unknown is immutable
even after later successful lookup; the current receipt remains in inspect and
explicit reconcile. Capture precedes avoidable adoption/provider reentrancy.

FP10–12 preserve the important split between known original receipt and actual
publish/lookup flights still borrowing Host infrastructure. No observation callback
clears those holds, starts another owner call or manufactures cleanup. FP16–17
keep real preparation and still-possible publication accountable across close.
Opaque cause values are not promised deep immutability. There is no new liveness
deadline or automatic retry/reconciliation policy.

The narrowly selected TEST wait callback remains sound. The shared scenario uses
only old-compatible types; the new caller explicitly supplies firstPublication
and receives raw authority. The legacy path is selected by its caller, not runtime
capability detection. Current/legacy declaration proofs and independent pins
remain separate from the supported new field.

### Finite history and ownership

Section 4.1 retains all original attempts and identities, changes only how the
existing candidate flag is cleared after real forgetting, and keeps initial
ownership separate from a candidate charge. It includes debt, authority-flight,
partial/late preparation and repeated-cleanup regression obligations. Timings are
diagnostic and cannot pass a correctness gate by averaging or threshold tuning.

Line 159 now explicitly keeps the 64/128/256/512 in-process history authority
separate from the native scale authority's 32-receipt bound. New firstPublication
replay assertions occur only after S2 and on providing artifacts. The preserved
0.1.0 archive is not required to implement the new field.

For the selected A/B/C case, C completion correctly joins B retirement rather
than A's still-held root. B's earlier update completion can remain pending on A;
that must not be mistaken for B's own generation remaining alive. The plan's
separate A hold, C useful result, original handle joins and exact native witnesses
support the correct interpretation.

### Scope and delivery

Runtime/Keeper remains paused until the literal owner “ГО”; quiescent renewal
is described as the existing separate profile, not a new S1–S6 integration.
There is no handoff of live handles to a second coordinator, durable-history
reset, plugin/GM implementation or product migration. The chosen state fixture
is Node-only in-process evidence with unchanged default profiles, not a new
Chromium or crash-durable migration claim.

The source/archive/retention/example-source identity chain, old-byte preservation,
current and legacy package checks, exact reviewed merge head and resulting-main
gates remain required. A source-only plan review is not CI/native qualification,
human adoption or production readiness.

## Nonblocking implementation note

When implementing section 6.8, keep A's barrier held through the intended current
C write and incompatible-removal check, then release A for its old projection
read/write-refusal and final join. The paragraph's “only then release A” should be
read with the explicit held-A oracle at line 400. An ordered implementation can
make this sequence obvious without another policy choice or test framework.

Final status for this exact input: **0 P1; 1 P2 open (SEM-R2-01); all 5 SEM-R1
findings resolved.**
