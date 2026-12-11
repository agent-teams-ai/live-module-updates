# LMU implementation review — round 2, independent author lane

**Verdict: 0 P1, 0 P2 remaining in the reviewed corrections.** Both findings from my round-1 report are resolved. The additional S4 compound acquisition failure and readiness wait changes preserve unresolved custody through the existing report and cleanup boundary.

This is an independent review of the semantics owner's first-publication tests and root's S4 fixture. I did not independently approve my own S3, shared native helper, W5 changes or their tests. I read their interface only where it joins S4. I executed no tests, installed packages or mutations in this review; existing raw command results are attributed to their owners below.

## Exact inputs

The reviewed code was captured from commit `48ed7704ae9e1a35837e544b4ba71ccb5df1f905` in `/tmp/lmu-scale-20261211`. The input manifest and exact source text copies are in `/tmp/lmu-scale-code-review-r2-author-inputs/`. Source hashes were checked again after reading and remained unchanged. Later repository activity does not substitute for these captured inputs.

| Reviewed file | SHA-256 |
| --- | --- |
| `tests/features/update-operation/first-publication.test.ts` | `575af1d03e30665b70e55a7a1780ec8aeeab75b63f14230467a5b24fa12dd509` |
| `tests/features/update-operation/recovery-fixture.ts` | `b6ef6805d567b3e356d7c8de70097f97d1c8b30301888431a44e6c636c041ca8` |
| `tests/module/state-readiness-workload.ts` | `1a356e1cad5500b4a5620e219b3e67edc70caafc3bbbdcdaf087f2be401bd9ff` |
| `tests/module/native-node-authority.ts` | `966e52828a9d1ca0234f7c8588e0f0a66f41f3932b3ea860f50ed90dfe523211` |
| `tests/module/host-contract.ts` | `a2be9911f71d9e42eb93a8d4981dda541d865bed12a28ca942fc1440953daca6` |
| `tests/module/history-workload.ts` | `38008a8344b931ede71fe5942490ae78556d3d7a1ed7b0b839a46f6d4b7536df` |

The production `models.ts`, `operation-state.ts` and `update-operation.ts` hashes still match the round-1 inputs: respectively `276dc1c81f9ef05e97f65c94b20577b52fc969b4d996cb44a7c9ffeb4fa5e0da`, `177ec6c107483a6534021300efd88f2db5e59331d2693a016de2ae4e31015a23` and `a5c19527f77bb93945387842699d921d4b233c0a2de11d1a60ae7316ae6fad32`. The correction does not change first-publication settlement, original authority holds, receipt recovery or the history capacity behavior reviewed in round 1. The history teardown's conditional authority disposal is also unchanged from the already corrected round-1 input.

## R1 P2-02: primary failure overwritten by first-publication test teardown — closed

The new local `withCleanup` helper runs the existing scenario and cleanup callbacks separately. A sole failure is rethrown as the same value. When both fail, the AggregateError retains the original body and cleanup errors in that order. Former gate releases remain before awaited cleanup actions, and the change does not suppress a failed body assertion or turn cleanup debt into success.

I read the actual before/after control source and raw TAP output in `/tmp/lmu-scale-core-r1-fixes`, not only its README. The selected preparation test reaches its real held gate. The control then injects a primary failure, releases the gate during cleanup, verifies runtime close and an empty fixture resource set, and injects a separate cleanup-report failure. Before the correction the outer observer receives only the cleanup error. After it, the observer receives an AggregateError with both original failures. Both controlled commands deliberately exit **1**, with one failing test each; they are correctly retained as rejecting controls rather than counted as passing product tests. This fixture uses its in-process resource model; these controls are not an additional POSIX FD qualification.

The owner's ordinary corrected suite separately reports **11/11**, with zero failures, cancellations or skips, and the recorded strict tests compilation exits 0. The packet manifest hash is `0d7b197b2d12b36a29d8bfbc169c0b7931048314e241287da23ccf60b2084efb`; the before/after discriminator hash is `164503329d98e25cf9a09fa2f85031e511d4ac900ae66687a693630ab916fd06`. These results bind the same corrected test hash captured for this review. No additional execution was needed.

## R1 P2-01: S4 final disposal/removal exception escapes the case report — closed

`finish` now keeps the actual close observation, independent native witness observation and final authority/path actions within separate reporting boundaries. Disposal or removal failure appends to the existing failures, records the retained directory, and makes the case fail without discarding its earlier scenario failure. The next case can still execute. The bounded formatter preserves nested AggregateError members and cause data and disables custom inspection.

The release predicate is conservative: it requires the recorded runtime or initial-owner release, a complete inventory of native observations and every exact native witness closed. An observation exception leaves the report incomplete and prevents disposal. A later authority-disposal or path-removal failure does not rewrite already established native release as an open FD; it is recorded as a distinct failure with a retained evidence path.

I read `/tmp/lmu-scale-state-r1-fixes` and its explicit copied-source variants. The ordinary source run returns all three passing cases with seven total closed generation files. Both rejecting variants retain all three case reports, the deliberately inserted prior scenario failure and the final action failure. The authority variant retains both nested disposal causes; the removal variant identifies the path action. All those cases honestly retain `ownershipReleased=true` because native owners were already discharged before the injected final action failed. The probe only removes its own already-discharged directories after inspecting the reports. Its input manifest hash is `f87d5964f4cdda3d01f1363e553047d477e8a78844ded27b00a8c621496b80c2`.

That earlier packet tested S4 source hash `d87ed0206cccffd8c4a582528f9af573927f37420950c6115be48d35eaf6b16d`. I checked the corresponding current final-action branch; subsequent changes add the unresolved-acquisition gate described below. I do not relabel the earlier executions as runs of the later full source.

## Additional S4 compound acquisition/caller correction — accepted

The local `acquire` wrapper records the typed shared-helper failure, descriptor/path and bounded nested causes before rethrowing. It is used for both initial and candidate files. Candidate custody remembers the failure even when the runtime absorbs preparation's exception into its attempt result; missing `owner` therefore returns settled incomplete cleanup for this case. The report separately lists unregistered acquisitions, without inventing device/inode data. A nonempty unresolved list forces `ownershipReleased=false` and prevents authority disposal and directory removal.

The mandatory readiness wait races entry into initialization with the original first-publication result. If acquisition fails before initialization can enter, final no-publication settles the competing path and the scenario reaches its normal failure/finalization flow. Successful initialization still enters before the first publication, and all finalizers release the existing resume gate. No timeout, retry, extra coordinator or replacement owner is introduced.

I read the actual process-local Node builtin probe and raw reports in `/tmp/lmu-scale-state-r2-fixes`. Its normal run returns three passing cases with no unresolved acquisitions. The A-fault run returns three failed cases, each with an empty registered inventory, an actual unresolved descriptor and `ownershipReleased=false`. The B-fault run also returns all three failed cases: the two readiness cases do not hang on the unentered gate, and candidate cleanup remains incomplete. Successfully acquired A files are observed closed, while the unregistered B descriptor and both original causes remain reported. This distinguishes an empty or closed registered inventory from proven complete custody release.

For each failed case, the probe independently observes the original FD/device/inode and retained directory before restoring native functions and explicitly closing that exact injected descriptor. This external probe recovery is separate from the workload's unchanged failed report. The controls exercise actual native acquisition and cleanup failure; they do not fabricate a descriptor identity or claim automatic recovery.

The R2 input manifest hash is `b888995abe9e043d6c681508ea0faaeafdc224ea1cb1042dc68e8c371ffb61b7`; the post-run manifest hash is `f3089c548ef6fb5e98fb455cae3eb0922f068c0631628e442bed447c40d3c0c7`. I verified the copied inputs against their manifest and read the unchanged post-run hashes. S4 source is the current `1a356e1…` throughout. The shared helper was `14ae3793c8581f2356112d41448560118e2906f4d1a826ba5984c5509e40ec4a` for those runs; comparison to current `50aec929cb60c18fc467fa00c05cd46b42b87def2cafa6a75a7984afcf56346a` shows exactly one explanatory comment change, with no executable difference. This comparison establishes the S4 input join, not independent approval of my own helper implementation.

## Preserved scenario meaning and limits

The Node authority still owns one canonical Map record. Ordinary readers receive the original revision/text projection. Expansion checks the existing generation/grant/revision permissions, changes the document revision and thus publication basis, and normal later writes recompute the selected additive line count. The handwritten literal newline/Unicode expectations, stale-revision and revoked-grant refusals, held A across useful B then C, incompatible field-removal refusal before acquisition and stale A effect rejection remain intact. The fixture's two-retained-generation limit permits that selected overlap; it is not a hundreds-member coherent closure.

There are no new findings requiring changes in this reviewed scope. This source/evidence review does not assert installed-package or final-main qualification, reopen the paused Runtime integration, add durable migration guarantees, approve my own S3 work, or replace root's mandatory exact-source CI gates. The original review and correction packets remain historical records with their actual inputs and exits.
