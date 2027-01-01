# Live Module Updates

Controlled replacement of application modules and plugins while an application
continues serving useful work.

The project implements a portable TypeScript library. Its central operation
plans and prepares an update, coordinates authoritative switching, reconciles
uncertainty, manages supported continuity and reports remaining cleanup.
Applications supply narrow authorization and state primitives. Existing loaders,
composition systems, resource scopes and executors retain their responsibilities.

## Install

```sh
npm install live-module-updates
```

Node: `>=24.22.3 <25 || >=26.12.1 <27`. The root and `/testing` entries run their
scenarios, and `/resources` is loaded, from the installed archive on Linux, macOS
and Windows, on the lowest and newest release of both lines, and in the main
process of Electron 45.5.0 on all three. `/postgres` supports Linux only and is
qualified on Node 24.22.3 and 26.12.1. The browser entry has its own native
profile described below. The package is published to npm only
through the manual [npm release workflow](.github/workflows/npm-release.yml) and
the central trusted publishing route recorded in
[ADR-0008](docs/decisions/0008-public-npm-trusted-publication.md). Follow the
[release how-to](docs/how-to/publish-to-npm.md) to publish or recover a release.

## Start with one useful update

Start with the [current durable Host examples](docs/architecture/cooperative-operation-usage.md#selected-single-host-postgresql-authority)
for PostgreSQL or [browser](docs/architecture/cooperative-operation-usage.md#browser-local-durable-authority).
The published 0.4.0 has the earlier PostgreSQL `open` API. The examples below
require the 0.5.0 candidate, with explicit `create` / `openExisting` on both
durable entries. Until that version is published, obtain its installed archive
from the [Native library checks workflow](https://github.com/agent-teams-ai/live-module-updates/actions/workflows/ci.yml):
choose the latest complete successful run for the exact candidate commit and
its successful attempt N. Download `native-library-evidence-attempt-N`
(for Node 24) or `native-library-evidence-node26-attempt-N` (for Node 26).
Extract the ZIP; in `postgres-authority/`, check `archive-provenance.json`
for the expected `sourceCommit`, archive name, SHA-256 and SHA-512 integrity.
Verify the archive digest before installation in your consumer. For an earlier
candidate qualified before attempt-bound artifact naming, use its recorded
historical receipt, not an artifact from a different source or attempt:

```sh
npm install /path/to/postgres-authority/live-module-updates-0.5.0.tgz
```

This is a qualified candidate archive, not an npm publication. The published
0.4.0 can instead be installed with `npm install live-module-updates@0.4.0`. Select first
creation only during explicit installation; never fall back to creation
after a missing or failed reopen. Attach the stored candidate before serving;
keep the original update handle through unknown publication and cleanup.
Close sessions before closing the store. No product repository is needed for
the maintained installed-package tests. The
[0.3 example](docs/architecture/cooperative-operation-usage.md#install-and-exercise-the-retained-private-03-archive)
is an immutable historical ordinary-root example, not a native Host quickstart.

| What you own | Next route |
| --- | --- |
| An ordinary cooperative application | [Current usage and Host ports](docs/architecture/cooperative-operation-usage.md); historical standalone 0.3 archive remains available |
| A GM-composed feature graph | [Composed Document reference](tests/qualification/composed-document/README.md); GM retains composition and runtime ownership |
| Signed extension delivery | [Signed EF qualification](docs/research/foundation-qualification-matrix.md#3d-signed-ef-artifact-through-the-complete-operation); EF retains verification and artifact preparation |
| PostgreSQL authority on the selected Linux Host | [Versioned optional PostgreSQL entry](docs/architecture/cooperative-operation-usage.md#selected-single-host-postgresql-authority); supply preparation and compatibility |
| Browser-local durable authority | [Browser API and ownership](docs/architecture/cooperative-operation-usage.md#browser-local-durable-authority); provided by 0.5.0, with qualified Chromium and Linux Electron renderer profiles |
| Durable or native resources | [Owner/profile map](docs/architecture/agent-module-reference.md); choose the PostgreSQL/process or Electron/Linux evidence explicitly |
| An update that refused, remains unknown or has cleanup debt | [Public-fact runbooks](docs/architecture/cooperative-operation-usage.md#diagnosing-and-recovering-an-operation) |

Package/runtime support and independent upgrades are defined in the
[maintenance policy](docs/architecture/cooperative-operation-usage.md#support-and-independent-consumer-upgrades).
The [adoption programme](docs/reference/lmu-adoption-programme.md) records the
implementation and its acceptance evidence in one place.

**Versioned authority entries.** Version 0.4.0 provides the optional
[`live-module-updates/postgres` Host](docs/architecture/cooperative-operation-usage.md#selected-single-host-postgresql-authority).
Version 0.5.0 adds
[`live-module-updates/browser`](docs/architecture/cooperative-operation-usage.md#browser-local-durable-authority),
using native IndexedDB and one held Web Lock per activation domain.

The qualified browser profiles are Chromium 159.0.8154.6 and the sandboxed
Electron 45.5.0 renderer on Linux x64. They cover useful replacement with retained
original work, native ownership and cleanup, and reconstruction after actual
browser/application restart. Electron uses a stable HTTPS origin and persistent
session partition. Exact source, installed archive identities and native receipts
are recorded in the
[qualification ledger](docs/reference/lmu-pre-adoption-foundation-implementation-plan.md#1511-complete-browser-electron-and-postgresql-source-qualification).

All entries belong to **one npm package**. MikroORM is optional for `/postgres`;
`/browser` adds no runtime package dependency. Both adapters share the same
private durable coordination and ordinary LMU runtime. Applications retain
artifact loading, business state, permissions and their own integration checks.

Select an installed version that provides the required entry. Published versions
and their verification receipts are tracked separately in
[publication status](https://github.com/agent-teams-ai/live-module-updates/blob/main/docs/status.md)
and the
[npm release workflow](https://github.com/agent-teams-ai/live-module-updates/actions/workflows/npm-release.yml).
Version 0.4.0 does not export `/browser`; the retained 0.3.0 archive exports neither
native authority entry. The immutable
[0.4.0 release receipt](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49031265815)
and [connected GM qualification](tests/qualification/composed-document/README.md#one-connected-256-processor-closure)
remain available in the ledger.

## Current status

The active assignment is **LMU only**, under the existing cooperative and
dual-Node profiles. Use the
[pre-adoption foundation implementation plan](docs/reference/lmu-pre-adoption-foundation-implementation-plan.md)
for the assigned increment, the [LMU-only map](docs/plans/competitive-extension-implementation-plan.md#lmu-only-continuation--2026-12-11)
for owner boundaries and earlier checkpoints, and [bootstrap status](BOOTSTRAP.md)
for repository admission.
`Live-update-first` applies across the architecture; it does not move composition,
plugin, execution or product responsibilities into LMU. Runtime and Custody
Keeper development are paused until the owner explicitly says **“ГО”**.

The **0.3** line (public release 0.3.1) includes the pre-adoption refusal-type
correction described in the [migration and change log](docs/architecture/cooperative-operation-usage.md#private-03-migration-and-change-log).
It also provides `UpdateHandle.firstPublication`, introduced in 0.2: await the
first actual publication or lookup observation without waiting for predecessor
retirement. An `unknown` result remains the original first observation; current
knowledge, useful adoption and actual resource release have separate contracts.
The [usage guide](docs/architecture/cooperative-operation-usage.md#observe-publication-without-waiting-for-retirement)
and [maintained providing consumer](tests/module/publication-contract.ts) show
the narrow integration. Existing retained 0.1.0 artifacts do not provide this field.

The [retained private 0.3.0 archive](tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/live-module-updates-0.3.0.tgz)
preserves the original package produced from
[`90b43f06`](https://github.com/agent-teams-ai/live-module-updates/commit/90b43f060f8c1d6ff92947577202f9eb2db27771)
and served from the [merged retention commit](https://github.com/agent-teams-ai/live-module-updates/commit/06c1a44ca36638a49e327188693ef32bf227f4bf).
The [current installed recipe](docs/architecture/cooperative-operation-usage.md#install-and-exercise-the-retained-private-03-archive)
pins source and retention separately and verifies size, SHA-256, SRI, installed
version and ordinary lock before useful replacement and the eight authority laws.
The public npm release 0.3.1 is built from the same source line; its archive has a
different SHA-256 because the package metadata and this README changed (the
`private` flag is removed and public access is set), as recorded in
[ADR-0008](docs/decisions/0008-public-npm-trusted-publication.md).

The [retained 0.2.0 archive](tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/README.md)
and its [historical installed tutorial](docs/tutorials/first-live-update.md)
remain pinned to their original source and
[merged retention](https://github.com/agent-teams-ai/live-module-updates/commit/2f02751878869634353806d83ce2420bac1ef6a0).
Their original archive and evidence remain unchanged.

The [scale and continuity ledger](docs/reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
preserves its exact source, review, 100/500 independent-domain, history, native CI
and earlier artifact-delivery evidence. For current adoption, select the separately
pinned archive and compatible example from the [0.3 recipe](docs/architecture/cooperative-operation-usage.md#install-and-exercise-the-retained-private-03-archive);
keep the full merged retention commit and recorded integrity in the consumer's
ordinary lock. A source version alone is not an installed-artifact qualification.
[ADR-0001](docs/decisions/0001-cooperative-update-profile.md) and
[ADR-0007](docs/decisions/0007-dual-node-private-qualification.md) define the
selected profile. [ADR-0008](docs/decisions/0008-public-npm-trusted-publication.md)
records the public npm release route. Consumer-specific authority, native behavior and product
admission still need that consumer's own evidence.

The independent [A.1 human author trial](https://github.com/agent-teams-ai/live-module-updates/issues/46)
remains open. Machine timings and agent reproductions do not satisfy it.
The LMU-only map distinguishes this separate human observation from technical
delivery, repository onboarding and the paused or separately owned product profiles.

### Retained earlier qualification checkpoints

The historical main checkpoint
[`e525b133`](https://github.com/agent-teams-ai/live-module-updates/commit/e525b13352b2f17c3e04750797ec4fe899eacd5b)
passed the complete [native campaign](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583365598)
on Node **24.22.3 and 26.12.1**: **138/138 per runtime**, with no failures,
cancellations, skips or TODOs. The [packed consumer](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583365474)
passed **49/49**. Its PostgreSQL report contains eight authority laws and
**64 rows: 53 positive and 11 expected rejecting controls**. These nested reports
are not added together as separate test totals. Its original
[retained 0.1.0 archive and support contract](tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md)
remain reproducible; they do not qualify the successor API.

**Qualified implementation delivered through [PR #9](https://github.com/agent-teams-ai/live-module-updates/pull/9) and
released to npm through the central trusted workflow. No product adoption is claimed.** The selected
[cooperative operation profile](docs/decisions/0001-cooperative-update-profile.md)
supports finite trusted work in one Node process or Chromium realm, with
explicit Host authority, generation-bound calls and borrowed state. The primary
package entry has no mandatory GM, EF, UI, Node or DOM dependency. The optional
`live-module-updates/resources` entry adapts public Resources cleanup.
The optional `live-module-updates/testing` entry provides portable authority
contract cases for a consumer's own test runner. Neither optional entry changes
the ordinary root's dependency boundary.

The successor [Programme C](docs/plans/composed-module-adoption-plan.md) in
[PR #11](https://github.com/agent-teams-ai/live-module-updates/pull/11)
adds sound public function-property contracts, current runtime ownership after
cleanup recovery and actual authority-flight retention. Its
[composed reference](tests/qualification/composed-document/README.md) joins the
complete Document/Format/Export/Summary closure to a genuine GM-owned LMU runtime.
The [source-bound evidence](docs/research/foundation-qualification-matrix.md#3e-composed-modules-and-gm-owned-lmu)
records 34 positive cases and seven intended defect rejections in each actual
Node and Chromium Host, complete typed source gates and eight installed archives.
The same delivery PR tracks final-head, normal-merge and actual-main receipts;
each is added only after its check or action finishes. The original complete
campaign's later policy failure is preserved separately.

The delivered [Programme D](docs/plans/tooling-and-module-reuse-plan.md) in
[PR #12](https://github.com/agent-teams-ai/live-module-updates/pull/12), merged as
[`c78e72c`](https://github.com/agent-teams-ai/live-module-updates/commit/c78e72cae3aef5a53aa2ce0a66c1289f7a31c361),
upgraded the maintained tooling graph and audited concrete GM reuse. The
[review record](docs/reviews/tooling-and-module-reuse-2026-11-27.md) binds the
additional scope-identity control and actual Node/Chromium results to their
source. [ADR-0006](docs/decisions/0006-current-tooling-adoption.md) separates
Foundation 4 migration, native qualification and ordinary Central admission.
The next native Effect experiment has an explicit
[owner and ten-case packet](docs/plans/first-operation-implementation-plan.md#10-native-effect-and-observation-adoption-packet-2026-11-27);
it remains proposed native support.

The installed dependent-feature checkpoint passed in Node with the existing
browser regression. The invocation/authority discriminators passed on their
exact source in Node and actual Chromium.
The complete packed production operation has now passed in both independent
Node and Chromium Hosts: 29 named scenarios and six deliberate defect controls
per target. The [qualification matrix](docs/research/foundation-qualification-matrix.md#3c-complete-packed-operation)
binds that result to exact source, archive and native resources. The
[signed EF artifact join](docs/research/foundation-qualification-matrix.md#3d-signed-ef-artifact-through-the-complete-operation)
also passed in the selected Linux x64 Node Host. Its full native run passed
58/58 tests, including the Node/Chromium operation and five real signed/refusal
scenarios. The producer's package-admission and product-adoption decisions remain
with their owners.
Native Effect, isolated execution and
Wasm/Extism are separate candidate profiles. Module Federation, Piral,
Native Federation and OpenComponents are considered at their actual delivery,
loading and contribution boundaries.

Executed research includes the original Piral/Resources and Effect campaign,
public Get Modular custody/identity controls, and actual browser/HTTP version
skew. The [research map](docs/research/README.md) routes exact inputs, raw results,
original failures and limits. Real product cutover, stronger execution profiles
and common comparison with ready stacks remain separate qualification work.

The maintained [modular authoring reference](tests/qualification/portable-document/README.md)
shows Document, Format and Export, an ordinary core, an optional GM adapter and
independently wired Node/Chromium Hosts. The
[qualification matrix](docs/research/foundation-qualification-matrix.md#3-exact-portable-document-result)
records its exact-source results, including construction, contracts, artifact
identity, authority and cleanup controls. The earlier six-test result at
`6083e89` remains a historical ordinary-library checkpoint. This is bounded
fixture evidence; it does not substitute for qualification of the new runtime.
The [first-operation implementation plan](docs/plans/first-operation-implementation-plan.md)
records completed B0–B7 steps, dependencies, adverse checks and scoped open
questions. Programme C extends that result at actual GM composition and Host
ownership boundaries; stronger profiles retain their separate owner decisions.

The public [GitHub repository](https://github.com/agent-teams-ai/live-module-updates)
was created by the owner on November 23, 2026. Initial main source is
5ba2eca9a175b3cff40fd9725b86b658aece1c47; its first push omitted
CLAUDE.md due to the owner's global gitignore. Creation is not admission:
organization classification, applicable quality/Docs gates and production
qualification remain distinct. Read [bootstrap status](BOOTSTRAP.md)
before any adoption; npm releases follow [ADR-0008](docs/decisions/0008-public-npm-trusted-publication.md).

## Strategic direction and product scope

The owner clarified on 2026-11-23 that new Agent Teams products are greenfield
in the owning organization repositories. The old
[777genius/agent-teams-ai](https://github.com/777genius/agent-teams-ai)
application is a behavior and UX reference, not the default implementation
or first integration target; do not modify it for this research.

The long-term objective is continuous evolution across frontend, backend and
the foundation itself through qualified replacement paths. A narrow first
profile is a delivery discriminator, not a permanent vision limit.
See the [continuous evolution vision](docs/architecture/continuous-evolution-vision-2026-11-23.md)
for the proposed GM-first dependency and ownership map.

On 2026-11-24 the owner clarified the delivery order: qualify the shared
foundation through representative fixtures and independently wired test Hosts,
before waiting applications adopt it. A real product feature is not a
prerequisite. Browser, Desktop and untrusted third-party plugins are confirmed
architecture targets now; each supported profile still needs its own evidence.
Read the [qualification matrix](docs/research/foundation-qualification-matrix.md)
for the current executable slice and the remaining discriminating tests.

## Read by responsibility

| Question | Entry |
| --- | --- |
| How do we qualify the foundation before applications exist? | [Documentation map](docs/README.md), [foundation guide](docs/architecture/application-foundation.md) and [qualification matrix](docs/research/foundation-qualification-matrix.md) |
| What is available, published or still awaiting qualification? | [Dated status and source map](docs/status.md) |
| How can the same behavior work across apps with optional custom/declarative UI? | [Headless plugins and UI](docs/architecture/headless-plugins-and-ui.md) |
| What work unblocks applications before full live replacement? | [Foundation delivery plan](docs/plans/foundation-delivery-plan.md) |
| How should I write and qualify a modular feature now? | [Maintained authoring reference](tests/qualification/portable-document/README.md), [critical construction/conformance review](docs/plans/module-authoring-critical-review-plan.md), [complete contracts and storage boundary](docs/plans/module-authoring-contract-storage-plan.md) |
| Which choices need the owner and which need another experiment? | [Concrete decision packet](docs/decisions/open-decisions.md#decision-packet-for-the-first-useful-delivery) |
| Greenfield continuous evolution, future-trend evidence and concrete GM-first foundation | [Continuous evolution vision](docs/architecture/continuous-evolution-vision-2026-11-23.md) |
| Complete operation, ports and failure outcomes | [Operation proposal](docs/architecture/operation.md) |
| How does a project use the implemented cooperative operation? | [Usage and ownership contracts](docs/architecture/cooperative-operation-usage.md) |
| How should an implementing agent proceed now? | [Current execution handoff](docs/plans/competitive-extension-implementation-plan.md#implementation-continuation-and-completion-ledger), then the [task map](docs/README.md); Programme C and B0–B7 remain completed baselines, not a new implementation assignment |
| Which experiment addresses a particular risk? | [Research and evidence map](docs/research/README.md) |
| What changed after independent critique? | [Consolidation review](docs/reviews/foundation-consolidation-2026-11-24.md) |
| What corrects the earlier product-first sequence? | [Fixture-first successor review](docs/reviews/fixture-first-foundation-2026-11-24.md) |
| Original material and transfer identities | [Provenance](provenance/README.md) |
| Immutable historical and campaign packets | [Source registry](history/SOURCES.json) |
| Organization bootstrap and external consumer independence | [Bootstrap](BOOTSTRAP.md) |

The design supports eligible built-in features as well as independently
distributed plugins. The replacement boundary, shared dependencies, state
ownership and supported fallback are explicit. An ordinary external consumer
will not require Agent Teams catalog credentials, a particular database or
mandatory Effect.

## Implementation discipline

For a development checkout, use a Node version supported by `package.json`
and pnpm 11.28.10. Install the locked graph with the same command as CI:

```sh
pnpm install --frozen-lockfile --ignore-scripts --engine-strict --strict-peer-dependencies
```

This intentionally skips dependency lifecycle scripts. A bare frozen install
can fail on pnpm's unapproved-build check for an optional toolchain dependency.

Production source adopts the complete immutable standard through the
[single FMS profile](architecture/feature-module-profile.json),
[ADR-0002](docs/decisions/0002-production-source-adoption.md) and
[source ownership guide](docs/architecture/source-ownership.md).
The root `pnpm check` is its complete native quality route. Fixture qualification,
managed Docs admission, required-check enforcement and npm publication retain
their separate evidence and owners.

Start with substantive representative behavior, independently specified
acceptance and real package/runtime boundaries in purpose-built test Hosts.
For the complete update operation, qualify its actual mechanisms in those
Hosts before product adoption. Extract packages where dependency, release or
ownership evidence warrants them. Do not
copy an upstream private lifecycle kernel, build another module resolver, or
make every consumer reconstruct the update state machine.

Public Resources supplies cooperative cleanup. LMU owns invocation admission and
generation custody for its selected cooperative operation profile; the
[dual-target mechanism evidence](docs/research/foundation-qualification-matrix.md#3a-native-invocation-and-authority-discriminator)
records the precursor checks. Full operation qualification uses the packed
implementation, including its retained-work and cleanup failure cases.

The retained historical research is stored as separate immutable packets. New
findings refine current proposals without rewriting old results or treating
source inspection as native execution. Original packet manifests identify their
frozen transfer contents; they are not a live inventory of later repository
changes or repository admission evidence.

Transferred project material retains the existing Apache-2.0 license. Original
third-party notices remain with their historical archives and experiment
evidence. No dependency, browser or compiler binary is a production deliverable.
