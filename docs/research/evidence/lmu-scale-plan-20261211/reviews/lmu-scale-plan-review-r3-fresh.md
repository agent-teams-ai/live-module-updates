# LMU scale plan — Round 3 fresh cross-lane review

Date: 2026-12-11

## Exact reviewed input and verdict

- Frozen plan: `/tmp/lmu-scale-plan-r3.md`, 718 lines.
- Verified SHA-256: `5e398aa376c8f567266cfe790a98bde1dc13ec676c0ffc0bac1f0fdf19d1d152`.
- Source baseline: `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`.
- Inspected checkout: `/tmp/lmu-scale-20261211`, HEAD `a863df22635acec9392c18ea45b6c07b5a77c9b0` (Draft PR #65 plan checkpoint). Read-only comparison found no difference from the source baseline in `src`, `tests/module`, `.github/workflows`, or `package.json`. The working documentation changes were not substituted for the frozen review input.
- Reviewer: fresh independent cross-lane agent; no authorship of this plan or its prior corrections.

**Findings: 0 P1, 0 P2. No material plan correction is required from this review.**

The corrected plan is sufficiently concrete for the already authorized bounded implementation to begin. This conclusion is a source-backed plan review, not implementation approval, a GitHub `APPROVED` review, native qualification, installation evidence, or product acceptance. Implementation and the specified execution/delivery gates remain pending.

The Round 2 concurrency finding is resolved: sections 6.2–6.4 now separate finite held roots and descendants from fresh ordinary calls, and the update wave advances on the relevant first observation/useful milestone instead of waiting for the retirement completion of deliberately held work.

## Review authority and method

Read `AGENTS.md`, the README/documentation map, the LMU-only continuation, ADR-0001, source ownership, usage contracts, and the agent module reference. Read the current organization live-update-first rule and maintained-example guidance through the authorized GitHub reader; observed organization blobs were `ce64bc0a0c621669759e7387c301fd2b07e2965a` for the engineering standard and `bdd387c7e3710c6f5b0ae4f6bcddc8520b645037` for evolution readiness. These are navigation/authority observations, not substitute source qualification.

Reviewed the complete frozen plan and inspected the concrete operation, native authority/workload, ordinary consumer, installed staging, native authority-overlap discriminator, finite-budget tests, tutorial, and CI owners named below. Inspected the real retained dual-runtime archive's `UpdateHandle` declaration directly without installing or altering the archive.

No production or fixture edits, tests, compiler checks, installs, benchmark runs, Git mutations, PR actions, or messages to other agents/people were performed. The sole written artifact is this report. Repository Docs Protocol publication and checks remain the integration owner's responsibility; this temporary review is outside the repository authoring catalog.

## Source-backed acceptance reading

All repository source locations below refer to the baseline above unless expressly identified as frozen-plan locations. Function names identify the relevant source even if subsequent implementation shifts line numbers.

### 1. First publication is an actual observation, not an initial state

**Disposition: no P1/P2 finding.**

Frozen plan sections 5.1–5.5 correctly define one passive `Promise<PublicationState>`. Actual normalized publish responses/errors, actually initiated explicit lookup responses/errors, and a definitive no-publication exit are eligible. Initial `not-requested`, send-time `unknown`, pre-request no-op reconciliation, current-head reads, observer abandonment, and close initiation are explicitly ineligible.

The join is supported by the actual source:

- `application/update-operation.ts`, `requestPublication` (204–234), sets `publication` to unknown before calling the owner. Its later normalization branches call `uncertain` or `acceptReceipt`. Resolving from a generic status read or `refresh` would therefore be premature; the plan expressly forbids it.
- `reconcile` (308–329) returns a snapshot without lookup when there is no request, and otherwise routes actual lookup results through the same normalization sites. The plan correctly permits lookup to win while the original publish response is held.
- `prepare` (261–305) and the invalid-baseline branch of `startUpdate` (425–430) contain the definite no-publication exits. The plan places final `not-requested` there, without claiming that candidate cleanup is complete.
- `models.ts`, `copyPublicationResult` and `copyLookup`, retain exact request binding and copied/frozen structural boundaries. The plan reuses these functions and accurately excludes arbitrary deep freezing of opaque foreign causes.
- `startUpdate` (374–433) returns the original handle for the original binding, including after close. Adding the Promise to that same frozen handle preserves the intended identity replay without another history owner.

The FP01–FP20 table covers the material distinctions: first unknown versus later knowledge, definite refusal/rejection, malformed receipts, both publish/lookup completion orders, preparation/close, replay, observer behavior, adoption failure/supersession, and retained cleanup. The plan also requires discriminating premature-fulfillment and wrong-receipt controls rather than treating ordinary happy-path compilation as their proof.

### 2. Logical observation does not discharge original custody

**Disposition: no P1/P2 finding.**

The new Promise does not replace `completion`, `inspect`, explicit reconciliation, actual authority flights, or native cleanup. This matches `operation-state.ts`: `authorityInFlight` (51–54) records original publish and lookup flights separately, while `terminal` (90–95) can describe a logical result before every authority flight has ended. `update-operation.ts`, `ownershipReleased` (65–69) and `refresh` (87–104), retain those actual flights in closed-runtime release conditions.

The plan preserves the existing native discriminator rather than asserting release from a settled result. `tests/module/owned-runtime-authority-discriminator.test.ts`, `observeAuthorityHold` and its two completion-order cases (35–118), check a borrowed FD after logical commit and generation disposal, and require the parent to remain held until the original authority call completes. `owned-runtime-fixture.ts` actually uses the borrowed descriptor after the controlled awaits. Those are LMU-owned fixtures; their names do not authorize work in the separately paused Runtime or Custody Keeper repositories.

The specified observation hook before avoidable adoption/provider reentrancy is appropriate: `acceptReceipt` invokes retirement and `observeAdoption` after accepting the publication state. No new callback registry or authority state machine is needed.

### 3. The finite-history optimization preserves the owner model

**Disposition: no P1/P2 finding.**

The source diagnosis is accurate. `update-operation.ts`, `refresh`, visits historical owners; `forget` (106–113) scans attempts again when the exact control returns forgotten. `generation.ts`, `GenerationOwner.#forget` (214–224), returns forgotten for an already forgotten control. Moving the private `candidateSlot` field to the existing `Owner` and clearing it directly removes that inner search without deleting original attempts, handles, controls, or receipts.

The initial owner must initialize the moved field to false, as the plan requires. Existing candidate and retirement capacity remain separate: `candidateCount` and `retirementBudget` (48–63), start refusal ordering (374–401), and the candidate/predecessor debt cases in `tests/features/update-operation/budget.test.ts` supply concrete regression owners.

The plan does not reuse the native authority's 32-receipt limit for H=64/128/256/512. `tests/module/consumer-authority.ts`, `createConsumerAuthority` (22–88), already accepts an explicit finite receipt limit. Section 4.1 requires matching history/runtime inputs and retains exact replay, capacity refusal before acquisition, useful invocation after exhaustion, debt, unknown publication and close behavior. The recorded diagnostic timings were not rerun or independently benchmarked in this review.

### 4. Round 2 concurrency correction and the 100/500 census are internally reachable

**Disposition: Round 2 finding resolved; no new P1/P2 finding.**

The corrected categories and wave milestones avoid the previous deadlock. The source counts roots and registered descendants in a per-runtime shared work set (`generation.ts`, `start` and `#finish`, 78–125); there is no existing process-wide 16-call semaphore to preserve. The proposed orchestration may independently cap fresh sweeps at 16 while establishing all H held roots. At most one root, one nested child, one fresh ordinary call, and one adoption probe in a selected domain remain below its explicit `maxActiveWork=8`.

The source also explains why the wave cannot wait for held update completion: `operation-state.ts`, `terminal`, joins the committed attempt's predecessor cleanup, and `generation.ts`, `#close`, starts original cleanup after actual work drains. The corrected plan instead uses first publication/useful observation for held and unknown roles, retains their original handles, and joins them at the later release/reconciliation phase. Healthy per-domain churn can still await completion.

| Frozen-plan count | N=100 | N=500 | Source-backed interpretation |
| --- | ---: | ---: | --- |
| Targeted domains M | 20 | 100 | One fifth of live independent domains |
| Held A roots H | 10 | 50 | Separate from the 16 fresh-call bound |
| Healthy churn domains | 6 | 46 | M − H − four distinct fault/teardown roles |
| Accepted LMU attempts | 44 | 284 | Five per healthy domain, one per held/U/D domain, two for R; T and untouched domains add none |
| Held plateau generation files | 111 | 551 | N − 1 serving current files, H retained A files, plus U's and D's retained A files |

Start refusals and the deliberately foreign rejected authority request are excluded from the LMU accepted-attempt census and reported separately. The selected generation-file envelope `N + H + 2 + 8` is conservative relative to the plateau plus an eight-domain candidate wave; the foreign sentinel remains an additional owner.

`adoption-workload.ts` provides the relevant exact file witness (13–20), caller-owned initial cleanup (109–148), held nested work/debt controls (192–230), refusal/isolation primitives (233–273), and failure cleanup/evidence retention (317–345). `native-node-authority.ts` provides distinct per-instance state, 32-receipt capacity, lost acknowledgement, pending completion, and wrong-domain rejection. The plan requires bounded construction with immediate teardown registration, per-domain expected literals, native identity census, eventual release, preservation of original failures, and disposal only after ownership discharge. No global scheduler or new lifecycle owner is needed.

### 5. Readiness and retained A→B→C state use the actual owners

**Disposition: no P1/P2 finding.**

The readiness case targets a missing positive useful result while mandatory B preparation is held, using the existing awaited `custody.prepare()` path. The required prepared data must determine B's result and a prematurely returned prepare must fail the independent result oracle. That is a concrete readiness test, without a public ready/start framework.

The selected additive state action belongs in the existing Node authority's canonical record. `native-node-authority.ts`, `basis` (14), includes document revision, while `commit` (35–61) checks that basis before replacing the record. `permission` and `write` (90–104) enforce generation/grant/schema/revision at the receiver. An atomic expansion that preserves text, adds line count and advances the document revision fits these existing responsibilities; the plan also requires later authorized writes to recompute the derived field in that same record.

The explicit retained-state ordering resolves the earlier capacity problem. With A held, B current and retention=2, C may reserve B while A is already retained. C's own completion joins B retirement, not the still-held A work: `startUpdate` captures the current predecessor and `terminal` checks that predecessor. Once C completes, an incompatible successor can reserve C alongside retained A and reach compatibility. Before B retirement, the extra reservation could instead have caused an earlier retention-capacity refusal. Section 6.8 now explicitly waits for C's completion before that incompatible-removal attempt.

The handwritten `first\nδεύτερο😀\n` / revision 2 / lineCount 3 and later `changed\n尾` / revision 3 / lineCount 2 expectations are independent of the transformation. Separate stale-revision and revoked-grant controls have valid orthogonal setup, and the plan accounts for grant metadata changes separately from rejected migration effects. A's retained reads remain permitted; its post-publication protected write is refused by the current-generation fence. The selected case remains in-process Node state compatibility, without a new browser, durable migration, generic migration engine, or mixed-version write claim.

### 6. Genuine old/new installed declaration separation is preserved

**Disposition: no P1/P2 finding.**

The current baseline `consumer-contract.ts` uses a private publish notification specifically at the held A→B wait (94–163). Its later exact B→C cleanup, failure and close assertions need not be copied. The proposed optional TEST wait callback permits the new caller to use the raw authority and direct field, while the common scenario still refers only to contracts present in 0.1.0. It remains an example seam rather than a package strategy API.

`packed-consumer.test.ts` confirms the concrete compatibility constraint: both artifacts receive maintained source through `copyConsumerSource` (79–83); strict compilation checks installed declaration and implementation inventories (195–204); and `independentPins` (85–115) requires common scenario bytes and preserves B's original lock/inventory/result during A's dependency upgrade. The new caller and the precise old-declaration negative must be separately staged, as the plan requires. The native Host polling conversion is a separate actual integration use, rather than relabeling two ordinary scenario executions as independent Hosts.

Direct archive-content inspection confirmed that the retained dual-runtime 0.1.0 `UpdateHandle` has `attemptId`, `inspect`, `completion`, `reconcile`, and `retryCleanup`, and no `firstPublication`. Read-only archive hashes matched the identities the plan preserves:

- Earlier archive under `25679d10ddc6d24f5ba31aefc93fe61875f72060`: SHA-256 `334cb34a4ed477b2187441cb379508aa80ececbfe803eba8ae9a1672906b6db0`.
- Dual-runtime archive under `31e19fb825d8652bd709a30ec292fe281bf1edb9`: SHA-256 `031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8`.

These were byte/declaration inspections only. No old or new artifact was installed or executed during this review. The plan correctly requires a valid old baseline before the expected missing-property diagnostic, and forbids source aliases, fallback implementations, field detection or shim declarations in the new caller.

### 7. Delivery reaches retained bytes and published instructions

**Disposition: no P1/P2 finding.**

Sections 7.3–7.5 and P3 describe a complete chain: reviewed source and PR gates → merged source/main CI → original successful CI-produced private 0.2.0 archive → independently identified retention merge → separately pinned maintained examples/tutorial → actual published install and final main checks. The exact producer, retention and example identities remain separate, avoiding a self-referential commit pin or a freshly repacked artifact mislabeled as the producer archive.

That fits the existing mechanisms: `packed-consumer.test.ts` retains the packed archive and installed receipt/inventory (231–240); `.github/workflows/ci.yml` selects exact Node inputs and runs the native library route on the actual PR/source SHA; and `docs/tutorials/first-live-update.md` already pins the archive retention and example source separately. The retained new-artifact check and tutorial reproduction remain distinct from the full fresh producer campaign. Old 0.1.0 archive bytes and historical claims remain unchanged.

No public npm release, central managed admission, independent human acceptance, or real product adoption is inferred from this private package work.

## Scope and outstanding execution

The frozen plan consistently excludes a hundreds-member coherent GM closure, plugin/EF/GM implementation or pin changes, a Host SDK, global registry/scheduler, arbitrary migration, continuous coordinator handoff, and new Runtime/Custody Keeper development or integration before the owner's literal **“ГО”**. Its 100/500 claim is expressly about independent activation domains. Existing unrelated qualification is retained rather than recreated as a fabricated new graph result.

This review did not reexecute the S0 diagnostic or audit its numerical timing claims, repeat the OpenClaw comparison, inspect live merge authorization/rulesets, rerun baseline CI, or qualify any future implementation. The core observation placement, finite history behavior, scale teardown, state cases, strict current/legacy installed probes, code reviews, exact-head CI, merged-main results, archive retention and published tutorial still require the actual evidence specified by the plan.

**Requested corrections: none. Proceed with the bounded implementation under the existing authorization and ownership boundaries; retain this review with its exact input hash.**
