# Modular authoring reference: portable document

Write portable feature behavior, choose implementations at composition, and
keep state, authority and resource ownership explicit. This TEST reference has
three features—Document, Format and Export—and two private packed artifacts:
an ordinary core and an optional Get Modular adapter.

The updated GM/CMS profile in this working candidate is pending the full Linux
native-FD qualification, remaining root gates and independent review. Prior
profile evidence remains historical; this TEST is not product adoption.

The latest retained packed checkpoint at `75a59d33` passed **49/49 tests**,
with zero failures, cancellations, skips or todo in the original
[Node/Chromium run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46774335185).
A later source owns its own qualification; the PR records its current head.

The historical [full modular run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/45833913782/job/139957585454)
at `7ff1b0492e955b1df0ff9846986c305c8798438b` passed **44 tests, zero
failures/cancellations/skips/todo**, including actual Chromium. This adds complete
standalone feature contracts and native storage boundaries to the prior 41-test
construction/custody and complete-root checkpoint.
The [evidence matrix](../../../docs/research/foundation-qualification-matrix.md#complete-feature-contracts-and-storage-acquisition-2026-11-26)
owns exact results, including both preserved pre-fix failures;
the [original plan](../../../docs/plans/module-authoring-implementation-plan.md)
and [critical follow-up plan](../../../docs/plans/module-authoring-critical-review-plan.md)
own the earlier bounded delivery scopes.
The [contract/storage follow-up](../../../docs/plans/module-authoring-contract-storage-plan.md)
and [PR #6](https://github.com/agent-teams-ai/live-module-updates/pull/6) retain the
deeper review, original failures, final delivery and actual-main checks. The
prior [PR #5](https://github.com/agent-teams-ai/live-module-updates/pull/5) remains
the separate construction/conformance checkpoint.

These are maintained qualification packages, not an npm release or public
LMU/EF runtime. The reference uses published GM APIs and contains no EF runtime
integration, private lifecycle-kernel import or live A/B overlap.

## Start with the owning feature

| Feature | Portable responsibility | First source to read |
| --- | --- | --- |
| Document | Query, edit validation and a conditional write request; the Host owns the document | [Document port](core/features/document/application/ports/document.ts), [use case](core/features/document/application/use-cases/create-document-commands.ts) |
| Format | Pure, stable `title(revision)` and `body(text)` functions | [Format port](core/features/format/application/ports/format.ts), [plain](core/features/format/application/use-cases/create-plain-format.ts) and [marked](core/features/format/application/use-cases/create-marked-format.ts) providers |
| Export | Capture the document revision, format it, await delivery preparation and request a final conditional export | [Export-owned ports](core/features/export/application/ports/export.ts), [use case](core/features/export/application/use-cases/create-export-commands.ts) |

`core/features/*/application` imports narrow semantic ports, never GM, Node, DOM
or a renderer. Each feature's `composition` surface exposes its ordinary
factory; [core/index.ts](core/index.ts) is the package entry. The
[optional adapter root](adapter/src/composition/root.ts) connects the three
features with public GM declarations, inputs, groups and factories. GM owns
graph construction; the Host supplies state and delivery inputs.

### Keep the feature contract complete

Follow the pinned [CMS module-contract rule](https://github.com/agent-teams-ai/get-modular/blob/1f16208af765a163af63b6076f3e923ed4aae30e/docs/architecture/common-assembly.md#module-packages-and-contracts)
and [ADR-0041](https://github.com/agent-teams-ai/get-modular/blob/a5f41853200aed26d692e89d768185013d629a12/docs/decisions/0041-preserve-complete-feature-maps-with-descriptor-unions.md).
Export a complete descriptor union from each feature's composition contracts:
its own descriptors and each imported feature's complete contract union,
including transitive contracts that the current factory does not directly use.
Derive the capability interface from a separate `CapabilitiesOf` base for each
imported union, plus the feature's own descriptors. Keep those two lists aligned.

Read the [Document contracts](adapter/src/features/document/composition/document.contracts.ts),
[Format contracts](adapter/src/features/format/composition/format.contracts.ts) and
[Export contracts](adapter/src/features/export/composition/export.contracts.ts).
Export must retain `DocumentState` through Document's complete contract even
though its factory uses Document commands. Adding that state contract elsewhere
in the Host aggregate does not repair Export's independent feature surface.

Qualify both `ExportContracts` and `ExportCapabilities` against independent
expected keys, values and compatibility tokens. The
[feature compiler qualification](feature-contract-cases.ts) owns these checks.
Require separate omission controls for the union and interface, plus unused
value and revision conflicts. Identical overlaps remain valid; collapsing all
imported contracts into one mapped base can hide a conflicting duplicate ID.

## Add an independently authored dependent feature

[consumer/author-entry](consumer/author-entry/index.ts) supplies one application
operation, `publishSummary()`. Its application owns a narrow publication port
and maps a successful publication to its revision and content length. It retains
the explicit rejection result. GM descriptors, dependency wiring and installed
package imports stay in that feature's outer composition.

Import the owner-maintained surface from the installed adapter root:

```ts
import { Export, type ExportContracts } from "@fixture/portable-document-gm";
import type { CapabilitiesOf } from "@get-modular/assembly";

export type SummaryContracts = ExportContracts;
export interface SummaryCapabilities extends CapabilitiesOf<ExportContracts> {}
```

`Export.slot("publication", required())` connects the summary entry to the actual
Export provider. Its composition adds one group to the public
`documentComposition(provider)` and selects **only the summary entry as a root**.
Document, Format and Export are constructed through that required dependency.
The new operation needs no extra reusable descriptor, registry or lifecycle
owner. Explicit public return types keep emitted consumer declarations nameable
without exposing private provider capability interfaces.

The [installed-feature qualification](installed-feature-cases.ts) installs the
same packed artifacts in a second temporary directory outside the adapter build
root. That directory contains only the consumer's maintained sources and
installed packages; the existing M4 source-fragment root remains intact. Strict
TypeScript 7.0.2 checks all seven authored module files and the separate TEST
probe, emits declarations and records its actual input inventory. It checks the
complete public union and interface against handwritten expected contracts,
rejects independent value/revision conflicts, accepts identical overlaps and
detects removal of the public exports. The intentional deep-import control first
checks the hidden artifact's bytes, then requires Node's package-export error.

The [one-shot caller](consumer/installed-feature-probe.ts) supplies borrowed state
and a delivery lease, invokes the assembled entry and verifies
`{ status: "published", revision: 7, contentLength: 22 }` alongside the exact
delivery `"Document r7\nMiXeD text"`. Length counts JavaScript code units.
Receiver denial produces no new delivery and stays a typed rejection. Removing
the Export group fails actual GM preparation before factories or effects; the
paired positive case exercises those same witnesses. The caller awaits its
operation before closing Resources and checks both the close report and its
own lease count.

FMS/CMS covers the whole new authored module. Foundation's dependency policy
covers its application subtree and rejects a real forbidden GM import there.
The pinned Foundation resolver does not qualify `file:` declarations for the
outer composition; its installed manifest, closed package inventory, compiler
and execution own that separate proof. This addition qualifies trusted static
Node consumption. Existing browser regression does not imply that the new
summary entry has run in a browser. The [B0 plan](../../../docs/plans/installed-feature-consumer-plan.md)
retains the bounded scope and acceptance requirements; exact execution receipts
belong to the qualification matrix.

### Add an ordinary read-only function

An ordinary headless function can consume a narrow view of an already assembled
public Document root. For example, keep a `TextSource` port with only
`readonly read: () => { readonly revision: number; readonly text: string }`
in the function's application code.
A word-statistics use case can take one snapshot and return its revision,
whitespace-separated token count, Unicode code-point count and JavaScript
code-unit count. State and write authority remain with the Host.

The outer composition needs only the installed core's public type:

```ts
import type { DocumentCommands } from "@fixture/portable-document";
import type { WordStatisticsCommands } from "../application/ports/text-source.js";
import { createWordStatistics } from "../application/use-cases/create-word-statistics.js";

export function createDocumentWordStatistics(document: Pick<DocumentCommands, "query">): WordStatisticsCommands {
  return createWordStatistics({ read: document.query });
}
```

After a successful `prepareDocumentComposition(provider)` and
`prepared.run(...)`, the one-shot caller connects it using
`createDocumentWordStatistics({ query: run.roots.document.query })`.
Supply the run's input capability records under
`state["fixture/document/state"]` and `delivery["fixture/export/delivery"]`;
`RunInputs<ReturnType<typeof documentComposition>["inputs"]>` names their
public type. Invoke `run({ scope: scope.resources, inputs })`. Await all
operations before calling `scope.control.close()`, including in a `finally`
block, and check both the close report and an independent resource count.

For a separate consumer directory, the selected M5 command below produces
the exact core, adapter and GM TEST archives in `.qualification/evidence`.
With `fixture` set to this qualification directory's absolute path, create
the consumer's own `package.json` with `"type": "module"` and `"private": true`,
its sources and strict `tsconfig.json`, then install those archives. The checked
consumer uses NodeNext resolution, ES2024, declaration output in `dist`,
`skipLibCheck: false`, and includes `src/**/*.ts` plus `probe.ts`. Its Node probe
sets `types: ["node"]` and `typeRoots` to the fixture's absolute
`node_modules/@types` directory, reusing the pinned Node declarations:

```sh
npm install --offline --ignore-scripts --no-audit --no-fund \
  "$fixture/.qualification/evidence/fixture-portable-document-0.0.0.tgz" \
  "$fixture/.qualification/evidence/fixture-portable-document-gm-0.0.0.tgz" \
  "$fixture/.qualification/evidence/get-modular-core-0.9.0.tgz" \
  "$fixture/.qualification/evidence/get-modular-assembly-0.9.0.tgz" \
  "$fixture/.qualification/evidence/get-modular-resources-0.3.0.tgz"
"$fixture/node_modules/.bin/tsc" -p tsconfig.json --typeRoots "$fixture/node_modules/@types"
node dist/probe.js
```

Use the existing compiler directly; install the consumer's packages into its
own directory. The caller supplies its own borrowed state and delivery setup
through those public types. A read-only function needs no new GM descriptor or
group when the Host already owns the constructed Document root. An independently
declared GM-dependent feature still follows the complete-contract and source
profile requirements above.

The [December 2 agent-path check](../../../docs/research/evidence/a1-cold-agent-author-20261202.json)
retains the complete tested source, configurations and logs for this route. It used a warm
tool/package cache. Its separate TypeScript and Node probe covered useful
statistics, missing-state preparation refusal, denied write/publication and
complete Resources cleanup. The new function itself was not the M5 test target;
M5 supplied freshly packed archives and checked the maintained example. This
is bounded trusted Node evidence, with no human-usability, public-SPI or EF
adoption claim.

## Follow the existing signed author journey

For the private trusted signed-document profile, start with
[the ordinary author source](consumer/author-document.ts). It owns only the
read-port contract and two rendering functions. The existing packer
[`prepareDocumentAuthorPackage`](../../module/ef-package-fixture.ts) copies
this source into a separate strict TypeScript project, packs its public
root and uses the same compiled implementation as the signed source prefix.
Do not add an author SDK or duplicate the loader/Host.

From the repository root, after the exact native tool setup in
[CI](../../../.github/workflows/ci.yml), run the existing focused campaign:

```sh
QUALIFICATION_SOURCE_SHA="$(git rev-parse HEAD)" \
  node --test tests/module/postgres-process-fixture.test.ts tests/module/postgres-authority-e2e.test.ts
```

The campaign requires the real signed-artifact tools, PostgreSQL and Electron
on Linux as configured by that workflow; missing native tools are not a
successful qualification. The [installed-document profile](../../../docs/decisions/0005-postgresql-authority-reference.md#selected-installed-document-continuation)
and [existing journey](../postgres-authority/installed-lifecycle-cases.ts)
own the exact acceptance. Follow the same authored bytes through an ordinary
public import, cold verification with no evaluation, a refused incompatible
successor while A is in flight, compatible B, original A drain, disable,
remove and restart. The separate process-cohort crash case checks recovery
under its original native owner; in-process loss with unresolved custody must
refuse reconstruction instead.

Read `.qualification/evidence/postgres-authority/identities.json`,
`consumer-lock.json`, `ef-producer-inputs.json` and `results.json` together:
the author source/emit digests, actual installed packages and original
management/publication receipts distinguish verification, activation and
useful serving. A complete passing report is required; a fixture reproduction
is not a timed external human author trial or a public plugin SPI.

The same campaign also reproduces the existing author task from a separate
[agent-authored source input](../../module/fixtures/author/document-view.ts.txt).
It uses only the read port, with an alternative implementation of the same
plain/marked formatting contract. The existing packer stages it outside the
reference checkout, installs its ordinary package into an independent consumer,
and publishes its exact compiled bytes through the existing signed publisher.
The same lifecycle and cold-negotiation oracles run without a second Host.
The `postgres-authority/external-author/` evidence retains the authored file,
generated manifest/config, archive, consumer lock, actual machine timings and
signed identities; two separately named result rows retain useful A/B output,
required/optional/refusal behavior and original removal/restart. The author
agent had prior example exposure; human hands-on usability remains unmeasured.

## Add or select a Format provider

[consumer/author-format.ts](consumer/author-format.ts) is provider C, authored
outside both artifacts using the public adapter type:

```ts
import type { FormatProvider } from "@fixture/portable-document-gm";

export const authorFormatProvider: FormatProvider = {
  implementationId: "fixture/format/author",
  create: () => ({
    title: revision => "Author revision " + revision,
    body: text => "By author: " + text,
  }),
};
```

Pass the provider to `prepareDocumentComposition(provider)` at a composition
root, or to the supplied Node/browser Host's open or `restart` method. Built-in
`plainFormatProvider` and `markedFormatProvider` select A and B through that
same parameter. Document and Export implementations do not change.

Implementation identity is separate from semantic contract `fixture/format`
revision 1. The [installed-consumer contract probe](consumer/composition-contract.ts)
checks revision/text preservation, stable results, handwritten wiring and useful
A/B/C output. A compatible TypeScript shape alone does not establish those
semantics. Missing dependencies or incompatible revisions must fail actual GM
preparation before factories run. A structurally valid but incorrectly selected
provider is detected by the independent wiring oracle.

Use receiver-independent factory callbacks and own arrow-function port members,
as in C above. Class prototype methods are invalid ports under the adopted CMS;
the rejecting example is kept in the test probe. Each selection has its own
composition profile, derived from the captured implementation identity, such as
`fixture/portable-document/fixture/format/author`. The profile and semantic
contract revision have separate purposes.

The [complete-root smoke probe](consumer/composition-smoke.ts) passes Conformance's
typed Assembly API into the same `prepareDocumentComposition(provider, api)`
function used by Hosts. Its ordinary API default is unchanged. For each A/B/C
selection, it requires seven steps: successful construction and fail/abort after
each of Document, Format and Export. Complete close reports and independent TEST
delivery-lease counts must agree. Exact prototype-port and failed-cleanup controls
check the rejecting paths; explicit fake-lease reclamation never rewrites debt.
These checks complement the handwritten wiring and native lifetime evidence.

For a new feature, place behavior and consumer-owned ports in the ordinary core
and GM declarations/factories in the adapter. Update the explicit
[source profile](source-profile.ts), [dependency policy](architecture/foundation/source-dependencies.yaml)
and [package inventory](package-inventory.ts) when adding governed files or
changing feature boundaries. This fixture has three flat features per artifact;
it does not qualify a new nested feature profile.

## State and lifetime belong to the Host

| Responsibility | Node Host | Independently wired browser Host |
| --- | --- | --- |
| Canonical document and export receipts | Owned JSON files | Owned browser-storage keys |
| Final effect receiver | Current grant/revision check followed by synchronous file write | Current grant/revision check followed by storage write |
| Module-owned resource | Async `FileHandle` for a staging file | Export button and its actual DOM listener |
| Delivery preparation | Write through the acquired handle, then await the optional finite barrier | Native `Blob.text()` work, then await the optional finite barrier |

Read [node-modular-host.ts](consumer/node-modular-host.ts) and
[browser-modular-host.ts](consumer/browser-modular-host.ts). They share only the
[finite invocation owner](consumer/invocation-owner.ts); their state, authority,
native I/O and resource adapters are independent. Each retains a Resources
scope before construction. A setup that fails before returning its acquired
value must clean that value itself.

Acquire required browser capabilities before acquiring native resources. This
Host needs `const storage = localStorage` before creating or appending its owned
DOM, then uses that captured holder for reads, writes and cleanup. A native
getter denial must leave unrelated DOM intact, construct no provider and reach
the caller as the original exception, without another lookup during cleanup.

Obtaining a holder does not guarantee a successful write: native quota can
reject the initial state write. Failed-open cleanup must remove only the Host's
owned keys and DOM before rethrowing that write failure. Retain unrelated
storage, and keep quota calibration bounded in the native tests. This reference
qualifies one live execution context; recovery after context destruction needs
separate evidence. No storage fallback or implicit retry is part of this Host.

Construction itself is admitted through that same finite invocation owner.
Pass the native cancellation signal to `prepared.run`, retain its raw flight,
and wait for it to settle before closing the attempt's Resources scope. Keep
construction failure handling outside the tracked callback: awaiting close from
inside a flight that close must drain would deadlock. The post-construction
guard prevents publication of a facade after ingress closes.

Controlled restart closes ingress, requests cooperative cancellation, waits for
admitted raw operations to settle, then awaits the original Resources close.
B is constructed only after `settled: true` and `complete: true`. Pending work
or cleanup keeps restart pending; incomplete cleanup refuses it. Cancellation
does not prove settlement, and a second close does not retry failed cleanup.

Old Host methods—including saved methods—reject new work. Pure Format values
are not revoked. Document data and accepted export receipts survive A-close-B
under the same borrowed Host owner. Explicit `dispose()` is test teardown: it
reclaims the Host's remaining native resources and canonical namespace without
rewriting an earlier incomplete close report.

## Two artifacts and real package boundaries

- `@fixture/portable-document` has no runtime or peer dependencies. Its ordinary
  consumer works with GM absent.
- `@fixture/portable-document-gm` has the fixture core as its ordinary dependency.
  It declares public GM peers: Core/Assembly **^0.9.0**, Resources **^0.3.0**,
  with exact development pins. The consuming Host selects Core/Assembly **0.9.0**
  and Resources **0.3.0**, so composition uses one physical runtime identity.

[pack-consumer.ts](pack-consumer.ts) builds the ES-only core, packs it and installs
it outside the checkout. [pack-modular.ts](pack-modular.ts) builds and separately
packs the optional adapter against that installed core, then compiles the
modular consumers through installed public exports. No source aliases or
declaration shims supply missing runtime behavior.

The [closed inventory](package-inventory.ts) names every nested JavaScript and
declaration output. The packers check archive integrity, installed bytes, lock
bindings and physical GM package identity. The modular browser path serves
those installed ESM assets to actual Chromium. The full-suite result above binds
the executed artifacts, dependency policy and native lifecycle observations.

## Run the current qualification

Run from `tests/qualification/portable-document` with the exact frozen cohort:

| Role | Pin |
| --- | --- |
| Runtime / package manager | Node 24.22.3 / pnpm 11.28.10 |
| Compiler / Node declarations | TypeScript 7.0.2 / `@types/node` 24.19.1 |
| Browser tooling | Playwright 1.65.1; use its pinned Chromium build |
| Host runtime selection | Core 0.9.0 / Assembly 0.9.0 / Resources 0.3.0 |
| Development checks | Engineering Foundation 4.0.3 / FMS tooling 0.4.4 / GM Conformance 0.7.0 |

The [local package metadata](package.json) owns the package-manager selection;
the [dedicated workflow](../../../.github/workflows/portable-document-qualification.yml) verifies the actual toolchain inputs.

```sh
pnpm install --frozen-lockfile --ignore-scripts --engine-strict --strict-peer-dependencies
pnpm check
pnpm build
```

For quick feedback on the maintained external-author example, run the existing
M5 case after install/check/build above, from a clean checkout:

```sh
QUALIFICATION_SOURCE_SHA="$(git rev-parse HEAD)" \
  node --test --test-name-pattern='^M5 ' qualification.test.ts
```

This packs and installs the public artifacts outside the build root, compiles
and invokes the dependent feature, and checks its contract refusals and cleanup.
It runs one selected Node case and needs no browser binary. Other tests are
outside the selection even when Node reports zero skipped. Run the complete
Node/Chromium campaign separately:

```sh
pnpm exec playwright install --with-deps chromium --only-shell
pnpm qualify
```

`pnpm check` runs strict TypeScript and the actual installed Foundation/FMS/GM
source checks. [source-profile.ts](source-profile.ts) pins FMS v1.1 and the
adopted CMS source; it also checks the initialized Foundation compiler version.
These are fixture-local checks, not admission of the whole research repository
to a production tooling profile. Read the current tool lock with
`sha256sum pnpm-lock.yaml`; the packer records its exact `toolLockSha256` in
`.qualification/evidence/artifact-identities.json`. Compare it with the tested
source and that run's retained inputs, not a hash copied from an older README.
Historical evidence keeps its original lock identities.

The [December 1 external-agent reproduction](../../../docs/research/evidence/a1-agent-author-reproduction-20261201.json)
retains a new LineCount feature's seven authored files, package identities,
strict compile, useful output, denied effect and zero remaining leases at source
`1cec6a1b`. Its 22 application and 48 entry/composition nonblank lines exclude
the reused 101-line probe. The authoring agent already knew the example and
used a warm package cache; this is one Node reproduction, not a human-usability
benchmark or independent public-SPI qualification.

`pnpm qualify` executes standalone feature-map and installed-dependent-feature
compiler/runtime controls, native storage
denial/quota cases, modular contract/artifact, Node/browser lifecycle,
actual-root smoke, retained ordinary document, P1 and source-guard cases. A later source or package
change needs its own exact-source result.
The [workflow](../../../.github/workflows/portable-document-qualification.yml)
checks the actual PR head, installs real Chromium and retains source, tool
identities, packed bytes, installed declarations and native logs even on failure.

## Evidence and remaining limits

The retained ordinary tests still check normalized edits, invalid/stale/denied
writes, receipt aliasing, both Host orders, installed-byte mutations and all four
physical browser-listener cleanup omissions. Source mutations reject Node I/O
or GM in ordinary application code, sibling implementation access and ungoverned
source placement. The modular suite additionally checks A/B/C useful
outputs, independent Node/Chromium execution, raw-work drain, partial setup,
original cleanup debt, final receiver races and discriminating broken controls.
Construction probes are generated as separately typechecked TEST Host copies.
They preserve the actual run Promise and actual scope close; a control keeps
cancellation but omits only construction custody. Both Hosts must reject that
control for premature close after finishing real teardown. Waiting for Resources
setup alone cannot establish this ordering guarantee.

The recorded native job runs on Ubuntu 24.04 with the pinned Node and Chromium.
All claims are bounded to trusted finite work, one Host at a time in one Node
process or browser context, one document and bounded exports. Synchronous writes
have no crash-durability or multi-process guarantee; browser storage is not
multi-tab compare-and-swap. Raw DOM demonstrates one interaction/lifetime path,
not a renderer, accessibility qualification or Desktop shell. Host permission
checks do not contain hostile code.

EF contribution compatibility remains separately owned and qualified in EF.
Production plugin admission, installed-plugin lifecycle, isolation, streams,
state migration and the complete LMU update operation retain their separate
[delivery-plan](../../../docs/plans/foundation-delivery-plan.md) evidence.
npm publication is postponed. No product or consumer pin migration is implied.
