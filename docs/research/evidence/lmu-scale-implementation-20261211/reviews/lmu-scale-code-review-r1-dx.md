# Implementation review R1 — independent scale and state/Host review

## Scope and exact inputs

Reviewer: `lmu_contract_dx`. This review covers the independent S3 workload/extraction and S4 Node authority/state-readiness implementation in `/tmp/lmu-scale-20261211`, compared with baseline `43c03c7a66776b80e0348d4fe7b51032e8b97a8c` where needed. It excludes my own consumer, package, installed-harness and documentation implementation. It is a source review, not a new executed native qualification or independent human trial.

Inputs were hashed before the focused read. The machine-readable inventory is `/tmp/lmu-scale-code-review-r1-dx-inputs.json`; matching source copies are retained under `/tmp/lmu-scale-code-review-r1-dx-inputs/`.

| File under `tests/module/` | SHA-256 |
| --- | --- |
| `adoption-workload-host.ts` | `84828c4a628e268b697f52f4bfe1bd732daa162f593216154355e95069924449` |
| `adoption-workload.ts` | `9f49e59376fb421e1fc581a9c70e03ac4ef13234a7a89ceb605fa3deb576d199` |
| `domain-scale-workload.ts` | `351124577ed9b7be60f99725a4963470eca330a0458ec3ed2b8597f2e0472e7c` |
| `domain-scale-workload.test.ts` | `b858fbf21a291a2e3df03b599ef2a40e97fc968902814bbbeda9e4eb61640a7c` |
| `native-node-authority.ts` | `966e52828a9d1ca0234f7c8588e0f0a66f41f3932b3ea860f50ed90dfe523211` |
| `state-readiness-workload.ts` | `a27867bfc36900b478440c543dd320f160cb93360310b272df16fa39887a9394` |

There was no separate `state-readiness-workload.test.ts` in this input. Its selected execution route is the installed workload entry, with the three concrete case functions in the module itself. The shared `host-contract.ts` barrier/candidate contracts were also read as unchanged context.

## Verdict

**0 P1, 2 P2. Correct both ownership failure paths before final qualification/merge.** The coordinator has acknowledged both findings. No files in the reviewed implementation were edited and no tests were run for this review. Later fixes must retain their own source identity and resolution evidence; they do not rewrite this original verdict.

## P2-DX-CODE-01 — Scale teardown can dispose authority after independent native release failed

**Location:** `domain-scale-workload.ts`, final cleanup wave, immediately after the runtime-close/native-witness assertions (approximately lines 344–365 in the reviewed input).

The first cleanup block verifies both `runtime.inspect().ownershipReleased` and zero live exact native identities. It catches a failing assertion and retains the cleanup failure. The following independent final-evidence block nevertheless disposes the authority whenever the snapshot's `ownershipReleased` flag is true.

Consequently, if the native witness still sees an original generation file after a reported logical release, the exact condition the independent witness is intended to detect, cleanup reports failure but deletes the canonical authority anyway. The later directory-removal guard correctly sees the surviving file; it cannot restore the already disposed authority. Observed physical release and the runtime's reported fact must both gate disposal of the borrowed owner.

**Smallest correction:** only dispose this domain's authority after current ownership is released **and** every exact generation-native witness is false. If either observation fails or remains uncertain, retain the owner and explicit failure evidence. Keep cleanup of the other domains independent and preserve the first failure. No new cleanup manager is needed.

**Discriminating acceptance:** a failed native-release observation must leave the authority usable/recoverable; the ordinary successful path still disposes it once. A native assertion failure cannot be followed by authority deletion merely because a separate snapshot said released.

The older W5 teardown contains a similar conditional pattern; that precedent does not make the new S3 failure path safe. This review finding is attached to the newly selected scale path, not a claim that the entire completed W5 programme must be reopened.

## P2-DX-CODE-02 — Shared file acquisition can leak before returning its owner

**Location:** `adoption-workload-host.ts`, `fileOwner`, approximately lines 25–35.

After `openSync` succeeds, only `writeFileSync` is protected by the acquisition cleanup catch. The subsequent `fstatSync`, identity construction and identity registration occur outside that catch. If `fstatSync` throws, the acquired descriptor is neither closed nor returned to the caller, and no native identity was registered.

This is a real ownership gap between acquisition and transfer. For example, S4's caller then has `initial === undefined` and an empty identity list; its fallback cleanup cannot reach the descriptor and can treat the empty inventory as discharged. The scenario reports its setup failure, but that does not clean up the already acquired resource or justify an ownership-release claim.

The gap existed in the W5 implementation before extraction. Extraction now makes this the selected shared native acquisition primitive for S3 and S4, so it needs the same partial-acquisition guarantee promised to those new profiles.

**Smallest correction:** protect all fallible initialization after opening the descriptor until ownership has been returned/registered, close that exact descriptor on failure, and preserve both the primary failure and an actual cleanup failure. Do not close a shared/latest descriptor or add a generic resource abstraction. A failed write followed by a failed close must likewise not discard the original write error.

**Discriminating acceptance:** inject a failure after real descriptor acquisition but before owner return; independently observe that exact descriptor closed on successful cleanup. If cleanup also fails, retain both original causes and truthful unresolved native ownership. No empty-inventory success should substitute for physical release.

## Reviewed behavior without additional P1/P2 findings

### S3 extraction, counts and isolation

The extraction is justified by actual matching consumers: W5 and the new many-domain driver use the same native owner, Host construction, renderer and limits; S4 additionally reuses the actual file primitive. The baseline diff moves the existing W5 primitives and types without changing its scenario body, pilot plus three measured sessions, workload parameters or report fields. No public Host SDK or extra runtime owner is introduced.

The scale sequence includes initial B plus four further transitions in each healthy domain. For N100/N500 the healthy cohort is 6/46, yielding exactly 44/284 accepted attempts. One incompatible planning attempt has no authority receipt; the separate foreign rejected request adds one, so the stated receipt totals are consistent. Committed transitions are 42/282. Acquired generation files are 143/783; stable held/unknown/debt plateaus are 111/551, plus the independently owned sentinel. Per-domain attempt limits stay at 16, receipt capacity stays at 32, and retained predecessors stay at one. History and coherent-closure size are not inferred from those totals.

Expected text/revision/generation values are built independently of both the renderer and authority reads. The oracle test genuinely obtains a useful result from another actual native domain and rejects it against the first domain's expected state, then accepts it against its own expected state. This is stronger than a fabricated result-object mismatch. The test joins cleanup of both actual Hosts and preserves primary/cleanup failures.

Construction and update waves use bounded `allSettled` behavior; each completed Host is registered before later assertions. Selected H barriers, U's original lost acknowledgement and D's settled cleanup debt persist during sibling churn. U is explicitly reconciled with one publish call, and its first unknown result stays unchanged. D's retry preserves the original incomplete result. Teardown releases barriers, settles original requests and retries only through their existing owners. Except for P2-DX-CODE-01, later failures do not intentionally abandon unrelated domains.

Native checks use descriptor/device/inode identity, distinct active identities, separate directories and the foreign sentinel. Fixed-point RSS and elapsed timings remain diagnostic. The headroom check does not silently lower cardinality or raise process limits. One selected 100-domain and one 500-domain row are explicit; an incomplete campaign cannot be reported passed.

### S4 state authority and retained generations

The additive expansion and later text write update the same canonical record. Migration reuses current-generation, grant, schema and expected-revision checks before mutation. Expansion advances revision once, changes publication basis, stores the derived count and increments the separate TEST observation counter. Later expanded writes recompute the stored count atomically. The old `document()` projection preserves only its declared `revision`/`text` fields; expanded readers receive a copied expanded record. Ordinary/default behavior remains unchanged when no expansion exists.

The negative migration controls are orthogonal: A with revision 0 against actual revision 1 while the grant is valid, then current revision 1 with the grant revoked. Snapshots are taken after deliberate grant setup. Both reject with specific expected reasons and no accepted expansion; restoring permission enables exactly one expansion.

The useful oracle is literal: `first\nδεύτερο😀\n` at revision 1 expands to revision 2/lineCount 3; C writes `changed\n尾` at revision 3/lineCount 2. A remains held across B and C, its bound nested call remains A, and its permitted read observes current compatible state. Its protected write uses the current revision and therefore specifically fails the stale-generation fence. Native A/B/C identities independently check predecessor retirement and current-owner preservation.

The separate limits 4/1/2/8 are sufficient. C's completion joins B retirement before the removal candidate starts; that candidate therefore reaches compatibility rather than failing an earlier retention limit. The acquisition counter and publication count prove rejection before preparation/publication. No second state store, durable migration, arbitrary mixed-version writer policy or Chromium expansion claim is added.

### S4 readiness and evidence boundaries

The positive readiness case owns the real B file before its mandatory initialization gate, serves useful A while publication calls remain zero, then derives B's first useful result from initialized data. The deliberately premature preparation return is rejected by the same handwritten useful-result assertion and subsequently completes owned warming/cleanup. This stays under the preparation owner's lifetime and adds no public readiness lifecycle.

The report's current successful path has exactly the three selected cases: mandatory readiness, premature-readiness rejection and retained additive state. Native evidence and `ownershipReleased` are separate fields. S4's final removal of an already discharged temporary directory is outside its current catch; a removal error could prevent returning the partial report. The coordinator is separately correcting that reporting/cleanup preservation detail. No additional P1/P2 is asserted here for already discharged directory housekeeping.

## Qualification limits and follow-up

The earlier local installed run passed on its exact staged sources, including the earlier two-read Node getter. This review reads the corrected one-read getter but does not execute it. The validation packet `/tmp/lmu-scale-dx-validation/README.md` preserves that distinction and the original scale TypeScript failure. Frozen-head CI still owns final installed/native proof, both selected Node runtimes, source checks and actual merge/main delivery.

After the two P2 corrections, review their exact changed branches and meaningful negative controls, then use the existing gates. This source review is not approval of my own installed harness, nor evidence for hundreds-member GM composition, a human author trial or product production readiness.
