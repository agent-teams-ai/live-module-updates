# LMU scale implementation — independent review round 1

## Scope and exact inputs

Reviewer: `/root/lmu_independent_author`, 2026-12-11.

Reviewed the production S1/S2 changes, their new and modified feature/native/history tests, and the root-authored S4 Node authority/readiness/state fixture in `/tmp/lmu-scale-20261211`. The source reference for published core work is **`8d677b0c222176d66f0397b57161d92b3977537c`**; the comparison base is plan head **`f62d5be63e61f368f44e472b0683b421d89e7abf`**. S4 was supplied as stable working-copy source, so its exact content hashes below are the review identity; this review does not pretend the S4 files were part of the published core commit.

The complete captured input manifest and immutable text copies are in `/tmp/lmu-scale-code-review-r1-author-inputs/manifest.json`. Capture time was **2026-12-11T21:57:54.184875+00:00**, with observed HEAD `8d677b0c222176d66f0397b57161d92b3977537c`. Findings refer to that captured source, even if subsequent owner corrections change the live files.

My own S3 scale driver, extraction and oracle test are excluded from independent approval. The shared helper and Host contract were read only as S4 dependency context. No repository files were edited and no tests were run for this review. Earlier S3 validation belongs to its separate packet and is not repurposed as independent S1/S2/S4 evidence.

## Findings

**0 P1; 2 P2.** Both findings concern preservation of failure evidence in new qualification code. I found no production S1/S2 transition or API correctness defect in this reading. Fix the two bounded reporting paths before treating the implementation review as resolved.

### P2-01 — S4 final disposal/removal can escape its report and omit later cases

**Location:** captured `tests/module/state-readiness-workload.ts`, `finish()`, lines 50–53, especially line 51; callers at lines 129 and 239 and the sequential case list at lines 244–247.

`finish()` catches runtime cleanup errors and native-witness errors, but the final `authority.dispose(); rmSync(directory, { recursive: true });` executes outside those catches. If final disposal or temporary-path removal throws, `finish()` rejects. The case's `finally` then throws instead of returning its `CaseReport`, and `runStateReadinessWorkload()` stops before constructing the remaining cases.

This matters even after successful physical release: a filesystem cleanup error must be recorded as such, without discarding already collected original scenario/cleanup failures or making the report disappear. The selected plan requires a raw failed report, preservation of original failures, and an honest selected-case census. Existing failure arrays do not satisfy that contract if their owner escapes before returning them.

**Smallest correction:** guard final authority disposal and directory removal as part of this same `finish()` owner. Append each failure to `report.failures`, set `outcome` to failed, and retain the path when removal did not complete. Keep `ownershipReleased` and each native witness truthful; a path-removal failure does not mean an already closed FD became live again. Do not force-close resources, alter the library, or introduce another cleanup framework.

**Acceptance:** a small isolated final-cleanup failure must remain in the returned failed case alongside any earlier failure; the workload must retain honest case execution/omission facts and the remaining path. Normal S4 cases must continue to return their real native-close observations. This finding is from source inspection; no filesystem fault was injected in this review.

### P2-02 — first-publication tests can overwrite a primary failure in `finally`

**Location:** captured `tests/features/update-operation/first-publication.test.ts`, finalizers at lines 48, 78, 97, 115, 130, 164, 189 and 213. The clearest examples assert `close().complete === true` from `finally` at lines 48, 115, 189 and 213.

The new tests preserve gate release, but their `try/finally` structure does not preserve two simultaneous failures. If the test body rejects and the cleanup call/assertion also rejects, the finalizer's exception replaces the original exception. A bad first observation and a remaining cleanup problem can therefore be reported only as the second problem. The same issue applies to reconciliation/commit work performed by these finalizers.

The reviewed plan explicitly requires preservation of primary and teardown failures in the adversarial observation cases. This is an evidence-quality issue in the new test coverage, not a claim that the currently normal cleanup path fails or that the production promise rejects.

**Smallest correction:** retain the primary failure and cleanup failure separately and propagate both, using the existing test/fixture conventions or an explicit aggregate. Continue releasing actual preparation/publication/work gates before joining cleanup. Do not replace actual owner joins with timeouts and do not create a generic test runner. The already corrected history workload provides a local example of retaining a failures array while respecting authority ownership.

**Acceptance:** one bounded controlled body failure plus cleanup failure should preserve both original error identities/messages. A passing body with failed cleanup remains failed; a failed body with successful cleanup remains failed for the original reason. This does not justify repeating the 100/500 campaign. This finding is based on the language's `finally` propagation and the inspected code; no new fault test was executed in this review.

## Production and contract review

### S1 historical-owner cost

The change moves `candidateSlot` to the existing `Owner` base and initializes the initial owner with false. `forget(owner)` clears that owner's flag only after its original control returns `forgotten`. The old inner scan through all attempts is gone from every call site. Candidate and retirement accounting continue to use the same historical owners; no history, identity, receipt or handle eviction was introduced.

The implementation remains proportional to retained history in the places where it intentionally scans owners or materializes snapshots. It does not claim useful invocation became independent of some new global owner. The change does not add an index or another state owner.

The history workload uses the existing finite consumer authority and 64/128/256/512 configured limits. It checks exact handle, first-promise, completion-promise and fulfilled-object replay before and after actual close; independently compares every original receipt binding and head; refuses capacity before acquisition; then proves useful arithmetic still works. Repeated no-debt cleanup cannot introduce an extra owner release. It correctly labels its owners in-process and makes no native FD or timing claim.

I checked the earlier authority-disposal correction in the actual captured source: the finalizer now inspects current runtime ownership (or the untransferred initial live set), disposes the authority only after release, and otherwise preserves a failure containing the remaining snapshot/live generations. Primary and teardown failures are accumulated. This addresses the previously reported issue; no new test result is inferred from reading the fix.

### S2 first-publication settlement sites

The per-attempt resolver is created with the handle and retained in the original attempt. Replaying the request reuses that handle and promise. The new field remains a readonly `Promise<PublicationState>`; no fallback field, optional public contract, progress bus or second authority history was introduced.

The important settlement placements are correct in the inspected source:

- Committed/rejected/refused state is captured after normalization and **before** predecessor/candidate retirement or adoption callbacks run.
- `uncertain()` resolves a frozen actual unknown observation. Later receipt knowledge invokes the same one-shot resolver without changing the already fulfilled original object.
- The initial send-state assignment to `unknown` does not resolve the promise.
- A completed preparation path that never requested publication resolves final `not-requested` before cleanup can remain held or indebted.
- Failed baseline acquisition resolves `not-requested` after planning failure and pending preparation are finalized.
- Generic `refresh`, `inspect`, close initiation and the pre-publication reconciliation no-op do not manufacture an observation.

The existing `publicationResponsePending`/`reconcileFlight` hold logic is untouched. A first known receipt can therefore coexist with an actual publish or lookup still borrowing Host infrastructure. A committed first result also remains independent of useful adoption, current head, old work and native release. No automatic lookup, reconciliation, new publication or business replay was added.

The public JSDoc reflects the selected actual-first contract, including unknown and the possibility of a pending observation. Returning `PublicationState` instead of a broad snapshot keeps the milestone's semantics clear without manufacturing a second mutable reason record.

### Coverage against the reviewed acceptance table

The new first-publication file and modified existing cases collectively address:

- Held preparation, pre-publication reconciliation, initial send-state exclusion and close while a real publish is outstanding.
- Explicit unknown before commit, synchronous lost acknowledgement in the existing operation case, asynchronous acknowledgement rejection, malformed getter/normalization failure and wrong-request publication/lookup receipts.
- No-publication planning/baseline failure, compatibility refusal, failed partial preparation with held cleanup, and late preparation during shutdown.
- Definite rejection/refusal before delayed cleanup, held/failed adoption, first-unknown preservation through B→C and explicit original-attempt recovery.
- Same original promise/value replay, frozen structural facts and a separately caught rejecting observer continuation.
- Both original publish/lookup completion orders in the existing actual native-FD discriminator, retaining its real post-await borrowed-infrastructure use and parent-close assertions.

The pending-observation helper is used after a relevant real gate is entered. Gate release and actual owner joining remain present. The code does not replace distinct adoption, authority-flight or native-release witnesses with the first-publication promise. P2-02 is the remaining failure-capture issue in these tests.

## S4 state/readiness review

The Node-only extension keeps the canonical document in the existing Map record. It adds an optional derived field, projects old readers explicitly to `{revision, text}`, and recomputes line count during later authorized text writes only after expansion is present. The receiver still checks live generation, grant, schema and expected revision. Expansion changes document revision, which already participates in publication basis. The `expansionEffects` counter is a TEST observation; it does not become another business state owner.

The selected state fixture checks stale expected revision and revoked live grant before the accepted action, compares the complete owned observations after each explicit grant setup, restores permission, and verifies exactly one accepted transformation. Its expected text, newline/Unicode behavior, revision 2/lineCount 3 and later revision 3/lineCount 2 are literals outside the transformation implementation.

A is held through B and C. B and C each return useful results using expanded state; C's original completion joins B retirement while A remains live. The selected two-predecessor budget allows the incompatible-removal candidate to reach actual compatibility rather than being hidden behind an earlier capacity refusal. Removal is refused before acquisition. After C's write, the original A root and nested A invocation read through the old projection and the actual receiver refuses A's protected write as stale-generation. Exact A cleanup preserves both the canonical record and C's native owner.

The readiness positive case acquires B's real file and holds actual required initialization, while a useful A invocation still returns and publication-call count stays zero. B's first useful result depends on text actually read after release. The premature-return control is rejected by the same independently written expected useful result, while its cleanup still joins the warming task before releasing the file. This is a concrete fixture control, not a new public lifecycle hook. No Chromium expansion or durable migration claim is added.

P2-01 is the remaining report-escape path after these owners have attempted cleanup. I found no selected-profile state/readiness semantic defect beyond that failure handling.

## Captured file hashes

The manifest also contains byte lengths and exact snapshot filenames. The shared helper row is dependency context only and is excluded from independent approval.

| Reviewed input | SHA-256 |
| --- | --- |
| `application/models.ts` | `276dc1c81f9ef05e97f65c94b20577b52fc969b4d996cb44a7c9ffeb4fa5e0da` |
| `application/operation-state.ts` | `177ec6c107483a6534021300efd88f2db5e59331d2693a016de2ae4e31015a23` |
| `application/update-operation.ts` | `a5c19527f77bb93945387842699d921d4b233c0a2de11d1a60ae7316ae6fad32` |
| `tests/features/update-operation/first-publication.test.ts` | `6988f5bdb65bf3fb675ae509a27fa1a0cd70295afc6dcb7a36006bfa03eb6f46` |
| `tests/features/update-operation/budget.test.ts` | `545a648346c2f759bceeb2ca44ae71014bcc632dcdc4a0ad8ce13fe004d0ffbf` |
| `tests/features/update-operation/operation.test.ts` | `1cbb7f6bcc2615dd84ee3241e70209b4e4cdb6cfdb29319208e44ba27bfc8c0b` |
| `tests/features/update-operation/ownership.test.ts` | `0859ff0f4649faebd21a401df77784bd8a9ff0dec70f1976ba0d24cfcba25df9` |
| `tests/features/update-operation/recovery-fixture.ts` | `b6ef6805d567b3e356d7c8de70097f97d1c8b30301888431a44e6c636c041ca8` |
| `tests/features/update-operation/recovery.test.ts` | `5f3ddcbc79472b3f78994d0afedd36e37be22f9ee4fcba87adc747b72adc07b9` |
| `tests/features/update-operation/shutdown.test.ts` | `958e9cb7ac654a826c5407b60c9f2a78007a36aa101e0b4a88e49b48483193ff` |
| `tests/module/owned-runtime-authority-discriminator.test.ts` | `d82f62cdba3545e9ca733dc3e231cdb0801f3e1b04e7c9717056256823b0f410` |
| `tests/module/history-workload.ts` | `38008a8344b931ede71fe5942490ae78556d3d7a1ed7b0b839a46f6d4b7536df` |
| `tests/module/history-workload.test.ts` | `104b16446063a818addaab83068bf8574945f6e17fb9ad088945c2cc6b56c55f` |
| `tests/module/native-node-authority.ts` | `966e52828a9d1ca0234f7c8588e0f0a66f41f3932b3ea860f50ed90dfe523211` |
| `tests/module/state-readiness-workload.ts` | `a27867bfc36900b478440c543dd320f160cb93360310b272df16fa39887a9394` |
| `tests/module/host-contract.ts` | `a2be9911f71d9e42eb93a8d4981dda541d865bed12a28ca942fc1440953daca6` |
| `tests/module/adoption-workload-host.ts` — dependency context | `84828c4a628e268b697f52f4bfe1bd732daa162f593216154355e95069924449` |
| Reviewed canonical plan | `b232df574dc808c3bc41a4f92487e5723dc58404f1d170afdb0650e998ec7430` |

## Disposition

Resolve P2-01 and P2-02, retain the failed/recovery observations truthfully, and review the changed failure paths in round 2. This review asks for no production mechanism expansion. It supplies source/plan analysis only; exact installed, native, main and artifact results remain owned by their actual execution packets.
