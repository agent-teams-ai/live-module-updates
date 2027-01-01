# Using the cooperative update operation

This guide describes the private implementation first delivered through
[LMU #9](https://github.com/agent-teams-ai/live-module-updates/pull/9) and the
[Programme C checkpoints](../research/foundation-qualification-matrix.md#3e-composed-modules-and-gm-owned-lmu)
in [LMU #11](https://github.com/agent-teams-ai/live-module-updates/pull/11).
The testing entry, current `ownershipReleased` fact, authority-flight retention
and prepared-receiver correction require the corresponding C implementation;
they are not present in the original #9 artifact.
The [selected profile](../decisions/0001-cooperative-update-profile.md) and
[qualification matrix](../research/foundation-qualification-matrix.md) own its
support limits and executed evidence. The package is published to npm through
the central trusted workflow ([ADR-0008](../decisions/0008-public-npm-trusted-publication.md));
public 0.4.0 was released from
[`1bdad463`](https://github.com/agent-teams-ai/live-module-updates/commit/1bdad4636500efd4adad0270d6f1aa18494dfab2)
by successful [release run 49031265815](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49031265815).
The 0.5.0 API adds the browser authority described below. Its exact qualification
and publication receipts are recorded separately in the
[foundation plan](../reference/lmu-pre-adoption-foundation-implementation-plan.md)
and [release status](../status.md). The historical recipe below installs the
retained, separately verified 0.3.0 tarball and its
integrity receipt. The 0.3 line, including 0.3.1, provides `UpdateHandle.firstPublication` and
corrects the complete invocation-refusal vocabulary; see the
[migration and change log](#private-03-migration-and-change-log) and the
[exact installed recipe](#install-and-exercise-the-retained-private-03-archive).
The [retained private 0.2.0 archive and receipts](../../tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/README.md)
and its [historical tutorial](https://github.com/agent-teams-ai/live-module-updates/blob/afcb2273e6ab8bf9ae3b7ac716b7c65e9d85a252/docs/tutorials/first-live-update.md) remain unchanged.
The retained 0.1.0 archive does not provide `firstPublication`; its historical
installed recipe remains usable. The [foundation plan](../reference/lmu-pre-adoption-foundation-implementation-plan.md)
owns the current source, review and delivery record; the
[scale and continuity ledger](../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
preserves its earlier results. Each delivery binds its source and merged
retention commit separately; source version alone does not identify the archive.

For a first ordinary installed TEST, follow the
[0.6.0 tutorial](../tutorials/first-live-update.md). The
[private 0.3 installed example](#install-and-exercise-the-retained-private-03-archive)
is a separate historical reproduction. Return
here for Host obligations, [incident actions](#diagnosing-and-recovering-an-operation)
and [dependency upgrades](#support-and-independent-consumer-upgrades).

## What a project adopts

Use the ordinary `live-module-updates` entry for the portable operation and its
types. Use `live-module-updates/resources` only when the Host uses public
`@get-modular/resources`. That peer is optional; an ordinary consumer installs
without GM, EF, Node/DOM declarations or organization tooling in its runtime
closure. The [ordinary installed consumer](../../tests/module/consumer-contract.ts)
and [optional peer consumer](../../tests/module/consumer-resources.ts) are the
executable starting points.
The [0.2 publication caller](../../tests/module/publication-contract.ts) reuses
that same ordinary scenario with the providing artifact's direct observation;
the retained 0.1 path keeps its small Host notification recipe.
The separate `live-module-updates/testing` entry is a development-time Host
contract kit. It is not imported by either runtime entry; its
[clean consumer](../../tests/module/consumer-testing.ts) compiles without the
optional Resources peer or Node/DOM declarations.

The published 0.4.0 package's separate `live-module-updates/postgres` entry supplies the selected
[single-host authority](#selected-single-host-postgresql-authority). It requires
its matched optional MikroORM peers and native profile; ordinary imports do not
load them. This release is distinct from the previously retained
0.3.0 archive and 0.3.1 release baseline, which do not contain that entry. Select the exact providing
artifact and its qualification receipt, not the version string alone.

The 0.5.0 API adds `live-module-updates/browser` for the
[browser-local durable authority](#browser-local-durable-authority).
It uses platform IndexedDB/Web Locks and adds no ORM or other runtime package.
All entries belong to the same `live-module-updates` npm package. PostgreSQL and
browser adapters share the private durable state, preparation, recovery and
boot/close implementation; both return the existing ordinary `UpdateRuntime`.
The browser entry is not present in the published 0.4.0 artifact.

The stable call surface is `UpdateRuntime.invoke`. A module receives a
`BoundInvocation` as its first argument and uses that context for nested work
belonging to the same operation. A fresh global invocation selects the current
generation. A continuation admitted under A keeps A across `await`, even after
B becomes current. Saving the global facade is supported; saving raw provider
roots as a replacement for it is outside this contract.

The selected lifetime is finite cooperative work. A returned iterator, callback
that starts later or detached task is not implicitly owned by the Promise that
produced it. Such escaped work needs its own selected profile and qualified
boundary. An explicitly generation-owned registration may instead start a new
finite facade invocation for each event; it does not inherit the completed
invocation's affinity. Its callback and disposal path still need native evidence.
This ordinary in-process profile supplies no hostile-code containment or durable
cross-process/cross-tab authority. The optional native adapters below add only
their explicitly selected exclusion and restart contracts.

The parent invocation completes only after all descendants registered through
its `BoundInvocation` have completed, including descendants the provider did
not await. Their semantic success or failure still belongs to the provider's
contract; retaining a child does not automatically turn its result into the
parent's business result.

Each context belongs to the particular provider invocation that received it.
Once LMU observes that provider's own return or Promise settlement, that context
refuses new descendants with `continuation-closed`, even while already
registered descendants keep the aggregate operation pending. Descendants use
their own supplied contexts for further work; retaining the parent's context
is not an alternative lifetime contract.

### Select the actual work boundary

Record the supported shape in the consumer's existing adoption document before
implementing its ports. The profile name alone does not qualify every shape:

| Work shape | Required owner boundary |
| --- | --- |
| Finite query or command | One facade admission and its registered bound descendants. |
| Bounded stream | Consumption, acknowledgement and finalization remain inside the admitted lifetime; use the [scoped stream reference](../decisions/0004-scoped-document-stream-reference.md). |
| Event-driven capability | An explicitly owned ingress admits finite calls through the stable facade. Its exact callback, registration and shutdown need their own native evidence. |
| Autonomous timer, watcher or queue loop | Declaring a returned Promise is insufficient. Select and qualify the actual work, ingress and native lifetime owner before claiming live replacement. |
| Exclusive listener or shared singleton | Select a separately qualified transfer, drain or outer restart policy; a compatible function signature does not permit simultaneous exclusive owners. |

Preparation may acquire owned resources and initialize private candidate state.
It must not silently admit a second independent business-event consumer beside A.
Publication and receiver authority still own whether candidate work may affect
shared state or external systems; acquisition under custody is not that grant.

## Keep the owners distinct

| Owner | Contract it must implement |
| --- | --- |
| Capability owner | Argument/result types, meaningful success and refusal, contract identity/revision |
| Application state/effect receiver | Canonical business state, schema/state compatibility, current grants and fences on every protected write |
| Host authority | Canonical head and atomic conditional publication, exact original-attempt receipts and lookup |
| Preparation owner | Inert custody before evaluation, actual graph/loader identity, all partial and late resources |
| GM, when selected | Construction of the complete coherent module composition; LMU does not resolve its graph again |
| Resources or another qualified lifetime owner | Original native cleanup flight, truthful completion/debt evidence and exact-instance disposal |
| LMU | Admission, retained operation context, preparation/publication coordination, reconciliation and retirement decisions |

Contract compatibility is not a grant. A generation lease is not permission to
write. A verified artifact is not an activation decision. The authority and
receiver must check their live conditions where their protected mutation happens.

## Constructing and transferring the initial owner

`createUpdateRuntime` requires explicit `domainId`, `initial`, `authority`,
`compatibility`, `preparation` and positive finite `limits`. It transfers the
already created initial lifetime **only on successful return**. The caller
retains cleanup responsibility if construction throws. The authority's initial
head must identify that exact generation.

The Host qualifies and admits the initial closure, schema and artifact before
construction. The factory validates identity and its match to the canonical
head; it does not run candidate compatibility or artifact verification for this
already active initial generation. After successful transfer, the former owner
must not independently release it or transfer it to another runtime.

The Host supplies exactly one live runtime owner per activation domain/session.
All replaceable calls and publications for that domain use this runtime and its
registered generations. The constructor does not arbitrate a global registry,
discover another runtime or rehydrate an arbitrary existing head. Creating two
runtimes against one authority, or externally publishing an unregistered
generation, violates this ownership contract; a canonical head alone does not
make its callable/resources available to this runtime.

The initial entry and each prepared entry have the same ordinary `ModuleEntry`
shape. Use one coherent closure per generation. Keep durable or canonical state
with its owner and borrow it through the generation's ports; replacing or
cleaning a generation must not delete that state.

The limits are separate policies: `maxAttempts` bounds retained original attempt
history for the session; `maxCandidates` bounds candidate custody;
`maxRetainedPredecessors` bounds retiring generations and prospective retirement
reservations; `maxActiveWork` bounds admitted roots and registered descendants
across all generations. They are required, not hidden universal defaults.
History is not evicted to admit another attempt. The fixture's chosen numbers
are recorded in ADR-0001; a project selects and qualifies its own envelope.

## The three Host ports

### Compatibility

`CompatibilityPort.check` is an inert preflight. It returns `compatible` or a
reasoned `refused`. It may use the detached current snapshot, but that snapshot
does not freeze mutable grants, head or state until publication. Unsupported
contracts fail before preparation evaluates candidate code.

Shared-state compatibility must cover every still-permitted access by active
or retained generations, not only the current head and candidate. With A retained
and B current, a C that
is compatible with B can still invalidate data that A will read after `await`.
The selected baseline borrows compatible canonical state; it does not implement
arbitrary schema migration. The state owner must preserve the declared overlap
contract or refuse the transition. Mutable conditions belong in the owner's
publication/effect checks, not only in an earlier compatibility result.
An old writer that has been fenced must receive the receiver's declared refusal;
retaining it does not require granting it a write against the new state.
Generation affinity does not grant stale writes or a snapshot transaction across
independent activation domains. A stronger mixed-schema or cross-domain profile
needs its own contract and evidence.

### Preparation and native custody

`PreparationPort.open` synchronously creates an inert owner. External acquisition
and candidate evaluation start only inside its `prepare` method, after LMU has
captured custody. `prepare` returns the generation's callable entry. If it fails,
partially acquires or finishes late, the same actual owner remains responsible.
LMU captures that original callable with its prepared receiver; later replacement
of the object's `invoke` property does not change the installed entry. The Host
must likewise retain original initial-generation callbacks and their receivers
before evaluation or transfer.

Resolving `prepare()` means the candidate can accept its first supported
invocation under the capability's declared readiness contract. Complete mandatory
startup before resolving; do not leave a required connection or index in an
unowned background task. Intentional lazy acquisition is allowed only as part of
the admitted capability's explicit behavior and actual lifetime. This is a
consumer-specific readiness obligation, not a universal warm-up or health API.
Publication can immediately route new calls to B; the later adoption probe
cannot serve as a pre-publication readiness gate.

`createResourcesPreparation` supplies that owner using a public Resources scope.
Its callback receives the ordinary preparation context and the native Resources
interface. All acquisitions use that scope; do not add an independent cleanup
array beside it. `open` creates no candidate effects, and a closed or reused
preparation owner cannot evaluate another candidate.

The cleanup port's first call returns the **actual original native flight** and a report with
settled completion evidence and debt. Passing an observer that times out or
abandons the original flight does not satisfy this contract. LMU captures the
report fields and a detached debt array; opaque debt and cause identities remain
available for diagnosis. A malformed or nonterminal owner report cannot authorize
forgetting or a concurrent retry.
LMU preserves that original flight. A later port call occurs only through an
explicit eligible retry and returns that new native attempt's actual flight.

`CleanupState.failed.retryable` distinguishes an actual rejected native Promise
(`true`) from malformed or abandoned settlement evidence (`false`). The latter
keeps custody and forbids retry because another native cleanup could still be
running. It is different from an honest settled report containing cleanup debt.

### Canonical authority

`UpdateAuthority.read` is synchronous, inert and detached. Invocation selects
its head and reserves the matching generation without suspending or invoking
candidate code between those steps. `publish` must mutate this same canonical
head; a second local active-generation pointer is not the authority.

Each publication request binds the domain, attempt, full candidate description,
expected head and opaque owner-issued `basis`. The authority checks head and
every relevant basis condition at its actual conditional mutation, stores the
original result and returns it. No candidate callback runs inside that section.
A local mutex does not extend this guarantee to other processes or browser tabs.

`lookup` asks about the exact original request. An absent receipt returns
`unknown` while the original request can still commit. It cannot be translated
into a rejection merely because the current head differs. Once a terminal result
exists it is immutable and bound to the original payload. A repeated attempt ID
with changed candidate, contract, revision or basis must refuse.

A publication `refused` result is a definite refusal of that exact request: it
cannot later commit. LMU may retire the candidate on that evidence. A queue
timeout, missing receipt or original request still capable of committing must
remain `unknown`; an adapter cannot use a refusal to terminate an inconvenient
wait. A rejected immutable receipt likewise establishes a terminal original
outcome rather than merely reporting that the current head differs.

The candidate is registered before publication. Therefore, if publication
commits but its reply is lost, new calls can already use B. LMU retains B and
the predecessor obligation while the update result remains unknown. A later
B → C does not release B until B's own original publication is resolved.

## Selected single-host PostgreSQL authority

`openPostgresAuthorityStore` supplies reusable persistence and boot/close
composition for the existing update operation. The selected profile is trusted
cooperative work in one Linux Node process, PostgreSQL 19.0, and matched
`@mikro-orm/core`/`@mikro-orm/postgresql` peers. The 0.5.0 candidate selects
7.2.14; the immutable 0.4.0 release uses 7.2.13. The
[active delivery ledger](../reference/lmu-pre-adoption-foundation-implementation-plan.md#14-active-successor--reusable-host-and-coherent-graph-2026-12-12)
records the earlier implemented and verified checkpoint, and the
[current ORM patch qualification](../reference/lmu-pre-adoption-foundation-implementation-plan.md#1514-current-stable-mikroorm-patch-cohort)
owns the new source and its exact native receipt. Native fixture results
qualify this profile; each product still owns its resource and effect contract.
PostgreSQL 19.0 remains the dated, validated server version; the browser
successor neither changes that version policy nor migrates a deployed database.

The adapter supplies the canonical authority and keeps it private. The Host
supplies the existing inert `PreparationPort`, compatibility, finite runtime
limits and, optionally, adoption probe. All updates use the returned ordinary
`UpdateRuntime`; there is no second update protocol to implement. A trusted
catalogue must bind each complete candidate descriptor to its exact prepared
closure. Business state, permissions and verified artifact admission remain
with their owners.

### Exclusion, installation and initial attachment

Open one authority store for a connection configuration. Its pool is shared
across that store's domains; the default maximum is four connections, with an
explicit supported range of 1–32. Run `store.install()` while the store is idle
to create the versioned table. This is explicit, create-only administration;
opening a domain never performs destructive schema synchronization. The
database account needs the corresponding table permissions. The selected
durability profile requires `fsync` and `full_page_writes`, and mutations use
synchronous commit. A failed or unresolved database mutation keeps admission
closed until reconciliation. Pure invocations use the exclusive local canonical
projection; this profile does not continuously monitor database connectivity.

Before `store.create` or `store.openExisting`, the process supervisor must acquire an exclusive Linux
`flock` on the domain's stable regular file and exec the actual serving process
without an intermediate lock-owning parent. Supply its inherited descriptor
and absolute canonical path as `lock`. The adapter verifies the descriptor,
inode, link count and `/proc/self/fdinfo` exclusive write lock held by this PID;
it also records the boot ID, PID and process start time with the durable owner.
A symlink, replaced inode, unlocked descriptor, different lock identity or
second live attachment is rejected. A stopped process still owns its lock.
The supervisor must preserve that descriptor until the session fully closes
or the actual process exits. Never unlink or replace the domain's lockfile.

The calling shape is:

```ts
import { openPostgresAuthorityStore } from "live-module-updates/postgres";

const store = await openPostgresAuthorityStore(connection);
await store.install(); // explicit deployment step, before opening sessions
const domain = {
  domainId: "document-analysis",
  incarnation: "document-analysis-v1",
  initial: originalInitialDescriptor,
  history: { maxAttempts: 512, maxBytes: 4 * 1024 * 1024 },
  lock: inheritedExclusiveProcessLock,
};
const session = firstCreation ? await store.create(domain) : await store.openExisting(domain);
const attached = await session.attach({ preparation, compatibility, limits });
if (attached.status === "attached") {
  const result = await attached.runtime.invoke(input);
  // Expose this facade only after attach resolves successfully.
}
```

`firstCreation` is an explicit application installation decision, never inferred from a failed reopen.
`create` refuses an existing record; `openExisting` refuses a missing record without
resetting history. This replaces the 0.4.0 combined `open` API in the 0.5.0 candidate.
`connection`, descriptors, ports, limits and lock in this fragment are the
Host's typed inputs, not defaults to copy into a product. The executable
installed consumer is the acceptance source. `initial` must remain the
**original creation descriptor**, including after B becomes current; reopening
validates that baseline, incarnation, lock identity and lifetime limits. It
reconstructs the stored current descriptor, never the caller's replacement for
it. Changing these inputs is not an implicit migration or capacity reset.

If a domain acquisition loses its result, keep that same store and retry
the same method with the exact original inputs. It retains the original owner token and
native claim and resolves that acquisition idempotently; changing its payload
or closing the store cannot discard uncertain ownership. A definite profile
refusal releases the local claim. Repeated acquisition is not permission to
start a second serving runtime.

Admission stays closed while the store obtains the canonical owner epoch and
while `attach` reconstructs the committed generation. Preparation is captured
before evaluation; successful readiness and one-time initial transfer precede
exposure of the runtime. A disabled domain returns `{ status: "disabled" }`
without preparing a generation. It may be enabled explicitly and then attached.
A failed or interrupted reconstruction keeps the partial owner for cleanup and
does not authorize another attachment. Use `session.close()` and any eligible
cleanup retry before considering a new session.

### Original requests, bounds and recovery

Before candidate evaluation, the adapter durably reserves its original full
request and enough capacity for the worst-case terminal receipt. Publication
checks the current epoch, basis, head and enabled state under the same domain
row lock; the exact receipt and new head commit together. Neither candidate
evaluation nor physical resource cleanup runs in that transaction.

The default lifetime envelope is explicit: 1–4,096 original attempts and 1,024–16,777,216
reserved UTF-8 bytes. Failed or interrupted preparations consume their original
reservation. These bytes bound reserved history payload; the canonical record
also permits 8 KiB of fixed metadata. They do not bound PostgreSQL disk, WAL or
memory. History is never purged and restart never refreshes this
budget. At capacity, a fresh attempt cannot acquire candidate resources;
existing original lookup continues. In-process replay uses the original LMU
handle. After restart, use `session.original(attemptId)` to observe the retained
request and receipt; do not replay a crashed `startUpdate` to reconstruct its
operation. An interrupted reservation is explicitly `interrupted`, without a
fabricated rejection receipt. Generation identifiers cannot be reused after
restart, including identifiers of failed preparations.

`setEnabled` and `invalidateBasis` close local admission before awaiting the
database. They return `applied` or `unknown`. Concurrent mutations all remain
accounted for: one completed call cannot open admission while another outcome
is uncertain, and an older readback cannot overwrite a newer projection.
An exception or missing receipt does not establish that a write was rejected.

Use `session.reconcile()` to join admitted database calls, recover exact original
publication outcomes and fence delayed old database work before reopening the
same session. It may repeat the same idempotent conditional database transition;
it never repeats preparation, candidate evaluation or a business effect. It
invalidates earlier uncommitted preparation reservations. Merely observing an
old receipt through `original` or an individual handle is not equivalent to
restoring current Host admission. `inspect()` separates serving, pending calls,
uncertain mutations, current head and retained history.

### Optional recent history for long-lived domains

For a newly created durable domain, both native stores accept
`history: { maxAttempts: 64, maxBytes: 1_048_576, retention: "recent" }`.
This selects record schema 2. Existing schema-1 domains retain their original
lifetime contract; they cannot be reopened under a different retention policy.
There is no implicit migration, history reset, new history epoch, or separate
database. A deployment that needs conversion must explicitly select and
qualify a migration while preserving the installed domain identity.

**Deployment and recovery prerequisite.** Schema 2 is committed by explicit
creation, before runtime attachment. An older schema-1-only Host refuses that
record; rolling back the executable to such a Host does not recover service.
Before first opting in, retain a verified schema-2-capable installed package,
compatible Host configuration, dependency lock and committed candidate artifacts
for the same native profile. Qualify reopening that installation with those
inputs, including after interrupted initialization. If deployment fails after
creation, recover using a compatible artifact and `openExisting` against the
same domain/incarnation. Do not delete, recreate, downgrade or relabel the
record, reset history or restore stale state to make an old reader accept it.
If this recovery prerequisite is not met, keep the lifetime/schema-1 profile.
This is not a supported schema downgrade or migration.

After successful attachment, capture the original update intent once:

```ts
const intent = session.createIntent({
  closureId: approvedArtifactIdentity,
  contract: { id: "document-analysis", revision: "1" },
  profile: "cooperative-operation-v1",
});
const started = attached.runtime.startUpdate(intent);
if (started.status !== "refused") {
  const first = await started.handle.firstPublication;
  // Keep the original intent and handle. Never issue a fresh intent for a retry.
  const final = await started.handle.completion;
}
```

The authority's existing monotonically increasing revision and permanent
installation namespace bind the attempt and physical generation. Only the
current revision can admit a previously unseen intent; a fresh plan is a
different operation, not a retry of the old one. Keep the closure identity
independent of this generated generation identity. Compatibility/preparation
must resolve the approved closure, not assume that the generation string is
an artifact version.

The new profile serializes updates per domain through original predecessor
release, without resetting the active runtime. In-flight invocations keep
their existing generation. New ordinary admission can pause during native
commit/reconciliation, just as with the lifetime profile. Runtime limits
need at least two attempt slots. If an update is pending or old cleanup
remains, do not reissue: wait for its original observation and complete the
eligible cleanup. After an incompatible/failed attempt that reserved but
never published, `session.reconcile()` fences the interrupted reservation
before the next new update. Unknown publication must likewise be reconciled.
An admitted intent reserves its durable receipt capacity before preparation.

The journal keeps the newest terminal originals within its count and
reserved-byte bounds; unfinished originals cannot be discarded. New
reservation atomically reclaims the oldest eligible rows when needed.
The current descriptor survives even if its original receipt expires.
Old exact original lookup can return `unknown` after compaction; this
is not evidence of rejection, absence of a business effect or permission to
run the old update again. A retained local handle preserves its first and
completion observations; once the runtime has reclaimed a released local
record, use `session.original` for retained durable history. A stale intent
refuses before preparation, including after restart. Only released local
owners and their settled history are removed from the runtime indices.
A caller retaining its own handles owns those references. No minimum
wall-clock retention or arbitrary external effect recovery is claimed.

Native installed acceptance is recorded in the exact-source qualification
ledger; source availability alone does not establish a passed profile.

### Closing and the supported restart boundary

Close through `session.close()`. It seals admission, joins the ordinary runtime,
reconciles unknown publication before awaiting final retirement, and retains
each actual resource/authority flight. `complete: false` preserves ownership;
`retryCleanup()` retries only eligible settled cleanup and then completes the
same shutdown. Repeated close does not invent a second resource owner. Only a
complete session close releases the durable process claim; only after every
session closes may `store.close()` discharge its pool. Closing the returned
runtime alone does not release the Host session.

A successor process may reconstruct the exact committed generation after the
old serving process actually exits and releases native exclusion. The supported
resources must die with that process, or be fully released by a successful
same-process close. Database disconnection and elapsed time do not prove either
fact. This profile does not recover surviving remote registrations, arbitrary
effects, stale database backups or competing Hosts on different machines.
The earlier HIST-2 TEST turnover below remains a separate owner/profile; it is
not an unbounded-history claim for this adapter.

## Browser-local durable authority

**Providing version:** `live-module-updates/browser` is part of the 0.5.0 API.
The qualified native profiles and exact installed artifacts are recorded in
[plan section 15.11](../reference/lmu-pre-adoption-foundation-implementation-plan.md#1511-complete-browser-electron-and-postgresql-source-qualification),
under [ADR-0010](../decisions/0010-browser-durable-authority-and-shared-recovery.md).
Select a published version or an explicitly identified qualification artifact
that provides this entry; [release status](../status.md) records publication
separately. Version 0.4.0 does not export it.

The installed Chromium 159.0.8154.6 campaign covers 19 native cases, including
transaction abort/recovery, original work and cleanup, real ownership contention
and persistent-profile restart. The same installed entry is exercised by the
separate Linux Electron renderer profile described below. Chromium persistence
evidence uses an explicitly provisioned native origin grant; applications own
permission requests and refusal handling. These receipts bind
the exact library artifact and Host/runtime inputs; they do not adopt a product's
plugin loader, business state or application lifecycle.

`openBrowserAuthorityStore` stores the LMU journal in native IndexedDB: immutable
creation identity, current candidate/head, owner epoch, enabled state and bounded
original requests/receipts. The application supplies the same `PreparationPort`,
compatibility and runtime limits used by the other Hosts. Plugin code and assets,
business data, permissions and the availability of a committed artifact remain
with their existing owners. A stored descriptor cannot recreate code the Host
can no longer load, or resume a previous JavaScript stack.

### Storage policy and explicit creation

The selected Window/realm profile requires a secure context, IndexedDB, Web Locks,
Storage Manager and the strict transaction option. Missing support is a typed
`BrowserAuthorityRefused` error with `unsupported-platform`. The default
`persistence: "required"` checks `navigator.storage.persisted()` and refuses with
`persistence-required` when it is false. The library never prompts for permission.
The application owns any `navigator.storage.persist()` request and its UX.

An application may explicitly select `persistence: "best-effort"` if it accepts
browser eviction. That policy changes only the persistence requirement; native
transactions, exclusion, original receipts and finite budgets still apply.
`store.persistence` reports the actual observation at opening as `persistent` or
`best-effort`, not continuous monitoring or protection against user deletion.
There is no silent fallback to memory or automatic retry with a weaker policy.

```ts
import {
  openBrowserAuthorityStore,
  type BrowserDomainOptions,
} from "live-module-updates/browser";

const store = await openBrowserAuthorityStore({
  databaseName: "document-workspace-lmu",
  persistence: "required",
});
const domain = {
  domainId: "document-analysis",
  incarnation: "document-analysis-v1",
  initial: originalInitialDescriptor,
  history: { maxAttempts: 512, maxBytes: 4 * 1024 * 1024 },
} satisfies BrowserDomainOptions;

// Choose this branch from an explicit application installation action.
const session = firstCreation
  ? await store.create(domain)
  : await store.openExisting(domain);
const attached = await session.attach({ preparation, compatibility, limits });
if (attached.status === "attached") {
  const result = await attached.runtime.invoke(input);
  // Expose this facade only after reconstruction and readiness succeed.
}
```

The descriptor, ports, limits, input and `firstCreation` are application-owned
values. `create` is the explicit first-creation action and refuses an existing
domain with `domain-exists`. `openExisting` requires the retained domain and
refuses missing state with `domain-missing`; it never creates replacement history
or resets the current generation to A. Reopen repeats the **original creation
descriptor**, incarnation and lifetime limits. Different values are refused with
`domain-mismatch`; successful attachment reconstructs the stored committed
descriptor, which may now be B. Do not turn a reopen failure into an automatic
`create` call. Origin data deliberately cleared by the user requires an explicit
application recovery or new-installation decision.

### One native owner and the existing update operation

One deterministic exclusive Web Lock covers the complete session for the exact
origin, storage partition, database and activation domain. A second page or
store receives `domain-busy` before candidate evaluation. It does not queue
indefinitely, elect another leader or take over after a timeout. A frozen page
retains ownership. Different domains may serve concurrently, but this profile
does not make several tabs independently serve one domain from cached heads.

Use the returned ordinary `runtime.invoke`, `startUpdate` and handles. Initial
and candidate preparation retain their original owners, and a disabled session
returns `{ status: "disabled" }` from `attach` without opening preparation.
`setEnabled`, `invalidateBasis`, `original`, `reconcile`, `close` and
`retryCleanup` have the shared Host meanings. The same default lifetime or explicitly selected [recent-history profile](#optional-recent-history-for-long-lived-domains) applies here. Reload does not reset history, revision or installation identity.

The adapter reserves an original before candidate preparation and commits head
and receipt in one IndexedDB readwrite transaction. It waits for transaction
completion; success of an individual request is not commit evidence. Candidate
evaluation, external awaits and resource cleanup run outside that transaction.
The requested `strict` durability mode is a browser hint, not an absolute
power-loss guarantee. See the [IndexedDB transaction contract](https://w3c.github.io/IndexedDB/)
and the [Storage Standard](https://storage.spec.whatwg.org/) for persistence and
eviction boundaries. Native receipts qualify the exact providing artifact and
selected browser; changed inputs or a stronger profile require their own
execution evidence.

### Observe a durable domain from another tab

`store.readStatus(domainId)` reads only the canonical committed projection.
It does not acquire a domain claim, construct a runtime, publish a candidate,
or expose its original receipt payloads. `revision` includes durable changes
such as disabling a domain; head revision alone is insufficient. An absent
record returns undefined. A newly created installation must use its own
incarnation; do not silently reset a reader after restoring stale data.
This observation is also available on the PostgreSQL store.

Applications may opt into the existing [state-sync core](https://github.com/777genius/state-sync)
for browser or Electron-renderer UI projections. It is not a dependency of
the ordinary LMU package. The following maintained example is compiled
against an actual separately installed state-sync consumer in native CI:

<!-- lmu-state-sync-example:start -->
```ts
import { createRevisionSync, isCanonicalRevision } from "@statesync/core";
import type { BrowserAuthorityStore, DurableStatus } from "live-module-updates/browser";

export function observeDomain(store: Pick<BrowserAuthorityStore, "readStatus">, options: {
  readonly domainId: string;
  readonly incarnation: string;
  readonly topic: string;
  readonly apply: (status: DurableStatus) => void | Promise<void>;
  readonly available: () => undefined;
  readonly unavailable: (cause: unknown) => undefined;
}) {
  let appliedRevision: string | undefined;
  let stopped = false;
  let disconnect: (() => void) | undefined;
  let pending: Promise<unknown> | undefined;

  // The installed core serializes reads and applications. Publish the actual
  // operation before calling application code, so stop can drain either phase.
  function track<T>(operation: () => Promise<T>): Promise<T> {
    const flight = Promise.resolve().then(operation);
    pending = flight;
    return flight.finally(() => {
      if (pending === flight) { pending = undefined; }
    });
  }

  const sync = createRevisionSync<DurableStatus>({
    topic: options.topic,
    subscriber: {
      async subscribe(handler) {
        if (stopped) { return () => {}; }
        const channel = new BroadcastChannel(options.topic);
        channel.onmessage = (event: MessageEvent<unknown>) => {
          const value = event.data;
          if (typeof value === "object" && value !== null && "revision" in value
            && isCanonicalRevision(value.revision)) {
            handler({ topic: options.topic, revision: value.revision });
          }
        };
        // Own the exact channel even before core finishes awaiting subscribe.
        const close = () => {
          if (disconnect === close) { disconnect = undefined; channel.close(); }
        };
        disconnect = close;
        return close;
      },
    },
    provider: {
      getSnapshot: () => track(async () => {
        if (stopped) { throw new Error("Observer stopped"); }
        const status = await store.readStatus(options.domainId);
        if (status === undefined || status.incarnation !== options.incarnation
          || !isCanonicalRevision(status.revision)) {
          throw new Error("The original LMU installation is unavailable");
        }
        // Equal revisions are not applied again by state-sync. A validated read
        // of the already displayed revision nevertheless restores read health.
        if (!stopped && status.revision === appliedRevision) { options.available(); }
        return { revision: status.revision, data: status };
      }),
    },
    applier: { apply: envelope => track(async () => {
      if (stopped) { return; }
      await options.apply(envelope.data);
      if (!stopped) {
        appliedRevision = envelope.revision;
        options.available();
      }
    }) },
    onError: context => { if (!stopped) { options.unavailable(context.error); } },
  });
  return {
    ...sync,
    async stop() {
      if (!stopped) { stopped = true; disconnect?.(); sync.stop(); }
      // Settlement, not success, ends custody of the old callback.
      await pending?.then(() => undefined, () => undefined);
    },
  };
}
```
<!-- lmu-state-sync-example:end -->

Use a topic scoped to the stable installation/domain and shared storage
partition. Open an observer store, call `observeDomain`, and await its
`start()`. The serving application's existing update/control completion
path sends a revision hint through BroadcastChannel only after it knows
the native outcome and canonical status. No snapshot from a peer is trusted
as a write. On wake/reconnect, refresh explicitly; mark displayed state
unavailable if the provider cannot read the original installation. A successful
read of the already displayed revision restores availability without applying
the snapshot again; newer revisions restore it only after successful application,
including completion of an asynchronous applier. Rejecting that application
leaves the previous revision intact so a later refresh can retry.
Await `observer.stop()` before closing its store or starting a replacement
observer that writes the same projection. It disconnects immediately, refuses
new callback work and waits for an already admitted read or application to
settle; repeated stops join that drain. An application callback must include
all of its writes in the returned Promise (no detached work), and must not
await its own observer's stop. Availability callbacks are synchronous and
nonthrowing. There is no forced cancellation of a nonsettling callback.
The caller owns mount/unmount sequencing. Same-origin windows remain within
the same trust boundary. This is a read-only UI projection, not concurrent execution,
remote RPC, a security isolation mechanism, or replacement of the Web Lock.

### Shutdown, connection loss and Desktop placement

Close every session through `session.close()`. A held call or incomplete native
cleanup keeps the original owner and Web Lock. `retryCleanup()` only retries
eligible settled cleanup. Complete close waits for runtime and bootstrap custody,
physical authority calls, original publication recovery, durable release and the
actual Web Lock request to settle. Calling only `runtime.close()` is insufficient.
Close the store only after all of its sessions report complete:

```ts
const closed = await session.close();
if (closed.complete) {
  await store.close(); // this example has one session
}
```

An IndexedDB version change or unexpected connection close seals all sessions
on that store, including late acquisition/attachment, and stops new sessions.
Private reconnection may open only the existing v1 schema to recover original
outcomes or finish close. It cannot re-admit a sealed runtime or create missing
history. If storage remains unavailable, close may remain incomplete and retain
the native claim until actual realm termination. Normal schema/application
replacement first closes the sessions and store; a timeout is not a successful
shutdown. A new realm reopens the retained domain and reconstructs its committed
descriptor. Surviving remote effects or work escaped to another realm need their
own lifecycle contract.

The same entry is qualified in a sandboxed **Electron 45.5.0 renderer on Linux
x64**. The [installed renderer campaign](../../tests/module/browser-host-electron.test.ts)
reuses the browser worker and seven ownership/recovery cases, including original
process exit and an actual application restart with committed B, disabled state,
original receipts and lifetime history preserved. Its main process supplies the
[application-owned storage permission policy](../../tests/module/browser-host-electron-main.ts);
LMU executes in the renderer with context isolation and no exposed Node APIs.

This profile requires the same stable HTTPS origin and persistent session
partition after restart. Changing either changes the storage and lock scope.
The receipt records Electron's embedded Node 24.22.3 and Chromium 156.0.8078.109
separately from the outer test runners. Other Desktop operating systems and
native main-process authority require their own qualification. The earlier
Electron/PostgreSQL management reference remains separate evidence, and a product
still owns its actual artifact, state and lifecycle integration.

## Calling, updating and observing results

`invoke` returns a tagged `returned`, `failed` or `refused` outcome. Capability
results remain the capability owner's type; invocation admission errors do not
become business-domain results. A failed authority read is distinguishable from
a failed provider call.
Returned and failed provider outcomes include their actual generation ID;
pre-admission refusals do not invent one.

The current pre-adoption `InvocationRefusal` vocabulary includes every refused
outcome, including `authority-unavailable`. That authority-failure branch still
requires its original `cause`; the other refusal branches do not fabricate one.
The older retained declarations contain an incomplete reason alias. Updating an
exhaustive caller to handle the existing authority-failure reason is the explicit
source migration; runtime invocation behavior has not changed. The
[current installed type consumer](../../tests/module/invocation-refusal-contract.ts)
and missing-cause rejection cover both sides of this correction.

| Invocation observation | What the caller may conclude |
| --- | --- |
| `returned` | The provider returned its value. Business success and domain refusal remain defined by the capability result. |
| `failed` | The provider failed after admission; it may already have performed an effect. This is not evidence that retry is safe. |
| `refused` | LMU did not enter this provider invocation. Handle the specific admission reason; do not infer a rollback of other work. |
| Caller stops waiting or times out | The invocation may still be running and retain native resources. Observation cancellation is not physical cancellation. |
| A registered child fails | Its actual work remains accounted for; the parent must explicitly interpret its tagged outcome. |

`UpdateRequest.attemptId` identifies a generation replacement, not a business
command's idempotency key. Do not automatically repeat a failed business command
against the new generation. Any retry, effect receipt or deduplication belongs
to the capability and its actual state/effect receiver. LMU adds no hidden retry
of provider behavior.

Returned values follow the capability's own data-ownership contract. They may be
ordinary owned data or borrowed data with a separate valid owner. The generic
`Result` type does not inspect or sanitize that object graph. Returning a raw
provider, resource or callback does not create a lease or extend generation
custody beyond invocation completion; a longer-lived handle needs an explicit
qualified ownership contract.

The same rule applies to arguments, including adoption-probe arguments: LMU
does not deep-copy or freeze the capability's value graph. Specify owned,
borrowed or snapshot semantics and permitted mutation across `await` in that
capability's contract. Capturing a generation preserves code affinity, not a
snapshot of arbitrary argument objects or shared business state.

`startUpdate` validates and reserves an attempt before candidate effects. A
matching replay returns the same handle. A changed payload, exhausted limit,
reused generation identity or closed runtime refuses before new acquisition.
An accepted attempt may subsequently report a planning or preparation failure;
it retains its original history slot and any actual custody it acquired.

Multiple candidates may prepare concurrently against the same baseline within
the selected limits. Conditional publication decides which transition can
commit. `startUpdate` promises neither FIFO nor latest-request-wins ordering,
automatic rebase or automatic retry. A losing attempt retains its original
result; replanning against a new head requires a new authorized attempt and a
fresh generation identity. Product-specific serialization or coalescing belongs
to the management owner and must preserve these original-attempt facts. See the
[existing concurrent-candidate control](../../tests/features/update-operation/budget.test.ts).

Use a handle's `firstPublication` for its first actual publication observation,
`inspect()` for current facts and `completion` for the original terminal
observation. `reconcile()` consults the authority for that same request;
it does not create a new attempt or repeat a protected effect. The completion
Promise can remain pending while publication is unknown or original work and
cleanup are pending. Caller-side `Promise.race` may abandon that caller's wait;
it does not release the operation or prove physical stop.

An already admitted invocation may request a compatible replacement through its
actual authorized Host owner. Return its original attempt handle or bounded
pending acknowledgement without awaiting its own retirement: `completion` can
require that initiating invocation and its descendants to settle. Waiting for
that completion from inside the retained invocation creates a circular wait.
A product agent's terminal handoff and provider continuation are distinct
contracts; see the [H1/H2 qualification plan](../plans/agent-handoff-qualification-plan.md).

The optional adoption probe supplies explicit call arguments and an
application-owned useful-result predicate. It invokes the expected generation
after committed publication. A later C cannot accidentally satisfy a probe for
B. An already superseded generation reports `superseded`, and a failed useful
probe does not silently roll back an authoritative transition.

The probe is a real capability invocation. Choose a read-only useful operation,
or explicitly qualify its authorization, effects and idempotency policy for
the arguments reused by this runtime. A probe exception or rejected useful
result does not prove that its effect was absent. Its observation neither
reverses the publication nor authorizes a replay of a business command.

Read the independent facts rather than one success flag:

| Observation | Meaning |
| --- | --- |
| `planning` / `preparation` | Whether candidate work was accepted and actually made ready |
| `firstPublication` | First actual normalized publication/lookup observation, or final no-publication decision, for this original attempt |
| `publication` | Original authority result, including unresolved outcome |
| `adoption` | Actual useful observation, failed probe, supersession or no requested probe |
| Candidate/predecessor lifetime | Actual admission, work, original cleanup, latest cleanup and retained custody |
| `holds` | Remaining preparation, publication uncertainty, actual authority calls, work, cleanup or reservation obligations |
| `settled` | The original logical operation observation is terminal; authority calls or cleanup debt may still remain |
| `RuntimeSnapshot.ownershipReleased` | Current closed-runtime ownership is discharged according to captured native reports, including actual authority calls and unregistered custody |

### Author decisions exercised by the installed examples

The [authoring workload](../../tests/module/authoring-contract-workload.ts)
runs inside the existing current-artifact packed consumer gate. It reuses the
native file owner and authority; it is a set of executable choices for an
integrator, not a second Host SDK to copy into a product.

| Decision before authoring many modules | Executable case and its useful observation |
| --- | --- |
| Give the result an explicit meaning and unit | `explicit-semantic-units` measures seven UTF-8 bytes for the multilingual sample; the same-shaped wrong implementation is rejected by the result oracle. Unsupported revision is refused before preparation or acquisition. |
| Choose one admitted business operation | `one-semantic-unit` keeps both bound steps on A while separate new calls use B. The capability captures the scalar input before awaiting; later caller mutation does not rewrite it. |
| Return independently owned data, or name the longer-lived owner | `detached-result-and-unleased-closure` keeps a useful DTO after A's actual descriptor closes. An escaped closure over A fails the native-owner check; returning it creates no lease. |
| Choose the boundary of consistency | `independent-domains-in-one-journey` combines retained primary A with fresh secondary B. Its useful result demonstrates independent domains, not a global version snapshot. |
| Bind publication to actual preparation dependencies | State-derived cache includes data revision. A current-view provider may omit that revision only because each invocation reads the current canonical view. The deliberately cached current-view variant is rejected by the freshness oracle. Schema and write-grant changes during preparation still reject B. |
| Define retry at the actual business receiver | `business-replay-after-lost-result` performs the effect before losing A's reply, then returns the original receipt on B for the same key/payload. Changed payload refuses, a new key creates a new effect, and revoked authority also refuses receipt access in this selected profile. |

The selected TEST write grant does not revoke its read-only projection.
The in-memory business receipt demonstrates synchronous receiver ownership;
it does not promise process-crash durability. Native descriptor observations
identify the actual device/inode as well as the descriptor number.

These cases complement the existing configuration, readiness, scoped-stream,
retained-state, capacity and recovery references. They use the ordinary public
entry after installation, and their reports are retained by `pnpm check`.
A useful negative control detects the intentionally invalid example; it is
not evidence that the library can infer arbitrary capability semantics.

### Observe publication without waiting for retirement

In the providing private 0.2.0 artifact, `handle.firstPublication` is a readonly
`Promise<PublicationState>` bound to that original attempt. It fulfills once
with the first normalized result actually returned by publication or an explicit
lookup through `reconcile()`. Expected refusal, uncertainty and failure outcomes
fulfill with the existing tagged union; they do not reject this Promise. A
publication/lookup throw, rejected Promise or invalid result follows the existing
normalization to `unknown`.

| First result | Meaning and next observation |
| --- | --- |
| `committed` | The original bound receipt committed. Observe current routing and useful behavior separately; a successor may already be current. |
| `rejected` | The original bound receipt rejected this transition. Preserve its reason and let the candidate owner finish cleanup. |
| `refused` | The authority definitely refused this exact request. Preserve its reason; this result has no receipt. |
| `unknown` | An actual response could not establish a terminal original result. Follow the owner's explicit recovery policy and inspect/reconcile this same handle. |
| `not-requested` | Planning or preparation definitively ended without publication. Read the original planning/preparation reason through `inspect()`; candidate cleanup may still be pending. |

Initial `not-requested` during preparation and the `unknown` assigned when a
request is sent do not fulfill the Promise. A pre-publication `reconcile()` that
performs no lookup is also not an observation. If preparation or a real publish
call remains pending and no explicit lookup answers, the Promise may remain
pending. It adds no deadline, polling, retry, lookup or close action.

An actually observed `unknown` fulfills immediately and stays unknown in that
first result even after reconciliation establishes commitment. Later knowledge
belongs to `inspect()` and the result of the explicit `reconcile()`. Matching
request replay returns the same handle, Promise and original result. Normalized
state/receipt fields retain their existing frozen-copy boundaries; opaque causes
retain their own ownership contract.

The [maintained 0.2 caller](../../tests/module/publication-contract.ts) awaits this
Promise and checks committed publication before it invokes useful B and releases
held A. It supplies one TEST wait callback to the shared ordinary scenario; the
new path uses the actual authority directly. The callback is not another public
LMU API. The retained 0.1 recipe uses its existing authority notification instead.
Neither route waits for `completion` before releasing A: that completion may
require A's original work and retirement.

Bind observations to domain and original attempt. A current head, a successful
B call and a committed original receipt are distinct facts: B can serve while
the acknowledgement is lost and the attempt remains `unknown`. Do not invent a
terminal result from a head observation, a polling deadline or a notification.
Inspect/reconcile the original attempt through its existing owner route. An
observer's failure does not cancel publication, release custody or permit a new
effect. Product progress transport must preserve that distinction, even when
it presents publication, useful behavior and draining as separate UI stages.
Publication observation does not promise useful adoption, old-work settlement,
cleanup success or the end of an actual publish/lookup call still using Host
infrastructure. There is no required UI, subscription API or transport. A product
can expose these separate facts through its existing progress boundary without
adding another current head or publication owner.

## Retirement, retries and shutdown

Closing new admission and draining existing work are separate. A retained
operation may continue through its own context after new admission closes. Old
work still uses current receiver checks before a protected write; stale or
revoked work must receive the receiver's explicit refusal.

Disposal targets the exact registration/resource instance. If B replaces a
registration, A's later disposer must preserve B and unrelated resources.
Retirement forgets callable and release references only when preparation and
publication obligations are discharged, actual work has ended and native cleanup
is complete. A cleanup debt consumes retention capacity and remains observable.

`UpdateHandle.retryCleanup()` retries eligible settled cleanup for its relevant
candidate or predecessor. `UpdateRuntime.retryCleanup()` also covers shutdown
debt on the initial generation when there was no update handle. Both are explicit
actions over the same actual owner; a pending or uncertain original native
cleanup cannot be replaced by a concurrent retry. Later success does not rewrite
the original update completion or original close result.

`close()` closes new runtime admission and returns the same original close
Promise on repeated calls. It retains in-flight preparation, unresolved
publication, actual authority response/lookup calls and actual work. Its `complete` result requires all tracked native
owners to report complete cleanup and release their custody. Physical correctness
belongs to each qualified native owner and its external witness. A terminal
incomplete result records cleanup debt or invalid owner evidence; it does not
permit discarding custody. Inspect the latest state and use the explicit
retry action where the native contract permits it.

`inspect().ownershipReleased` reports current ownership separately from that
immutable original close result. It remains false for held authority calls even
if their outcome is already known, and for unregistered or unproven native
custody even if the registered generation list is empty. Successful explicit
cleanup recovery can make it true without changing the first report. An
`authority` hold describes a publish response or lookup still in flight;
`publication` describes an unknown outcome. A logically completed update can
therefore retain an authority hold until its original transport finishes.

A concrete GM Host owns one runtime and exposes only its application invocation
capability. At the beginning of Host shutdown, seal LMU before closing the
Resources parent: parent abort listeners can otherwise reenter a fresh facade
before cleanup callbacks run. Already-admitted bound work remains valid. Keep
generation scopes and still-borrowed infrastructure outside an ancestor whose
abort would invalidate them. The owner's cleanup callback uses the actual fact:

```ts
const original = await runtime.close();
if (!runtime.inspect().ownershipReleased) {
  throw new Error("LMU still retains native ownership", { cause: original });
}
```

The existing Resources mechanism records that failed cleanup and performs an
explicit eligible retry later. Returning an incomplete close report from the
callback would falsely tell Resources that cleanup succeeded. This small glue
belongs to the concrete owner; LMU adds no second resource manager. Initial
preparation must already be owned before construction and transfer only on
successful runtime creation. See [ADR-0003](../decisions/0003-composed-runtime-ownership.md)
for the full failure and late-completion obligations.

Returning to old code is a new generation and new authorized transition against
current state and grants. It does not reuse an old generation ID, erase an
attempt, reverse already accepted effects or imply a data migration policy.

## Composing a complete replaceable capability with GM

The [composed reference](../../tests/qualification/composed-document/README.md)
shows the concrete ownership boundary. A real GM module owns one LMU runtime;
the provided `DocumentInvocation` fixes the complete application's command and
result union. Downstream modules receive that capability. The Host retains the
update and recovery controls. A generic descriptor cannot supply the missing
semantic identity of every possible application's operation.

GM constructs Document, the selected Format provider, Export and the independent
Summary feature as one closure. The entry captures that closure once for the
generation. A bound nested call uses its original generation; a later facade
call starts fresh admission. The already admitted operation may see changed
business data through its borrowed state port: provider coherence does not
establish a transaction or freeze state, grants or schema.

The reference selects a different actual factory set even when its GM plan
digest is unchanged. A composition digest identifies the plan, not executable
code. Its candidate catalog binds original imported factories to the measured
installed TEST artifacts. This is not signature verification or package
admission; the separate signed EF path owns those checked artifact facts.

The outer Host exists before acquisition and retains a cleanup/recovery handle
even if a dependent GM module refuses or construction never publishes its roots.
Initial compatibility is checked before preparation and again after asynchronous
preparation against current Host facts. Initial custody transfers only after
LMU construction succeeds. A failed or cancelled construction cannot leave its
native owner reachable only through the root that failed to publish.
The 0.5.2 source candidate reserves durable attachment settlement before
invoking Host callbacks, so
even synchronous shutdown reentry waits for the original preparation before
native cleanup. Shutdown during inert `open()` captures and closes that owner
without starting candidate evaluation.
This is a patch correction with no public API or persisted-schema migration.
Publication still requires the [existing exact-main release qualification](../how-to/publish-to-npm.md).

The separate 0.6 source candidate admits the optional Resources peer
`^0.2.2 || ^0.3.0`. The producer keeps its exact 0.2.2 development graph and
accepted GM 0.8 reference; it does not silently migrate that profile. The
installed compatibility gate uses exact public npm versions.

```sh
pnpm check:resources-peers /absolute/output
```

The command builds and packs the current producer. It refuses published LMU 0.5.2 with
Resources 0.3.0. It installs the candidate with Resources 0.2.2 and separately
with Core/Assembly 0.9.0 and Resources 0.3.0, retaining each registry lock and
integrity. Each successful Host has one Resources copy. The gate compiles its
installed declarations and executes the existing lifecycle cases. Only the new
peer Host compiles and executes the GM 0.9 fixture: its actual Resources 0.3 run
scope retains native custody through held work. The producer's GM 0.8 compiler
project does not claim that new profile.

`pnpm test` includes this gate, so missing public inputs or failed checks reject
the existing native qualification route. Each test entry point builds the
producer before packing. The standalone command accepts the optional output
directory shown above and preserves each run's locks, logs and receipt. This
compatibility check does not replace the complete native/client release gates.
The old GM 0.8/Resources 0.2 and new GM 0.9/Resources 0.3 profiles remain distinct;
arbitrary cross-pairs are not qualified by the dual peer range.

This optional adapter continues to use one Promise preparation owner. It adds
no constructor-stop channel, durable protocol or native Effect profile. Native
Effect remains a separately qualified integration, with its own Layer/Scope and
failure/finalization contract. The ordinary root remains independent of either
executor. These TEST checks do not establish all-platform or production adoption
of the new peer before its exact native qualification has completed.

The runtime owner itself is stable for the activation session. Replacing its
selected capability closure does not replace the coordinator. Finite attempt
history is retained to its explicit limit; exhausting it refuses a new update.
Creating another session or designing durable recovery remains the outer
owner's separate policy, with no implicit receipt eviction or renewal.

## Qualifying an actual authority integration

The optional `live-module-updates/testing` entry exports
`authorityContractCases(createFixture)`. Each named case returns an async `run`
function for the consumer's existing test runner. No runner, GM, Node or DOM
dependency enters this portable test surface; an isolated ES-only consumer can
import it without the optional Resources peer.

The factory supplies a fresh disposable integration of the actual authority,
two valid candidate descriptions, an independent read of the native routing
head, and controls for pending publication, lost acknowledgement and a changed
basis. The cases cover detached reads, canonical publication and replay,
full original-payload binding, stale head, stale basis, pending original
requests, recovery of a lost acknowledgement and immutable historical receipts.
They execute public port behavior rather than the coordinator's private oracle.

The basis control changes an actual owner condition while leaving the head and
fresh-candidate admissibility intact. For example, perform an authorized state
revision change while grants remain valid. Revoking permission would let an
unrelated refusal hide a missing basis check; the law therefore also requires
publication with the fresh basis to succeed. The native head observer must read
the real routing/effect owner, not return the expected candidate or call the
same authority reader under test.

A held publication returns unknown until its original operation can be settled;
a lost acknowledgement conceals only the response, not a fabricated commit.
`releasePublication` safely settles held originals even after an assertion fails
and is harmless when called again. `dispose` retains responsibility for real
native owners even if release failed. After a complete fixture is returned, the
suite always attempts both teardown steps and preserves original and cleanup
errors together when necessary. The factory owns setup until that return: if it
throws or rejects, it must release or retain recovery for every partially
acquired native owner. The suite cannot tear down a fixture it never received.
A named `AuthorityContractViolation` identifies a failed law; native setup and
teardown errors retain their original causes.

Run the cases against each independently wired actual Host. This suite does not
prove physical cleanup, effect policy, isolation, persistence, arbitrary
concurrency or product admission. Those remain native/application scenarios;
passing a simulated fixture is not qualification of its proposed real adapter.

### Opt-in bounded history in the native reference

The existing private PostgreSQL TEST owner has an opt-in HIST-2 profile for
bounded command history across quiescent same-head renewals. Its
[identity and policy helpers](../../tests/qualification/postgres-authority/history.ts),
[canonical SQL owner](../../tests/qualification/postgres-authority/schema.sql) and
[selected contract and acceptance](../reference/lmu-pre-adoption-foundation-implementation-plan.md)
belong to that reference. The ordinary package does not acquire a database,
new required Host port or a public production adapter.

The Host binds its existing opaque attempt, generation and acquisition
identities to an externally issued incarnation and a current history era.
Create a request once and retain its complete original tuple for retry.
Constructing a new current-era request is a new operation. A logical generation,
a physical acquisition, the LMU package version and the business receiver's
idempotency key remain separate identities.

A known durable seal stops fresh admission while earlier accepted work can
settle. The Host joins actual invocations, preparation, authority calls and
native cleanup before the original rollover commits. The successor reconstructs
the same logical head with a fresh physical acquisition and serves only after
readiness. This transition can pause its domain; an independent sibling remains
useful within its actual shared-resource limits. A cleanup report, timeout or
process exit is never silently substituted for proof of disposal of arbitrary
external custody.

Originals remain replayable until the explicit retention cutoff. The promised
minimum retention window starts after terminal era closure, including late
settlement. After cutoff, the Host observation is `expired` and the ordinary
receipt lookup remains `unknown`; neither says an earlier business effect was
undone. Physical deletion follows the durable cutoff, and the retained rows
remain charged until deletion is confirmed. Live cold-installation/reconstruction
facts outlive their birth era; an already admitted generation cannot become
unused when its command receipt is deleted.

Admission accounts for records, conservative serialized metadata bytes and
closed eras, with separate working-view limits. Accepted work reserves its
terminal growth. Ordinary requests and management controls cannot consume the
checkpoint/bootstrap floor; seal transfers that reservation once. If the
promised window is still open at capacity, fresh admission receives backpressure.
The short TTL and small capacities in the cases are accelerated TEST values,
not production defaults or claims about PostgreSQL disk/WAL/RSS usage.

This profile explicitly refuses `history + processCohort` before startup.
In-place backup rollback detection and a production restore/fencing procedure
remain the outer owner's responsibility; the SQL store cannot independently
prove that its own old snapshot was restored. Controlled pure-document crashes,
metadata-only restart and known released-resource restart have distinct evidence.
The [native cases](../../tests/module/postgres-history-native-cases.ts) and
[SQL/control cases](../../tests/module/postgres-history-cases.ts) exercise these
boundaries through the existing combined `pnpm check` campaign and its documented
native prerequisites. The owning plan records which exact source has executed;
a new source row or this reference text alone is not a PASS.

## Diagnosing and recovering an operation

Keep the original `UpdateHandle`, its request, first publication observation and
`completion` alongside current
`handle.inspect()` and `runtime.inspect()` observations. Use the actual
[update discriminants](../../src/features/update-operation/application/models.ts)
and [generation cleanup fields](../../src/features/update-operation/application/ports/lifetime.ts)
in the application's existing diagnostics. A displayed current head, an installed
package and a successful useful call answer different questions from the original
publication receipt. An observation does not authorize an effect or recovery action.

In the table, `u` means `handle.inspect()`, `r` means `runtime.inspect()`, and `g`
means the affected `candidateLifetime`, `predecessorLifetime` or entry in
`r.generations`. Also inspect `u.unregisteredCleanup` when preparation acquired
custody that could not be registered. Its absence does not fabricate a successful
cleanup report.

| Observed public facts | Action and completion evidence |
| --- | --- |
| `u.publication.status === "unknown"`; `u.holds` includes `publication` or `authority` | Retain the same handle/request. When the authority can answer, call `await handle.reconcile()` for that original attempt. Keep candidate and predecessor custody until the original outcome and actual authority calls settle. A different current head or timeout does not prove that the original request cannot commit. |
| `u.publication.status === "rejected"` | Preserve `u.publication.receipt`, including its `request`, `previousHead` and `reason`. Let the losing candidate's owner finish cleanup. If an update is still wanted, read current owner conditions and prepare a new authorized attempt and generation; never edit the rejected request or replay its ID with a changed payload. |
| `u.publication.status === "refused"` | Preserve the original request and `u.publication.reason`; this state has no receipt field. A conforming authority has definitely refused that request. Complete its candidate cleanup before relying on released capacity. A later update needs its own authorized transition. Missing receipts and pending requests belong to `unknown`. |
| `u.publication.status === "committed"`, but `u.adoption.status` is `failed` or `superseded` | Keep publication and adoption as separate facts. Inspect `adoption.cause` for `failed`, or the actual later head for `superseded`; demonstrate useful behavior of the currently allowed generation. A later successful call does not rewrite the original probe. Returning to earlier application code is a new transition against current state and grants. |
| `g.pendingWork > 0` or `u.holds` includes `work` | Await the original accepted calls and registered descendants. Keep new B admission separate from A's settlement. Cancellation or an abandoned observer does not prove that A stopped; the execution owner handles noncooperative work within its selected profile. |
| `g.cleanup.latest.status === "pending"`, or `failed` with `retryable === false` | Observe the original native flight. Preserve malformed/abandoned-report evidence and its real owner; do not start a second cleanup or forget custody. Repairing an adapter or observing external release is not permission to rewrite its original report. |
| `g.cleanup.latest.status === "settled"` with an incomplete `report`, or `failed` with `retryable === true` | After actual settlement, use `await handle.retryCleanup()` for its candidate/predecessor, or `await runtime.retryCleanup()` for runtime-owned debt, including the initial generation. Check `cleanup.latest`, `retryCount` and the native witness. Keep `cleanup.original` and the first completion unchanged. |
| `close()` is pending, or its original result has `complete === false` | Keep the runtime owner reachable; inspect `r.attempts`, their `holds`, registered generations and unregistered cleanup. Wait for actual work/authority settlement and retry only eligible cleanup. After recovery, `runtime.inspect().ownershipReleased` must be true before the parent reports successful cleanup; repeated `close()` still returns the original Promise/result. |
| Construction throws, or `u.preparation.status === "failed"` | Before successful construction, the caller still owns the initial lifetime. After preparation begins, inspect `preparation.cause`, the captured candidate owner and any `unregisteredCleanup`; close/recover that original owner, including late acquisitions. Keep the recovery handle outside any graph root whose construction may fail. |

Admission limits identify which obligation to examine; they are not instructions
to delete retained records:

| Refusal and configured limit | Inspect and resolve |
| --- | --- |
| `startUpdate`: `attempt-capacity`; `maxAttempts` | Original history in `r.attempts`, including failed attempts. Existing matching replays remain available. History has no eviction/reset action; a later session needs the outer owner's completed shutdown/recovery policy. |
| `startUpdate`: `candidate-capacity`; `maxCandidates` | `r.candidates`, pending preparation, unknown publication and failed-candidate cleanup. Finish the actual obligations or perform an eligible cleanup retry. |
| `startUpdate`: `retention-capacity`; `maxRetainedPredecessors` | `r.retainedPredecessors`, `r.reservedPredecessors`, predecessor work and cleanup debt. A reservation and a physically retained generation are distinct facts. |
| `invoke`: `work-capacity`; `maxActiveWork` | `pendingWork` across all generations, including registered descendants. Capacity returns after actual work settlement. |

The authority may also have its own receipt capacity and reason string. That
policy is separate from LMU's `StartRefusal` union; the native reference uses
`receipt-capacity` and preserves pending requests and historical receipts. Raising
limits requires consumer workload evidence. Starting another runtime over the
same live authority does not free obligations or create a valid renewed session.

### Executable runbook checks

Use these existing scenarios to qualify the relevant action; they observe
behavior rather than checking whether documentation contains a keyword:

- [Complete operation cases](../../tests/features/update-operation/operation.test.ts)
  cover lost acknowledgement, a pending original request, changed owner basis,
  B superseded by C and immutable original cleanup debt after retry.
- [Native Node/Chromium Host cases](../../tests/module/host-cases.ts), executed by
  [the packed campaign](../../tests/module/operation-e2e.test.ts), cover
  `lost-publication`, `late-publication`, `racing-updates`, `cleanup-debt`,
  `receipt-capacity`, `pending-receipt-capacity` and `attempt-capacity` with real
  routing/resource owners. The receipt-capacity cases directly exercise the
  authority's definite refusal and preservation of original history.
- [Budget cases](../../tests/features/update-operation/budget.test.ts) cover all
  four LMU limits. `sixteen held operations saturate the domain across a live
  generation change` demonstrates committed B with failed adoption, followed by
  useful B when work capacity becomes available; the failure is not rollback.
- [Invocation cleanup cases](../../tests/features/update-operation/invocation.test.ts)
  distinguish an abandon-only native observation from an actually rejected
  cleanup flight. Only the latter authorizes a separate retry.
- [Ownership cases](../../tests/features/update-operation/ownership.test.ts) and
  [initial recovery cases](../../tests/features/update-operation/recovery.test.ts)
  preserve incomplete original close results while current ownership becomes
  released, including unregistered native listener custody and caller-owned
  initial construction failure.
- [Actual authority-flight overlap](../../tests/module/owned-runtime-authority-discriminator.test.ts)
  keeps a borrowed native FD while a publish reply or lookup remains active,
  even after the original terminal receipt is known.

For browser or renderer recovery, use the
[browser authority contract](#browser-local-durable-authority) and its exact
native receipts in plan section 15. PostgreSQL/process incidents follow the
[selected profile](#selected-single-host-postgresql-authority); the earlier
[native document management reference](../../tests/qualification/desktop-document/README.md)
retains its own separate PostgreSQL/IPC lifecycle.
The ordinary in-process tutorial does not add durable recovery. Capture the
exact installed artifact/lock, runtime/profile, domain and attempt IDs, original
request/result, current snapshot, owner and attempted action in the consumer's
existing support record. Redact opaque basis, capability inputs and user data
according to their owner's policy; diagnostics are not a second authority store.

## Support and independent consumer upgrades

The supported unit is an exact artifact with its accepted contracts, optional
peers and executed Host/runtime profile. The 0.4.0 PostgreSQL entry and 0.5.0
browser entry have separate providing-version and qualification records;
published availability is established by the corresponding
[release receipt](../status.md). The
[retained 0.2 archive and original receipts](../../tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/README.md)
preserve immutable historical install inputs, and the
[qualification matrix](../research/foundation-qualification-matrix.md) records
source-bound behavior. The package version alone does not identify its
bytes. The supported Node ranges are `>=24.22.3 <25 || >=26.12.1 <27` under
[ADR-0011](../decisions/0011-supported-node-ranges.md). The full native campaign,
including `/postgres`, runs on exactly **24.22.3** and **26.12.1**; Electron
keeps its own embedded runtime. A newer toolchain alone does not qualify another
profile.

The [legacy 0.1 archive](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md)
and its original receipts stay unchanged for independent consumer compatibility.
The installed gate qualifies the retained 0.2 artifact with the shared ordinary,
direct-publication and public testing consumers; it preserves the existing
fresh-versus-legacy dependency-pin proof without adding another application or
duplicating native workload campaigns for the retained artifact label.

The same installed gate also replays the unchanged historical **root/publication
caller** from the sealed 0.2 reader packet against its original 0.2 artifact and
the freshly built library. It checks strict ES-only declarations and both native
TypeScript and newly compiled execution against the original useful output.
Genuine retained 0.1 must reject precisely the caller's `firstPublication` access;
its supported ordinary caller still passes. This bounded source/behavior guard
does not freeze every historical caller, the testing-law census or previously
emitted JavaScript. Keep the baseline immutable; an intentional support change
requires an explicit reviewed policy rather than silently rewriting old callers.
The [DX/compatibility plan](../reference/lmu-dx-and-compatibility-implementation-plan.md)
owns the detailed implementation and delivery record.

### Private 0.3 migration and change log

The private 0.3 source cohort deliberately corrects the public refusal vocabulary
before broad adoption. `InvocationRefusal` now includes `authority-unavailable`,
which already existed in `InvocationOutcome`. The authority-failure outcome
continues to require `cause`. This makes a complete reason handler expressible
with the exported alias without weakening the discriminated outcome.

When upgrading an exact consumer pin:

1. Add `authority-unavailable` to an exhaustive `InvocationRefusal` switch or
   reason map. Read `cause` only after narrowing the actual refused outcome to
   that reason; do not manufacture a cause for the other refusals.
2. Compile the consumer and its Host ports against the installed 0.3 declarations.
   Use the current [positive reason consumer](../../tests/module/invocation-refusal-contract.ts)
   and the [missing-cause rejection](../../tests/module/contract-variance-cases.ts)
   as the focused type-contract examples.
3. Preserve the consumer's old archive/lock and select the new qualified artifact
   by its actual integrity, not the source version alone. Run its useful update
   and authority/cleanup checks through its existing dependency-upgrade route.

The change log for this cohort also adds the
[installed authoring scenarios](#author-decisions-exercised-by-the-installed-examples)
and the emitted-JavaScript compatibility guard. Existing 0.1 and 0.2 archives
and their original evidence remain immutable. The tutorial still names the
retained 0.2 delivery; this source-version change does not silently replace
its archive or claim a public registry release.

The [emitted baseline](../../tests/module/fixtures/lmu/emitted-consumer-20261212.json)
was generated on 12 December 2026 by TypeScript 7.0.2 from the sealed
root/publication TS caller against the genuine retained 0.2 installation.
[Capture run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48997701252)
used source `78cc5cb4dcbb8acb50e1f3a5db4d68f1d45cb72d`; Node 24.22.3 and
26.12.1 emitted identical caller JS bytes. This is the first newly captured
baseline, not JavaScript preserved by the original historical delivery.
Its producer/compiler/configuration/source/archive hashes accompany the bytes.

The installed gate executes those unchanged JS bytes directly against retained
0.2 and the fresh artifact, without recompiling that baseline. Missing or changed
baseline bytes fail. The separate historical TS/declaration guard and retained
0.1 negative-property check remain in place; no all-version compatibility or
permanent testing-law census is inferred from this one caller.

### Install and exercise the retained private 0.3 archive

Use Node 24.22.3 or 26.12.1 and a fresh directory outside the LMU checkout.
The library archive and the four maintained consumer files below are fixed to
the same qualified source commit. A separate retention commit supplies the
original archive over HTTPS; package version alone does not identify its bytes.

Create the consumer, verify the archive, and relink each example's one public
import to the installed package:

```sh
mkdir lmu-private-0.3-reader
cd lmu-private-0.3-reader
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

const input = {
  "sourceCommit": "90b43f060f8c1d6ff92947577202f9eb2db27771",
  "retentionCommit": "06c1a44ca36638a49e327188693ef32bf227f4bf",
  "version": "0.3.0",
  "archiveSha256": "b2f174322d352b764a44681f1b1a4b5feac2b7ecf6b2c31d0e4d0f9199d54f91",
  "archiveIntegrity": "sha512-WZJwjU7YyY/+MHaq6ai/K8cOGmiuWZKwpZx0j6f1OOMlNVyS3h5VIrom1HdchMWoQK3IvDCKt6ulfWb8HYyb0A==",
  "archiveBytes": 32773
};
assert.ok(["24.22.3", "26.12.1"].includes(process.versions.node));
const base = "https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/";
const filename = "live-module-updates-" + input.version + ".tgz";
const archivePath = "tests/module/fixtures/lmu/" + input.sourceCommit + "/" + filename;
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  assert.ok(response.ok, "download " + response.status + " " + url);
  return Buffer.from(await response.arrayBuffer());
}
const archive = await download(base + input.retentionCommit + "/" + archivePath);
assert.equal(archive.length, input.archiveBytes);
assert.equal(sha256(archive), input.archiveSha256);
assert.equal("sha512-" + createHash("sha512").update(archive).digest("base64"), input.archiveIntegrity);
await mkdir("vendor");
await writeFile("vendor/" + filename, archive, { flag: "wx" });
const sources = [];
for (const [filename, originalEntry, installedEntry] of [
  ["consumer-contract.ts", "../../src/index.ts", "live-module-updates"],
  ["consumer-authority.ts", "../../src/index.ts", "live-module-updates"],
  ["consumer-testing.ts", "../../src/testing.ts", "live-module-updates/testing"],
  ["publication-contract.ts", "../../src/index.ts", "live-module-updates"],
]) {
  const url = base + input.sourceCommit + "/tests/module/" + filename;
  const original = await download(url), text = original.toString("utf8");
  assert.equal(text.split(originalEntry).length, 2, "one deliberate public entry: " + filename);
  const rewritten = Buffer.from(text.replace(originalEntry, installedEntry));
  await writeFile(filename, rewritten, { flag: "wx" });
  sources.push({ filename, url, originalEntry, installedEntry, replacements: 1,
    originalBytes: original.length, originalSha256: sha256(original),
    rewrittenBytes: rewritten.length, rewrittenSha256: sha256(rewritten) });
}
await writeFile("package.json", JSON.stringify({ name: "lmu-private-foundation-reader", private: true, type: "module",
  dependencies: { "live-module-updates": "file:vendor/" + filename } }, null, 2) + "\n", { flag: "wx" });
await writeFile("inputs.json", JSON.stringify(input, null, 2) + "\n", { flag: "wx" });
await writeFile("source-rewrites.json", JSON.stringify(sources, null, 2) + "\n", { flag: "wx" });
JS
npm install --ignore-scripts --no-audit --no-fund
```

Verify the installed identity and ordinary dependency graph:

```sh
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { lstat, readFile } from "node:fs/promises";
const input = JSON.parse(await readFile("inputs.json", "utf8"));
const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
assert.equal((await lstat("node_modules/live-module-updates")).isDirectory(), true);
const installed = JSON.parse(await readFile("node_modules/live-module-updates/package.json", "utf8"));
assert.equal(installed.name, "live-module-updates");
assert.equal(installed.version, input.version);
assert.deepEqual(Object.keys(lock.packages).toSorted(), ["", "node_modules/live-module-updates"]);
assert.equal(lock.packages["node_modules/live-module-updates"].version, input.version);
assert.equal(lock.packages["node_modules/live-module-updates"].integrity, input.archiveIntegrity);
console.log(JSON.stringify({ version: installed.version, integrity: lock.packages["node_modules/live-module-updates"].integrity }));
JS
```

Run the maintained useful replacement and the package's existing eight
authority laws. These are the same native Node programs used by the published
reader qualification:

```sh
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { runPublicationConsumer } from "./publication-contract.ts";
const result = await runPublicationConsumer();
assert.deepEqual(result, { value: 42, next: 63, retained: 42, nestedGeneration: "A", successor: 84,
  exactOwnerBinding: true, incompatibleBeforeEvaluation: true, refusedAfterClose: true,
  releases: 3, initialFailureReleases: 1, publicationRefusalRecovered: true });
console.log(JSON.stringify(result, null, 2));
JS
node --input-type=module <<'JS'
import assert from "node:assert/strict";
import { runTestingConsumer } from "./consumer-testing.ts";
const result = await runTestingConsumer();
assert.equal(result.passed, 8);
assert.equal(result.disposed, 8);
assert.equal(result.acquisitionFailurePreserved, true);
console.log(JSON.stringify(result, null, 2));
JS
```

The useful result observes B before releasing A, preserves the original A
operation, performs a second replacement, and closes each original owner.
The authority result must report eight passed and eight disposed fixtures.
The memory example exercises the public law runner; a project's actual Host
still supplies its own authority fixture and native observations as described
in [authority qualification](#qualifying-an-actual-authority-integration).

Keep `vendor/`, the four consumer files, `inputs.json`, `source-rewrites.json`,
`package.json` and `package-lock.json` together. Reinstall this exact consumer
with `npm ci --ignore-scripts --no-audit --no-fund`. The original producer and
published-reader receipts retain their source hashes, lock and command output;
this private immutable delivery does not imply an npm registry release or a
human adoption trial. The historical 0.2 tutorial and its evidence remain unchanged.

Original [producer provenance](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/provenance.json), resulting-main reader receipts for [Node 24.22.3](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/published-reader/06c1a44ca36638a49e327188693ef32bf227f4bf/node-24.22.3/reader.json) and [Node 26.12.1](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/published-reader/06c1a44ca36638a49e327188693ef32bf227f4bf/node-26.12.1/reader.json), and the [original-file retention mapping](../../tests/module/fixtures/lmu/90b43f060f8c1d6ff92947577202f9eb2db27771/published-reader/06c1a44ca36638a49e327188693ef32bf227f4bf/retention.json) record the exact executed inputs and outputs.


### Pre-adoption contract changes

Owner direction, 2026-12-12: LMU and its modules are not yet broadly adopted.
Reviewed breaking changes are permitted now when they remove a demonstrated
contract defect or materially simplify long-term use. Audit the ordinary root,
Host-implemented ports, optional exports and real lifetime/state semantics before
choosing the first stable baseline. Preserving the present private 0.2 shape is
not an independent requirement for that selected pre-adoption change.

Every selected break names the old and new behavior, affected current source
consumers, migration or definite unsupported-profile result, and useful positive
and rejecting acceptance. Update maintained source consumers in the same scoped
increment. Keep historical archives, frozen callers and their original evidence
unchanged; an intentional support change updates the reviewed qualification
policy instead of rewriting history or weakening a check without a replacement.

Compatibility is role-sensitive. A new required Host callback, a new member of
a documented closed outcome union, or a changed ownership/settlement obligation
can break a consumer despite looking additive. An optional input is compatible
only when omission preserves the old behavior and new values do not silently
require an old implementer to perform a new obligation. Required new behavior
needs explicit support, a new contract revision or a definite refusal before
effects. Package API compatibility, capability semantic revision and the exact
artifact/config/generation binding remain different contracts.

Select owned data or an explicitly qualified borrowed/scoped result; neither an
escaped callback nor an observer timeout changes actual generation custody.
Keep one canonical business-state/effect owner and a declared policy for
previously admitted mutations after cutover. Retained computation does not
itself grant a stale write. Reuse the existing Host, installed-consumer and
native qualification routes; add only scenarios that discriminate an actual
missing contract property. The ordinary root does not acquire a registry,
permission store, generic lease service or product supervisor from this policy.

After the selected contract audit and implementation, record the stable support
line and its exact tested consumer/runtime boundaries before broad external
adoption. Permission to change the private contract is not a claim that a
stable public package has already been published.

| Consumer surface | Maintenance boundary |
| --- | --- |
| `live-module-updates` | Portable runtime contracts. Keep ordinary installed consumers independent of GM/EF and organization tooling in their runtime closure. |
| `live-module-updates/resources` | Optional adapter to the selected public Resources peer. Qualify its actual version and native ownership; changing this peer must preserve ordinary root use without it. |
| `live-module-updates/testing` | Development-time authority laws for each real adapter. Passing them does not add persistence, effect authorization or physical-cleanup guarantees. |
| `live-module-updates/postgres` | Provided by 0.4.0. Preserve the selected Linux/PostgreSQL profile, matched optional MikroORM peers and durable record compatibility. |
| `live-module-updates/browser` | Provided by 0.5.0. Preserve the selected browser/renderer profile, stable origin and partition, explicit storage policy and absence of Node/ORM dependencies. |

Use a consumer-owned dependency PR to upgrade LMU itself:

1. Record the old immutable archive URL/path, integrity, lock and accepted
   profile. Select the new immutable input and read its actual contract changes.
2. Install in that consumer without producer source aliases. Compile its public
   entries and run its authority laws, useful replacement and applicable native
   recovery/cleanup cases against the installed bytes.
3. Preserve original failures and both pins in the PR evidence. Verify the
   reviewed commit and resulting consumer main through its normal delivery gates.
4. Replace the stable coordinator through that application's existing outer
   handoff or controlled restart. Application generation A → B within a running
   coordinator is a different operation. Do not transfer live handles or
   unresolved custody to a newly constructed runtime by inference.
5. Leave other consumers' locks, state, authority and lifecycle unchanged. Each
   owner accepts its own upgrade; there is no fleet transaction or synchronized
   release requirement. Dependency rollback also follows that consumer's outer
   lifecycle and data-compatibility policy.

An implementation fix preserves the accepted public contract and adds a
meaningful reproducer plus affected regression checks. A contract change,
optional-peer change or new runtime guarantee must state the changed boundary
and required consumer qualification before adoption. Do not treat a private
`0.x` package as a promise of stable public SPI or invent an LTS period. The
installed gate compiles the shared ordinary scenario against genuine 0.1 and
0.2 declarations, checks direct `firstPublication` use only on the providing
artifact, and requires a specific missing-property diagnostic on 0.1. Do not
add declaration shims or infer the new field from a version label alone.

LMU maintainers own the operation and its shipped optional adapter. Consumers
own their authority, state/effects, limits, loader and deployment. GM, EF,
Resources and artifact producers retain their own mechanisms. Report a defect
with the smallest useful reproduction, actual source/archive/lock/runtime,
expected and observed public facts, original failure and remaining native owner;
route it to the responsible component without cloning its implementation.

Retained archives, provenance and historical reports stay immutable. A corrected
delivery gets a new artifact identity and its own evidence. Any future support
withdrawal names the affected input/profile, replacement or migration path,
known limitations and responsible owner in the existing release/consumer record
before adopters change their pins. Keep historical bytes and evidence available;
retention establishes reproducibility, not an indefinite maintenance promise.

## Further adoption work

Use the [phase plan](../plans/first-operation-implementation-plan.md) for the
remaining artifact/profile gates and the [source ownership guide](source-ownership.md)
before extending the implementation. The EF join adapts verified artifact facts
to these existing ports; it must not introduce another update coordinator.
Managed Docs, registration, remote enforcement and public publication retain
their separate [bootstrap status](../../BOOTSTRAP.md). Real product adoption
selects its actual state authority, loader, workload and limits and runs the
corresponding qualification before claiming a stronger profile.
