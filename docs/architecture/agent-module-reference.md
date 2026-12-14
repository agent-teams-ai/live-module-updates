# Agent module authoring and live-replacement reference

Status: maintained navigation to the current private TEST references and their
exact support limits. This is the agent-facing route for applying the
organization's live-update-first direction. It is not a public SDK, production
starter package, or claim that every target profile is qualified.

## Start with the smallest applicable route

**Contract-first continuation (2026-12-14).** Read the [current six-lane
programme and contract gates](../plans/competitive-extension-implementation-plan.md#14-contract-first-live-evolution-foundation--2026-12-14)
before designing a new independently replaceable component. Use the published
LMU 0.5.0 and adopted GM contracts for the qualified profile; select explicit
capability, activation-domain and state/effect owners before implementation.
The shared identity/lifecycle matrix and G0/U0/A0 design packets let an agent
prepare compatible seams now. A proposed browser install, renderer, product
Host SPI or autonomous agent path is not a providing API. Keep stable parent
and unaffected siblings outside the replacement unit when their actual
contracts allow it; otherwise retain the coherent closure. No per-helper
lifecycle or second generic updater.


For a first installed A → B, follow
[your first live update](../tutorials/first-live-update.md). It uses the ordinary
public package, a useful invocation, a held A call, new B admission, exact owner
cleanup and close. Its in-process owner teaches the contract; the native routes
below supply their own resource, platform and recovery evidence.

Choose the next reference for the boundary you actually need. These are
complementary routes with explicit owners and package pins:

| Task | Owning route and prerequisites |
| --- | --- |
| Add a module to an existing qualified Host | [Module entry path](../tutorials/first-live-update.md#choose-the-work-you-actually-own), then the Host's accepted capability and retained-access contracts. Implement the typed entry/preparation seam and exact ownership; reuse its coordinator. [Portable Document](../../tests/qualification/portable-document/README.md) shows domain behavior, typed ports and ordinary GM composition under its own accepted profile. |
| Build the first ordinary LMU Host | [First live update](../tutorials/first-live-update.md), then the [three Host ports](cooperative-operation-usage.md#the-three-host-ports) and [authority contract kit](cooperative-operation-usage.md#qualifying-an-actual-authority-integration). Use the pinned archive and supported Node/compiler; optional GM/EF/native infrastructure is not a prerequisite. |
| Decide capability semantics, input/result ownership or business retry before authoring modules | [Installed author decisions](cooperative-operation-usage.md#author-decisions-exercised-by-the-installed-examples) and its single executable workload cover meaningful units, bound steps, detached DTOs, mixed domains, preparation basis and receiver-owned replay. |
| Add an independent domain to an existing Host integration | [Domain entry path](../tutorials/first-live-update.md#choose-the-work-you-actually-own) and the [initial-owner/domain contract](cooperative-operation-usage.md#constructing-and-transferring-the-initial-owner). Reuse qualified construction with distinct authority/state and limits; qualify sibling work and exact teardown. Domain count, coherent closure size and history per coordinator are separate workloads. |
| Replace a complete GM-built capability | [Composed Document](../../tests/qualification/composed-document/README.md): one Host-owned LMU runtime and Document/Format/Export/Summary closure; held work and actual resources in independent Node/Chromium Hosts. Use that reference's accepted GM/Resources cohort. |
| Add bounded event/observation delivery | The composed [private observation policy](../../tests/qualification/composed-document/hosts/observation/policy.ts) and [native cases](../../tests/qualification/composed-document/hosts/observation-cases.ts) show fresh admitted roots, bounded queues, authority checks and actual shutdown. This TEST route does not define a public event SDK or autonomous worker profile. |
| Verify an artifact before activation | [Signed Format in the composed Node Host](../../tests/qualification/composed-document/signed-node/README.md), executed by [the installed EF/GM campaign](../../tests/module/ef-composed-e2e.test.ts). Follow its verified signing/registry-tool prerequisites; support is the selected private Linux x64 Node profile. |
| Qualify durable authority or process recovery | [PostgreSQL authority/process reference](../decisions/0005-postgresql-authority-reference.md) and [source-bound qualification](../research/foundation-qualification-matrix.md#3f-postgresql-authority-and-crashed-host-ingress-recovery). Use its actual database, process and original-receipt owners and exact native tools. |
| Reuse the selected production single-host authority | [Optional PostgreSQL entry and lifecycle](cooperative-operation-usage.md#selected-single-host-postgresql-authority), [ADR-0009](../decisions/0009-single-host-durable-authority-and-coherent-closure-qualification.md) and the [active source/qualification ledger](../reference/lmu-pre-adoption-foundation-implementation-plan.md#14-active-successor--reusable-host-and-coherent-graph-2026-12-12). Supply preparation/compatibility and reuse the adapter; do not copy TEST SQL. Preserve the exact original descriptor, native lock, lifetime budget and providing artifact on restart. |
| Qualify a large connected GM closure | [256-processor analysis graph](../../tests/qualification/composed-document/README.md#one-connected-256-processor-closure), using the same installed Node campaign and ordinary LMU operation. Connected graph size and independent activation-domain count are separate workloads. |
| Bound durable history across native same-head renewals | [Opt-in HIST-2 contract](cooperative-operation-usage.md#opt-in-bounded-history-in-the-native-reference), [owning plan and actual checkpoints](../reference/lmu-pre-adoption-foundation-implementation-plan.md), then the existing native owner/cases. Keep replay cutoff, physical cleanup and live catalogue identity distinct; selected TEST scope is not a production adapter or arbitrary custody recovery. |
| Observe and recover a Desktop management action | [Native document management](../../tests/qualification/desktop-document/README.md): the J0/E3 Electron/Linux successor over the signed PostgreSQL Host. Its documented gate requires the verified Electron distribution, sandbox, display and native Host inputs; the [combined campaign](../../tests/module/postgres-authority-e2e.test.ts) owns its actual census. |

To follow a module from authoring to live replacement in the composed Host:

1. Author the typed behavior in [the small Format provider](../../tests/qualification/portable-document/consumer/author-format.ts).
2. Follow its generation C binding in [the existing generation owner](../../tests/qualification/composed-document/hosts/generation-owner.ts).
3. Read `whole-closure-transitions` in [the live cases](../../tests/qualification/composed-document/hosts/live-cases.ts): A → B → authored C, useful delivery and exact B retirement.

The [fixture staging](../../tests/module/composed-fixture.ts) preserves the original
author source and hash. Reuse the Host's construction and owners for the next
provider. These `@fixture/*` packages are private qualification inputs.

The references are connected by documentation and reused source, but they are
not one identical FMS/CMS or dependency cohort. The portable authoring reference
retains its own accepted profile; the newer composed GM source records its
separate FMS v1.1/CMS adoption. **Never copy version pins, lockfiles, fixture
internals or Host implementations from one reference into another product.**
Follow the target repository's exact accepted FMS/CMS, ADR, dependency and
quality profile.

## Contract-first author checklist

Use the published [LMU 0.5.0](https://www.npmjs.com/package/live-module-updates/v/0.5.0)
and the consumer's exact qualified GM cohort for the ordinary trusted
profile. The [release receipt](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49307751613)
and [resulting-main qualification](https://github.com/agent-teams-ai/live-module-updates/pull/80#issuecomment-7685403044)
establish those specific providing bytes. They do not admit a new product.

For a new semantic feature, expose the smallest useful port owned by that
feature. Static callers can invoke its implementation directly. At an actual
live boundary the Host can provide a narrow existing LMU invocation facade,
for example the maintained typed shape:

```ts
import type { InvocationFacade } from "live-module-updates";

type FormatInput = { readonly text: string };
type FormatOutput = { readonly text: string };
type LiveFormat = InvocationFacade<readonly [FormatInput], FormatOutput>;
```


This is an illustrative consumer type, not a new exported common SDK.
A feature whose operation is synchronous and statically assembled does not
need LMU in its portable core. The owner fixes business validation and
result/error meaning; the existing LMU facade separately reports admission
and generation. Do not expose a raw replaceable implementation instance
to a stable parent if the parent must survive replacement.

| Need | Existing route and design obligation |
| --- | --- |
| Construct a capability | Adopt the actual GM declaration and typed factory only at the composition seam; keep domain/application behavior independent. |
| Activate a compatible implementation | Existing LMU preparation/compatibility/authority and original update handle; name the exact candidate, domain, head/basis and current state/effect owner. |
| Install an independent artifact | Existing EF verified artifact/contribution owner; match actual version/target and grant separately. Its pending public SPI is not a providing API. |
| Keep a stable sibling | Separate a compatible stable invocation facade from a captured generation dependency. Reuse the actual native owner; no implicit cross-domain atomicity. |
| Preserve user state during UI replacement | Put durable draft/selection and pending action meaning at the client/state owner; select the actual presentation profile before claiming live remount support. |
| Apply an agent-authored change | Existing Configure reference teaches checked draft/preview/apply; it is private TEST, not permission for arbitrary source evaluation. Actual build, verification and authorized activation need the selected Host contract. |

Record these facts in the existing nine-field consumer profile below,
select the smallest applicable replacement unit and qualify a useful A/B
transition and rejecting control. A stronger profile can be planned against
these semantic boundaries now, but no implementation may import an
unpublished or proposed surface as though it were a qualified dependency.

## What a product module should look like

- Make the replaceable unit a **cohesive capability or feature closure**, not
  every helper function. Ordinary internal functions remain ordinary imports.
- Keep semantic contracts and consumer-owned typed ports separate from the
  implementation at independently consumed/replaced boundaries.
- Keep portable domain/application behavior free of Node, DOM, React, Electron,
  product SDK, Get Modular registration and Extension Foundation runtime imports
  unless the owning contract genuinely requires an adapter.
- Keep canonical business state, grants, drafts, durable schema and effect
  receipts with their actual Host/product owners. Replacing code must not
  silently replace those owners.
- Use Get Modular at the actual composition boundary. Preserve one complete,
  compatible dependency closure; do not create a second resolver or registry.
- At the real live seam, the Host owns one LMU runtime per activation domain,
  canonical authority, compatibility, preparation, publication, receiver-side
  effects and cleanup. Use the implemented operation contract and its `BoundInvocation`
  contract; do not copy the coordinator into each product.
- Use Extension Foundation for verified artifacts and declared contributions
  when independent installation is needed. A valid signature is not a grant,
  and verification is not permission to execute.
- Build, typecheck and test the affected TypeScript artifact and dependency
  closure before activation. Production receives a verified built artifact;
  do not compile arbitrary TypeScript or evaluate unverified source on the
  production request path.

Read the [LMU operation usage contract](cooperative-operation-usage.md),
[selected cooperative profile](../decisions/0001-cooperative-update-profile.md),
[GM-owned composition decision](../decisions/0003-composed-runtime-ownership.md)
and the target product's accepted owner contracts before implementation.

## Declare the consumer profile before implementing its adapter

Keep one compact declaration in the product's existing architecture/adoption
document, using the [foundation adoption record](application-foundation.md).
Link the owning contracts instead of copying another specification, manifest,
registry or status ledger. Resolve these fields for the actual consumer:

| Declaration | Owning rule or evidence |
| --- | --- |
| Activation domain, coherent replacement unit, coordinator and authority owner | [Initial owner and domain](cooperative-operation-usage.md#constructing-and-transferring-the-initial-owner) |
| Capability identity, meaningful result and input/output ownership | [Invocation outcomes and values](cooperative-operation-usage.md#calling-updating-and-observing-results) |
| Exact code/config binding and mandatory readiness | [Preparation](cooperative-operation-usage.md#preparation-and-native-custody); use EF verification only when selected |
| Finite calls, scoped stream, event ingress or another explicitly qualified shape | [Work boundary](cooperative-operation-usage.md#select-the-actual-work-boundary) |
| Canonical state, permitted access by all retained generations, current grants and effect retry policy | [Compatibility](cooperative-operation-usage.md#compatibility) and actual receiver evidence |
| Initial, partial, late and retired native custody with an independent cleanup witness | [Ownership and shutdown](cooperative-operation-usage.md#retirement-retries-and-shutdown) |
| First publication observation, latest knowledge, useful result and fully released facts; optional progress transport | [Publication observation](cooperative-operation-usage.md#observe-publication-without-waiting-for-retirement); `firstPublication` requires the providing private 0.2 artifact, while retained 0.1 uses the existing owner recipe |
| Finite budgets, competing requests, saturation and outer renewal/fallback policy | [Limits](cooperative-operation-usage.md#constructing-and-transferring-the-initial-owner), [update ordering](cooperative-operation-usage.md#calling-updating-and-observing-results), selected native profile |
| Runtime/artifact/adapter pins and applicable positive, rejecting and recovery cases | [Support policy](cooperative-operation-usage.md#support-and-independent-consumer-upgrades), qualification matrix and cases below |

The [filled composed TEST profile](../../tests/qualification/composed-document/README.md#declared-test-consumer-profile)
shows concrete owners, selected state/effect policy, budgets and existing checks
for these same nine fields. Each product fills its own accepted choices.

Passing the eight public authority laws qualifies that authority contract only.
Readiness, state/effect semantics and physical release require this consumer's
own observations. A stronger profile is not selected merely by adding its name
to this declaration. Keep a bounded explicit fallback when evidence is missing.

## Minimum live-update acceptance

For every product-adopted live profile, qualify the actual Host and target
runtime against the applicable cases below. A green library fixture alone is
not product adoption.

1. **Prepare safely:** compatibility and authority are checked before candidate
   evaluation or resource acquisition; failed, partial and late preparation
   retain one truthful cleanup owner. Hold mandatory candidate startup and prove
   that A remains useful until readiness allows B's first supported invocation.
2. **Keep A useful:** hold a real admitted A operation and its actual resource.
   Publish compatible B; new calls use B while A's original nested/awaited work
   remains bound to A. For a promised evolving-state profile, hold A through
   B → C and qualify every still-permitted access by retained generations.
3. **Fence effects:** A's continued computation does not preserve stale write
   permission. The actual effect receiver checks current grant, revision and
   generation at mutation time.
4. **Reject without damage:** incompatible, denied, stale or malformed B is
   rejected before unsupported code/effects; A, canonical state and receipts
   remain intact.
5. **Reconcile uncertainty:** a lost publication acknowledgement remains
   unknown until the original attempt is resolved. Do not translate timeout,
   missing receipt or current-head observation into invented rejection.
6. **Retire exactly:** drain admitted work and release only the resources owned
   by that exact generation. Observe actual native release; preserve cleanup
   debt and original reports when retry is needed.
7. **Preserve isolation:** independent sibling domains keep serving; shared
   borrowed owners are not closed by one generation's retirement.
8. **Exercise real lifetimes:** cancellation, async descendants, streams,
   backpressure, finalizers and subscriptions retain their actual work/resource
   lifetime. Detached or opaque work is not automatically covered.
9. **Recover honestly:** qualify disable/remove/restart and the process-loss
   cases promised by the selected profile, including unknown outcomes and
   foreign-resource preservation. Qualify the capability's business retry policy
   separately from update reconciliation; a failed provider may have made an effect.
10. **Preserve UI state where claimed:** a frontend adapter separately proves
    supported drafts, focus, subscriptions, pending actions and accessibility
    behavior across its actual renderer transition.

Use the handwritten expected outcomes and rejecting controls in the owning
fixture. Do not replace a missing native observation with a mock, source-string
assertion, delay, successful import or generic "cleanup complete" flag.

## What is and is not qualified

| Target or guarantee | Current evidence boundary |
| --- | --- |
| Ordinary installed package | The [first-use route](../tutorials/first-live-update.md) and [packed consumer](../../tests/module/packed-consumer.test.ts) use public exports and ordinary isolated installation. Its simple in-process cleanup owner does not prove FD, DOM or process release. |
| Portable module authoring | The Portable Document reference has installed Node consumers and actual Chromium regression; its packed checkpoint is recorded in its README. It does not prove live A/B replacement. |
| Complete live operation | The Composed Document reference exercises the private finite cooperative operation in independent Node and Chromium Hosts, including A/B overlap, authority, cleanup and rejecting controls. It is not npm release or product admission. |
| Signed artifact activation | The signed EF join is a private Linux x64 Node Host profile. Do not infer browser/Desktop verification or a public plugin marketplace. |
| PostgreSQL/process continuity | The private PostgreSQL/Linux Host qualifies selected authority, process-cohort behavior, quiescent E2 renewal and E3 recovery of the exact owned stale document-ingress socket after a post-ready serving-Host crash. See the [current execution ledger](../plans/competitive-extension-implementation-plan.md) and [source-bound qualification matrix](../research/foundation-qualification-matrix.md#3f-postgresql-authority-and-crashed-host-ingress-recovery). This remains a trusted single-host TEST profile, not power-loss durability, hostile same-UID containment, multi-host failover or production adoption. |
| Browser presentation | The composed browser Host uses real DOM listeners and browser storage. It is not a React renderer, shared UI vocabulary, accessibility or cross-presentation qualification. |
| Desktop | The [J0/E3 native document management reference](../../tests/qualification/desktop-document/README.md) covers the selected private Electron/Linux view, original receipt recovery, renderer/window replacement and exact native cleanup. Its Host outlives the window. Production shell adoption, arbitrary main-process crash supervision, all-OS support and a general renderer/plugin SPI remain separate. |
| Untrusted plugins | No demonstrated hostile-code containment profile. A signature, Worker, child process, UI consent or permission toggle alone is not a sandbox. |
| Other languages | Wasm/Extism and process/RPC are candidate adapter directions, not a currently qualified cross-language LMU runtime. |
| Distributed, multi-tab and durable recovery | No blanket multi-tab CAS, distributed exactly-once, crash-durable write or fleet-wide continuity claim follows from the cooperative in-process profile. |
| Updating the Host/LMU itself | The update coordinator and bootstrap/recovery anchor are not assumed to hot-swap themselves. Their replacement needs a separately owned outer handoff or controlled restart. |

The [qualification matrix](../research/foundation-qualification-matrix.md) is
the source of truth for exact source hashes, test counts, native jobs, artifacts,
failures and profile limits. The
[current execution ledger](../plans/competitive-extension-implementation-plan.md#implementation-continuation-and-completion-ledger)
and open PRs own unfinished work. This page intentionally does not copy a
second status ledger or freeze transient PR state.

## Verification and freshness

For a stuck update, use the [public-fact runbook](cooperative-operation-usage.md#diagnosing-and-recovering-an-operation)
before proposing new recovery code. Preserve the original attempt, publication,
adoption and cleanup observations; reconcile or retry only through their actual
owners. Current `ownershipReleased` and the original close result are distinct.
On a providing artifact, await the original handle's `firstPublication` for its
first actual observation. An unknown first result remains unknown after recovery;
read current knowledge through `inspect()`/explicit `reconcile()`. Do not await
retirement from the admitted A operation whose settlement it needs. The
[same useful consumer](../../tests/module/publication-contract.ts) demonstrates
direct observation without another authority wrapper or a required UI.

For use across projects, follow the
[support and independent-upgrade policy](cooperative-operation-usage.md#support-and-independent-consumer-upgrades).
Each consumer retains its own immutable artifact/lock, authority, state and
rollout decision. Upgrade the LMU dependency through the outer application
lifecycle; update an application generation through the existing runtime. Share
the capability contract and useful behavior, and qualify each actual adapter.
Extract shared adapter code only after two independent consumers demonstrate
the same semantics and extraction removes real duplication.

Before using an example on any task:

- fetch its current default-branch source and README;
- inspect the exact FMS/CMS, package and toolchain identities selected by that
  example and compare them with the target repository's accepted profile;
- inspect the latest relevant executed native/packed result and its exact source,
  including retained failures and open continuations;
- run the smallest relevant existing command; run the complete native/packed
  route when the changed source or contract requires it;
- update the owning example, its positive/negative cases and this navigation
  in the same coherent increment when a shared contract changes.

The owning README/plan supplies exact commands and native tool prerequisites.
Do not invent a shortened command, infer success from a queued run or refresh a
date without checking the source. If an example is stale, incomplete or
unqualified for the target, state the gap and extend the existing owner profile
before presenting it as a supported pattern. Do not create a second demo,
runtime, resolver or lifecycle to hide that gap.
