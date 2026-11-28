# Tooling and module reuse review, 2026-11-27

Scope: the owner requested current Engineering Foundation, deeper review of
GM/Effect/Observation reuse and an evidence-based feature-boundary decision.
The [phase plan](../plans/tooling-and-module-reuse-plan.md) owns this programme.
Previous B/C evidence remains bound to its original source and selected profile.

## Independent review and corrections

Three independent agents examined the actual tooling/admission route, native
Effect/Observation contracts, and LMU/GM source ownership. Two plan rounds
preceded dependent changes. This record identifies agent review separately
from native execution; source inspection is not an executed experiment.

| Finding | Correction or decision | Qualification |
| --- | --- | --- |
| Foundation 3.0.0 is older than the current published release | Implement the genuine Foundation 4.0.3/FMS 0.4.4/Stack 0.4.0 migration, including topology and compiler authorities | Native route passed on 014815f5; legitimate Central acceptance was pending at that checkpoint |
| Root and maintained static reference use separate development graphs | Upgrade both explicitly; keep their different adopted check scopes | Both frozen installations and complete routes passed on 014815f5; see the current checkpoint below |
| New GM runtime module manually names its Resources scope | Use Assembly's third-argument scoped adapter, which uses the exact implementation identity | Local installed Node positive case plus rejecting old-wrapper mutation passed |
| Group order and root filenames diverge from adopted CMS | Sort group members and use .root.ts; update source/mutation/hash references | Strict compilation and local installed Node campaign passed |
| Three concrete Host constructions omit run.signal | Pass each actual owned scope's signal; generation scopes stay detached | Independent source reviews and complete hosted native route passed on b7d3f0b |
| A feature's aggregate size could be mistaken for one large file | Retain one semantic owner and existing private components; record objective extraction triggers | Actual source and dependency review, not a new performance claim |
| Optional Effect/Observation wording gives no concrete continuation | Add exact owner entrypoints, required semantics and a staged native discriminator to the existing owning plan | Documentation/source evidence only; native LMU Effect support remains unclaimed |
| Native Effect close may not replay the first finalizer failure | A future owner must retain the first native flight/Cause and prove its cleanup contract | Required adverse case before an optional native adapter |

## Feature-boundary decision

At base 77a3ecc, src contains 1,815 physical lines: 1,530 runtime and 285
testing-entry lines, across 19 files. Sixteen files belong to update-operation.
The 478-line coordinator already delegates invocation, generation ownership,
cleanup-report validation, operation observations and construction to bounded
private components and narrow ports.

Publication attempts, candidate custody, original receipts, predecessor work and
retirement are one cohesive operation. No independent consumer or second semantic
owner currently justifies separate sibling features. A split must not create
mutual mutable Attempt access, duplicated completion policy, a generic event bus
or a shared service bag.

Reconsider a sub-feature when a separately reasoned invocation/custody capability
has a curated internal contract, changes independently, and supports an acyclic
dependency graph without private state leakage. Reconsider a sibling feature
when another actual feature requires that independent capability. A separate
package additionally needs its own reuse, lifecycle or release boundary.
If the coordinator grows, first extract bounded private responsibilities while
preserving the one authoritative operation owner.

The whole-closure entry remains a composition adapter: it translates the already
constructed application's commands/results into LMU's entry and owns no business
state, authorization policy or second graph resolver. Moving it now did not
demonstrate a useful architectural guarantee.

## What the GM corrections establish

The actual Resources adapter is unchanged. Assembly now supplies
reference/document-runtime/default as the owning scope identity. The native
cleanup-debt scenario independently requires this full path:

```text
composed-document-host
reference/document-runtime/default
document-runtime-owner
```

A new isolated installed-JavaScript mutation restores the prior manual wrapper.
It must first perform the useful whole-closure transition and then fail with
c.runtime-scope-identity. Existing input inventories and native/browser byte
observations still require exactly the intended changed file. The original seven
controls remain. The D campaign expects 34 positive and eight adverse cases per
target; historical C's 34 plus seven records stay unchanged.

Signals come from the matching construction owner. Detached generation scopes
do not become children of the external Host, and already-admitted work retains
its existing lifetime. Group sorting cannot choose startup order: declared
capability dependencies still own that order.

## Tooling and delivery boundaries

The current package metadata was read directly from npm. Foundation 3.0.0 was
published on 2026-10-25; 4.0.3, FMS 0.4.4 and Stack 0.4.0 were published on
2026-11-27. The selected graph retains TypeScript 7.0.2 and native Node/pnpm.
Package freshness, native compatibility and Central admission are distinct.

The existing Central [PR #447](https://github.com/agent-teams-ai/.github/pull/447)
owns schema-v5 bootstrap recognition. Initial inspection of 050d47e found only
the older exact 4.0.2/0.4.3/0.3.1 graph. Follow-up source
[4049391](https://github.com/agent-teams-ai/.github/commit/404939142f6e4bbd03fe53a1f710feed310971a3)
retains that graph and recognizes LMU's 4.0.3/0.4.4/0.4.0 graph. At that
follow-up inspection it remained unmerged and unaccepted as an immutable
workflow source. LMU must not copy the
checker, introduce contradictory old/new fields, pin the unaccepted proposal
or treat the native source result as managed Docs acceptance. Re-read the
accepted upstream authority before delivery.

Local focused validation of D2 passed all four strict compiler projects and
the installed Node campaign. That local command did not select Chromium.

The subsequent complete hosted native run
[45999548017](https://github.com/agent-teams-ai/live-module-updates/actions/runs/45999548017)
on exact source b7d3f0b60bf2eebf15a4a2c9635ad4db50835717 passed 106 tests,
with zero failures. Installed Node and real Chromium each passed 34 positive
cases and all eight intended mutations. The new scope-identity control performed
its useful setup and rejected with c.runtime-scope-identity in both targets.
The downloaded artifact 15197975761 contains 895,109 bytes and SHA-256
b794c70315e75675aaa07dc1e84d313ba3a1c4f4051bd40756c4b89c8bf5d0e2;
its ZIP entries and exact-source reports were independently verified.

The maintained static reference, admission and identity workflows also passed
on that source. Two independent follow-up D2 source reviews found no critical or
material issues. These results qualify the CMS changes on the previous tooling
graph. They do not qualify the subsequent Foundation 4 migration.

The new graph was prepared through normal package-manager lock generation and
the installed public FMS projection. While the local executor was unavailable,
a branch-only, contents-read CI preparation emitted exact source-bound bytes
for review without committing or changing refs. Its temporary TypeScript receipt
helper passed the owning strict compiler. The generated state was committed
and the preparation workflow/helper removed before ordinary frozen CI qualified
the new graph. Normal Central admission remains separate.

## Complete package-manager output correction

The first clean frozen runs on 6d5e6ee stopped during installation with
ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION. Inspection of preparation job
140513886517 showed that ordinary pnpm resolution had generated exact fresh
version selectors in both pnpm-workspace.yaml files. The transfer had imported
the two locks and topology but omitted those two generated manifests. The
original receipt's inputs describe post-generation working-tree bytes, not only
unchanged checkout inputs. Earlier review compared lock/topology and derivation
hashes but missed this workspace correspondence.

The original receipt and failed source remain unchanged. A separate
[reconciliation](../research/evidence/tooling-module-reuse-20261127/preparation-reconciliation.json)
records old and restored identities. Ordinary pnpm resolution from the previous
locks and new manifests reproduced both workspace files exactly. An independent
reviewer recomputed both SHA-256 and Git blob identities against the original
post-generation observations. Root has three exact selectors; the static
reference has two. The existing default age and all other checks remain intact.

The exact pnpm 11.25 native tests document this fresh-resolution/frozen-install
contract. Independent review checked the package metadata, registry signatures
and stated provenance binding; the producer's release run 45959824462 succeeded
at 1b753d04847c1021dd5a485383c4df0714b27be7. This records registry-signature
verification and inspected provenance, not full Sigstore transparency verification.
After recovery, ordinary local strict frozen installation passed all 259 root
entries. Actual new-graph source/native checks were the next gate at that
checkpoint; the later completed runs are recorded below.

## Current source review and native checkpoint

An independent reviewer examined the 43-file change at
[014815f5bb5fcd311d3c5e4054804ab265617c3f](https://github.com/agent-teams-ai/live-module-updates/commit/014815f5bb5fcd311d3c5e4054804ab265617c3f)
against f38f2e634e7b9e28e4294f1ea8f7ead909e35ab9. The review covered GM scope
identity and construction ownership, the two frozen tooling graphs, v5 topology
and strict compiler coverage, independent rejection controls, and the boundary
between current implementation and proposed Effect/E0–E5 profiles. It found no
critical or material implementation issue within Programme D. It did identify
stale delivery descriptions; this checkpoint updates those descriptions while
preserving the earlier source observations and failures.

The reviewer separately inspected the actual hosted job logs:

| Exact-source gate | Result |
| --- | --- |
| [Native library run 46063626701](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46063626701) | 114 tests passed, zero failures; all four strict compiler projects, build and v5 quality controls passed; Node and Chromium each passed all eight composed controls |
| [Packed reference run 46063626661](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46063626661) | 46 tests passed, zero failures and zero skips |
| [Commit identity run 46063624666](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46063624666) | Passed |
| [Repository admission run 46063627535](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46063627535) | Genuine refusal from the existing Central caller at 89b5d7c512d9c4b5ae63709857a0d71cb2e6d178; its legacy inspector requires compilerProjects and does not recognize the modern strict compiler route |

These results are bound to 014815f5; they are not inherited final-head or
actual-main evidence for a later commit. Accepted upstream publication, the
legitimate immutable caller update, ordinary merge and actual-main verification
remain pending. This review does not qualify native Effect, stronger profiles,
public release, product adoption or an unaccepted upstream source.

## Follow-up plan review against owner-required outcomes

The new main delivery-plan section 11 and engineering-research second
campaign identify omissions in the first next-profile packet. Six focused
source-based self-review passes (not independent reviewers):

| Pass | Finding and disposition |
| --- | --- |
| 1. Scope | Preserve finite core, one feature and actual product owners. Integrate main without discarding its lifecycle/replacement obligations. |
| 2. Graph | Root-only closure can miss another active consumer. E0 compares public old/new GM plan facts, ownership and an omitted-root control, not another compiler. |
| 3. Work and liveness | Self-retirement wait and escaped iterators can deadlock or release too early. E0/E1 specify Host intent acceptance, explicit stream ownership and honest saturation. |
| 4. State and transfer | Overlap is wrong for exclusive resources or incompatible checkpoints. E2/E2b distinguish pin-and-drain, safe-boundary handover, exclusive transfer and recyclable realms. |
| 5. Artifacts and scale | Logical release does not unload ESM; signed evaluation is not durable installation or isolation. E4b/E5 specify full external plugin lifecycle and loader-owned cumulative budgets. |
| 6. Structure | One delivery programme, one implementation packet, existing decision register. Each selected mechanism has concrete native evidence, stop conditions and bounded estimates; no implementation claim or new mandatory architecture. |

These corrections do not qualify the future profiles or replace independent
final-head review of the tooling delivery.

## Delivery reconciliation, 2026-11-28

This checkpoint supersedes the earlier pending-delivery descriptions while
preserving their exact sources and original failures. The pre-reconciliation
published HEAD was
[ca6f97401266c75e21288dba763b60f12bc06838](https://github.com/agent-teams-ai/live-module-updates/commit/ca6f97401266c75e21288dba763b60f12bc06838):

| Hosted check on ca6f974 | Observed result |
| --- | --- |
| [Native library 46184821675](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46184821675) | 117/117 passed |
| [Packed reference 46184821587](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46184821587) | 46/46 passed |
| [Repository admission 46184821884](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46184821884) | Failed under the unchanged legacy caller at 89b5d7c512d9c4b5ae63709857a0d71cb2e6d178 |

The isolated reconciliation with
[#19 at 0c09757f81c299d6af9d1194d331aa07d92c39b9](https://github.com/agent-teams-ai/live-module-updates/commit/0c09757f81c299d6af9d1194d331aa07d92c39b9)
preserved both source branches. Local unpublished tree
`a713cfaec2a8c5cef04b2f6516a538d599c4af27` passed the strict owning tests project
with TypeScript 7.0.2 and the actual signed-artifact route on Node 24.22.3:
15 cases and two intended loader defect controls passed (18/18 TAP including
the parent). The signed close/drain case rejects fresh admission synchronously,
keeps B's original native file descriptor alive through its held invocation,
then joins cleanup once and preserves foreign ownership and the user document.
The final native receipt SHA-256 is
`9571daa8ff29e8461abc4a8fe57e691aab254cbb8e095315168e7b7db733d2a9`.

The composed Node run passed 52 positive cases and 11 negative controls on
local unpublished tree `1eafac4f7efc361cf9ecdc62673cc4c09b6c5d2d`.
Its receipt SHA-256 is
`d7e003ba8a6b56aa0856c2f82ef70fc800feb698a74be9282a9229f82f72754e`.
The subsequent two-line signed-consumer lint correction is outside the composed
inputs; all 75 recorded composed source hashes matched the final local tree.
Chromium was not selected in these local focused commands.

Later main
[#20 at 736f6aa2124f824e411f5a412bef214ce579eff9](https://github.com/agent-teams-ai/live-module-updates/commit/736f6aa2124f824e411f5a412bef214ce579eff9)
adds only the retained Core TEST archive and its two provenance documents.
The separate additive candidate tree
`ed073b20642432fa4d0df1090f0d2e0e6e1b25f9` preserves those three main blobs
exactly. Archive SHA/SRI and public manifest checks passed; the 75 composed
source hashes, 12 signed source-quality hashes, root lock and original EF
producer-input receipt still match. This comparison does not relabel either
local run as execution of the newer tree or establish Core consumer adoption.

Accepted main then advanced through
[#21 at fcb19f60a239cb86c9ae537047fea5763124764c](https://github.com/agent-teams-ai/live-module-updates/commit/fcb19f60a239cb86c9ae537047fea5763124764c).
Its installed PostgreSQL document lifecycle and shared artifact-loader move are
preserved alongside the signed close/drain case in local unpublished source tree
`2a4467dc67548beddbb9dc8ce3000668e5cc3c77`. The reconciliation retains #21's Core
archive, added development dependency, source-policy entries and producer-input
extension, while retaining #12's 4.0.3 / 0.4.4 / 0.4.0 tooling graph. The accepted
ADR-0005 bytes are taken exactly from that main. The added Core manifest and
three lock entries equal main; all other manifest and lock values equal the
previous #12 reconciliation. The strict owning tests project passed on this
new source with Node 24.22.3 and TypeScript 7.0.2.

The existing PR independently published the main reconciliation as
[855d3cda1587d25b44a80248f801c9683a77ae82](https://github.com/agent-teams-ai/live-module-updates/commit/855d3cda1587d25b44a80248f801c9683a77ae82),
with ordered parents ca6f974 and fcb19f6. Its source matches the local candidate
except for the two earlier signed-consumer lint corrections. The unchanged
stock typed lint reported those two errors on the exact published source; the
corrected 31-file signed/PostgreSQL fixture census passed with no diagnostics.
The correction preserves the original admission, retained-file-descriptor,
cleanup and document assertions. This delivery follows that published commit;
it does not create a second main merge.

The earlier 15-case signed run, two loader controls and 52/11 composed run remain
bound to their original trees and receipts above. #21 changes the root lock,
producer-input inventory and signed fixture staging; those previous executions
are not qualification of this combined tree. No new native signed, PostgreSQL
or composed result is claimed by this source-preparation checkpoint.

The existing repository-admission caller now selects the accepted Central
[#447 revision 57e3f5b91a9a0699b50d3553009b13112e0b1823](https://github.com/agent-teams-ai/.github/commit/57e3f5b91a9a0699b50d3553009b13112e0b1823).
This is the sole executable checker-pin change. This caller transition retains
the accepted FMS v1.1 content pin and digest, selected tooling versions, compiler
coverage and identity caller; the separate #21 fixture changes are described above.
The expected successful source-admission state is `configured_not_qualified`;
managed Docs acceptance and remote enforcement are separate.

The combined published HEAD still requires its complete native route, packed
reference, repository admission and commit-identity results before ordinary
merge. Verify the resulting main's native, packed and admission results and
commit attribution afterward. Prior hosted results, local focused evidence and
source comparisons do not satisfy those new-source delivery gates. No final
HEAD, merge or actual-main pass is asserted by this preparation checkpoint.
