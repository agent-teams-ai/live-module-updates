# Foundation status and source map

**Recorded release verification — 13 December 2026 (Europe/Kyiv).** Public
**0.4.0** was released from
[`1bdad4636500efd4adad0270d6f1aa18494dfab2`](https://github.com/agent-teams-ai/live-module-updates/commit/1bdad4636500efd4adad0270d6f1aa18494dfab2)
through successful [npm release run 49031265815](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49031265815).
It contains the optional PostgreSQL Host. The released artifact remains immutable.

**Source checkpoint — 13 December 2026.** The 0.5.0 API adds the optional
[`live-module-updates/browser` entry](architecture/cooperative-operation-usage.md#browser-local-durable-authority)
and shares durable validation, transitions, preparation, recovery and boot/close
with PostgreSQL. Its selected profile uses native IndexedDB and a held Web Lock,
with explicit creation/reopen and storage policy. Source
[`99fd3611476a6a07a5c7cde29b25e45e7a92b3d1`](https://github.com/agent-teams-ai/live-module-updates/commit/99fd3611476a6a07a5c7cde29b25e45e7a92b3d1)
is merged through [PR #74](https://github.com/agent-teams-ai/live-module-updates/pull/74)
and passed actual-main push [native run 49043654351](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49043654351):
**163/163 tests on each exact Node 24.22.3 and Node 26.12.1**, including all
**19 installed Chromium, 7 Linux Electron renderer and 19 PostgreSQL Host cases**.
Both jobs passed the complete Foundation, development-only and registry gates.
The independently read artifacts confirm complete native receipts, actual
original Electron process exits and retained partition/history across restart.
[Plan section 15.12](reference/lmu-pre-adoption-foundation-implementation-plan.md#1512-merged-delivery-and-actual-main-qualification)
records exact inputs, artifact identities and earlier failed executions under
[ADR-0010](decisions/0010-browser-durable-authority-and-shared-recovery.md).

The executed browser profiles are Chromium 159.0.8154.6 and sandboxed Electron
45.5.0 on Linux x64. Electron embeds Node 24.22.3 and Chromium 156.0.8078.109;
the outer Node26 runner does not change those embedded versions. Other browser
engines, Desktop operating systems, native main-process authority and actual
product integration remain outside this qualification. The narrow
[late-lifecycle acceptance completion](reference/lmu-pre-adoption-foundation-implementation-plan.md#1513-late-lifecycle-acceptance-completion)
adds three native Browser schedules for connection loss during acquisition or
initial attachment and for multiple sessions of one store. Its source review
found no production defect; source `0c88e1e20c5ce2495101d1fa395403a77d814a5a`
passed all **22 Browser** cases on both runtimes in
[native run 49110793563](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49110793563),
with the unchanged seven Electron and 19 PostgreSQL cases also passed.
The same continuation selects the
[stable MikroORM 7.2.14 patch cohort](reference/lmu-pre-adoption-foundation-implementation-plan.md#1514-current-stable-mikroorm-patch-cohort)
for the 0.5.0 candidate with new installed-package qualification. The retained
0.4.0 release and earlier 0.5.0 source receipts still refer to 7.2.13.
[PR #75](https://github.com/agent-teams-ai/live-module-updates/pull/75) owns the
combined final-source and resulting-main receipts for that update.

**Publication boundary.** Source qualification, merge and npm publication have
separate receipts. Registry availability and published-byte verification are
established by the successful
[release workflow](https://github.com/agent-teams-ai/live-module-updates/actions/workflows/npm-release.yml)
for the selected version. The recorded 0.4.0 release does not export `/browser`.

The earlier [reusable Host and coherent graph delivery](reference/lmu-pre-adoption-foundation-implementation-plan.md#14-active-successor--reusable-host-and-coherent-graph-2026-12-12)
qualified source `8a157396` with
**161/161 tests on each exact Node24.22.3 and Node26.12.1**, including all 19
installed PostgreSQL Host cases and the connected 256-processor GM closure.
The [combined source checkpoint](reference/lmu-pre-adoption-foundation-implementation-plan.md#1413-qualified-combined-source--both-native-runtimes)
records independent reviews, actual runs, original failures and retained artifact
identities. [PR #73](https://github.com/agent-teams-ai/live-module-updates/pull/73)
owns the final exact-head, merge and resulting-main delivery observations.
The optional 0.4.0 PostgreSQL source and its packed artifact were qualified
together; the unchanged retained private 0.3 archive does not provide that entry.
The successful public release is recorded above. The
[LMU-only map](plans/competitive-extension-implementation-plan.md#lmu-only-continuation--2026-12-11)
retains the owner boundaries and earlier checkpoints. It separates private qualification from
ordinary repository onboarding, the real A.1 human trial and separately owned
product profiles. Runtime and Custody Keeper development remain paused until
the owner's explicit **“ГО”**. `Live-update-first` remains a common architecture
principle, not a transfer of owner responsibilities.

For current retained private installation, use the
[0.3 installed recipe](architecture/cooperative-operation-usage.md#install-and-exercise-the-retained-private-03-archive).
The [scale and continuity ledger](reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
owns its source, retained 0.2 archive and published-reader evidence.

The historical private 0.1 `e525b133` checkpoint is Native **138/138 on each exact Node
24.22.3 and 26.12.1**, Packed **49/49**, and the native PostgreSQL report's eight
authority laws and **64 rows (53 positive, 11 expected refusals)**. The LMU-only
map preserves the original runs and the
[retained legacy delivery tuple](../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md).
[Bootstrap status](../BOOTSTRAP.md) owns repository-readiness observations;
[A.1 #46](https://github.com/agent-teams-ai/live-module-updates/issues/46) still
requires an independent previously unexposed human participant.

The repository-readiness successor is now delivered:
[LMU #60](https://github.com/agent-teams-ai/live-module-updates/pull/60) merged
as `0716fed281fcffacd10e3dce9973a9aca903ed0e` with portable Docs and successful
resulting-main native/admission checks. Identity success is recorded separately
on reviewed PR head `b9d337290240904c2933a914ead0a0e63437ed9a`.
[Central #595](https://github.com/agent-teams-ai/.github/pull/595) merged the
individual registration as pending, with its selected CI and Node24 push
workflows successful. The [required-check installation readback](research/evidence/lmu-required-checks-20261211/readback.json)
records active strict identity and native/admission rules while preserving the
existing history/review rule. Its result is `configured_not_live_qualification`;
the successful owner Settings route closes the former installation/readback
gap despite the integration's administrative API 403. Full ordinary Central
admission and the real human trial remain open. [BOOTSTRAP](../BOOTSTRAP.md)
links the exact runs, original failed attempts and observed permission limits.

The dated checkpoints below retain their original evidence and limits. This
page is navigation, not another package, qualification or required-check registry.
The [delivery plan](plans/foundation-delivery-plan.md) records proposed work;
the [evidence map](research/README.md) records what was actually proved.

The [first-operation implementation plan](plans/first-operation-implementation-plan.md)
provides phases, steps, prerequisite owners, failure controls, estimates and
scoped unresolved questions. The owner has authorized execution of B0–B7 in
the single [PR #9](https://github.com/agent-teams-ai/live-module-updates/pull/9).
[ADR-0001](decisions/0001-cooperative-update-profile.md) selects the bounded
cooperative fixture profile. Stronger profiles remain scoped questions.

## Delivered tooling and reuse audit, 2026-11-28

[Programme D](plans/tooling-and-module-reuse-plan.md) was delivered in
[PR #12](https://github.com/agent-teams-ai/live-module-updates/pull/12), merged as
[`c78e72c`](https://github.com/agent-teams-ai/live-module-updates/commit/c78e72cae3aef5a53aa2ce0a66c1289f7a31c361).
It adopts the reviewed Foundation cohort, corrects concrete GM authoring and
ownership findings, retains the cohesive operation feature, and records the
next native Effect/Observation decision packet. The resulting main passed its
[native campaign](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46196504960),
[headless packed consumer](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46196505280)
and [repository admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46196505407).
Admission retains the explicit `configured_not_qualified` result.
[ADR-0006](decisions/0006-current-tooling-adoption.md) records the accepted Central
caller and scope. The [review](reviews/tooling-and-module-reuse-2026-11-27.md)
retains the source audit and earlier preparation evidence. This delivery does
not qualify native Effect execution, a public package release or a product profile.

## Composed-module successor, 2026-11-27

[Programme C](plans/composed-module-adoption-plan.md) was delivered in the single
[PR #11](https://github.com/agent-teams-ai/live-module-updates/pull/11),
without changing executor A's EF/upstream-GM ownership. Its published checkpoints
correct public function variance, preserve actual authority-call lifetime and
expose current ownership separately from immutable original close results.
The portable testing entry supplies actual Host authority laws and has its own
clean installed consumer and forbidden inward runtime imports.

The complete GM-owned Document/Format/Export/Summary composition passed its
native campaign in independent Node and Chromium Hosts, including all intended
adverse controls. The
[canonical matrix](research/foundation-qualification-matrix.md#3e-composed-modules-and-gm-owned-lmu)
owns exact checkpoints, runs, the original later policy failure and current
limits. Final-head and actual-main delivery checks belong to the same PR; the
[review record](reviews/composed-module-adoption-2026-11-27.md) preserves the
receiver and native-observation defects discovered during integration.
The ordinary library remains portable, while actual selectable construction
and ownership boundaries use public GM mechanisms. No public npm release,
product admission or stronger execution profile follows from this work.

## Delivered implementation checkpoint, 2026-11-26

The independent installed feature (B0) passed **46/46** native fixture tests at
[`0721ffe`](https://github.com/agent-teams-ai/live-module-updates/commit/0721ffeee2fac54123592ea8c46f418eb801c4a4).
The invocation and authority discriminator (L1) passed in actual Node and
Chromium at
[`2f7392f`](https://github.com/agent-teams-ai/live-module-updates/commit/2f7392f3b1a9541e84ece0a910a14c49cbacb62f),
including nested and post-`await` affinity, original cleanup observation and
lost acknowledgement after a native publication. Exact jobs, artifacts and
scope are recorded once in the
[qualification matrix](research/foundation-qualification-matrix.md).

The first substantive private implementation now has the portable invocation
boundary, owned preparation, conditional publication and reconciliation,
useful-adoption observation and exact-generation retirement. Clean installed
consumers exercise its ordinary root and optional Resources entry. The complete
packed operation passed the native route at `6089f0a`: **52/52 runner tests**,
including 29 named scenarios and six exact defect controls per native target.
The [matrix](research/foundation-qualification-matrix.md#3c-complete-packed-operation)
retains original failures, archive identities and support limits. The preliminary
L1 implementation is retired after this replacement proof. The actual signed EF
join and complete Node/Chromium regression then passed at `47c17f9`: **58/58**
runner tests, with the same LMU archive in every installed consumer. The
[joint result](research/foundation-qualification-matrix.md#3d-signed-ef-artifact-through-the-complete-operation)
records its five native scenarios, exact producer input and original delivery
failure. Independent source/evidence review found no remaining material issue
within that profile. The [single delivery PR](https://github.com/agent-teams-ai/live-module-updates/pull/9)
records final-head, normal-merge and actual-main check receipts; those observations
belong to their exact source rather than this navigation snapshot.

[ADR-0002](decisions/0002-production-source-adoption.md) and the
[source ownership guide](architecture/source-ownership.md) define the native
FMS/quality adoption. [Bootstrap status](../BOOTSTRAP.md) distinguishes those
source checks from pending managed Docs/registration, unverified remote
protection, npm publication and product adoption. The earlier plan-only and
research-only observations below remain historical.

## Distinguish five kinds of progress

| Kind | What counts | What it does not establish |
| --- | --- | --- |
| Design | Owned contract, alternatives, constraints and acceptance plan | Implementation or production defaults selected by an unaccepted proposal |
| Source implementation | Actual reviewed code at an identified revision | Public package availability or supported consumer use |
| Public delivery | Verified published artifact and its contract/version | Qualification of every runtime, product or integration |
| Qualified profile | Exact supported inputs and independent positive/negative consumer evidence | Unbounded scale, another Host/runtime or all optional features |
| Product adoption | Owning product accepts the exact profile and applicable gates | Fleet-wide adoption or completion of unrelated deployment obligations |

No overall percentage combines these dimensions. Earlier engineering estimates
remain dated judgments about their stated denominator. In particular, the
[EF documentation audit](https://github.com/agent-teams-ai/extension-foundation/blob/10deea1a11748df1fcbfc2766033c462fce3acd0/docs/research/live-extension-documentation-audit-2026-11-23.md)
estimated roughly 70–75% for a bounded TS-library planning/documentation package;
its implementation-plan axis was 50–60%. Those values are not plugin runtime
completion, reliability, test coverage or a product admission threshold.

## Initial observed source and availability, 2026-11-24

| Owner | Observed source | Available or implemented | Remaining boundary |
| --- | --- | --- | --- |
| Get Modular | [main 850bac5](https://github.com/agent-teams-ai/get-modular/tree/850bac5fd02fa5697846cc8958ac447d5c2ee7bb) | Published Core/Assembly 0.8.0, Resources 0.2.2, Observation 0.2.1, Conformance 0.5.2, Effect 0.1.1 | Pre-1.0; exact consumer adoption and supported runtime remain scoped |
| GM lifecycle kernel | [private manifest](https://github.com/agent-teams-ai/get-modular/blob/850bac5fd02fa5697846cc8958ac447d5c2ee7bb/packages/lifecycle-kernel/package.json) | Source candidate 0.1.0 and its bounded tests | No supported public release or automatic dynamic Host adoption |
| Extension Foundation | [main 70f2bf2](https://github.com/agent-teams-ai/extension-foundation/blob/70f2bf21203b557e0f5a3b563a6b41eec5925fd8/README.md), [research PR #55](https://github.com/agent-teams-ai/extension-foundation/pull/55) | Accepted architecture, protocols, trust/distribution direction and research | Public runtime SPI/production package not materialized; package catalog empty at this observation |
| Live Module Updates | [research source 92e31ab](https://github.com/agent-teams-ai/live-module-updates/tree/92e31abdf77f62ab5cd217c3c05446a1fe0cd582), [PR #1](https://github.com/agent-teams-ai/live-module-updates/pull/1) | Proposed complete operation, vision and executed mechanism probes | No production LMU package or whole-library product acceptance |
| Orchestrator | [main c6ce98cd](https://github.com/agent-teams-ai/agent-teams-orchestrator/tree/c6ce98cd1a8ac1dd27ec877c018e5aa7cd5adff7) | Existing scoped behavior; accepted ADR-0117 mandates applicable GM composition | Foundation pending; accepted Core/Assembly 0.5.0 is not silently changed to 0.8.0 |
| Organization | [quality authority 0b44c64](https://github.com/agent-teams-ai/.github/blob/0b44c64c824f536bd1b085341e7669bcc64ef124/docs/engineering-quality-standard.md), [greenfield clarification acfb9e18](https://github.com/agent-teams-ai/.github/commit/acfb9e18f272a5d75917621172ef07f428567cff) | Existing quality/admission rules; greenfield scope clarification merged through PR #416 | Links/merges do not adopt package pins, product profiles or production qualification |

Public package manifests and registry observations are distinct from old CI run
labels. The Effect adapter's inspected peer is Effect 4.1.4; an independent
Effect 4.1.5 experiment does not qualify that adapter cohort. Resources and
Observation are mechanisms for trusted same-process code, not a plugin SPI.
Observation's inspected README does not claim a tested browser profile.

## Existing execution evidence

### Maintained modular authoring reference, 2026-11-26

The [authoring route](../tests/qualification/portable-document/README.md) now
covers Document/Format/Export, an ordinary core, an optional GM adapter and
independent Node/Chromium Hosts with controlled restart. The
[canonical evidence matrix](research/foundation-qualification-matrix.md#construction-and-full-root-follow-up-2026-11-26)
records the 41-test exact-source result, preserved construction regression,
complete-root Conformance smoke and native cleanup controls. The
[critical review plan](plans/module-authoring-critical-review-plan.md) records
the reviewed scope; [PR #5](https://github.com/agent-teams-ai/live-module-updates/pull/5)
owns the final delivery receipt. This adds bounded authoring evidence, not a
production LMU/EF runtime or npm release.

### Delivered fixture successor, 2026-11-25

[LMU #3](https://github.com/agent-teams-ai/live-module-updates/pull/3) is merged at
[`6083e89`](https://github.com/agent-teams-ai/live-module-updates/commit/6083e89ba7781b12571a102d273058052ad94148).
The original [actual-main job](https://github.com/agent-teams-ai/live-module-updates/actions/runs/45518777341/job/138884992384)
checked out that source and passed strict TypeScript 7.0.2 and all six named
tests, with zero failures/skips/cancellations, in Node and actual Chromium.
This adds installed-byte/inventory, detached owner receipt, four physical
browser-listener cleanup and live authority controls to the earlier Q1–Q3 slice.
The [qualification matrix](research/foundation-qualification-matrix.md#3-exact-portable-document-result)
retains exact source/run/artifact identities and count distinctions.

Bounded portable-document F2 qualification is delivered. No full A → B operation,
public production LMU runtime or product adoption is implied. EF's [delivered #66](https://github.com/agent-teams-ai/extension-foundation/pull/66)
separately proves its bounded trusted Node artifact-to-effect/disable/remove
fixture; durable installation, signed OCI admission and complete plugin Host
claims remain distinct. These later results supersede pending status for those
specific fixtures, not the historical observations or unrelated gates below.

### Retained fixture-first checkpoint, 2026-11-24

The owner's later clarification removes first-product selection as a prerequisite
for foundation qualification. Browser, Desktop and untrusted plugins are
confirmed design targets. Their runtime and enforcement evidence remains scoped
to the actual profile. See the [qualification matrix](research/foundation-qualification-matrix.md).

The recovered portable-document source was published as
[`c5f6ed8`](https://github.com/agent-teams-ai/live-module-updates/commit/c5f6ed8b75c490785679de7e813f54901ee4e3b0)
on `test/fixture-first-qualification-20261124`, based on main `3147f87`.
It is an ordinary-library test artifact with independently wired Node and
browser Hosts. The original hosted
[run 45487365519](https://github.com/agent-teams-ai/live-module-updates/actions/runs/45487365519)
subsequently passed Q1 packed Node, Q2 actual Node/browser reuse in both orders,
and Q3's rejecting broken-cleanup control: 3 passed, 0 failed/skipped/cancelled.
The matrix retains exact job, browser and artifact identities. This is bounded
execution evidence for `c5f6ed8`, not final merge or public package release.
The [fixture README](../tests/qualification/portable-document/README.md) records
commands and scope; later source/check results belong to their exact PR/run.

### Retained mechanism campaigns

| Campaign | Exact execution/result | Supported conclusion |
| --- | --- | --- |
| Piral/Resources and native Effect | [EF run 45208310980](https://github.com/agent-teams-ai/extension-foundation/actions/runs/45208310980), tested `b86e059`; 3 tests / 6 cases / 66 comparisons | Specific predecessor cleanup, candidate failure and original-finalizer controls; see [validation](research/validation.md) |
| Public GM custody/identity | [LMU run 45254966742](https://github.com/agent-teams-ai/live-module-updates/actions/runs/45254966742), tested `8f68bdba`; 12 unique cases across 24 successful executions | Public borrowing/identity/setup/drain/stream mechanisms, not complete public atomic admission |
| Browser/HTTP skew | [LMU run 45259638070](https://github.com/agent-teams-ai/live-module-updates/actions/runs/45259638070), tested `2bc1affa`; 4/4 | Compatible client/server controls, retained lazy assets, stale-result guard and original-command receipt |
| Ordering, state and closure witnesses | [Cutover/state](research/cutover-admission-and-state-custody-2026-11-23.md), [closure/reclamation](research/closure-integrity-and-reclamation-2026-11-23.md) | Finite models, actual SQLite/file controls and Nginx observations with explicit native/distributed limits |

The first browser run had 3/4 passing cases; the original failure is retained.
The amended acknowledgement case is not proof of a TCP reset. Repeated execution
does not add unique cases. Source review, mechanism probes, representative
integrations, independent test Hosts and product adoption are different evidence
classes. Documentation-only HEADs do not inherit an unqualified claim of
whole-library E2E.

## Immediate readiness questions

- Which representative capability and independent expected outcomes expose the
  next unproved foundation contract?
- Which exact public/compiler/runtime cohort and support envelope belong to
  that fixture, separately from any later product admission?
- Which composition, package, state and lifetime rows are actually executed?
- Does the same artifact execute through independently wired Host boundaries,
  including an actual browser for that claim?
- Which native Desktop, containment and optional UI rows still need their own
  mechanisms and discriminating evidence?
- Which additional guarantee or stronger dynamic profile needs evidence beyond
  the qualified cooperative operation's admission, lifetime and reconciliation?

The [decision register](decisions/open-decisions.md) records alternatives and
evidence, including profile-specific Q1–Q7 choices. Static fixture work proceeds
without waiting for every dynamic choice or an application. A product later
accepts its own qualified scope; this observation passes no pending product gate.

## Refresh and invalidation

Recheck the owner when a package/public contract, consumer adoption, trust or
runtime profile, authority/state protocol, loader/shared identity, supported
workload or source qualification changes. Update the affected claim and guide,
not historical raw output. Keep final PR/merge/check receipts in the review or
delivery record; do not make a planning table the authority for live protection.

At the initial audit, GM main's full CI had a Windows timeout and a macOS runner
acquisition cancellation; the aggregates therefore did not pass. Existing
documentation reviews do not repair or reclassify those results. New source and
merge checks belong to their actual reviewed tuples, linked from the current
PRs and [consolidation review](reviews/foundation-consolidation-2026-11-24.md).
