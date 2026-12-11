# LMU scale plan — round 1 independent author/DX cross-review

## Reviewed input and scope

- Reviewer: `/root/lmu_independent_author`.
- Review completed: 2026-12-11, approximately 21:37 UTC.
- Canonical input: `/tmp/lmu-scale-20261211/docs/reference/lmu-scale-and-continuity-plan.md`.
- Exact reviewed SHA-256: `9ba6769e0f4564bc4661389ecee61e02304ac7f8d87098454c4893b532c3f76b`.
- Worktree HEAD observed during review: `a863df22635acec9392c18ea45b6c07b5a77c9b0`.
- The reviewed input was the working-copy document identified by the SHA-256 above, not a claim that the HEAD's committed document was identical. The committed document at that HEAD hashes to `f295bf57e92713c6aee2fcd8fd39e377f9e4f6b20490d7a269f4fbbc7eb39cc3`. Subsequent root corrections are outside this captured R1 input.
- Production/test baseline: `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`. A read-only `git diff --name-only` from that baseline to the observed HEAD for `src`, `tests`, `package.json`, `pnpm-lock.yaml`, and `.github/workflows` returned no paths.
- Assigned independent cross-review: sections 1–5 and 7–11. I authored the earlier section 6 case-design fragment; reading the assembled section 6 for consistency is **not independent review of that design**. I previously researched the OpenClaw sources; the comparison check below rechecks that the assembled claims match those pinned inputs, without claiming independent OpenClaw execution.
- Work performed: read-only source, contract, harness, tutorial, and pinned OpenClaw examination; this external review file is the only authored output. No implementation, package installation, test execution, repository edit, or push was performed in this review.

## Finding census and disposition

| Severity | Actionable findings | Disposition |
| --- | ---: | --- |
| P1 | 0 | No blocking defect found in the assigned plan sections |
| P2 | 0 | No material contract, compatibility, delivery, or scope correction required by this reading |

**Disposition:** the assigned sections are coherent enough to proceed to the next planned independent review round. This is a source-backed plan review, not approval of an implementation or a passing qualification result. The implementation, exact artifact, both runtime campaigns, tutorial reproduction, and final delivery remain pending as the plan states.

## 1. First-publication contract and races

The contract in sections 5.1–5.5 is internally consistent. The chosen API is an observation of the **first actually received normalized outcome**, which can be unknown; it is not a promise that waits for an eventual known commit/rejection. That choice is explicit in lines 198–217 and repeated at the call-site guidance. It allows a caller to receive uncertainty and then choose an existing recovery action without the observation itself initiating that action.

I checked the proposed hooks against the current implementation:

- `requestPublication` stores `unknown` before calling the authority. Section 5.2 correctly excludes this assignment. Resolving from a generic snapshot/status check would deliver a synthetic response too early; the explicit hook restriction at line 251 and FP07 discriminate that mistake.
- `uncertain` is reached by actual unknown responses, synchronous throws, rejected promises, malformed responses, and explicit lookup failures. Those are eligible observations. FP08–FP13 preserve the distinction between a received unknown and the initial in-flight state.
- `acceptReceipt` normalizes the original committed/rejected/refused fact before retirement and adoption proceed. The plan requires capture before external adoption/provider reentrancy and prevents a later response from rewriting the original first result. The implementation review should check that placement directly rather than inferring it from a passing normal case.
- `reconcile` can complete while the original publish still holds borrowed infrastructure. Conversely, an already-started lookup can remain active after publish establishes the original result. FP10 and FP12 explicitly retain these actual calls, rather than treating a fulfilled observation as proof of native release. The existing native authority-overlap discriminator exercises both call orders and provides an appropriate original fixture.
- A definite no-publication outcome is emitted only after planning/preparation can no longer publish. It is not emitted from the initial `not-requested` state, a pre-publication no-op reconciliation, close initiation, or an abandoned observer. FP02–FP06 and FP16–FP17 make those boundaries concrete.
- First unknown followed by later commit, B superseded by C, replay, adoption failure, and cleanup debt all preserve the first object. Latest knowledge remains in `inspect` or an explicit recovery result. The promise is passive and has no deadline or custody-release effect.

Using `PublicationState` directly is adequate for this selected contract. The existing handle supplies attempt context; the plan correctly says that a transported observation also needs the Host's domain identity. No duplicate reason store or broader `UpdateSnapshot` result is necessary. Returning final `not-requested` while cleanup remains pending is intentional and documented; planning/preparation provide the original reason.

The acceptance table is larger than the production change, but it names distinct error boundaries rather than twenty required new fixture frameworks. Its allowance for a few focused controls and reuse of existing gates is appropriate. No missing high-impact race was found in the assigned contract review.

Primary LMU inputs read:

- [Current public models and copying rules](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/models.ts).
- [Actual publication, preparation, recovery and handle construction](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/update-operation.ts).
- [Actual authority holds, snapshots and original terminal condition](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/operation-state.ts).
- [Native publish/lookup overlap discriminator](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/owned-runtime-authority-discriminator.test.ts). This file was read; its tests were not run in this review.

## 2. Consumer simplification and the legacy TEST seam

The claimed ordinary-consumer removal point exists: `consumer-contract.ts` creates a private `published` deferred, wraps `authority.publish`, then waits at the single held A→B transition. Subsequent B→C disposal, initial-construction failure and publication-refusal cases do not need the new observation. The native Host suite also has actual publication-status polling in `heldCohort` and `receiverFence`.

The proposed optional wait callback is a sufficiently narrow TEST seam. Its boundaries preserve the valuable independent-pin proof:

1. The shared scenario can import the old public `UpdateHandle` without naming the new property. It remains compilable against real 0.1.0 declarations.
2. The default path preserves the legacy notification. The supplied path passes the real authority directly and must not execute or await that wrapper.
3. The current-only caller names `handle.firstPublication` directly, checks the expected committed outcome, and records that the new path actually ran. This provides actual installed declaration/runtime use rather than a capability probe or fallback.
4. Both independent baseline consumers keep identical maintained source bytes and useful results. The dependency-upgrade proof and live-generation replacement proof remain distinct.
5. Node/Chromium Host-case conversion remains a separate actual integration; the plan does not count two executions of one ordinary scenario as independent Hosts.

This avoids copying an approximately 200-line scenario to replace one wait. It also avoids inventing a package-level observer manager or weakening the public interface to accommodate old artifacts. The result records remain separate, so passing the baseline cannot accidentally claim the new API was exercised.

The plan correctly preserves useful-adoption observations and composed lost-ack canonical-head notifications: those answer different questions. A first unknown result cannot be polled repeatedly as if the same promise would later become committed.

Sources: [ordinary maintained consumer](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/consumer-contract.ts), [native Host cases](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/host-cases.ts), and [installed compilation, inventory and independent pins](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/packed-consumer.test.ts).

## 3. Private 0.2.0 artifact and tutorial delivery

Sections 7.3–7.5 and P3 make the source/API addition concrete without pretending that a version number supplies provenance. The selected new version is private 0.2.0. Existing 0.1.0 bytes, historical producer/source identities and runtime claims remain immutable; the old archive is explicitly not described as supporting the field.

The exported-interface compatibility caveat is accurate: requiring a new property can affect handwritten structural implementations even when the API change is additive for consumers of real runtime handles. The plan requires actual construction/assignment inspection and rejects fake resolved promises as a compiler fix.

The installed route has the necessary separation:

- Real current 0.2.0 declarations and runtime execute the new caller.
- A valid old installation first passes its ordinary baseline; then a small, exact old-declaration missing-property diagnostic establishes the new API boundary. Setup failure cannot satisfy that negative case.
- A retained current archive is verified by actual bytes, lock and member inventory, then executes the actual new caller outside source aliases.
- The old pin remains an explicit legacy row. Scale is selected for fresh 0.2.0 on both qualified runtimes; the old archive retains its applicable W5 regression instead of acquiring an unexecuted new scale claim.

P3 also handles the artifact lifecycle correctly: successful source/main qualification precedes retention of the **actual CI-produced bytes**; producer, retention and example-source identities are separate. A follow-up retention/pin PR is allowed and must receive final-main checks. This avoids a circular commit pin and prevents a local repack from being relabeled as the producer artifact.

The maintained tutorial currently downloads separately pinned example sources and an exact archive, verifies SHA-256/SRI, then executes native TypeScript. The planned new entry can preserve that route while adding the small caller and keeping strict installed compilation as a distinct gate. The plan requires handling unknown beside the call and distinguishes publication, useful behavior, held work and release. It also requires an actual published tutorial install after the identities are known; merely compiling the workspace example is insufficient.

The three documentation entry paths address the original authoring friction without making every module author reconstruct a Host. They also avoid equating a new activation domain with an additional GM module in a coherent closure.

Source: [current installed first-use tutorial](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/docs/tutorials/first-live-update.md). No download/install reproduction was performed during this review.

## 4. History cost, scope and delivery gates

The historical-owner source diagnosis matches the inspected baseline: `refresh` visits owners and `forget` scans attempts again to clear the candidate flag for that same owner. Moving that existing flag onto `Owner` removes the avoidable nested search while preserving attempt identity/history. The initial owner needs false, as the plan says. No history eviction or new index is needed.

The plan correctly leaves full inspection proportional to retained history and treats finite attempt capacity separately from useful invocation. Historical diagnostic timings are presented as scratch observations, with failures and environment noise retained; they are not a native resource result or product latency promise. This review did not rerun or independently recompute those trials.

The independent-domain, coherent-closure and historical-attempt axes remain separated in sections 2, 8 and 9. The large GM closure is explicitly excluded. The selected small state case is Host-owned and the plan does not promote it into a generic migration facility. I checked those statements for consistency but do not claim an independent review of my own section 6 case design.

The explicit Runtime/Custody Keeper pause remains in force, and no product migration, continuous coordinator handoff, automatic business retry, history eviction or new global admission owner is authorized by these sections. Adding observations to existing LMU-owned native fixtures is distinct from developing the paused Runtime project or a new renewal integration.

P0–P3 retain exact-input review rounds, genuine required gates, main-after-merge verification, and final retention/tutorial delivery. The ledger marks future work pending and does not present neutral/quota-limited review services as approvals. The historical 139-test baseline census is an input claim of the plan; this review did not independently audit that earlier CI run.

## 5. OpenClaw comparison and counterevidence

The assembled comparison is appropriately narrow and source-backed at `396d1eb4c0e46639fe9b3b4a3c84ab07ace01590`. It does not claim restart-only behavior, a benchmark win, or a measured ten-point superiority score.

| Plan statement | Source evidence rechecked | Review conclusion |
| --- | --- | --- |
| Overlap is opt-in with resource eligibility | [Manifest lines 219–246](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/docs/plugins/manifest.md#L219-L246): both generations opt in; registration, state and cleanup remain independent; shared persistent data remains compatible; exclusive surfaces serialize; admitted old work is retained | Accurate. This is also direct counterevidence to a restart-only claim |
| Actual preparation/lifecycle work is joined | [Reload lines 1335–1382](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/config-reload.ts#L1335-L1382): source startup and initial reconcile precede readiness; shutdown joins the preparation and actual active reloads | Accurate source statement; it is not an executed readiness benchmark |
| Carried-forward work depends on preserved intent | [Candidate application lines 146–178](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/gateway/config-reload-candidates.ts#L146-L178): uncarried intent settles superseded instead of being silently treated as applied | Accurate. The LMU decision to retain exact request binding is a design inference, not proof that the products have identical orchestration |
| A transition can respond with 503 and Retry-After | [HTTP handoff lines 38–43](https://github.com/openclaw/openclaw/blob/396d1eb4c0e46639fe9b3b4a3c84ab07ace01590/src/plugins/http-route-owner.ts#L38-L43) | Accurate and correctly limited to a transition path, not a claim that all OpenClaw updates reject ingress |

The pinned fetched blob identities retained in the research session were respectively `20acd3e3946f35b3f81c6ab382fa155880103324`, `d630cf37b155fb07e1c0605bd33f6bd1de6489fe`, `211d45c90e8ea45f525daa08312197c5acc3251b`, and `3d670f361086ee5b4e0949ceed8aaad2b67c3be7`.

The proposed LMU benefits are reusable contracts and demonstrated removal of consumer glue. Section 3 does not claim OpenClaw lacks all corresponding lifecycle concepts. Its counterevidence and explicit absence of comparative execution are material limits and should remain in the delivered account.

## Verification limits and next review focus

This review establishes no new PASS result. All FP cases, scale/history campaigns, private 0.2.0 package checks and the new tutorial reproduction remain proposed work.

Implementation review should verify the already specified decisive points: capture before retirement/adoption callbacks can interfere; do not fulfill from the send-state assignment; retain real publish/lookup holds after a first result; execute only the chosen TEST wait path; compile the legacy negative against genuine old declarations; and preserve exact archive provenance through final tutorial pins. These are existing acceptance requirements, not additional framework requests or new P2 findings.
