---
id: docs.tutorial.first-live-update
type: tutorial
status: active
owner: live-module-updates/maintainers
summary: Run a single-process TEST update with the published ordinary LMU entry.
---

# Your first installed live update

In a new synthetic project, install the published package, provide a small
in-memory authority, and observe A(21) = 42, a refused incompatible candidate,
and B(21) = 63 after an update. The example uses Promises and one runtime
owner. It needs no GM, Effect, database, browser, or external resource. A Host
using native `@get-modular/effect` must select that ownership model explicitly;
this example does not qualify it.

**Scope:** this authority is a teaching TEST in one process. Its state and
receipts disappear on exit, its history is unbounded, and it provides neither
cross-process coordination nor effect authorization. It is not durable or a
production adapter. The simulated pause and lost acknowledgement exercise the
public authority laws; no network transport is involved. For a real Host, use
the [authority obligations](../architecture/cooperative-operation-usage.md#the-three-host-ports)
and select an appropriate qualified adapter. The [0.2.0 archive tutorial](https://github.com/agent-teams-ai/live-module-updates/blob/afcb2273e6ab8bf9ae3b7ac716b7c65e9d85a252/docs/tutorials/first-live-update.md)
remains historical evidence with its original pinned inputs.

## Choose the work you actually own

If an existing Host owns the domain, implement its typed capability and reuse
its coordinator and authority. If building the first Host, use this TEST to
learn the ports, then implement and qualify the authority for the actual state
and resources. A separate activation domain needs its own authority, initial
owner and limits; never start two coordinators over one live authority.

## Create the project

Use Node `>=24.22.3 <25` or `>=26.12.1 <27` and npm. In a POSIX shell,
from the parent of a new empty directory:

```sh
mkdir lmu-first-update
cd lmu-first-update
npm init -y
npm pkg set type=module
npm install --save-exact live-module-updates@0.6.0
npm install --save-dev --save-exact typescript@7.0.2
```

Keep `package-lock.json` and use `npm ci` for subsequent installations. The
0.6.0 package archive integrity is
`sha512-8QmFeimPNSEwrHrfwMbZJfdOEyNUyMfxQUvkFT4D7Ufz/SPmK+XSKUgAuWMUK9lvMuxoqDAbvAPt7qng+SyBQQ==`;
check the `node_modules/live-module-updates` entry in the lock. Optional peers
are not required by this ordinary entry. The package version and lock are
separate from this example's source.

## Create the authority

From `lmu-first-update`, create `authority.ts` with the following code. It is
the sole owner of its head, original requests and receipts. The synchronous
conditional section contains no candidate callbacks.

```ts
import type { UpdateAuthority, PublicationRequest, PublicationReceipt, CandidateDescription } from 'live-module-updates';

// TEST only: one synchronous owner, one process, no persistence or external effects.
export function createMemoryAuthority(domainId: string) {
  let head = { generationId: 'A', revision: '0' };
  let epoch = 0;
  let pause = false;
  let lose = false;
  const receipts = new Map<string, PublicationReceipt>();
  const pending = new Map<string, PublicationRequest>();
  const used = new Set(['A']);
  const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
  const identity = (r: PublicationRequest) => JSON.stringify([r.domainId, r.attemptId, r.basis,
    r.expectedHead.generationId, r.expectedHead.revision, r.candidate.generationId, r.candidate.closureId,
    r.candidate.contract.id, r.candidate.contract.revision, r.candidate.profile]);
  const commit = (r: PublicationRequest): PublicationReceipt => {
    const before = { ...head };
    const valid = r.domainId === domainId && r.basis === String(epoch) &&
      r.expectedHead.generationId === head.generationId && r.expectedHead.revision === head.revision &&
      !used.has(r.candidate.generationId);
    let receipt: PublicationReceipt;
    if (valid) {
      head = { generationId: r.candidate.generationId, revision: String(Number(head.revision) + 1) };
      used.add(head.generationId);
      receipt = { status: 'committed', request: clone(r), previousHead: before, head: { ...head } };
    } else {
      receipt = { status: 'rejected', request: clone(r), previousHead: before, reason: 'conditions-changed' };
    }
    receipts.set(r.attemptId, receipt);
    return clone(receipt);
  };
  const authority: UpdateAuthority = {
    read: () => ({ domainId, head: { ...head }, basis: String(epoch) }),
    publish: input => {
      const r = clone(input);
      const old = receipts.get(r.attemptId);
      const waiting = pending.get(r.attemptId);
      if (old) return identity(old.request) === identity(r) ? clone(old) : { status: 'refused', request: r, reason: 'attempt-mismatch' };
      if (waiting) return identity(waiting) === identity(r) ? { status: 'unknown' } : { status: 'refused', request: r, reason: 'attempt-mismatch' };
      if (pause) { pending.set(r.attemptId, r); return { status: 'unknown' }; }
      const result = commit(r);
      if (lose) { lose = false; return { status: 'unknown' }; }
      return result;
    },
    lookup: r => {
      const receipt = receipts.get(r.attemptId);
      return receipt && identity(receipt.request) === identity(r) ? { status: 'known', receipt: clone(receipt) } : { status: 'unknown' };
    },
  };
  return { authority, observeHead: () => ({ ...head }), invalidateBasis: () => { epoch++; },
    holdPublication: () => { pause = true; }, loseAcknowledgement: () => { lose = true; },
    releasePublication: () => { pause = false; for (const [id, r] of pending) { pending.delete(id); commit(r); } },
    dispose: () => { pending.clear(); receipts.clear(); } };
}
export const candidate = (generationId: string): CandidateDescription => ({ generationId,
  closureId: `multiply/${generationId}`, contract: { id: 'multiply', revision: '1' }, profile: 'cooperative-operation-v1' });
```

## Run a useful update

Create `example.ts` in the same directory:

```ts
import { createUpdateRuntime } from 'live-module-updates';
import { candidate, createMemoryAuthority } from './authority.ts';

const memory = createMemoryAuthority('tutorial');
const runtime = createUpdateRuntime<readonly [number], number>({
  domainId: 'tutorial', authority: memory.authority,
  initial: { candidate: candidate('A'), invoke: (_ctx, n) => 2 * n,
    release: async () => ({ complete: true, settled: true, debts: [] }) },
  compatibility: { check: ({ candidate: c }) => c.contract.id === 'multiply' && c.contract.revision === '1'
    ? { status: 'compatible' } : { status: 'refused', reason: 'unsupported-contract' } },
  preparation: { open: () => ({ prepare: () => ({ invoke: (_ctx, n) => 3 * n }),
    close: async () => ({ complete: true, settled: true, debts: [] }) }) },
  limits: { maxAttempts: 4, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
});
class IncompleteCloseError extends Error {
  readonly runtimeOwner: typeof runtime;
  readonly authorityOwner: typeof memory;
  readonly closeOutcome:
    | { readonly status: 'failed'; readonly error: unknown }
    | { readonly status: 'incomplete'; readonly result: Awaited<ReturnType<typeof runtime.close>> }
    | { readonly status: 'inspection-failed'; readonly result: Awaited<ReturnType<typeof runtime.close>>; readonly error: unknown };
  constructor(runtimeOwner: typeof runtime, authorityOwner: typeof memory,
    closeOutcome: IncompleteCloseError['closeOutcome'], cause: unknown) {
    super('runtime close incomplete; retain both owners for recovery', { cause });
    this.runtimeOwner = runtimeOwner;
    this.authorityOwner = authorityOwner;
    this.closeOutcome = closeOutcome;
  }
}
let operationError: unknown;
try {
  const before = await runtime.invoke(21);
  if (before.status !== 'returned' || before.value !== 42) throw new Error('A did not return 42');
  const bad = runtime.startUpdate({ attemptId: 'bad', candidate: { ...candidate('X'), contract: { id: 'multiply', revision: '2' } } });
  if (bad.status === 'refused') throw new Error('bad request was not admitted for checking');
  const rejection = await bad.handle.completion;
  if (rejection.planning.status !== 'refused' || rejection.preparation.status !== 'not-started') throw new Error('incompatible candidate was not refused before preparation');
  const update = runtime.startUpdate({ attemptId: 'to-B', candidate: candidate('B') });
  if (update.status === 'refused') throw new Error(`update refused: ${update.reason}`);
  const outcome = await update.handle.completion;
  if (outcome.publication.status !== 'committed') throw new Error('publication did not commit');
  const after = await runtime.invoke(21);
  if (after.status !== 'returned' || after.value !== 63) throw new Error('B did not return 63');
  console.log(JSON.stringify({ A: before.value, incompatible: rejection.planning.status, B: after.value }));
} catch (error) {
  operationError = error;
  throw error;
} finally {
  let closed: Awaited<ReturnType<typeof runtime.close>>;
  try {
    closed = await runtime.close();
  } catch (error) {
    throw new IncompleteCloseError(runtime, memory, { status: 'failed', error }, operationError);
  }
  let ownershipReleased: boolean;
  try {
    ownershipReleased = runtime.inspect().ownershipReleased;
  } catch (error) {
    throw new IncompleteCloseError(runtime, memory, { status: 'inspection-failed', result: closed, error }, operationError);
  }
  if (!closed.complete || !ownershipReleased) {
    throw new IncompleteCloseError(runtime, memory, { status: 'incomplete', result: closed }, operationError);
  }
  memory.dispose();
}
```

Create `laws.ts` in the same directory to exercise the public contract kit with
fresh TEST owners:

```ts
import { authorityContractCases } from 'live-module-updates/testing';
import { createMemoryAuthority, candidate } from './authority.ts';
const laws = authorityContractCases(name => ({ ...createMemoryAuthority(name), candidate: candidate('B'), successor: candidate('C') }));
for (const law of laws) await law.run();
console.log(`Passed ${laws.length} authority laws`);
```

Run the strict typecheck and examples from `lmu-first-update`:

```sh
./node_modules/.bin/tsc --noEmit --strict --target es2024 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --lib es2024,dom authority.ts example.ts laws.ts
node example.ts
node laws.ts
```

The useful example prints `{"A":42,"incompatible":"refused","B":63}`;
the kit prints `Passed 8 authority laws`. An incompatible contract is refused
before preparation. The `finally` block disposes the memory authority only after
the runtime reports complete closure and released ownership. An incomplete close
throws an error that retains both owners, the close report or failure, an
inspection failure if present, and the original operation error, if any; it
does not retry cleanup. A real Host must
catch that error in a long-lived owner, retain those references and decide how
to inspect and recover them. This
standalone process exits on an uncaught error and loses its in-memory state, so
it is not a recovery implementation. Do not expose the retained owners to
untrusted clients. A complete close here proves only this TEST's cleanup.

For a real Host, distinguish a definite refusal from an unknown publication:
reconcile the original attempt through its authority rather than retrying it as
a new write. See [diagnosis and recovery](../architecture/cooperative-operation-usage.md#diagnosing-and-recovering-an-operation).
The [author reference](../architecture/agent-module-reference.md) describes
GM and native routes. [Durable PostgreSQL](../architecture/cooperative-operation-usage.md#selected-single-host-postgresql-authority)
and [browser](../architecture/cooperative-operation-usage.md#browser-local-durable-authority)
entries have separate prerequisites and qualification limits. First creation and
opening existing durable state are distinct operations; failed reopen must not
silently create a replacement history.

## Add the next implementation C

The compatibility check in `example.ts` accepts any candidate whose contract is
`multiply` revision `1`, so a new generation goes through the same path as B.
`open(context)` receives the original request; its `candidate.generationId`
selects the prepared invoke. The four limits are enforced per runtime:
`maxAttempts` bounds the original attempt history, `maxCandidates` the accepted
candidate slots, `maxRetainedPredecessors` the retiring generations and
`maxActiveWork` the admitted invocations in flight. The prepared `invoke` stays
inside the generation that created it: a call admitted by A keeps running in A
until it settles.

Create `next.ts` in the same directory for a third implementation C that
returns 84 for the same input:

```ts
import { createUpdateRuntime } from 'live-module-updates';
import { candidate, createMemoryAuthority } from './authority.ts';

const memory = createMemoryAuthority('lesson-c');
const runtime = createUpdateRuntime<readonly [number], number>({
  domainId: 'lesson-c', authority: memory.authority,
  initial: { candidate: candidate('A'), invoke: (_ctx, n) => 2 * n,
    release: async () => ({ complete: true, settled: true, debts: [] }) },
  compatibility: { check: ({ candidate: c }) => c.contract.id === 'multiply' && c.contract.revision === '1'
    ? { status: 'compatible' } : { status: 'refused', reason: 'unsupported-contract' } },
  preparation: { open: context => {
    const generation = context.request.candidate.generationId;
    return { prepare: () => ({ invoke: (_ctx: unknown, n: number) => generation === 'C' ? 4 * n : 3 * n }),
      close: async () => ({ complete: true, settled: true, debts: [] }) };
  } },
  limits: { maxAttempts: 4, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
});
try {
  const update = runtime.startUpdate({ attemptId: 'to-C', candidate: candidate('C') });
  if (update.status === 'refused') throw new Error(`update refused: ${update.reason}`);
  const outcome = await update.handle.completion;
  if (outcome.publication.status !== 'committed') throw new Error('publication did not commit');
  const result = await runtime.invoke(21);
  if (result.status !== 'returned' || result.value !== 84) throw new Error('C did not return 84');
  console.log(JSON.stringify({ C: result.value }));
} finally {
  const closed = await runtime.close();
  if (closed.complete && runtime.inspect().ownershipReleased) memory.dispose();
}
```

Add `next.ts` to the same strict `tsc` command and run it with `node next.ts`.
The useful result is `{"C":84}`: the new generation was admitted, published
and served the next call with the same client code. A real candidate follows
the same shape: the `preparation.open(context)` you supply prepares its invoke
and you select it through the same `startUpdate` request; no client code
changes. Both later examples keep close handling abbreviated: they dispose the
memory authority only when the runtime reports a complete close and released
ownership, without repeating the `IncompleteCloseError` handling of
`example.ts`.

## Resolve an unknown publication

A lost acknowledgement is not a refusal. The example authority simulates one:
`memory.loseAcknowledgement()` commits the original request and then replies
`unknown`. The handle keeps that first publication observation as `unknown`;
`handle.inspect()` and `handle.reconcile()` report later facts, and
`reconcile()` consults the authority for that same attempt without creating a
new one. Do not start a second attempt while the first outcome is unknown.

Create `unknown.ts`:

```ts
import { createUpdateRuntime } from 'live-module-updates';
import { candidate, createMemoryAuthority } from './authority.ts';

const memory = createMemoryAuthority('lesson-unknown');
const runtime = createUpdateRuntime<readonly [number], number>({
  domainId: 'lesson-unknown', authority: memory.authority,
  initial: { candidate: candidate('A'), invoke: (_ctx, n) => 2 * n,
    release: async () => ({ complete: true, settled: true, debts: [] }) },
  compatibility: { check: ({ candidate: c }) => c.contract.id === 'multiply' && c.contract.revision === '1'
    ? { status: 'compatible' } : { status: 'refused', reason: 'unsupported-contract' } },
  preparation: { open: () => ({ prepare: () => ({ invoke: (_ctx, n) => 3 * n }),
    close: async () => ({ complete: true, settled: true, debts: [] }) }) },
  limits: { maxAttempts: 4, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 4 },
});
try {
  memory.loseAcknowledgement();
  const update = runtime.startUpdate({ attemptId: 'to-B', candidate: candidate('B') });
  if (update.status === 'refused') throw new Error(`update refused: ${update.reason}`);
  const first = await update.handle.firstPublication;
  if (first.status !== 'unknown') throw new Error('expected an unknown publication');
  const reconciled = await update.handle.reconcile();
  if (reconciled.publication.status !== 'committed') throw new Error('the original request did not commit');
  const completion = await update.handle.completion;
  if (completion.publication.status !== 'committed') throw new Error('the original completion lost its receipt');
  const result = await runtime.invoke(21);
  if (result.status !== 'returned' || result.value !== 63) throw new Error('B did not return 63');
  console.log(JSON.stringify({ first: first.status, reconciled: reconciled.publication.status, B: result.value }));
} finally {
  const closed = await runtime.close();
  if (closed.complete && runtime.inspect().ownershipReleased) memory.dispose();
}
```

Add `unknown.ts` to the same `tsc` command and run `node unknown.ts`; it prints
`{"first":"unknown","reconciled":"committed","B":63}`. `reconcile()` answered
the original request from the authority, `completion` then reported the
original publication as committed, and new calls entered B. The other traits
of the handle are `inspect()` (current facts), `firstPublication` (immutable
first observation) and `retryCleanup()` after a settled incomplete cleanup; see
[diagnosis and recovery](../architecture/cooperative-operation-usage.md#diagnosing-and-recovering-an-operation).
