---
id: ADR-0008
type: adr
status: accepted
owner: live-module-updates/maintainers
summary: Optional PostgreSQL authority with exclusive Linux ownership and unchanged cooperative operation contracts.
---

# ADR-0008: Single-host durable authority and coherent closure qualification

## Context

The owner assigned the remaining LMU Host foundation and connected-graph work
after #69–#71, with justified breaking changes allowed before adoption. Public
publication/support belongs to another agent. The ordinary cooperative operation
and its authority port already express the needed separation; the current
PostgreSQL class mixes test controls and document/cohort responsibilities.
The [active plan](../reference/lmu-pre-adoption-foundation-implementation-plan.md#14-active-successor--reusable-host-and-coherent-graph-2026-12-12)
owns alternatives, estimates, reviews, acceptance and actual delivery status.

## Decision

Within that assigned scope, provide an optional concrete Node/Linux single-host
PostgreSQL authority integration. Preserve the ordinary root and its three ports.
Place persistence/native binding in the existing update-operation adapter layer,
with a separate curated entry; do not add an independently managed updater or a
universal Host framework. The same feature owns the optional adapter and its
contract; no new feature module or compatibility alias is required.

Use the exact qualified MikroORM family through explicit entities and
transaction-scoped EntityManagers. Register schema deliberately before serving;
no destructive startup synchronization or second database abstraction. Keep
business state, grants, verified artifacts and their effects with their owners.

This profile requires an actual exclusive Linux flock on a stable inode and a
single serving process for the domain. A PostgreSQL epoch fences old mutations;
it does not by itself stop a former process from serving synchronous calls.
Close admission before asynchronous mutation, keep unknown results unknown,
commit head/receipt atomically, and reconcile exact original bindings before
reopening. Boot reconstructs the exact committed candidate before transferring
its ready native owner to the ordinary LMU runtime. Close must join actual work,
authority calls and resource ownership; a receipt is not physical cleanup.

The first adapter selects a persisted lifetime receipt count/byte cap for the
whole domain, exact replay before capacity, and no purge. Restart cannot reset
this cap or forget the full binding of previously used generations. HIST-2 stays
an independently qualified TEST profile. This finite choice avoids promoting
an unproven turnover mechanism and needs no new ordinary authority API.

The boot helper keeps its facade private until exact reconstruction/readiness
and successful ordinary LMU construction. Its internal construction read does
not open external invocation. Same-process reattachment requires a permanently
sealed predecessor, ordinary runtime ownershipReleased and actual settlement of
all authority/native calls and resource cleanup; adapter closure alone is not
sufficient. Failed initial transfer retains its real cleanup responsibility.

Qualify one connected document-analysis closure with 256 useful processing
components, a shared dependency and an aggregate through public GM composition.
GM retains graph construction; LMU retains generation affinity and retirement;
Resources retains actual disposal. Run it in the existing installed Node
consumer route and preserve existing Chromium regressions. This is a graph-size
claim, separate from prior independent-domain scale evidence.

## Consequences

Ordinary module authors keep their current contracts. A consumer selecting this
optional Host profile also accepts its explicit storage/native ownership and
restart obligations; the Node/ORM dependency graph remains optional. A genuine
missing root seam may still justify a reviewed break, but none was demonstrated
by initial review.

Accepted architecture is not executed qualification. The plan records current
source, original failures, exact artifacts and native results as they occur.
Runtime/Custody Keeper remains paused; no real product integration, multi-host
failover, arbitrary external effect recovery, untrusted execution, stale-backup
restoration or public npm/support policy is added. Prior accepted ADRs and
retained artifacts remain unchanged.
