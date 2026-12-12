---
id: ADR-0010
type: adr
status: accepted
owner: live-module-updates/maintainers
summary: Native IndexedDB and Web Locks with shared durable recovery, explicit storage policy and bounded single-realm ownership.
---

# ADR-0010: Browser durable authority and shared recovery

## Context

The owner requested a reusable browser-first authority, current PostgreSQL and
shared recovery rather than a second update implementation. The ordinary LMU
runtime is already portable. PostgreSQL/MikroORM persists a bounded authority
aggregate, while its Linux ownership and SQL transaction boundary are native.

[MikroORM supports PGlite](https://mikro-orm.io/docs/usage-with-pglite) in the
browser, including IndexedDB-backed storage. This is a viable SQL option, not an
unsupported environment. However, LMU does not need relational queries for this
aggregate. An embedded engine adds WASM/assets, engine custody and filesystem
flush qualification. [Sql.js](https://mikro-orm.io/docs/usage-with-sql-js) needs a
separate export/persist/restore implementation. Native IndexedDB, `idb` and Dexie
share the same underlying transaction guarantees; the small native transport
does not yet justify another runtime dependency. No benchmark claim is made.

## Decision

1. Keep one npm package and the existing ordinary, Resources, testing and
   PostgreSQL entries. Add `live-module-updates/browser` using native IndexedDB
   and Web Locks. No ORM or Node dependency enters its import/declaration closure.
2. Share portable bounded-state validation, original binding/receipt transitions,
   canonical projection, actual-call custody, recovery and Host boot/close. Keep
   database transactions and exclusion proofs native. Preserve PostgreSQL v1
   records and public API. Do not expose a general storage-driver framework.
3. A single serving realm holds an exclusive lock for one stable
   origin/storage-partition/database/domain identity. Contenders receive a
   definite busy refusal. No stealing, lease expiry, heartbeat takeover or
   independently serving cached heads in multiple tabs is supported.
4. Persist head and original receipt in one short conditional IndexedDB
   transaction. Request strict durability and await transaction completion, never
   just request success. Preparation and cleanup remain outside transactions.
5. Default storage policy requires observed persistent storage. An explicit
   `best-effort` option permits eviction risk without weakening atomicity,
   exclusion or cleanup. Report the actual persistence observation; do not request
   permission automatically. User deletion is possible in either mode.
6. Separate explicit `create` from `openExisting`. Reopen requires the original
   record and immutable identity/limits. Missing history is a refusal, not reset.
   Connection loss/version change synchronously seals every affected session.
   Reconnecting only an existing schema may finish recovery/close, but cannot
   re-admit a sealed runtime or initialize missing history.
7. Close joins original runtime work, preparation custody, physical storage calls,
   reconciliation, durable release and the actual Web Lock request. Cleanup debt
   retains ownership. Unavailable storage can leave close incomplete until real
   realm destruction; do not fabricate successful cleanup or remote-effect proof.

The implementation, acceptance matrix, estimates and live evidence remain in
[the existing plan, section 15](../reference/lmu-pre-adoption-foundation-implementation-plan.md).
This accepted design does not itself claim successful implementation or release.

## Consequences

Web projects gain local restart reconstruction without a database server or a
second runtime state machine. Applications still provide artifact loading,
compatibility and preparation, and own business data and permissions. The storage
is local to one browser origin/partition, not synchronized with PostgreSQL or
other devices. Its bounded lifetime history is not an unlimited audit log.

Desktop renderers can reuse this entry with a stable standard secure origin and
persistent partition. Actual Electron support requires its own executed profile;
Chromium evidence is not all-OS Desktop evidence. Multi-tab shared runtimes,
service-worker hosts, native main-process databases and Runtime/Custody Keeper
remain outside this decision. PGlite remains available for a future consumer
that actually benefits from an embedded SQL engine.

Authoritative browser contracts: [IndexedDB](https://w3c.github.io/IndexedDB/),
[Web Locks](https://w3c.github.io/web-locks/) and
[Storage Standard](https://storage.spec.whatwg.org/). Strict durability is a
browser hint; persistent mode limits automatic eviction, not user deletion or
all hardware failure. These limits are part of the public usage contract.
