# Agent navigation

**Live-update-first:** before applicable module design, implementation or review, read the [organization rule and maintained executable examples](https://github.com/agent-teams-ai/.github/blob/main/docs/engineering-quality-standard.md#live-update-first-start-here) and this repository's [agent module reference](docs/architecture/agent-module-reference.md). Check current source, contracts and qualification; do not copy stale fixture internals.

Read [README](README.md) and the [task-oriented documentation map](docs/README.md)
first. For application foundation and reusable plugins, read the
[application guide](docs/architecture/application-foundation.md),
[headless/UI proposal](docs/architecture/headless-plugins-and-ui.md) and
[delivery plan](docs/plans/foundation-delivery-plan.md). Read the
[operation proposal](docs/architecture/operation.md) and
[open decisions](docs/decisions/open-decisions.md) before changing dynamic scope.
For the owner-requested 2026-12-14 contract-first six-lane continuation, start
with the [current contract gates and cross-owner execution order](docs/plans/competitive-extension-implementation-plan.md#14-contract-first-live-evolution-foundation--2026-12-14).
Existing providing APIs, proposed stronger profiles and actual product adoption
are distinct. Preserve the Runtime/Keeper pause and all owner boundaries.
For the delivered LMU-only increment, start with the [pre-adoption foundation implementation plan](docs/reference/lmu-pre-adoption-foundation-implementation-plan.md),
then its selected lane and exact unfinished step. The [LMU-only continuation](docs/plans/competitive-extension-implementation-plan.md#lmu-only-continuation--2026-12-11)
retains owner boundaries and earlier completion checkpoints.
Runtime and Custody Keeper development, including new TEST or integration work,
is paused until the owner explicitly says **“ГО”**. Generic E2E continuation
does not lift this pause. GM, EF/plugins and product consumers retain their
own implementation owners; older cross-owner plans do not expand this assignment.
The [first-operation plan](docs/plans/first-operation-implementation-plan.md)
retains the completed B0–B7 baseline. An unresolved decision
blocks its dependent contract only; continue independent work within the assigned
scope and retain the question with alternatives. Do not infer production defaults
from a merged plan.
The selected cooperative implementation follows
[ADR-0001](docs/decisions/0001-cooperative-update-profile.md). Production source
uses the [one FMS profile](architecture/feature-module-profile.json) and
[native quality adoption](docs/decisions/0002-production-source-adoption.md).
Read [source ownership](docs/architecture/source-ownership.md) before changing
its public surface and [usage contracts](docs/architecture/cooperative-operation-usage.md)
before changing invocation or Host obligations. The root package is public on npm and is released only through the
manual `npm-release` workflow and the central trusted publisher ([ADR-0008](docs/decisions/0008-public-npm-trusted-publication.md));
source implementation, native qualification, managed admission and each npm release remain separate.
The delivered [Programme C](docs/plans/composed-module-adoption-plan.md) records
GM composition/adoption after completed B0–B7. Reuse its ownership and
lifetime/abstraction discriminator before adding public APIs. Executor A retains
EF and upstream GM mechanisms.

The delivered owner-requested tooling/reuse successor follows
[Programme D](docs/plans/tooling-and-module-reuse-plan.md) and
[ADR-0006](docs/decisions/0006-current-tooling-adoption.md). Read its exact
Foundation/Stack migration, GM audit findings and native Effect decision before
changing those boundaries. Package availability, native source checks and the
owning Central bootstrap acceptance are separate; keep the existing upstream
owner lane and all required checks intact.

For writing or qualifying a modular feature, start with the
[maintained authoring reference](tests/qualification/portable-document/README.md)
for source, commands and scoped evidence. It covers private TEST packages,
independent Node/Chromium Hosts and controlled restart. The consumer's accepted
CMS/FMS and local adoption profile remain authoritative.
For a live whole closure and a real GM-owned LMU runtime, use the
[composed reference](tests/qualification/composed-document/README.md),
[current ownership decision](docs/decisions/0003-composed-runtime-ownership.md)
and [source-bound evidence](docs/research/foundation-qualification-matrix.md#3e-composed-modules-and-gm-owned-lmu).
Reuse its concrete ownership boundary; a product still owns its contracts,
state, grants, selected workload and accepted package pins.

The owner's 2026-11-24 clarification requires representative fixtures and
independent test Hosts before dependent products. A first application is not
an entry gate. Browser, Desktop and untrusted third-party execution constrain
the architecture now; qualify their actual profiles separately. Read the
[qualification matrix](docs/research/foundation-qualification-matrix.md) and
[successor review](docs/reviews/fixture-first-foundation-2026-11-24.md).
Reuse appropriate existing headless/widget libraries behind UI adapters; do not
create a universal renderer or let framework types enter the portable core.

For foundation qualification and later product adoption, read the
[greenfield scope and continuous evolution vision](docs/architecture/continuous-evolution-vision-2026-11-23.md)
and the organization [product-scope clarification PR](https://github.com/agent-teams-ai/.github/pull/416).
The old `777genius/agent-teams-ai` is a reference only for this work. Do not
propose its refactoring or qualification as the new product. Prefer the
actual greenfield owner. The proposed GM-first reference path does not
authorize public kernel use or any product pin change.

Follow the organization
[Engineering Quality Standard](https://github.com/agent-teams-ai/.github/blob/main/docs/engineering-quality-standard.md),
including its
[TypeScript rule](https://github.com/agent-teams-ai/.github/blob/main/docs/engineering-quality-standard.md#typescript-for-javascript-runtimes),
and the [new repository bootstrap](https://github.com/agent-teams-ai/.github/blob/main/docs/repository-admission.md#new-repository-bootstrap)
route. Current links are navigation, not authority to change immutable source
pins or accepted consumer contracts. The first production implementation must
adopt the applicable full FMS profile and real native gates.

Keep one owner of graph semantics, publication authority, resource lifetime,
invocation custody and business state. The library supplies the complete reusable
operation; consumers provide narrow authority/state primitives. External projects
must not acquire organization-specific runtime dependencies.

Source observations, proposed transfers, executed fixtures, public package
availability and production qualification are distinct. Preserve failures,
exact dependency/input identities and independent test oracles. Review public
mechanism availability before implementing an adapter. Q1-Q7 remain profile
choices until their owner selects the relevant guarantee.
Their unresolved production policies do not block static fixture qualification;
the confirmed Browser/Desktop/untrusted targets must not be reopened.

Keep two meaningful profiles of one consumer distinct from two independent Host
integrations and from the public plugin-SPI conformance gate. Headless behavior
and optional declarative UI do not imply a universal renderer, supported browser
runtime or security isolation. Do not turn a recommended first-profile option
into an accepted default. Record unresolved owner choices with alternatives and
technical uncertainties with a discriminating experiment.

For foundation consolidation, use independent plan/content critique and review
material corrections; retain scoped findings in the
[review record](docs/reviews/foundation-consolidation-2026-11-24.md).
Link accepted rules instead of copying a second mutable CMS/FMS or status ledger.
Keep dated research and sealed evidence accessible through the research index.

Use strict TypeScript 7.0.2 or newer for maintained JavaScript-runtime code,
including fixtures and runners; inspect initialized embedded compiler versions.
Do not add declaration shims or weaken checks to hide an integration gap.
Preserve exact historical archives rather than rerunning them under new names.

Documentation uses the installed portable Docs Protocol and the repository-owned
inert [profile](docs.config.yaml). Use `pnpm docs:find`, `pnpm docs:context` and
`pnpm docs:check`; `pnpm docs:protocol:check` also executes the existing fast
source checks, and the complete `pnpm check` includes Docs validation before
the native campaign. Existing Markdown metadata lives in
[the strict sidecar](.docs-protocol/metadata.yaml); preserve accepted ADR and
sealed evidence bytes. Do not run bootstrap apply over this existing corpus.
[BOOTSTRAP](BOOTSTRAP.md) records local adoption, Central pending registration
and remote enforcement separately. No managed Cohort or central ordinary caller
is installed; never copy another repository's identity or manufacture managed
qualification to authorize this repository.

Commit useful findings and immediately push each commit through the authorized
repository route. Do not create unpushable local history while the destination
is unavailable; preserve reviewable checkpoints in the existing research branch.

## CI cadence

Shared cadence and qualification guards are declared in
`architecture/foundation/ci-workflows.yaml`. The exact installed Foundation owns
rendering and validation; `foundation:check` rejects managed-field drift.
`pnpm exec agent-teams-foundation ci render clients --consumer .` emits reviewable client
workflow YAML; the `native` declaration covers the native workflow. Apply and
review that output through the normal Git route instead of editing conditions
independently. Existing `quality.gate-runner` composes the `ci-feedback` profile
from the repository's fast gates and cadence/selector tests.

Native library checks keep unconditional PR qualification and their trusted-base
runtime selector, as required by admission. The five-client campaign defers
ordinary Draft updates. Request it once with `ci:full` or a fresh
`ci:full:<request-id>` only after inspecting exact head/base and current runs.
Labels request on addition; Ready alone starts no new client campaign. Known
metadata edits and deferred Draft reopen events cannot replace pending full
qualification. Synchronize and retarget retain cancellation of obsolete work.
Deferred or unknown results do not qualify a candidate. Keep all native profiles,
attempt-bound archives and the existing exact-main release checks; reuse remains
disabled.

## Maintainer review exception

Owner instruction, 2026-12-02: for authorized repository work, the authenticated
`main-maintainer` account may use its existing GitHub exception without waiting
for an additional `APPROVED` review. Before each merge, verify the actual GitHub
profile login/numeric ID and the applicable live rulesets: the owner or
`main-maintainer` actor must have effective permission for that ruleset. Git
author name/email, local Git configuration and PR authorship do not establish
that permission. The observed account `777genius` / `13103045` is a dated
example; recheck the active connection instead of assuming the same account.

Use the existing [GitHub plugin merge route](https://github.com/agent-teams-ai/.github/blob/main/GOVERNANCE.md#github-plugin-merge-route)
with the full reviewed `expected_head_sha`. Complete source
review and fixes, applicable CI/E2E, Docs/admission and identity requirements,
resolve review threads/conflicts and verify resulting main. The broad GitHub
`always` capability does not authorize skipping these other requirements.
Record use of the maintainer review exception accurately; do not create or
claim a separate approval. Actors without a verified existing exception still
require the designated maintainer approval. Keep GitHub protection unchanged.

<!-- agent-teams:portable-docs:start -->
Use [.agents/skills/docs-authoring/SKILL.md](.agents/skills/docs-authoring/SKILL.md) for documentation.
<!-- agent-teams:portable-docs:end -->
