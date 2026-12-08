# Agent module authoring and live-replacement reference

Status: maintained navigation to the current private TEST references and their
exact support limits. This is the agent-facing route for applying the
organization's live-update-first direction. It is not a public SDK, production
starter package, or claim that every target profile is qualified.

## The short answer: use the references together

There is **not yet one universal golden example** for every frontend, backend,
Desktop, plugin and language target. The existing references are complementary
and deliberately keep their original owners and package pins:

1. **Start with [Portable Document](../../tests/qualification/portable-document/README.md)**
   to learn how to author portable behavior, feature contracts, typed ports,
   explicit state/resource ownership and ordinary Get Modular composition.
   It is the module-authoring baseline, **not** the live A/B replacement demo.
2. **Then use [Composed Document](../../tests/qualification/composed-document/README.md)**
   as the primary live-replacement reference. It composes the complete
   Document/Format/Export/Summary closure through Get Modular and one real
   Host-owned LMU runtime, then exercises replacement while admitted work and
   native resources remain owned.
3. **Use [Signed Format in the composed Node Host](../../tests/qualification/composed-document/signed-node/README.md)**
   for the selected Extension Foundation verified-artifact path. Its installed
   runner is `tests/module/ef-composed-e2e.test.ts`; this is a private Linux
   x64 Node profile, not a browser verifier or public marketplace.
4. **Use the [PostgreSQL authority/process references](../decisions/0005-postgresql-authority-reference.md)
   and [qualification matrix](../research/foundation-qualification-matrix.md)**
   for durable authority, process cohorts, native receipts and crash/recovery
   boundaries. These are separate private Host profiles, not extra lifecycle
   implementations to copy into products.
5. **Use the existing Desktop cases only for their named test boundary**
   in `tests/module/desktop-lifecycle-cases.ts` and
   `tests/module/postgres-authority-e2e.test.ts`. They do not establish
   production Desktop adoption or every supported OS.

The references are connected by documentation and reused source, but they are
not one identical FMS/CMS or dependency cohort. The portable authoring reference
retains its own accepted profile; the newer composed GM source records its
separate FMS v1.1/CMS adoption. **Never copy version pins, lockfiles, fixture
internals or Host implementations from one reference into another product.**
Follow the target repository's exact accepted FMS/CMS, ADR, dependency and
quality profile.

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

## Minimum live-update acceptance

For every product-adopted live profile, qualify the actual Host and target
runtime against the applicable cases below. A green library fixture alone is
not product adoption.

1. **Prepare safely:** compatibility and authority are checked before candidate
   evaluation or resource acquisition; failed, partial and late preparation
   retain one truthful cleanup owner.
2. **Keep A useful:** hold a real admitted A operation and its actual resource.
   Publish compatible B; new calls use B while A's original nested/awaited work
   remains bound to A.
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
   foreign-resource preservation.
10. **Preserve UI state where claimed:** a frontend adapter separately proves
    supported drafts, focus, subscriptions, pending actions and accessibility
    behavior across its actual renderer transition.

Use the handwritten expected outcomes and rejecting controls in the owning
fixture. Do not replace a missing native observation with a mock, source-string
assertion, delay, successful import or generic "cleanup complete" flag.

## What is and is not qualified

| Target or guarantee | Current evidence boundary |
| --- | --- |
| Portable module authoring | The Portable Document reference has installed Node consumers and actual Chromium regression; its packed checkpoint is recorded in its README. It does not prove live A/B replacement. |
| Complete live operation | The Composed Document reference exercises the private finite cooperative operation in independent Node and Chromium Hosts, including A/B overlap, authority, cleanup and rejecting controls. It is not npm release or product admission. |
| Signed artifact activation | The signed EF join is a private Linux x64 Node Host profile. Do not infer browser/Desktop verification or a public plugin marketplace. |
| PostgreSQL/process continuity | The private PostgreSQL/Linux Host qualifies selected authority, process-cohort behavior, quiescent E2 renewal and E3 recovery of the exact owned stale document-ingress socket after a post-ready serving-Host crash. See the [current execution ledger](../plans/competitive-extension-implementation-plan.md#e3--owned-stale-document-ingress-recovery-after-serving-host-crash-2026-12-08) and [source-bound qualification matrix](../research/foundation-qualification-matrix.md#3f-postgresql-authority-and-crashed-host-ingress-recovery). This remains a trusted single-host TEST profile, not power-loss durability, hostile same-UID containment, multi-host failover or production adoption. |
| Browser presentation | The composed browser Host uses real DOM listeners and browser storage. It is not a React renderer, shared UI vocabulary, accessibility or cross-presentation qualification. |
| Desktop | There are private Electron/Linux test cases. The qualification matrix still treats the selected production Desktop shell/OS profile as open. |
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
