---
id: docs.reference.modular-live-adoption
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: Planned synthetic qualification of replaceable features, one Host contract and cooperative generation transitions.
---

# Modular live adoption plan

## Current execution

**Outcome.** In a clean synthetic TEST project, an author installs supported
packages, constructs Projects and History, and changes a selected implementation
while accepted work and its resources have an observable, correct outcome.
The same application contract works in a static assembly, an update-disabled
Host and a qualified live Host. A second formatting implementation makes a
useful behavioral difference visible without changing its client.

**Scope.** LMU owns the cooperative update operation and its documentation;
Get Modular (GM) owns composition, the Projects example and graph semantics;
the Host owns admission, policy, authority, persistent state, effects and
recovery. Extension Foundation (EF) owns plugin artifact admission and plugin
contracts. Work here uses synthetic TEST projects only. A TEST result is not
production adoption, platform qualification or proof that a package was
published. The first useful live slice uses a trusted, cooperative Host and
finite calls returning owned plain data. It does not promise distributed atomic
updates, arbitrary minimum-cohort computation, binary distribution or isolation
of untrusted code.

**Baseline.** The source baseline for this plan is LMU main
[`afcb2273e6ab8bf9ae3b7ac716b7c65e9d85a252`](https://github.com/agent-teams-ai/live-module-updates/tree/afcb2273e6ab8bf9ae3b7ac716b7c65e9d85a252),
with package version 0.6.0 and root, `/resources`, `/testing`, `/postgres` and
`/browser` exports. Source and version alone do not establish installed registry
bytes, platform support or adoption. Before implementation, check the actual
source, accepted contracts, providing artifacts and current plans. In particular,
compare the first-entry documentation with [README PR #94](https://github.com/agent-teams-ai/live-module-updates/pull/94)
and extend any missing material without duplicating its changes.

**Already delivered.** Reuse the [installed first-update tutorial](../tutorials/first-live-update.md),
[operation usage contracts](../architecture/cooperative-operation-usage.md),
[composed reference](../../tests/qualification/composed-document/README.md),
[Programme C](composed-module-adoption-plan.md), existing
[affected-cohort work](competitive-extension-implementation-plan.md#c--affected-cohort-preflight-and-publication)
and [operations plan](../reference/lmu-adoption-operations-plan.md). Their
specific evidence does not automatically qualify this new combination. Do not
build a second coordinator, graph resolver or lifecycle manager.

**Order.** L1–L3 define and test the first slice. L4 is an independent,
experimental stop-request investigation and is not a prerequisite to L1–L3 or
L5. In L5, start boundary and three-mode work first; documentation and
communication of existing failures can proceed alongside them. Close the
specific continuity gaps, then decide whether a shared integration is actually
needed before the final independent author exercise. Reuse one test where its
observed guarantees coincide.

**Dependencies.** GM supplies the accepted composition, its consumer standard
and the synthetic Projects fixture; LMU supplies the operation and installed
package; the Host supplies policy, authority and data ownership. EF and a
synthetic frontend have separate owners and only receive their applicable
handoffs. The cross-owner routes are the [GM adoption plan](https://github.com/agent-teams-ai/get-modular/blob/main/docs/plans/modular-adoption.md)
and [organization architecture plan](https://github.com/agent-teams-ai/.github/blob/main/docs/plans/modular-architecture.md).
Their availability or completion must be checked independently.

**Acceptance and stop.** Complete the applicable steps below using the actual
installed public exports, pinned package bytes and locks, a supported runtime,
independent expected results, positive and deliberately rejecting checks, and
native resource witnesses. Record the exact source, artifact, platform and
executed commands in the existing qualification record. The work stops when
the selected TEST guarantees and their negative controls pass, ownership and
unsupported cases are documented, and remaining consumer/platform adoption is
explicitly pending. This plan does not itself authorize a production rollout.

## Ownership and execution model

A feature owns its business rules, typed port and outcomes without requiring GM,
LMU, EF or Effect in its domain. GM selects and builds the immutable candidate
graph; an LMU runtime coordinates one selected update domain, invocation
custody and publication reconciliation. The Host decides which code and rights
are admissible, provides the long-lived store and session, and owns authoritative
head and attempt receipts. The effect receiver checks the current grant and
revision at the actual write. Resources or native Effect physically finalize
what they own; LMU retains the generation and observes the result. Never install
a second lifetime owner for the same acquisition.

For each Host explicitly assess native `@get-modular/effect`: typed failures,
scoped acquisition, interruption, Layer and structured concurrency can justify
it. A simple Promise/Resources root may remain lightweight, with its cancellation
semantics recorded and tested. For a native profile, bridge the existing LMU
preparation port to one native Scope per generation and test actual interruption,
late foreign acquisition and finalizers. An interrupted wrapper alone does not
prove physical release. Keep portable domain packages executor-independent.
Consider the [optional lifecycle-kernel](https://github.com/agent-teams-ai/get-modular/blob/main/packages/lifecycle-kernel/README.md)
for revocation and in-flight leases across asynchronous boundaries. LMU already
owns the selected generation lifetime; use a separate product scope only with an
explicit non-overlapping ownership contract. The kernel does not perform I/O
cleanup or grant product permissions.

Before changing a composition boundary, compare the consumer's exact pinned
[Consumer Module Standard](https://github.com/agent-teams-ai/get-modular/blob/main/docs/architecture/common-assembly.md#consumer-module-standard)
with the selected upstream revision; retain full accepted bytes, checksum,
revision and reviewed delta. Migrate the pin, guidance, profile and rejecting
tests together. Preserve accepted ADR bytes. If migration remains incomplete,
record the exact gap and leave the adoption claim pending. New meaningful
composition boundaries must be adopted or explicitly classified; feature-local
helpers are not graph nodes. Review the narrow reusable mechanism first; keep
business policy and concrete adapters in the Host.

## L1 — Author a verifiable update boundary

### L1.1 — Profile the first replaceable Projects operation

Create a synthetic Projects feature with `renameProject`, a narrow store port,
and explicit applied, unchanged, revision-conflict and invalid-name outcomes.
History reads confirmed state through a declared read/query port; commands go
back through Projects. State has one writer. Record roots, bindings and an
independent expected graph. Put the initial update boundary around the selected
rename implementation and generation-local resources; keep the stable facade,
state owner, session and store outside it. Record why the cohort is sufficient
before constructing instances. A different real graph may need a larger cohort.

Complete the existing consumer profile's nine fields, including domain,
candidate code and configuration, mandatory readiness, initial owner, borrowed
inputs, authority, effect rights, permitted calls from retained generations
and limits. Use existing profile and enforcement commands; deletion, no-op,
unknown boundaries and pin drift must fail. Only after A → B is proved should
an independently replaceable History be considered with its own domain and
registration lifetime.

For affected cohort, continue the existing C.1 profile, which first selects a
whole coherent domain. Compare old and new accepted GM plans, roots, artifact
revisions, configuration and census of active and retained owners. A node is a
composition occurrence, so two installations with the same `moduleId` are
distinct. Compare slot bindings, ordered `many` rows, contract revisions and
provider additions/removals; changed executable bytes matter even with the same
plan digest. Follow the union of old and new edges from changed providers to
consumers, including indivisible state/resource owners and retained obligations.
A stable facade must actually prevent a client from retaining A's inner object.
An independent neighbor remains untouched when the facts support it. Multiple
domains require an already qualified common atomic boundary; otherwise refuse
precisely and keep them serving. Preview is inert; on apply recheck head, basis,
artifact, contracts, owners, holds and budgets. Reject incomplete facts and
stale previews before candidate execution.

### L1.2 — Build one live root and stable facade

Reuse the existing Projects group and borrowed root rather than duplicating
bindings. The external Host acquires one store and session before A and keeps
them until every borrower has finished. Each generation owns its rename entry
and local resources. Expose typed rename and history calls through one stable
facade, never an inner generation object; validate the discriminated response
against the operation. Capture inputs before awaiting and pass the call signal
separately. At a mutable transport boundary copy the permitted plain-data fields;
reject a delayed mutation of name or expected revision. Do not freeze sockets,
signals or foreign objects. An awaited nested call already admitted to A stays
with A rather than silently moving to B.

Acceptance: installed public imports work in an empty TEST; the independent
cohort oracle detects a missing dependent, reordered meaningful `many`, changed
artifact with equal plan digest and incomplete borrowed census. Preview runs no
factory and holds no physical resource; stale apply is refused and a neighboring
feature continues useful work.

## L2 — Readiness and generation ownership

### L2.1 — Transfer the initial owner and qualify preparation

`open` synchronously returns an inert owner before evaluation, import or
acquisition; `prepare` succeeds only when the first supported call is ready.
Factories wait for their own required acquisitions, not another module's future.
Compatibility checks inspect facts without effects. Only the authority performs
conditional publication against the expected head and basis and retains the
original receipt. Until successful runtime construction, the caller owns the
initial resource; after transfer, LMU owns its release. Test failure and reentry
at the transfer boundary, retaining exact owner and callable identity.

Observe `firstPublication`, useful B service, `completion` and actual ownership
release separately. Completion can wait for A to retire. A cleanup report proves
its registered cleanup contract; a platform-native witness must independently
show physical release. Reuse the existing ownership, prepared-entry, shutdown,
bootstrap and resources tests for the specific uncovered invariant.

### L2.2 — Execute A, B and C with one borrowed store

1. Start A with real synthetic state and a generation-local native resource;
   perform a successful rename. Hold a second A call after admission with its
   exact owner and revision. Start B and hold its mandatory acquisition. New
   allowed calls still enter A until B is actually ready.
2. Publish B and observe `firstPublication: committed`; perform a useful B
   rename through the same facade. Confirm real state and revision, not merely
   a generation marker. A remains usable while held. When A resumes, the
   receiver checks the current grant and revision; an obsolete write conflicts.
3. Settle A and observe its exact native owner close once; B and the borrowed
   store remain usable. Prepare C, fail after partial acquisition, observe its
   partial cleanup and no publication, and demonstrate continued useful B work.
   Separately reject incompatible C before evaluation or acquisition and test a
   changed basis at publication.
4. In a separate History replacement, ensure a late A disposer can remove only
   its own registration. Detach subscriptions before draining their work; late
   results cannot regress the confirmed state. Real renderer draft, focus and
   pending-action claims require separate renderer evidence.
5. Close the runtime, reject new admissions and updates, and verify the exact
   owners. The Host closes the borrowed store once after all obligations settle.
   Mutants that close A early, omit partial C, close the store, publish before
   readiness or accept stale writes must fail. A replacement store in B and a
   leaked old query must also be detected.

Qualify the selected Promise/Resources and, where chosen, native Effect models
on their actual platforms. Verify typed failure, defect, interruption, late
acquisition and finalizer behavior, not just equivalent wrapper results. Keep
TEST evidence and future real consumer qualification separate.

## L3 — Concurrency, uncertainty, recovery and rollback

Use the existing operations plan for unknown publication, stale basis, held
work, cleanup debt, capacity and shutdown; do not introduce a parallel status
ledger or recovery service. In the first TEST set `maxAttempts=8`,
`maxCandidates=2`, `maxRetainedPredecessors=2` and `maxActiveWork=8`; exercise
both the boundary and the next rejection. Unknown attempts and cleanup debt
consume real capacity. These values are examples, not product defaults.

Repeat an attempt with the same ID and payload and observe `replayed` with its
original handle; a changed payload must produce `attempt-payload-mismatch`,
and generation reuse must be separately rejected. Race B and C from the same
head with barriers and verify conditional authority permits only a transition
valid for current facts. Recheck closing after external callbacks and awaits
where required, including synchronous close reentry. Retained A across B → C
is permitted only if all its allowed reads and writes remain compatible.

### L3.1 — Reconcile a lost acknowledgement on the original handle

Use a real TEST authority to commit B while dropping its reply. Preserve the
original request and complete candidate binding; `firstPublication` remains
`unknown`. Current head B is not the receipt for this attempt. Reconcile the
same handle and compare the original committed receipt and all request fields.
Also test a publish still capable of committing: absence of a receipt remains
unknown. Count attempts, authority publications, business calls and writes
separately. Neither publication reconciliation nor a retry may re-execute the
business operation; demonstrate B serving useful work independently.

### L3.2 — Hand off exact-handle plugin verification

EF owns the selected plugin Host and admission. Request a test only after its
actual replacement contract exists: retain work executing plugin A, identify the
exact admitted object and its rights, replace with B, revoke the old grant at
the write receiver and observe the old and new outcomes and cleanup. A plugin UI
calling Host code does not prove retained plugin execution. Until supported,
verify the documented `updates-not-supported` refusal preserves A and its data;
do not simulate a successful plugin replacement in GM.

### L3.3 — Recover the original publication after owner restart

Select a qualified durable adapter and its own platform profile. In isolated
runs, stop the TEST owner (1) after intent but before a proven publication and
(2) after commit B while losing the reply. Start a genuinely new owner without
passing old in-memory handles. Read the original attempt using
`original(attemptId)` and reconcile through the adapter's supported contract;
compare request and receipt, count actual publications and writes, and prove
useful service separately. Unknown stays unknown without authoritative proof;
recovery never reruns a user command. Release a delayed old-owner write and
verify actual fencing, unchanged head and data. A new context, process crash,
OS failure and epoch increment are different claims. Qualify PostgreSQL, browser and desktop
adapters separately. Each result applies only to the adapter and environment
that ran the recovery scenario.

A rollback to A's algorithm is a new candidate and attempt against current
head, rights and data, not revival of an old reference. Check compatibility
with data written by B before running old code; reject incompatible data while B
continues. Data migration is a separately authorized owner operation. A failed C
preparation is not rollback. An external timeout stops observation only; it must
not fabricate a settled close report, release borrowed infrastructure, or create
a second runtime over unresolved authority. Retry cleanup only after the
original flight has actually settled incomplete and its contract permits retry;
retain original and latest reports, debts and exact owners.

## L4 — Experimental preparation stop request

L4 does not change the current public contract. Its narrow hypothesis separates
a synchronous request to stop pending preparation from physical `close` after
settlement. LMU owns any shared contract; the platform adapter translates it to
construction cancellation. This incurs new implementer obligations and needs
owner acceptance, portability checks and an independently qualified release.

### L4.1 — Establish the baseline

Extend the existing shutdown, bootstrap-shutdown and resources TESTs with
barriers around native acquisition. Close while prepare is pending: no early
release, no late publication, borrowed input remains usable, and the original
close flight waits for settlement. Test `void close()` reentry from `open`,
`prepare` and both compatibility checks; reserve settlement and capture an
inert owner before callbacks can reenter. Close during open captures and closes
the returned owner once without calling prepare. Preserve current signal
identity and baseline behavior without adding a public stop method. An early
physical close mutant must fail on resource usability.

### L4.2 — Test one stop on the captured experimental owner

In private TEST custody reserve owner and settlement before external callbacks;
mark stop requested before calling them. Close admission, request stop once,
wait for the original prepare, then physically close once. Recheck closing after
each callback and await, particularly before publication. Exercise stop during
open, pending prepare, concurrent success, repeated close, late acquisition and
an uncooperative acquisition. Count prepare, stop, publish and native close.
Preserve both prepare failure and a throwing stop cause. Guard against rejected
thenables and unhandled rejections; a mistaken async callback does not prove
stop completed. Test non-awaiting close reentry; classify and reject or prove
safe self-await of close from the active prepare/stop callback. A stuck finalizer
remains pending when an observer times out. Stop if late handles are lost,
self-wait cannot be resolved, or the design needs a second lifetime owner.

### L4.3 — Qualify and return a contract decision

Record baseline, private experiment and proposed public behavior separately.
Decide whether a missing callback preserves existing wait behavior or makes a
selected profile refuse before acquisition. Check portable ES declarations for
no Node/DOM dependency, minimum and pinned compilers, and negative implementer
probes if the obligation is mandatory. Test cooperative and uncooperative
acquisitions through installed exports if the candidate is actually exported;
otherwise call it private adapter evidence. Test ordinary update and bootstrap,
late native handles, one physical finalizer and borrowed-store usability in
synthetic fixtures. If native Effect is selected, verify interruption of the
actual fiber and finalizer, not only the wrapper. Return the measured proposal
or retain it as TEST-only. Any accepted shared break also updates CMS guidance,
affected profiles, rejecting tests and migration notes in the same delivery;
real consumer migration stays pending until separately authorized.

## L5 — Replaceable features without a second Host

### L5.1 — Choose the feature boundary

GM and the feature owner evaluate the existing Format example. A local helper
remains an ordinary function; a separately selected implementation with a stable
contract and independent reason to vary can be a feature. Write a second
formatter that preserves the source text and revision but produces a visibly
different valid result; select it through the declared binding without changing
the client. Test an invalid provider and an independent neighboring feature.
Name which implementation-local resources travel with the generation and why.
Only separate a utility into another update domain when ownership, independent
change and actual bindings justify the cost; avoid a registry, generic manager
or per-method root.

### L5.2 — One client contract in static, off and live modes

GM owns the synthetic Projects assembly. Run the same client and independent
expectations against three isolated stores with the same initial record:

| Mode | Required observation |
| --- | --- |
| Static | Ordinary root and declarations work in a clean install without LMU or a candidate loader. No update management capability is exposed to the client. |
| Off | The installed Host refuses the external update before choosing/loading B. B loads, acquisitions, factories, publications and business writes remain zero; A still works. |
| Live | Host admits B; held A completes in A while new calls after confirmed publication enter B. The shared store and session are not reacquired. |

For each, read project `p1` at revision 0, rename Seed to First at expected
revision 0, observe exactly one history record at revision 1, reject a different
name with stale revision, return unchanged for the current name, and reject an
empty name without mutation. Observe the executor independently: rebinding B
to A's factory with unchanged markers must fail. The static graph and generated
declarations must not hide a transitive LMU dependency. The client sees only
Projects and History ports, not update control, raw generation references or a
mode switch. Verify exact resource closure for the resources each mode created.

### L5.3 — Decide the minimal GM–LMU integration

Compare the existing preparation and close route in Format and Projects, with
different domain types and lifetime models. GM remains graph owner; LMU retains
one operation and authority protocol; the Host owns candidate admission, data,
policy and borrowed dependencies. Reuse `createResourcesPreparation` where it
already fits. If a common narrow adapter materially removes repeated invariants,
name its owner, dependency direction, API boundary, approximate size and
tradeoffs, then qualify it in both TESTs. Do not add a generic updater, second
binding graph or authority table. The conclusion from two TESTs is limited to
their tested profiles. Choose native Effect or Promise explicitly and retain one
physical owner per acquisition; the L4 experiment does not block this decision.

### L5.4 — State, rights and lifetime continuity

At the receiver, test an A operation paused after entering the write path, then
revoke its grant or advance the revision before it commits. The receiver must
reject the stale effect; admission or cancellation alone is insufficient. Test
both retained A and new B against the current schema, exact state and rights.
Protect client-visible status reconciliation with authorization before and after
an asynchronous wait; never leak another subject's attempt. Distinguish failed
C, new-attempt rollback, unknown publication, lost client reply and genuine
restart recovery. A generation's old registration/disposer cannot remove B's.
For incompatible data schemas, drain affected work and use an accepted data
owner transition or refuse live replacement. Do not move migration into LMU.

The synthetic frontend owner separately tests draft and dirty-state retention,
stale A responses, subscriptions detached before drain, failure/off behavior,
and each actual renderer or device profile. Web/SSR, Electron and mobile
profiles have distinct boundaries. A development bundle is not release-device
qualification. EF receives the exact plugin-execution handoff from L3.2.

### L5.5 — Explain failures without exposing Host internals

Use actual LMU result types, not a cloned enum or second state machine. Answer
four questions separately: request accepted, original publication outcome,
current serving generation, and physical cleanup completion. Project only
Host-authorized facts; do not expose raw causes, private data or another
subject's attempt. GM explains graph selection; LMU explains its operation;
the Host controls presentation and disclosure.

| Fact | Safe interpretation or action |
| --- | --- |
| Policy disabled | A continues; do not load B or automatically retry. |
| `refused` | No handle was created; inspect the specific reason. Fix invalid requests or payload mismatch rather than hiding uncertainty with a new ID. |
| `started` or `replayed` | Use the supplied original handle; replay does not start parallel execution. |
| Stale intent or changed basis | Resolve the old attempt, reread owner facts and obtain a new valid plan. |
| Publication `unknown` | Preserve the first observation and reconcile the same handle, or use the selected durable recovery. Do not republish or repeat a business write while its own outcome is unknown. |
| Publication rejected/refused | Distinguish a retained negative receipt from a refusal without one; inspect current head separately. |
| Committed but useful check fails | Publication happened; investigate serving and current head. Do not relabel it a rejected publication or automatically roll back. |
| Capacity refusal | Name the actual attempt, candidate, retention or work limit and its owner; do not erase receipts or disable limits. |
| Settled with holds or cleanup debt | Show the remaining obligation; only retry a settled, incomplete cleanup when its contract allows it. |

`firstPublication` is immutable, including unknown; `completion` and subsequent
inspection describe different facts. Business revision, head revision and
contract version are distinct. Verify a disabled update and a lost reply with
no extra attempt, plus authorized projection and exhaustive handling of the
actual result union.

### L5.6 — Independent author route and documentation

LMU owns the entry route; GM owns Projects. Reconcile the tutorial and current
README, including PR #94, before adding missing links or examples. Each step
must name the working directory, exact providing packages, created files,
expected useful result and likely refusal; link runnable owner-maintained code
rather than embedding another untested implementation. Differentiate published
packages from identified TEST archives and their integrity. Do not rely on
workspace source aliases, private fixture packages, copied internal Host code,
type shims or weakened TypeScript.

Give an independent feature author only the public contract and guide: add the
second Format implementation and select it without changing the client. Give a
separate first-Host author an empty TEST: run the installed tutorial (for its
selected example, A maps 21 to 42, B to 63 and a new C to 84), then assemble
the same Projects client in static, off and live profiles. Ask them to explain
one incompatible candidate and one unknown publication without coordinator
source. An author who has seen the solution can test functionality but is not an
independent usability participant. Record first obstacles, repeated IDs or
bindings, lifecycle work, internal imports and duplicate integration code in
existing evidence; correct the owning contract or documentation. Exact line
count and speed are not acceptance criteria.

Use the existing [connected 256-processor closure](../../tests/qualification/composed-document/README.md#one-connected-256-processor-closure)
for any matching locality claim: hold A partway, complete B and then A, checking
no mixed or missing sections. It is one connected closure, not proof of hundreds
of independently replaceable domains. New scale claims require their own stated
workload, environment and evidence; do not rerun a scale campaign without a new
claim.

## Verification and delivery boundaries

Check the current fixture README and scripts before executing commands. For an
LMU code change run the relevant focused tests and the repository's `pnpm run
check` on supported Node and platforms; for documentation run `pnpm run
docs:protocol:check`. The composed example has a separate
`node --test tests/module/composed-e2e.test.ts` route with its own installed
inputs and Chromium prerequisites. Platform-specific native tests cannot be
claimed from another OS. The GM owner runs its selected installed Projects
runner with exact archives and a populated cache, verifies actual named cases,
strict compilation and no skipped required profile; historical counts are not
permanent contracts. A skipped live profile is not a passing live profile.

Record artifact integrity, runtime, commands, native witnesses, relevant failure
and fix, and supported limits in the existing owning qualification. Keep source
availability, installed TEST, public release, actual Host adoption and each
platform's qualification separate. No private paths, hidden bundles or
inaccessible evidence are prerequisites for a public author route.
