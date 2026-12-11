# LMU scale / continuity implementation review — round 2 (DX reviewer)

## Verdict and scope

**0 remaining P1 / 0 remaining P2 findings in this correction review.** The two findings from round 1 are resolved. The first acquisition correction exposed an additional caller-level compound-failure gap; the final explicit unresolved-acquisition records and their caller joins resolve that gap as well.

This is an independent, source-only review of the shared TEST native owner, S3 domain workload, current W5 caller joins, and S4 readiness/state cleanup. It includes inspection of existing command receipts, raw reports and fault-probe source. I did not edit implementation files or execute tests for this review. My own consumer contract, installed harness, API documentation and generated history formatter changes are excluded from this independent verdict. The production `firstPublication` implementation is outside this correction scope.

The input manifest is `/tmp/lmu-scale-code-review-r2-dx-inputs.json`, SHA256 `659143743466613060dd7392839c4de4f171a7ccabd77fd63f2fb9315402ae20`. Matching copies are under `/tmp/lmu-scale-code-review-r2-dx-inputs/`. Root identifies the published implementation checkpoint as `48ed7704ae9e1a35837e544b4ba71ccb5df1f905`; the actual source bytes below, not a mutable branch name, identify this review.

| Source under `tests/module/` | SHA256 |
| --- | --- |
| `adoption-workload-host.ts` | `50aec929cb60c18fc467fa00c05cd46b42b87def2cafa6a75a7984afcf56346a` |
| `adoption-workload.ts` | `441dd976d634d5e16d4f6b6c9258dde5df268d7f5ffe02740b99e7170c5d7084` |
| `adoption-workload.test.ts` | `5f33c72bf3c33cac3edf1d4b8a0484aacd2d3678971f77f3960e274fcba73dd9` |
| `domain-scale-workload.ts` | `df46151380c6b96e8bfe01133821d40519315aff937ca3ab5787c36ddcf71eab` |
| `domain-scale-workload.test.ts` | `b858fbf21a291a2e3df03b599ef2a40e97fc968902814bbbeda9e4eb61640a7c` |
| `state-readiness-workload.ts` | `1a356e1cad5500b4a5620e219b3e67edc70caafc3bbbdcdaf087f2be401bd9ff` |
| `native-node-authority.ts` | `966e52828a9d1ca0234f7c8588e0f0a66f41f3932b3ea860f50ed90dfe523211` |

## Finding resolutions

### R1 P2-DX-CODE-01 — authority disposal must require native release evidence

**Resolved.** S3's per-domain finalization now requires all three independent conditions before authority disposal: runtime ownership released, no unresolved acquisition records, and every registered FD/device/inode witness absent. The previous separate disposal branch could run after the native-release assertion had failed. The corrected branch at `domain-scale-workload.ts:366–367` explicitly includes the native witness, so catching a prior cleanup failure no longer bypasses this condition.

W5's corresponding host disposal requires the same conditions. Static W5 disposal also requires no unresolved acquisition and all static exact native witnesses closed. S4's `finish` combines ownership release with the complete native inventory, and explicitly sets ownership release false for unresolved acquisitions before deciding disposal or directory removal. Failure of disposal or removal is retained in the S4 report.

The real native witness discriminator checks open, closed and different-inode cases. This packet does not separately inject a fabricated positive logical-release claim; branch inspection establishes that the native condition is mandatory.

### R1 P2-DX-CODE-02 — every fallible step after open must preserve custody

**Resolved.** `fileOwner` wraps write, fstat, device/inode conversion and inventory registration in one post-open initialization block. A failure closes the original acquired descriptor before rethrowing the original cause. If that close fails too, `FileAcquisitionCleanupError` preserves both original error objects, descriptor and path.

The maintained controls independently capture the actual original file and cover fstat, identity construction, registration, and combined write/close failure. The first three leave that exact file closed. The compound control leaves it held until the probe's own explicit cleanup, while preserving `.errors`, `.cause`, descriptor and path. No invented inode is stored for an acquisition that did not complete, and metadata does not authorize a blind raw-FD close retry.

### Additional P2 discovered while reviewing the initial correction — absent returned owner was not release proof

**Resolved in the final correction, not by the earlier two-fix packet.** Merely throwing an AggregateError from the helper was insufficient: an initialization failure followed by a close failure leaves a real FD acquired before assignment to `owner`. Callers could otherwise see `owner === undefined` and an empty registered inventory, report cleanup complete, dispose the authority, or remove the path.

The final bounded solution has the required joins:

- Shared `createHost` retains typed acquisition failures. Candidate custody returns settled **incomplete** cleanup if preparation failed before the returned owner was assigned. The original cause remains available through the typed record and attempt failure.
- W5 catches initial and static failures, and collects each returned Host's candidate failures during finalization. The existing held-B adoption wait races the original completion so a failed preparation can reach finalization instead of waiting for adoption forever. This uses the existing completion API and keeps the 0.1 consumer route compilable.
- S3 catches sentinel and initial-host failures, including nested `AggregateError.errors` from the bounded wave. Each returned Host's candidate failures are collected independently. The final unresolved record and its path survive even when the registered inventory is empty. Unrelated domains still receive cleanup attempts.
- S4's acquisition wrapper records the same typed error for initial A and candidate B. Both candidate-close fallbacks report incomplete debt; `finish` cannot turn an absent owner into a release claim. Readiness awaits either the actual entered signal or the original first publication observation, so preparation failure before warming produces a diagnostic instead of hanging on an impossible entered signal.

The records remain conservatively unresolved. There is no new automatic close retry, fabricated native identity, public ownership API, SDK or owner framework. Test-probe recovery is performed only after the probe has independently captured and checked the exact native identity, and it does not rewrite the original workload result.

## Evidence inspected and exact joins

### S3/shared helper/W5 correction packet

`/tmp/lmu-scale-domain-r1-fixes/evidence.json` SHA256 `812c65d465ba711f403e4613665402deb9959291807ab7e2a161a4c00938c8ab`; its README SHA256 is `7b919ee317d7b32d6f38fb94784bb35257724e31d7e2acf58b25ea19c9e5b4a5`.

For command records 03, 06, 07, 08 and 09, all five final author-owned source hashes match both the before and after captures and the review copies. The source did not change during those executions. Existing exact tooling is Node 26.12.1 and TypeScript 7.0.2.

| Existing execution | Observed result | What it establishes |
| --- | --- | --- |
| 03 compound strict compile | Exit 0 | Maintained tests compile with final correction sources. |
| 06 corrected scratch probe compile | Exit 0 | The actual caller probe compiles after its absolute-import correction. |
| 07 caller compound faults | 6 passed, 0 failed/cancelled/skipped/todo | W5 initial/static/held-B and S3 sentinel/initial/candidate each retain exact unresolved custody. |
| 08 normal W5 | Passed, one pilot plus three measured sessions, 433,005 stdout bytes | Ordinary W5 still completes with no session failure or cleanup failure. |
| 09 maintained native controls | 6 passed, 0 failed/cancelled/skipped/todo | Native identity discriminator, four partial-acquisition controls, actual two-domain wrong-route oracle. |

The 07 probe source SHA256 is `36841dea64c3bdae5e811bff949f5de24376d0eee98cb7fe90c950f740850630`. I inspected the selection predicates, real open/write/close path, independent fstat identity capture, and assertions, and verified all six per-control JSON hashes against the final index. Each workload reports **failed**, retains the descriptor/path and both causes, keeps its resource directory, and makes exactly one workload close attempt. Each probe reports the exact file alive before its independent recovery and closed afterward; the original failed report stays unchanged. The scale candidate retains incomplete candidate cleanup and logical ownership false. The held-B W5 case reaches finalization with an explicit failed-adoption diagnostic.

These are two separate 6/6 test executions, not a combined 12/12 suite. The scale fault controls stop at the first failed 100-domain row; they are not successful 100/500 qualification. Normal 100/500 qualification remains owned by the installed campaign and CI. The original two-fix evidence index and snapshots remain separately retained; they are not attributed to the later caller correction.

The scratch probe's initial TS2877 failure and corrected input are retained. An earlier runtime run passed before that import correction, but current per-control JSONs are honestly attributed only to command 07. The later artifact-parser error and correction did not change or rerun the workload. None of these failed preparatory checks is presented as a pass.

### S4 correction packet

`/tmp/lmu-scale-state-r2-fixes/input-manifest.json` SHA256 `b888995abe9e043d6c681508ea0faaeafdc224ea1cb1042dc68e8c371ffb61b7`; `commands.json` SHA256 `bb4582d2a303bfeeb7cd7805dc6a503a830762b2ee7f519fd0a87ac763240e93`; actual probe SHA256 `c77dda9ad9bf1b9e95d0ced1d90493f836acd0586b969c5878a3fa02a0159e1c`.

The three existing Node26 probe commands exit 0. The normal run reports all three cases passed with ownership released and no unresolved acquisitions. Injected A failure and injected B failure each produce three **failed** case reports, each with ownership false and exactly one retained unresolved acquisition. The probe checks the actual acquired descriptor/path, both causes and the live exact native identity, then independently recovers only the injected owner. Its B path returns instead of hanging before readiness entry. The strict S4 compilation command also exits 0.

The S4 runtime probe used helper SHA256 `14ae3793c8581f2356112d41448560118e2906f4d1a826ba5984c5509e40ec4a`; the final reviewed helper has SHA256 `50aec929cb60c18fc467fa00c05cd46b42b87def2cafa6a75a7984afcf56346a`. I compared those exact copies: the sole difference is the error-class JSDoc sentence. The executed runtime code is identical, but the older helper byte hash is preserved rather than silently relabelled as the final source. S4 implementation and authority hashes match this review.

## Regression and boundary assessment

The correction does not alter S3's 100/500 profile, 44/284 attempt counts, 143/783 generation-file acquisitions, per-domain limits, independent expected useful-value oracle, half-shutdown exercise or separation from the H=64/128/256/512 history workload. The wrong-domain discriminator remains a real two-authority invocation. Barrier release, explicit unknown reconciliation, current-attempt cleanup and exact-native observation remain visible in the finalization sequence.

S4 retains the same single canonical document record, grant/revision checks, additive migration rejection controls, A→B→C retained-view exercise, C recomputation oracle and readiness gate. The changes strengthen failure accounting and finalization; they do not introduce a second state authority or general migration mechanism.

This review supports accepting these corrections into the frozen implementation checkpoint. It does not claim final installed current/legacy archive qualification, Node24 or Chromium results, merge success, a retained 0.2 archive, production deployment, or human developer ease. Those are separate delivery and evidence steps owned by the root workflow.
