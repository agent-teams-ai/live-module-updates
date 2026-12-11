# LMU scale implementation review — round 2, semantics

Date: 2026-12-11. Reviewer: `/root/lmu_contract_semantics`.

**Final correction disposition: 0 remaining P1 / 0 remaining P2 in the reviewed scope.** Both findings from my R1 report are resolved. Two related caller edges identified during R2 — an unreturned native owner after compound acquisition/close failure, and a useful-adoption wait that could never finish after preparation failed — are also resolved in the frozen source. The initial R2 draft was deliberately not a passing review; its original bytes and preliminary input snapshot remain available.

This is independent read-only review of other owners' corrections. My own S1/S2 production changes, history workload and `first-publication.test.ts` correction are excluded from self-approval. I executed no new tests or broad campaigns during this review. I inspected source, actual targeted command outputs, fault probes and provenance. This report is not a GitHub approval and does not replace final exact-source CI, installed qualification, fresh review or merge/main verification.

## 1. Exact final input

All twelve files below were independently byte-compared with local Git objects at frozen commit **`48ed7704ae9e1a35837e544b4ba71ccb5df1f905`**. Each matched that commit. The source copies and selected evidence records are retained in `/tmp/lmu-scale-code-review-r2-semantics-final-inputs/`.

Final input manifest SHA-256: **`ca53a8784aacc2abe4699d253db0b680e500a0dc95e6bc1b8890662a68af1d14`**.

| File | SHA-256 |
| --- | --- |
| `README.md` | `9cd3d8bfd6e8bf57df2c61b92247fd99942b25db2d83b94700366736e0743115` |
| `tests/module/packed-consumer.test.ts` | `437b8a06c48f03ea7b0c92d49e720e2a7db25e4d655148e6fab9b2a449a276b4` |
| `tests/module/host-cases.ts` | `d3fb7a73c2c9f62e18b4cad5e8ee7e944566163df2b6241dfe792b5727bc98fa` |
| `tests/module/state-readiness-workload.ts` | `1a356e1cad5500b4a5620e219b3e67edc70caafc3bbbdcdaf087f2be401bd9ff` |
| `tests/module/adoption-workload-host.ts` | `50aec929cb60c18fc467fa00c05cd46b42b87def2cafa6a75a7984afcf56346a` |
| `tests/module/adoption-workload.ts` | `441dd976d634d5e16d4f6b6c9258dde5df268d7f5ffe02740b99e7170c5d7084` |
| `tests/module/adoption-workload.test.ts` | `5f33c72bf3c33cac3edf1d4b8a0484aacd2d3678971f77f3960e274fcba73dd9` |
| `tests/module/domain-scale-workload.ts` | `df46151380c6b96e8bfe01133821d40519315aff937ca3ab5787c36ddcf71eab` |
| `tests/module/domain-scale-workload.test.ts` | `b858fbf21a291a2e3df03b599ef2a40e97fc968902814bbbeda9e4eb61640a7c` |
| `tests/qualification/composed-document/reference.package.json` | `350857b5e0dd16e6e205c6068538d89393499812e26abd4f98ea188b119e1cb3` |
| `tests/module/composed-fixture.ts` | `d2be9ecbd386e0617488ffc7e2b021578e7218ec94cf472463a30663d7ceadf6` |
| `package.json` | `c94999c7e26829d2cebb87d3b5fb55221a04787b46a31a5e0a9ef74f9ce24388` |

The preliminary R2 input manifest remains `4933628d2cebed32ac68511811b5727570375f132d3da93cfbb2fdf82a7c9f7a`. The superseded draft is retained as `/tmp/lmu-scale-code-review-r2-semantics-pre-caller-fix-draft.md`, SHA-256 `0614f199cc046b552c985f242a4df9e70c9e4219d3b5ce1bf639119a811326b4`. Neither is relabeled as review of the final caller corrections.

## 2. Finding disposition

| Finding | Original concern | Final disposition |
| --- | --- | --- |
| SEM-CODE-R1-01, P2 | Generated history report discarded AggregateError members and nested causes. | Resolved by bounded Node error formatting; actual generated-program control preserves all six markers in all four failed rows. |
| SEM-CODE-R1-02, P2 | S4 final authority/path teardown could throw after collecting the case report, losing primary evidence and later cases. | Resolved by reporting both finalizer actions within the existing ownership gate; actual disposal/removal fault profiles return all three reports. |
| Related R2 caller edge, P2 | A setup failure followed by failed original close can return neither owner nor registered identity. Empty inventories could then be treated as released. | Resolved by a narrow TEST-only typed error, retained caller evidence, incomplete candidate custody and explicit disposal/removal gates in S3, S4 and W5. |
| Related R2 wait edge, P2 | W5 could wait forever for held-B adoption after its preparation had already failed; S4 had an analogous pre-entry gate join. | Resolved using the original terminal/first-observation result as the rejecting branch of the existing waits; actual held-B and S4 B fault profiles reach final reports. |

These are corrections to existing fixture/report ownership, not new LMU production machinery.

## 3. SEM-CODE-R1-01: generated history failures retained

The generated Node history runner in `packed-consumer.test.ts` formats its caught error with `node:util.inspect` and explicit depth, array and string limits. This retains the bounded AggregateError members and their causes while continuing to collect all four history rows. The pure-ES history workload acquires no Node import or Node/DOM ambient requirement: formatting stays inside its existing generated Node wrapper.

I inspected `/tmp/lmu-scale-dx-r1-fixes/check-history-formatter.mjs`, `01-formatter.json`, `formatter-result.json`, and the extracted program. The validator extracts the maintained literal program, executes it against a deliberately rejecting dependency, and verifies six distinct primary/cleanup/aggregate markers in each of four rows. Its source hash matches the final packed-consumer source. The targeted command exits 0 and retains 7,325 bytes of output. The workload rows truthfully remain failed; this is formatter evidence, not runtime qualification. The formatter does not promise unbounded serialization of arbitrary foreign objects.

## 4. SEM-CODE-R1-02: S4 finalizer preserves the existing report

`state-readiness-workload.ts: finish()` still requires actual runtime ownership release and absent exact native witnesses before authority disposal or path removal. It now catches those final actions, records which one failed, retains the path and returns the case's existing primary failures. If disposal throws, removal is not attempted behind it. A report-formatting failure after actual native release does not turn closed FD witnesses into live resources.

The packet `/tmp/lmu-scale-state-r1-fixes/` retains commands, copied inputs, probe and raw reports for the first correction:

- Normal corrected source: three passing cases; native files close 2/2, 2/2 and 3/3.
- Authority-disposal fault: all three failed reports return, preserving prior scenario failure, disposal failure, both nested causes and the retained directory.
- Directory-removal fault: all three reports return with both prior and finalizer failure, the path and actual closed native witnesses.
- Focused strict compiler: exit 0.

That first packet used S4 hash `d87ed0206cccffd8c4a582528f9af573927f37420950c6115be48d35eaf6b16d` and an earlier helper. It is not presented as execution of all final bytes. The subsequent compound-owner correction has its own final-source evidence below.

## 5. Compound acquisition custody: helper and all affected callers

`adoption-workload-host.ts: fileOwner()` protects every operation after successful open and before owner return: writing, descriptor metadata lookup, identity construction and inventory registration. A setup failure closes the original descriptor. If that close fails, `FileAcquisitionCleanupError` preserves both actual errors plus descriptor/path. The pair is unresolved-custody evidence; it is not proof of a currently live inode and authorizes no blind retry.

The shared Host retains this error when preparation fails inside LMU's owned attempt. Its existing preparation-custody close returns settled **incomplete** cleanup when no owner was returned after this compound failure. It no longer falls through to the empty-owner complete result. Successful acquisition and actual exact FD/device/inode observation remain separate.

S3 and W5 collect the typed failure both at initial/static/sentinel creation and from candidate preparation. Their bounded AggregateError traversal also covers errors wrapped by the existing construction waves. They retain the unresolved path and both causes, and prevent authority disposal and tree removal when an unresolved acquisition exists. For registered resources, disposal requires both actual runtime ownership release and absent exact native witnesses. This adds no second authority, coordinator, registry or generic resource-recovery API.

S4 routes acquisition through the same narrow retained-error check. `finish()` sets its release assertion false if an unreturned acquisition remains, regardless of an empty registered identity list. Its preparation custody retains the original failure as incomplete cleanup debt. These corrections address the fact that `initial === undefined` or `files.length === 0` is not evidence that acquisition never succeeded.

### Actual S4 compound controls

`/tmp/lmu-scale-state-r2-fixes/` records final S4 hash `1a356e1cad5500b4a5620e219b3e67edc70caafc3bbbdcdaf087f2be401bd9ff`. The no-fault profile passes all three cases. Profiles A and B inject initialization failure and actual original-close failure at those owned acquisitions. Every case returns a failed report with `ownershipReleased: false`, exact descriptor/path evidence, both causes and the directory retained. The B profile also discriminates the formerly unentered readiness-gate hang.

The packet executed helper hash `14ae3793c8581f2356112d41448560118e2906f4d1a826ba5984c5509e40ec4a`. I directly compared it with current `50aec929…`: the sole difference is the class JSDoc, clarifying that descriptor/path identify unresolved custody. Executable behavior is identical, while the recorded original hash is preserved.

### Actual S3/W5 compound controls

Final packet `/tmp/lmu-scale-domain-r1-fixes/evidence.json` has SHA-256 **`812c65d465ba711f403e4613665402deb9959291807ab7e2a161a4c00938c8ab`**. Its README SHA-256 is `7b919ee317d7b32d6f38fb94784bb35257724e31d7e2acf58b25ea19c9e5b4a5`. I inspected the actual probe, six retained per-control JSON reports, raw stdout and before/after source identities. All five recorded maintained source hashes match the final files and remained unchanged during their final commands.

The corrected caller suite runs six distinct controls: W5 initial, static and held-B; scale sentinel, initial and candidate. It passes **6/6**, with no failures, cancellations or skips. Each control observes a truly acquired native FD, injects initialization and original-close failure, obtains a truthfully failed workload report retaining the exact path and both causes, checks one workload close attempt, and independently confirms that the original FD and directory still exist. Candidate preparation remains incomplete. The scale initial case traverses the actual nested wave error; the held-B case reaches finalization without hanging.

Only after retaining those observations does the external probe restore mocks, close its independently captured exact native owner, check actual release and remove its own evidence tree. The original failed report remains byte-equivalent after that cleanup. This is explicit probe cleanup, not automatic workload recovery or a passing failed row.

The same packet separately records strict root tests compilation, corrected scratch-probe compilation, **6/6** maintained native/oracle controls, and normal W5 execution with one pilot plus three measured sessions. The maintained controls cover the real witness, fstat failure, identity-construction failure, inventory-registration failure, setup-plus-close failure and a real two-domain wrong-route oracle. W5's final ordinary profile reports passed; no 100/500 positive campaign was rerun by this correction packet.

The original scratch probe compilation failed TS2877 on three absolute TypeScript imports. Its source and diagnostics remain recorded; changing only those imports to relative paths produced the successful compiler result. The earlier runtime execution and later corrected execution remain separate. A read-only report parser's initial wrong nesting assumption is likewise retained rather than rewritten as a workload failure or success. The original two-fix packet remains byte-identical under `evidence.initial-two-fixes.json`; earlier snapshots are not repurposed as final ones.

## 6. Failed preparation cannot strand useful-adoption waits

W5's `heldAndDebt()` now races `host.adopted("held-B")` with the original handle's `completion`, whose branch checks committed publication and observed adoption. Normal useful B still wins while A remains held. If B preparation fails before useful adoption, original completion supplies the concrete rejecting result; existing finalization releases the held gates and retains incomplete candidate custody. The rejected branch does not manufacture success or resolve the held A invocation.

This shared W5 route uses no `firstPublication` member and remains source-compatible with the genuine retained 0.1 route. That compatibility statement is source review, not a replacement for final installed legacy checks.

S4's initialization wait similarly races its actual entered gate with the original `firstPublication` result as a rejecting branch if mandatory initialization never entered. The normal entered gate wins before the deliberately paused initialization. Neither correction changes production promise settlement, triggers new authority reads, adds polling, or treats a real hold as released.

## 7. Native Host oracle correction preserves the intended discriminator

`host-cases.ts` awaits the actual first observation and then obtains native-owner witnesses before its combined `b6.unknown-custody` assertion. The assertion requires original first unknown, latest publication unknown, and retained original native owners. It preserves the new observation check while allowing the existing unknown-as-rejection defect to reach its intended custody oracle. The defect and accepted error-code set were not weakened.

`/tmp/lmu-scale-dx-r1-fixes/03-native-node-discriminator.json` records unchanged inputs matching the final Host-case hash. The retained Node report contains **30 passing baseline rows and six negative controls rejected at their intended oracles**, including `lost-publication-rejected → b6.unknown-custody`. The command explicitly excludes native Chromium, whose local executable is absent. These are Node-only results, not the final two-target native campaign.

## 8. Fixture dependency and current/historical documentation joins

The composed reference manifest changes only `live-module-updates: 0.1.0` to `0.2.0`, matching the current private root package. `composed-fixture.ts` copies that manifest into the generated reference package before packing and installation. Other portable-package, GM, Resources and dependency pins remain unchanged. Historical retained 0.1 artifact provenance and its independent consumer route are untouched. I checked source consistency; the parent owns the actual targeted installation and final CI result.

README now routes current source users to the narrow 0.2 `firstPublication` contract, providing consumer, canonical scale ledger and installed tutorial. It explicitly separates an immutable first unknown from current knowledge, useful adoption and real resource release; retained 0.1 artifacts do not supply the field. A source version is not claimed as artifact qualification.

The e525b133 native and packed qualification facts remain under an explicitly historical heading, including their original exact counts and links. They are not presented as qualification of this successor API. The Runtime/Custody Keeper pause until literal “ГО” remains unchanged. No plugin/EF/GM implementation, production host supervisor or continuous-ingress promise is introduced by these corrections.

## 9. Review boundary and next delivery gates

No remaining P1/P2 was found in this correction review. The fixes preserve original receipts, first/latest/useful/completion distinctions and actual cleanup ownership. They neither evict finite history nor expand its identity lifetime, and they do not clear holds to make an observation wait finish.

The earlier CI on 755421ad failed; those results remain failed evidence. Targeted commands above are bound to their exact inputs and scopes, not reclassified as final CI. Fresh independent complete-source review, final installed/native checks on both selected Node versions, required repository gates, archive retention, merge and resulting main verification remain the parent's delivery work. Another reader independently reviews my own production/history/test changes. This scoped review makes no release or GitHub-approval claim.
