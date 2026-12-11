# LMU retained-current consumer harness: bounded independent review

## Result

**No P1 or P2 findings in the exact reviewed test diff.** The candidate adds the original retained private 0.2.0 archive to the existing installed-consumer route and strengthens the installed-file inventory check. It introduces no runtime capability, source API, production owner, package release, or broader qualification profile.

This is a static, read-only independent review. The writer's local campaign, published tutorial reproduction, final exact-head CI, merge and post-merge verification remain separate evidence owned by the integration lane. This review does not report any of those as executed or passing.

## Exact scope and inputs

- Repository: `/tmp/lmu-scale-20261211`.
- Baseline HEAD: `2f02751878869634353806d83ce2420bac1ef6a0`.
- Sole changed file reviewed: `tests/module/packed-consumer.test.ts`, 76 additions and 38 deletions against that baseline.
- Candidate file SHA-256: `562691032742273d410faa30a3866d760f63dc530ce5fe816abcbb8eeb8c78f3`.
- Baseline file SHA-256: `437b8a06c48f03ea7b0c92d49e720e2a7db25e4d655148e6fab9b2a449a276b4`.
- Machine-readable input identities: `/tmp/lmu-final-harness-review.inputs.json`.

Relevant existing sources were inspected for the pack/install/compile boundaries, shared ordinary/publication/authority/testing consumers, historical archive provenance and receipt format. Repository `AGENTS.md`, the baseline README/navigation/reference and the current organization engineering/live-update rules were read. Concurrent documentation edits are outside this review; they are neither approved nor rejected here. Runtime/Custody Keeper work remains paused.

## Findings and concrete evidence

### 1. The retained-current descriptor identifies the original archive

The fixed descriptor at `packed-consumer.test.ts:55` separates producer source `67bea1f3b8a914e9fa10e649191bf61c4f86299a` from actual retention commit `2f02751878869634353806d83ce2420bac1ef6a0`. `retainedArtifact` checks both cryptographic archive hashes, the provenance source/archive identity and the actual byte length before installation. Its receipt URL uses the retention commit and the producer-owned fixture directory; it does not incorrectly request the fixture from the producer commit.

Independent archive inspection observed:

| Input | Retained current | Genuine legacy |
| --- | --- | --- |
| Fixture source directory | `67bea1f3b8a914e9fa10e649191bf61c4f86299a` | `31e19fb825d8652bd709a30ec292fe281bf1edb9` |
| Archive | `live-module-updates-0.2.0.tgz` | `live-module-updates-0.1.0.tgz` |
| Bytes | 32,474 | 30,580 |
| SHA-256 | `2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05` | `031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8` |
| Ordinary archive files | 41 | 41 |
| Exact match to committed baseline blob | Yes | Yes |
| Complete member hashes match owning provenance | Yes | Yes |
| Duplicate names / links / nonordinary members | None observed | None observed |

The current archive's measured SRI is `sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==`. Both archives declare private packages, their expected distinct versions and the exact Node `24.22.3 || 26.12.1` profile.

### 2. The installed check is a complete ordinary-file census

At `packed-consumer.test.ts:98`, the package lock must carry the archive SRI. `lstat` requires the installed package root to be an ordinary directory; recursive `Dirent` checks reject links and other nonordinary descendants. Every installed file is hashed under its normalized relative path, and full Map equality against the owning inventory rejects missing, additional and altered files. Version expectation treats only the legacy `retained` kind as 0.1.0.

The check is called before compilation for every artifact/consumer installation and is also reused by the unchanged independent-pin path. This closes the previous expected-member-only gap without relaxing any previous hash assertion.

### 3. Legacy rejection remains precise and genuine

The descriptor at `packed-consumer.test.ts:49` retains the original 0.1.0 hash/SRI, source and retention commit. Its archive declarations contain no `firstPublication`; the current archive contains that declaration in the public model dependency graph.

The ordinary installed compilation must succeed before `qualifyPublication` runs. At `packed-consumer.test.ts:135`, only `artifact.kind === "retained"` expects compiler exit 1. The existing independent oracle requires exactly one parsed compiler diagnostic, verifies there are no unmatched TS errors, checks `publication-property.ts` line 3 with `TS2339`, and checks the missing `UpdateHandle.firstPublication` message. Both providing artifacts instead require exit 0 with empty diagnostics. This is a real version-bound rejection, not an intentionally broken install or a substituted declaration.

### 4. Ordinary and direct-publication rows share the existing consumer

All three artifacts copy the maintained `consumer-contract.ts` and `consumer-authority.ts` using a single public-entry relink. The strict ES-only consumer configuration and `compileConsumer` require installed public declarations and restrict implementation sources to the isolated consumer. Ordinary behavior runs both compiled and native TypeScript paths and compares their results before the independent fixed result assertion.

For current and retained-current, `qualifyPublication` copies the same `publication-contract.ts`, compiles it against the installed package, and executes compiled and native paths. `publication-contract.ts:7` delegates to `runOrdinaryConsumer` with a direct `await handle.firstPublication`; the shared consumer awaits that observation and serves B before releasing the held A call. Both results must equal the ordinary result. No second ordinary implementation or new authority wrapper was introduced.

### 5. Public testing entry and artifact-specific receipts remain bounded

The new artifact runs the existing `live-module-updates/testing` consumer with the existing root authority types. Its compiler route must include installed `testing.d.ts`; execution must yield the exact eight authority-law names, eight disposals, frozen cases, preserved fixture-acquisition failure and public diagnostic code. The package-lock census permits only the package itself for ordinary/testing consumers.

At `packed-consumer.test.ts:272`, retained-current has its own `retained-current-consumer` evidence directory. It retains ordinary and testing locks, the original TGZ, and `packed-consumers.json` with source/runtime/compiler, producer and retention identities, immutable URL, explicit committed-fixture transport, archive SHA/SRI/file census, root-lock hash and observed results. It omits the unused Resources peer receipt/copy. Fresh and legacy receipt destinations and archived artifact identities remain distinct. The workflow's existing evidence upload includes the new directory.

### 6. Duplicate campaign exclusions are explicit

The retained-current branch selects only `ordinary` and `testing` at `packed-consumer.test.ts:280`. It skips the additional contract-variance setup/execution, invalid-argument and private-import controls, Resources consumer/peer copy, and `installedWorkload`. History remains current-only. Consequently it does not duplicate W5/adoption, history, domain-scale or state/readiness campaigns. The fresh and legacy paths retain their previous applicable checks; these exclusions narrow only the newly added artifact row.

### 7. Independent consumer pins are preserved exactly

The complete `independentPins` function is byte-identical to baseline, SHA-256 `576325eb37327cea9f2cf4812922466fe650d86b5e6c6e91a875fae89f3aedcb`. Its one call remains `await independentPins(temporary, fresh, retained);` at `packed-consumer.test.ts:355`. Project A still changes between current and genuine legacy inputs; Project B remains the genuine legacy installation with its original lock and behavior. The retained-current addition does not replace either participant or add another independent-upgrade claim.

## Review limits and disposition

No source correction or new framework is requested. Commands used for this review were limited to source/Git reads, hashes and archive-member/metadata inspection. No tests, compiler, package installation, repack, repository edit, commit or qualification-evidence mutation was performed. Only the two requested review deliverables were written outside the repository.

Proceed through the existing local qualification, published-consumer and exact-head CI gates. The conclusion is bound to the candidate hash above; a later harness edit needs review of its actual delta. Private TEST delivery does not establish public npm release, product adoption or renewed Runtime/Custody Keeper authorization.
