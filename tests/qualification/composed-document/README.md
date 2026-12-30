# Composed module adoption reference

This maintained TEST reference constructs one actual LMU runtime through Get
Modular, then replaces complete Document/Format/Export/Summary closures. Its
application-facing capability is the owner-defined `DocumentInvocation` contract.
The Host retains update, shutdown and recovery controls. The ordinary LMU package
continues to have no mandatory GM dependency.

The owning scope and completion criteria are in
[Programme C](../../../docs/plans/composed-module-adoption-plan.md). Current
executed evidence and material findings belong to the
[review record](../../../docs/reviews/composed-module-adoption-2026-11-27.md).
Source existence, local success, hosted qualification and product admission are
separate observations; this README does not promote a pending run to success.

## Source and contract ownership

| Source | Responsibility |
| --- | --- |
| `src/features/document-runtime/application/ports/` | Concrete commands, replies and a readonly invocation capability over the portable LMU root contract. |
| `src/features/document-runtime/composition/` | Complete descriptor union and capability map, one declaration per implementation, four single-capability Host input entries, the runtime owner and its downstream client. |
| `src/composition/` | Actual whole-closure and runtime compositions. The coordinator remains a Host-owned instance; only invocation is published to the dependent module. |
| `hosts/generation-owner.ts` | Trusted TEST catalogue binding each candidate identity to its actual original provider and complete composition. It uses the existing optional Resources preparation adapter. |
| `hosts/configure-authoring.ts` and `hosts/configure-cases.ts` | Bounded session-only JSON Configure authoring, exact checked identities, illustrative samples and useful native repair/retention evidence through the existing Host. |
| [signed-node/](signed-node/README.md) | Private Node-only EF factory handoff into the existing generation custody and GM construction; exact artifact/cohort/config identity and reused Configure cases. Its installed runner is `tests/module/ef-composed-e2e.test.ts`. |
| `hosts/cohort-preview.ts` and `hosts/cohort-cases.ts` | Bounded inert impact from actual GM plans, artifact/state/owner facts and complete admitted borrowers; independent reverse-dependency, whole-owner, stale-apply and native retention witnesses. |
| `application/use-cases/consume-document-stream.ts` within the runtime feature | Scoped local consumption, captured callbacks, byte/item bounds, cancellation latch and one original finalization join. No public LMU API or new generation owner. |
| `hosts/document-stream-source.ts` and stream cases | Actual async generators over document content, independent native probes, controlled pull/acknowledgement/finalizer barriers and handwritten stream expectations. |
| [observation policy](hosts/observation/policy.ts), [Host join](hosts/observation-host.ts) and [cases](hosts/observation-cases.ts) | Private bounded notification delivery through fresh admitted roots, current authority checks and native shutdown. The policy owns neither native cleanup nor LMU work accounting. |
| `hosts/node-environment.ts` | Independent file descriptors, file delivery and the existing native Map authority. |
| `hosts/browser-environment.ts` | Independent DOM listeners, DOM delivery and the existing native Storage authority. |
| Other `hosts/` files | Handwritten behavior expectations, explicit lifecycle and capacity scenarios, and the same installed `live-module-updates/testing` authority laws in both native environments. |
| [composed-fixture.ts](../../module/composed-fixture.ts) and [composed-inputs.ts](../../module/composed-inputs.ts) | Root-owned compiler orchestration, explicit unchanged inputs, two isolated installations and exact artifact/source receipts. |
| [composed-e2e.test.ts](../../module/composed-e2e.test.ts) and its browser/mutation helpers | Native target campaigns, independent expected scenario census, exact intended negative failures and browser loaded-byte observations. |
| [check-composed-source.ts](../../../scripts/check-composed-source.ts) | Actual Foundation, FMS, GM Conformance and scoped native source-quality checks. |

The existing [portable-document reference](../portable-document/README.md) owns
the portable behavior, its GM adapter, the independently authored Summary
feature and external Format provider. Staging copies an explicit inventory of
these sources unchanged and records their original hashes. Summary's public
entry is renamed mechanically to avoid replacing the new package's entry; its
source bytes remain unchanged. This reference does not maintain another
implementation of their use cases or a second graph resolver.

The proposed TEST profile uses FMS v1.1 and the consumer module standard at GM commit
`1f16208af765a163af63b6076f3e923ed4aae30e`; the checker records its complete
immutable identity and file scope. Migration remains pending the Linux native-FD
qualification, final review and the remaining root gates. The previous composed
profile and its evidence retain GM commit `27dfb4ddf67cead198fee6e781ab355c37782928`. The entire staged composed-reference source receives strict compiler,
graph, FMS, layout and dependency checks. Native typed lint and the new CMS limits
cover every newly maintained reference source file. The unchanged portable core,
adapter and Summary retain their existing owner profiles. All copied Host
implementations receive independent Node/browser compiler coverage; newly
maintained Host infrastructure also receives stock typed quality, without
pretending that test orchestration is a GM application feature.

## Declared TEST consumer profile

This fills the [existing nine-field declaration](../../../docs/architecture/agent-module-reference.md#declare-the-consumer-profile-before-implementing-its-adapter)
for this trusted reference. The values describe the selected TEST Host;
accepting a product profile requires that product's owners and evidence.

| Field | Selected policy and owning source |
| --- | --- |
| Domain, closure and owners | One document activation domain per constructed Host in the [native cases](hosts/host-cases.ts); the complete Document/Format/Export/Summary closure changes together. [Host construction](hosts/runtime-host.ts) uses one [GM-owned runtime](src/features/document-runtime/composition/document-runtime.owner.ts). Node and Chromium have separate authority, state and native resources. |
| Capability, useful result and values | The Host-owned [DocumentInvocation contract](src/features/document-runtime/application/ports/document-operation.ts) defines the complete command/reply union; LMU owns admission outcomes. The external [Format provider](../portable-document/consumer/author-format.ts) supplies strings. `whole-closure-transitions` in [live cases](hosts/live-cases.ts) observes useful authored C delivery through that contract. |
| Code/config identity and readiness | The [generation owner](hosts/generation-owner.ts) binds actual factories, archive/source identities and checked configuration to the candidate. GM construction, native acquisition and mandatory preparation settle before publication. [Configure cases](hosts/configure-cases.ts) exercise the selected config binding; signed EF preparation has its separate profile. |
| Work shape | Finite invocations and their retained descendants; [scoped streams](#bounded-scoped-document-streams) keep pull/ack/finalization inside admitted work. [Observation delivery](hosts/observation/policy.ts) uses fresh roots with at most two registrations, two queued events per registration and two observer slots, preserving foreground capacity. |
| State, retained access, grants and effects | Native authority owns document/revision/schema/grants. Retained A keeps its original closure; the [Node](hosts/node-environment.ts) and [Chromium](hosts/browser-environment.ts) receivers check current generation/grant/revision before delivery. Automatic business retry is not selected: `observe-outer-failure-preserves-effect` in [observation cases](hosts/observation-cases.ts) demonstrates failure after an actual effect. |
| Native custody and release witness | The [runtime owner](src/features/document-runtime/composition/document-runtime.owner.ts) transfers initial custody only after successful runtime construction. The [generation owner](hosts/generation-owner.ts) reuses Resources preparation for partial, late and retired custody. Node probes the original FD device/inode; Chromium probes the actual listener independently of retirement bookkeeping. |
| Publication, current knowledge, usefulness and release | `published()` in [live cases](hosts/live-cases.ts) observes native authority. Original `completion`, latest `inspect()`, the closed runtime's `ownershipReleased`, useful delivery and physical FD/listener release remain separate facts; cleanup debt or authority flight can remain. The [ordinary providing caller](../../module/publication-contract.ts) separately demonstrates `firstPublication`. |
| Budgets, saturation and session end | [Constructor defaults](hosts/runtime-host.ts): 16 active work, 32 attempts, 2 candidates and 2 retained predecessors; named cases override them explicitly. `finite-session-history` preserves receipts on capacity refusal. [Case teardown](hosts/host-cases.ts) closes the actual owners before a separate case environment; this profile selects finite sessions, not automatic renewal or history eviction. |
| Inputs and acceptance | The [root cohort](../../../package.json), [reference manifest](reference.package.json) and [fixture staging](../../module/composed-fixture.ts) own exact dependency and source identities. The [installed campaign](../../module/composed-e2e.test.ts) checks useful, rejecting and recovery cases in actual Node/Chromium with independent native witnesses. Use the [existing execution command](#isolated-build-and-execution); its results retain the [profile limits](#evidence-and-limits). |

The author changes the provider or capability it owns and reuses this Host.
Its `@fixture/*` packages remain private qualification inputs; the profile adds
no product SDK, new coordinator or production defaults.

## One connected 256-processor closure

The [document-analysis feature](src/features/document-analysis/) is a second
useful capability in this existing private reference. Its public GM composition
selects **259 entries and 513 dependency edges**: 256 ordered section processors,
one shared normalization dependency, one aggregate and one native resource input.
The graph uses `compileComposition`, explicit bindings and the public
`assemblyFor().prepare()`/`prepared.run()` lifecycle. It does not create 256
independent update domains or a second resolver.

Each processor contributes a useful Unicode text result. The aggregate captures
input before its asynchronous barrier and returns all sections from its own
generation's closure. The [native cases](hosts/coherent-cases.ts) hold A after
128 actual sections, hold B readiness, and compare useful outputs before and
after publication. Fresh B completes while held A still owns its exact native
descriptor. Failed C readiness releases only C; an otherwise valid incompatible
D is refused before acquisition. A handwritten oracle rejects both a mixed
generation result and a missing section. A, B and C each release their actual
FD exactly once while a foreign sentinel survives.

The eight new rows run once in the existing installed **Node** campaign; they
do not add a browser claim. Existing Chromium checks remain required. Source,
FMS/CMS, strict consumer compilation and typed checks use the same staging
route as the other maintained features. `coherent-node.json` retains actual
graph census, useful results and native observations, bound through the
campaign identities to archive, ordinary lock and emitted/installed bytes.
The [active delivery ledger](../../../docs/reference/lmu-pre-adoption-foundation-implementation-plan.md#148-graph-checkpoint--isolated-installed-node24-qualification)
records completed local and hosted checks without changing historical evidence.

## Stable parent and independent child replacement

The contract-first [G2 packet](../../../docs/plans/competitive-extension-implementation-plan.md#146-lane-g--granular-component-replacement-p0)
adds the installed `stable-parent-child-replacement` scenario in
[component-parent-case.ts](hosts/component-parent-case.ts). It uses actual GM
assembly with a three-selection, two-binding outer parent and a distinct
draft capability with its own native scope. The dynamic document child is
borrowed through its existing `DocumentInvocation` facade, not a captured
generation. The same parent and draft owners survive a reviewed Configure
child replacement while held A and fresh B overlap. The stale review has
no native acquisition or publication. The child is closed independently,
the sibling remains useful, and the parent's own close releases the sibling
exactly once. Actual Node FD and Chromium DOM/Storage witnesses are required
through the existing installed campaign. No new library API, generic partial
graph engine, renderer or product adoption claim. Pending native execution
is not a supported profile.

## Constructing and owning the runtime

The Host exists before acquisition and coalesces its original construction
promise. Its native Resources setup owns initial preparation before any awaited
work. Initial compatibility is checked before acquisition and again against
current owner facts after asynchronous preparation. These checks do not grant
permission to change application state.

The owner captures the original preparation and cleanup callables with their
original receivers. A successful `createUpdateRuntime` return is the single
initial ownership transfer. The owner stores the runtime and clears its initial
cleanup cell before publishing recovery controls or running downstream code.
A failed dependent root therefore leaves an exact owner available for explicit
cleanup and recovery even when no application root was published.

Generations use detached Resources scopes and retain their native resources
through the work that uses each generation. Borrowed Host authority infrastructure
remains owned until the whole runtime releases its actual authority calls;
generation retirement alone does not establish that fact. Before
closing the external GM parent, the Host synchronously calls `runtime.close()`
to cut off fresh admission. Its native cleanup callback awaits that original
close and reads `runtime.inspect().ownershipReleased`. An incomplete current
ownership fact becomes native cleanup debt. Explicit `runtime.retryCleanup()`
and an explicit parent retry can later release that debt; the original reports
remain immutable. The reference has no implicit retry policy or copied
coordinator completion predicate.

Application calls use the concrete `DocumentInvocation` capability. Nested work
uses its retained invocation context. Long-lived state, schema, grant and final
write authority stay with the native owner. A held A summary continues through
A's original formatter after B becomes current, while A's final delivery is
refused by the selected current-generation effect policy. Closure consistency
does not imply a snapshot of all application data.

## Bounded scoped document streams

[ADR-0004](../../../docs/decisions/0004-scoped-document-stream-reference.md)
selects one local reference successor while retaining ADR-0001's original
finite-operation baseline. The stream command accepts a narrow consumer and
cancellation port; its producer is never returned to the caller. An ordinary
LMU admitted Promise owns actual generator pulls, acknowledged delivery and
the original finalization. Nested document reads keep the same admitted
generation after publication; current effect receivers remain authoritative.

The Host encodes useful document data to `Uint8Array` in lazy groups of three
Unicode code points. Inner application code uses actual `byteLength` and has no
Node/DOM/encoder dependency. Its selected limits are 32 bytes per chunk, 64
delivered bytes and four delivered chunks, with one pending pull/delivery.
The stream shares the existing domain work budget; cancellation does not
require another work admission. A refused nested call retains its typed reason.

Cancellation closes admission before notifying the captured producer. A blocked
pull or consumer acknowledgement still owns its work; ignored cancellation does
not free it. Iterator return is sequenced after the original pull and joined
with the producer's original finalization Promise. Failed finalization and
generation Resources cleanup debt remain separate observations. Original
failures survive later errors, and a failed unsubscribe leaves its callback
inert before the original generation can retire.

The stream owns no additional native holder: it borrows the generation's actual
FD/listener. Native asynchronous FD/DOM probes verify that a held finalizer
really retains that owner, and that actual settlement precedes release. This
remains trusted, finite, single-consumer local streaming, with no reconnect,
canonical event replay, forced stop or cross-process callback promise.

## Configure authoring in an already-running Host

The [selected implementation packet](../../../docs/plans/configure-authoring-reference-plan-2026-12-04.md)
adds one private TEST Configure path. An author supplies data for the existing
trusted formatter, while the same GM-owned LMU runtime keeps serving document
calls. This does not evaluate submitted code, choose a frontend, define a public
authoring SDK or qualify arbitrary plugins.

For an already constructed `host` from `createComposedRuntime`:

```ts
const draft = host.configure.edit({
  source: '{ "version": 1, "titlePrefix": "Personal r", "bodyPrefix": "→ " }',
  intent: "Use a personal title and mark the document text",
});
if ("status" in draft) { throw new Error((draft.field ?? "draft") + ": " + (draft.remediation ?? draft.reason)); }
const checked = host.configure.check();
if (checked.status !== "checked") { throw new Error((checked.field ?? "draft") + ": " + (checked.remediation ?? checked.reason)); }
const preview = await host.configure.preview(checked);
if (preview.status !== "ready") { throw new Error((preview.field ?? "draft") + ": " + (preview.remediation ?? preview.reason)); }
// Review preview.sample, preview.impact and checked.draft before applying.
const update = host.configure.apply(preview);
if (update.status === "refused") { throw new Error(update.reason); }
const original = await update.handle.completion;
// Read original publication/adoption/cleanup facts and invoke the real document.
```

The exact JSON fields are `version: 1`, `titlePrefix: string` and
`bodyPrefix: string`; other fields/types are refused. The illustrative sample
uses revision 0 and the literal text `Preview text` through the same known pure
formatter as the actual candidate. It does not construct a GM generation or
acquire native resources. Real Export/Summary calls use actual document data and
the normal current receiver policy.

Raw JSON and intent stay separate from normalized immutable config. The Host
records measured implementation provenance; candidate closure identity includes
the exact config even when two configurations have the same GM plan. Editing a
draft advances a monotonic revision, so A -> B -> A does not revive old checks.
An asynchronous preview only becomes actionable for its still-current check.
Apply consumes that exact review and delegates to the existing `applyPreview`;
the returned original LMU handle remains with the caller.

An unchanged recheck reuses its checked identity while current schema
compatibility remains supported. Observed incompatibility invalidates check and
preview, preserving source/intent for repair. Changes to head, grants or admitted
work use the existing impact revalidation and may require a new preview. Current
schema equality is the promise; there is no historical schema-change epoch.

Preview refuses `generation-reused` when an earlier generation is no longer
current, including the initial A and failed attempts whose resources have already
been cleaned up. Configure keeps the source, intent and checked candidate and
explains how to start a fresh edit/check/preview/apply, even with the same text.
It does not silently spend another binding. An unsettled owner still takes
precedence, and the currently active generation still gives `no-material-change`.
The existing apply revalidation rejects `stale-preview` if another ordinary
operation consumes a fresh candidate after preview. Keep the original LMU handle
to observe or reconcile its original operation: core replay remains available,
but its old committed completion is not evidence of a new application.

The selected limits are 4,096 UTF-8 bytes of source, 1,024 bytes of intent, 128
bytes per prefix, and four new Configure bindings per Host session. Empty
prefixes are valid. An unchanged recheck consumes no extra slot; failed parsing
does not allocate one. A new checked edit, including a return to earlier text,
gets a new generation identity. Exhaustion refuses without resetting original
LMU history. Over-limit edits preserve the preceding bounded draft.

`host.configure.inspect()` exposes the current draft/check/preview. Bounded
invalid source and intent survive check failure, failed preparation and live
updates. Repair is an explicit edit followed by a new check/review/apply; original
failure handles are not rewritten. Storage is session-only: this is not restart
durability, migration, synchronization or AI rebase.

Eight shared Node/Chromium scenarios cover useful non-canned configuration,
mutable input detachment, equal-plan distinct behavior, draft ABA, late previews,
existing owner freshness, one original apply, spent-generation refusal and
explicit same-source application, original core replay, failure/repair, held
original config and finite limits. Their actual local/hosted execution status
belongs to the packet; source presence is not browser or product admission.

## Inert impact and current apply

The selected [C.1 ownership decision](../../../docs/decisions/0003-composed-runtime-ownership.md#bounded-impact-preview-in-the-existing-host)
uses actual admitted plans and exact measured package/Host-source identities.
Preview compiles the candidate's immutable plan without running its factory or
acquiring a native owner. It compares scoped occurrences, ordered bindings,
state compatibility and physical ownership units. Reverse dependent impact and
the complete generation owner are separate outputs; delivery descriptors and
listeners remain generation-owned, while canonical document state is borrowed.

The fixed Host records all active and retained borrowers. Missing borrower facts
or an atomic change spanning independent domains refuse. Apply accepts only its
original preview and synchronously rechecks head/basis, artifact/contract,
current work, native owners, reservations and cleanup before the ordinary LMU
reservation. A late call, changed grant/schema/head or settled predecessor makes
the preview stale. Unrelated domains continue useful work, and the original A
resource remains until A's real work settles. No preview grants permission or
instructs another owner to dispose a resource.

## Live UI: retained interaction (U1, private browser reference)

The browser-only `live-ui-retained-interaction` case uses the same installed
archive/compiler inventory and actual Chromium route, not a separate renderer.
Playwright enters an ordinary draft with keyboard input, selects five
characters and holds the original summary action while the user approves a
reviewed Configure change. The stable shell and sibling owner retain their
DOM identity, input value, selected range and focus. Only the action
presentation is replaced; its exact old listener is removed. A useful
successor action reaches the current native receiver while A is held. The
original denied completion cannot overwrite the successor's visible status.
Both original and successor listeners and native resources are separately
checked for exact teardown, and the sibling is used before and after cutover.

The owner-held interaction revision is distinct from the artifact generation
and the business revision. This narrow TEST proves no product renderer,
general UI schema, remote/untrusted component loader, durable draft recovery
or renderer-specific remount guarantee. The actual `live-ui-chromium.json`
report and exact-head native gates, not the source itself, are acceptance.

### Reviewed live interaction (U4 partial)

The same browser witness now exercises native labeled controls rather than a
synthetic approval event. An oversized title prefix produces the real Configure
remediation and leaves the previous generation available. The user previews the
actual current output and a separately labeled candidate sample, sees the
affected summary region and retained draft policy, declines without publication
or acquisition, then reviews again. Editing a reviewed title invalidates the
presentation pointer, so a stale keyboard action cannot apply or change the
retained draft. Control+Enter on the focused draft is an
accessible explicit approval shortcut; the ordinary Apply button represents
the same one-use presentation pointer. Neither DOM event confers authority:
only the existing Host applies the exact reviewed preview. Invalid/declined
reviews never activate, and only actual publication changes the announced
status. Draft and selection survive the same U1 child cutover. The prior
generation's late response cannot overwrite the successor status.

The panel is a private reference for the existing trusted semantic profile,
not a generic renderer, public UI contract, approval service or autonomous
agent. It does not establish a user-facing rollback UI or a renderer-specific
adapter; those remain separate acceptance. No new platform dependency.

### Bounded component comparison (G4/Q3)

The native `component-replacement-comparison` case measures the same useful
document summary and outer draft graph with five samples each: static direct
GM assembly, full quiescent root close/rebuild with explicit draft restore,
and selected child replacement through the real LMU Host. It records raw
timings and nearest-rank p50/p95, actual construction and native acquisition
counts, publication and drain observations, and physical cleanup. The same
fixture reports in Node and Chromium; the workload and values are fixed,
not a benchmark SLA. The whole-root case is an in-process rebuild, not a
durable process restart. The static path uses a narrow TEST adapter over the
real GM summary root, no LMU runtime or publication receipt. Existing held
work G3 and large-coherent/domain scale proofs remain distinct.

## Isolated build and execution

From the repository root, with the frozen root dependency cohort installed:

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
node --test tests/module/composed-e2e.test.ts
```

Use the existing CI environment's browser installation where available. The
runner builds root declarations and implementation with the actual TS 7.0.2
compiler into its own temporary package before packing. It never writes shared
root build output while parallel qualification consumers may be packing it.
It does not use the old fixture's compiler or installed
development dependencies. The root `pnpm run check` also includes this campaign
alongside the production and prior qualification checks.

The staging order is LMU and the exact public GM cohort, unchanged portable core,
unchanged GM adapter, then the new reference with unchanged Summary. The first
isolated installation supplies public dependencies for construction. A second
clean consumer installs only the eight archives and authored Host files. Its
closed installed inventory and every installed byte must match the original
packed build. No checkout source aliases or declaration shims are accepted.

Separate strict Node and browser compiler projects record `--listFiles`. Their
combined implementation inputs must equal the explicit copied Host inventory;
actual installed public declarations must participate. An additional ES-only
application project checks the inner portable boundary. A deliberate attempt to
assign `DocumentInvocation.invoke` must fail with TS2540 after a valid installed
contract compile. Source-quality controls likewise establish valid setup before
requiring each exact intended native rule failure.

The native campaigns share the same eight archives. Chromium serves installed
package bytes directly, records response-body hashes and loads the actual public
LMU, Resources and testing entries. Node and browser targets have independent
state and physical resources; two executions of one Host are not counted as two
integrations.

## Evidence and limits

The [independent case census](../../module/composed-e2e.test.ts) and generated
native reports own the current scenario names and counts. The campaign covers
useful A/B/external-provider behavior, complete
held closures, retained nested work, final edit/grant/schema guards, exact factory
identity despite equal plans, missing and incompatible dependencies, initial and
candidate preparation failures, original lost acknowledgement recovery, external
parent shutdown and cleanup debt, finite work/candidate/retention/history limits,
independent domains and the eight installed authority laws. Scoped-stream
cases add useful Unicode round trips, actual A/B binding across acknowledged
delivery, cancellation before producer work and after a queued acknowledgement,
ignored cancellation, blocked finalization, simultaneous failure evidence,
bounded bytes/items, native cleanup debt, shutdown and control at capacity.
The existing independent-domain case includes both streaming and finite work
through the actual preview/apply path. Impact cases cover actual GM
ordered-many and removal facts, scoped identities, incomplete census, exact
artifact identity despite equal plans, whole-owner expansion, native retention
and current-state revalidation.

Negative controls change actual installed or emitted bytes, or select one
deliberately faulty native owner: wrong wiring, mixed closure, plan-only factory
reuse, effect guard omission, parent-before-admission shutdown, wrong-instance
removal and omitted physical disposal despite retired bookkeeping, plus detached
stream finalization, oversized delivery, omitted reverse dependencies and a manually named runtime scope.
The scope-identity control first passes the whole-closure transition baseline,
then requires the original native cleanup debt to identify the declared GM
implementation. Each stream mutation first passes
the useful document-stream baseline and then fails its physical-custody or
actual-byte-delivery oracle. A useful
baseline and the exact first intended error are required; an import, compilation
or unrelated teardown failure is not a successful negative control.

Physical release is observed independently of retirement counters. Node compares
the actual original descriptor's device/inode and treats EBADF as closed, so a
reused descriptor number is not mistaken for the old resource. Browser probes
the exact listener through native dispatch even after its bookkeeping says it
is inactive. Final cleanup first records leaked native resources, then attempts
safe cleanup while preserving the original scenario failure.

Artifacts and reports are retained under the dedicated
`.qualification/evidence/composed-document/` directory. They include input
archives and hashes, lock and compiler identities, source inventories, native
gate results, target reports, deliberate mutations and browser received bytes.
The exact hosted revision and result are recorded by the owning review.

The campaign qualifies only the selected cooperative private library and trusted
reference profile when its source-bound native evidence passes. It does not
establish npm publication, managed product admission,
untrusted plugin isolation, Desktop execution, durable cross-process recovery,
transparent session renewal, unrestricted stream supervision or live replacement of the
coordinator itself. Those stronger profiles retain their existing owner plans.
