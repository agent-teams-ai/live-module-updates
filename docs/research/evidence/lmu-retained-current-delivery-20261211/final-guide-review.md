# Independent final LMU guide and delivery review

Date: 2026-12-11. Reviewer: independent agent; read-only repository review.

## Verdict

**0 actionable P1 / 0 actionable P2 findings** in the reviewed guide and delivery documentation. The installed route is internally complete, uses the actual retained 0.2.0 artifact and compatible maintained source, and preserves the publication, adoption, retirement and custody boundaries. This review requires no documentation correction.

This is a source/documentation review, not a GitHub approval, tutorial execution, new native qualification, or the independent human-author trial in issue #46. The clean published installation, exact final-head checks, merge and resulting-main verification remain delivery requirements, as the canonical ledger states.

## Exact reviewed inputs

Worktree: `/tmp/lmu-scale-20261211`. Comparison base and observed HEAD: `2f02751878869634353806d83ce2420bac1ef6a0`.

| Input | SHA-256 |
| --- | --- |
| `README.md` | `9e8fc20b5f5cb4bf1ef01f8f870367f422670fd71ee68a360cd9ac818bf48ab0` |
| `docs/tutorials/first-live-update.md` | `3ccd710e3236c5eb540b4439f6392f86520feddb06fadb434e966c9ca6007228` |
| `docs/architecture/cooperative-operation-usage.md` | `c429c6c53132b00b9a8f3e8834111669633134f3a65be9829e2213ea6ca76801` |
| `docs/reference/lmu-scale-and-continuity-plan.md` | `1c6f0dc4f4bcddcdf78b9d9024afe75af4d3255ccfd6ec40f5a6bb10674a5a6a` |

The three guide hashes match the assignment. The plan was reread after the coordinating owner added section 11.7 and provided its final frozen hash; this report applies to that successor, not the earlier `6afc5b7e` ledger. The adjacent manifest records exact supporting hashes, immutable source/artifact comparisons, and the diff against base. Copies of the four reviewed inputs and diff are saved under `/tmp/lmu-final-guide-review-inputs/`.

## Substantive checks

### Empty-consumer path

The tutorial identifies the exact Node inputs, npm under that runtime, an empty writable directory, POSIX shell and HTTPS prerequisites. It keeps actual consumer npm separate from producer npm. Setup checks the runtime and the archive's length, SHA-256 and SRI before writing a private ESM consumer. The run step checks installed name/version, lock version/integrity and the two-entry ordinary package inventory. The vendor archive, package manifest, lock and input identity record remain together for the supplied `npm ci` reinstall route.

All four required files are downloaded: `consumer-contract.ts`, `consumer-authority.ts`, `consumer-testing.ts` and `publication-contract.ts`. Each exact pinned blob has one deliberate public source import to relink. Every local import resolves to another downloaded file. Three public imports become `live-module-updates`; the testing import becomes `live-module-updates/testing`. No production source copy, producer checkout, GM/EF installation, database or second runtime is needed by the ordinary recipe.

Native TypeScript execution and strict typechecking are distinguished accurately. The inspected installed harness separately compiles the ordinary, publication and public testing sources against installed declarations using ES2024, strict checking and no Node/DOM ambient types. This review did not execute any tutorial or compiler command.

Sources: the tutorial setup/run blocks, the four maintained source files, and `tests/module/packed-consumer.test.ts` (`copyConsumerSource`, `compileConsumer`, `qualifyPublication`, and the consumer loop).

### Exact artifact and example pins

The tutorial uses merged retention commit `2f02751878869634353806d83ce2420bac1ef6a0` separately from example source `67bea1f3b8a914e9fa10e649191bf61c4f86299a`. Local immutable Git-object comparison confirms that the archive at the retention commit equals the worktree artifact and that all four example files equal their blobs at the example pin.

Static archive inspection confirms 32,474 bytes, SHA-256 `2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05`, and the documented SHA-512 SRI. All 41 members are unique ordinary files; every member hash matches the retained provenance inventory. Package metadata identifies private 0.2.0, exact Node 24.22.3/26.12.1, public root/testing exports and an optional Resources peer. The current declaration contains `readonly firstPublication: Promise<PublicationState>`; the historical 0.1 declaration lacks it.

The historical tutorial link points at the immutable pre-retention source whose recipe still selects the compatible 0.1 archive/example pins. There is no guessed retention hash, source/retention conflation or claim that a local repack supplied the original CI artifact.

Sources: retained archive `README.md` and `provenance.json`, the actual archived package/declarations, exact Git blobs and manifest comparisons. Original provider ZIPs were not downloaded again for this guide review.

### Direct publication and unchanged useful result

`runPublicationConsumer()` passes a callback to the existing ordinary scenario, awaits `handle.firstPublication`, requires `committed` for that deliberately successful scenario, and verifies one callback observation. The direct path uses the actual consumer authority. The old notification wrapper is selected only for the compatible legacy recipe without a supplied wait callback.

`runOrdinaryConsumer()` waits after holding A and starting B, before useful B invocation and before releasing A. Original completion is awaited only after A and its nested invocation can finish. The tutorial's expected object matches the source return and the installed harness's independent expected object: A42, B63, retained A42, nested A, C84, exact owner cleanup, incompatibility before evaluation, close refusal, three releases, one failed-construction release and recovered definite publication refusal.

This preserves the useful A/B/C scenario and avoids awaiting retirement while withholding the A settlement it needs. The tutorial identifies its small in-memory lifetime owner as TEST evidence and routes native physical release to separate profiles.

Sources: `tests/module/publication-contract.ts`, `tests/module/consumer-contract.ts`, and `qualifyPublication`/the ordinary expected result in `tests/module/packed-consumer.test.ts`.

### Five observation outcomes and ownership limits

The usage table covers `committed`, `rejected`, `refused`, `unknown` and final `not-requested`. Committed/rejected keep original receipts; refused has a reason and no receipt. Initial preparation state, send-time unknown, and pre-publication reconcile without a lookup are not described as first observations.

An actually observed unknown fulfills once and stays the first result when later reconcile improves current knowledge. The Promise adds no polling, deadline, retry, lookup, cancellation or release action. Actual preparation/publication can keep it pending. Expected protocol failures fulfill the tagged union. Matching replay preserves the original handle/Promise/result.

The guide clearly separates original observation, current routing/knowledge, useful adoption, retained work, cleanup, and release of actual authority/native custody. A committed receipt does not promise the same head is still current, and useful B during a lost acknowledgement does not establish a terminal original receipt. The runbooks retain the original request and use existing explicit reconcile/eligible cleanup routes.

These statements match `PublicationState`/`UpdateHandle` in `src/features/update-operation/application/models.ts` and the inspected receipt acceptance, normalized uncertainty, pre-publication finalization and initial-read-failure paths in `update-operation.ts`.

### Fresh, retained-current and legacy roles

The guides accurately distinguish fresh 0.2, newly retained 0.2 and historical retained 0.1. The inspected harness preserves the shared legacy-compatible ordinary scenario, valid legacy baseline and focused missing-property TS2339 control. The retained-current route reuses ordinary, direct-publication and public-testing consumers. Existing native workload and independent dependency-pin proof stay in their fresh/legacy roles; no native rerun is claimed solely for a new retention label.

The module, first-Host and independent-domain routes preserve one runtime/authority per domain and actual canonical state/lifetime owners. Dependency upgrades follow the outer owner and keep sibling locks independent; an application A-to-B update does not hot-swap the coordinator dependency. GM, EF, Resources, Runtime/Keeper and product responsibilities remain separate.

The 100/500 independent-domain evidence is not promoted into a 500-member coherent graph, universal capacity, latency SLA, months-long leak guarantee, public npm availability or production qualification. Agent evidence is not human trial #46. The diff introduces no second resolver, runtime, lifecycle owner or mutable status ledger.

### Final canonical ledger

The ledger records source PR #65 and retention PR #66 separately, with their exact merge/tree/run identities and successful main results. Local Git tree identities match its source and retention tree values. Hosted completion facts were supplied by the coordinating owner and agree with the retained record; this reviewer did not re-query GitHub.

The added section 11.7 limits the new installed result to local Node 26.12.1 with recorded dirty input hashes and the actual three artifact roles. Its description matches the inspected harness: two retained-current consumer locks, direct publication plus unchanged useful result, eight public authority laws, legacy TS2339, and existing independent pins. It does not claim Node24/final-head qualification from that local result.

Published clean installation, independent final reviews and exact-head/merge/resulting-main delivery remain explicitly pending. Agent review is not represented as GitHub approval or a completed human trial.

## Method and limits

Read `AGENTS.md`, the installed Docs Authoring skill, inert profile, documentation map, module reference, source ownership, and the locally retained organization live-update-first rule. Compared the changed documents with base `2f027518`, read the maintained consumer and installed-harness code, inspected the relevant production contract/resolution paths, and compared pinned Git blobs/archive contents without executing them.

No tutorial, npm install, compiler, test, Docs gate, native campaign, network reproduction, repository edit, commit, push, merge or approval was performed by this reviewer. Writes are limited to this report, its manifest and exact input snapshots outside the repository. The independent execution and final delivery already assigned to other owners should continue; this review adds no new gate or scope.
