# LMU scale plan — independent semantic review, round 1

Reviewer: `/root/lmu_contract_semantics`.

Scope: read the core, DX and delivery fragments as one proposed plan, then extend
the review to the supplied qualification-case fragment. Compare semantic claims
with actual LMU source at `43c03c7a66776b80e0348d4fe7b51032e8b97a8c` in
`/tmp/lmu-scale-20261211`. No production source, Git state or tests were changed
or executed in this review. Earlier isolated history experiments are separately
recorded evidence, not tests executed as part of this review.

Exact input copies and SHA-256 values are retained in
`/tmp/lmu-scale-plan-review-r1-semantics-inputs/manifest.json`. This review did not
independently execute or re-audit the external OpenClaw implementation. The
comparison's source-only/no-superiority boundary was assessed.

## Decision

**No P1 found. Five actionable P2 plan corrections remain in the retained inputs.**
The initial missing-S3/S4 assembly finding is resolved at the fragment-availability
level by receipt of the case fragment; its selected state case still needs the
specific corrections below. Root has acknowledged the assembly and ADR-link
issues; intended future corrections are not treated as already-reviewed bytes.

The selected direct private Owner flag and the `firstPublication` actual-response
contract are coherent with the current operation. The explicit test-only wait
callback is a justified narrow seam, not a generalized runtime observer layer.

## Findings and concrete corrections

### SEM-R1-01 — P2: selected retained-state acceptance is still conditional and A/B-only; its required retention budget is absent

**Locations:** case fragment lines 116–124 and 155–158; core S4 row/selected
readiness-state scope. The fragment says “If this tranche accepts” and calls the
state example optional. Its actual order holds A through B only. The owner's
selected case is retained A through B→C.

**Source reason:** the reused workload selects
`maxRetainedPredecessors: 1`; coordinator `startUpdate` reserves the canonical
predecessor and checks the retention budget *before* compatibility
(`update-operation.ts:397–400`). With A retained and B current, a C attempt would
refuse `retention-capacity` before exercising the intended state compatibility.
Even a proposed incompatible removal at that point cannot prove its compatibility
guard with the one-predecessor budget.

**Correction:** select this case unconditionally. Give this separate small case
an explicit retention budget of at least two, leaving the 100/500-domain profile's
one-predecessor limit unchanged. Specify useful B and useful compatible C while A
is still held; preserve A's declared reader projection; check A's late write
refusal against the actual current receiver; reject a distinct incompatible
removal candidate before acquisition with capacity otherwise available; only
then release A and verify exact cleanup/state/C survival. State exactly which
native fixture and typed per-case options supply that budget. Do not turn the
limit increase into a production default.

### SEM-R1-02 — P2: migration atomicity/basis and the derived-field invariant are not yet a concrete selected owner contract

**Locations:** case fragment lines 120–124. “Against an expected revision” and
“atomically in the same canonical state owner” are sound requirements, but they
do not select what changes the publication basis or what a later ordinary text
write does to the new derived field.

**Failure interpretation:** an implementation can retain the old document
revision/schema, add `lineCount`, and leave the current basis unchanged. Another
implementation can increment revision and make stale prepared work fail. Both
fit the present prose. Existing `native-node-authority.ts:14` derives basis from
schema, document revision and grant revision; its ordinary write constructs a
new document at lines 97–103, which would drop an added field unless the selected
owner deliberately preserves/recomputes it.

**Correction:** choose one narrow TEST owner operation on the existing canonical
record. Recommended selection: check the current receiver permission and expected
document revision, preserve text, add its handwritten-verified line count,
advance document revision, and replace that one record atomically. The existing
basis then changes without another state store or migration epoch mechanism.
Specify whether subsequent allowed text writes recompute the derived field or
are outside this fixed case's permitted operations; do not leave the field stale
or silently discard it. Keep the initial and resulting records, including exact
revision and newline policy, in the independent oracle. Candidate preparation
does not perform the migration and later update failure does not roll it back.

This is a plan-precision issue, not a discovered production migration bug: LMU
does not own migration and the proposed TEST extension does not exist yet.

### SEM-R1-03 — P2: accepted-attempt census omits the healthy cohort's initial B transition in the executable order

**Locations:** case fragment lines 42, 63–79 and 85.

The parameter table and totals intend five accepted attempts for each healthy
churn domain: initial A→B plus four later distinct generations. Ordered step 2
starts B only for held-A domains. Steps 3–6 handle R/U/D/T. Step 7 then prescribes
four churn rounds without first explicitly publishing healthy B.

Following the ordered steps literally produces 38/238 accepted LMU attempts,
not 44/284: healthy counts are 6/46 and the missing initial transition accounts
for that exact difference.

**Correction:** add an explicit initial healthy A→B wave before the four extra
rounds, subject to the same concurrency bound, or change the chosen rounds and
totals consistently. The intended five-transition selection is already justified;
the smallest correction is to state that initial wave. Keep foreign rejected
authority receipts outside the receiving runtime's LMU attempt count as planned.

### SEM-R1-04 — P2: the core scope row still permits a large-closure experiment that the case fragment explicitly excludes

**Locations:** core line 41 versus case fragment lines 126–132 and 155–160.

Core currently permits reusing GM composition “if a bounded fixture is justified.”
The case fragment and parent's selected scope explicitly exclude a new
hundreds-member coherent GM closure campaign. Leaving both statements in the
assembled plan makes optional scope look authorized during implementation.

**Correction:** make the core row match the selected exclusion. Keep the already
required real composed reference running unchanged; report the hundreds-member
closure axis as unexecuted/excluded. A later useful graph belongs to a separately
selected owning proposal. No speculative GM fixture is needed to complete S1–S6.

### SEM-R1-05 — P2: broken authoritative renewal link

**Location:** delivery fragment line 9, section 8.

`../decisions/0005-process-owned-postgresql-reference.md` does not identify the
repository's ADR-0005. The actual file is
`../decisions/0005-postgresql-authority-reference.md`; its quiescent section starts
at line 190. Correct the filename, preferably linking its existing quiescent
same-head-renewal heading. Root has acknowledged this correction; the retained
delivery input still contains the old link.

## Initial assembly observation resolved by the added fragment

The first three supplied fragments named/estimated S3/S4 but skipped from public
observation material to section 8 without the actual scale/readiness/state case
selection. Receipt of the case fragment supplies the missing detailed independent
domain profile, native witnesses, bounded teardown and readiness scenario.
Canonical assembly must include it and resolve the state/scope/count findings
above. A new broader specification or second ledger is unnecessary.

## Sound decisions that should remain intact

1. **Private history optimization:** moving the existing flag to `Owner` removes
   the inner search without compaction, identity reuse, a second index or another
   coordinator. Initial false and repeated forgotten semantics preserve charge
   and lifetime separation. The scratch timings remain diagnostics, not gates.
2. **Actual first observation:** the DX fragment excludes initial send-state
   unknown and initial not-requested. Explicit lookup and actual errors are
   eligible. Before-request reconcile stays a no-op. This matches the current
   transition/normalization structure and prevents premature progress claims.
3. **Immutable observation versus current fact:** first unknown remains unknown
   after later receipt recovery; current head, adoption, completion and physical
   release remain distinct. Opaque cause values are not falsely deep-frozen.
4. **Authority-flight custody:** a known lookup receipt can precede original
   publish settlement; the new Promise does not clear that existing hold. FP10–12
   and existing native discriminator are the correct acceptance boundary.
5. **Preparation/close races:** close does not invent not-requested while real
   preparation is still pending or reject a still-possible publication. The plan
   keeps source ownership, explicit reconciliation and real cleanup decisive.
6. **Legacy/current consumer seam:** one optional TEST-only `(UpdateHandle) =>
   Promise<void>` wait is sufficient. The default preserves old declarations;
   the new caller explicitly supplies firstPublication and actually bypasses the
   old authority wrapper. Assertions that the function ran plus compiler failure
   against old declarations prevent a silently passing fallback. No generalized
   strategy object, capability probing, second authority or duplicated scenario
   is justified.
7. **Finite bounds:** 100/500-domain concurrency, history, work, files, authority
   receipts and setup failures are explicit. Original 0.1.0 bytes and evidence
   remain intact. More domains do not imply a large coherent graph or unlimited
   updates.
8. **Paused owner boundary:** ordinary native LMU fixtures do not add outer
   coordinator transfer, stable queue, Runtime/Keeper renewal, generic supervisor
   or plugin/GM implementation. The literal “ГО” boundary remains exact. The
   future alternatives are clearly proposals rather than hidden TODOs.

## Nonblocking implementation precision

Core historical-owner acceptance mentions `firstPublication` together with S1's
existing behavior checks. Keep S1 standalone tests compatible with the baseline;
add that new-Promise replay assertion to joint S1+S2/current-package acceptance.
Legacy 0.1.0 must continue to prove its real original surface, as the DX fragment
already requires. This is a dependency clarification, not a separate P2.

No tests were requested or run for this plan review. Before production work,
review the canonical corrected document and its exact input identity. The
review's no-P1 result is not implementation approval, native qualification or a
claim that the five P2 corrections are already in the final document.
