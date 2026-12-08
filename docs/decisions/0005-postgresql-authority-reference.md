# ADR-0005: single-host PostgreSQL authority reference

Status: implemented bounded qualification reference under the owner's 2026-11-28
authorization. Native admission requires the mandatory PostgreSQL 19.0 process
campaign and its retained complete report; source review or offline SQL smoke
alone does not establish that result.

## Scope

This is the B.1 authority/visibility/recovery discriminator in the
[competitive plan](../plans/competitive-extension-implementation-plan.md), not
complete B installation or EF admission. It qualifies the unchanged installed
LMU public operation against one disposable PostgreSQL database and one
cooperating trusted Node process per fixed domain on one Linux host. Candidate
behavior is restart-safe, pure document formatting with process-owned file
descriptors. Actual A/B calls and reconstruction exercise the library; SQL rows
alone are insufficient.

EF source/artifact/grant hierarchy, signed installation, untrusted code,
independent external database writers, distributed takeover, native keeper
custody, arbitrary external effects and product admission are outside this
increment. No plugin, business grant or native journal is introduced here.

## Selected ownership

The Host owns its one disposable `test_lmu_authority` schema: current head,
owner epoch, immutable management intent and immutable publication receipt.
LMU continues to own invocation retention and the complete update operation.
The existing packed private TEST artifact supplies that implementation. The
Host consumes its public exports; it does not copy the library state machine.

Every process uses the same protected, stable lockfile inode for the domain.
The existing Linux `flock --no-fork --nonblock` executable replaces itself with
the Node Host. The observed child PID must equal the Node PID. Only that process
holds the lock descriptor; spawned PostgreSQL clients must not inherit it.
The harness never unlinks/replaces the lockfile until every owner exits.
SIGSTOP retains exclusion, SIGKILL plus observed process exit permits a successor.
This kernel process exclusion is not a PostgreSQL transaction/advisory lock,
lease expiry, polling cache, reusable native keeper, or multi-host protocol.

Only the current Host issues canonical mutations. Test controls enter that
same owner boundary, close its gate and execute real SQL; a raw external
writer or administrator changing head/revocation is outside this profile.
Independent test observations use separate PostgreSQL connections.

## Durable records and state transitions

- A domain row stores its exact candidate/head revision, basis revision,
  enabled state and monotonically allocated owner epoch.
- An intent row stores the original closed publication request, owner epoch,
  preparation disposition and optional original publication receipt. Its
  domain/attempt identity and candidate generation are unique and immutable.
- The grammar is deliberately closed: fixed cooperative profile and document
  contract, bounded identifiers, exact expected head/basis and explicit
  candidate fields. No arbitrary object serializer becomes a fingerprint.
- No receipt/history GC is supplied. A finite per-domain intent cap refuses
  new work; exact replay still returns the original record at capacity.

Boot starts closed. After obtaining kernel exclusion, one short row-locked
transaction increments the domain epoch, reconciles prior uncompleted pure
preparations without replaying them, and returns the committed current head.
The Host reconstructs only that head using the restart-safe reference factory,
then opens admission. It does not rerun an old `startUpdate` after process loss.
If the canonical domain is disabled, only management and historical receipt
lookup are available: no callable runtime or generation descriptor is acquired.

Before `startUpdate`, the Host durably accepts the exact management intent.
Unknown acceptance never invokes preparation. Same-ID replay returns the
original intent/receipt; changed meaning refuses. The inert preparation owner
exists synchronously, but physical descriptor acquisition follows the durable
preparation claim. One unresolved intent per domain is admitted.
Publication without that claim remains unknown, since the same request could
still become admitted later. Epoch-fenced incomplete intents receive a separate
Host `interrupted` disposition; they do not receive invented LMU receipts.

Every SQL mutation begins by synchronously closing local admission. Normal
publication locks the domain row, rechecks owner epoch, complete original
request, expected head/basis and current enabled state, then changes head and
writes the immutable receipt in the same transaction. Plugin evaluation,
document work and retirement occur outside that transaction. A successful SQL
statement before COMMIT acknowledgement is not a committed response.

After a known transaction result, authoritative readback establishes the exact
current state before reopening. Every mutation owns a distinct gate token;
one completion cannot reopen while another mutation or uncertain flight remains.
Readbacks carry a monotonically increasing durable state revision, so an older
reply cannot undo a later disable. Historical receipt lookup never reopens the
gate. While mutation or connection outcome is
uncertain, `authority.read()` throws and new invocation refuses. Existing
bound work retains its generation; original receipt lookup remains available.
Known historical commit is never rewritten as rejection after disable, restart
or later publication. A committed receipt can coexist with closed admission;
the unchanged LMU adoption probe truthfully fails instead of reopening it.
Visibility tokens and original native calls have separate custody. Normal
shutdown joins those original client/readback/control promises; a terminal
receipt or visibility reconciliation does not silently settle a live client.

All mutation functions compare the epoch under the same domain row lock. An old
backend that already holds that lock can commit before acquisition; the new
owner then observes/reconstructs its head. A delayed old backend reaching the
row after epoch change must refuse. No late old transaction can overwrite the
head after the successor opens. Receipt lookup ignores the caller's current
epoch and uses the original immutable request, so history survives takeover.

## Native evidence

Reuse the eight public authority laws against the real PostgreSQL adapter,
one existing law per fresh flock-owned Host whose actual database domain and
stable lock inode map exactly.
Their synchronous `observeHead` and `invalidateBasis` controls use genuine
`psql` queries; controls update the real owner state while admission is closed,
and observers do not consult the adapter's cached snapshot.

One additional process campaign proves:

1. Useful A, held admitted A, B publication, useful B and unrelated-domain work,
   then exact original A release.
2. Live/paused-owner contention refuses before contender preparation; kernel
   lock ownership belongs to the actual Node process and is not inherited by
   its SQL child.
3. Intent-commit lost acknowledgement causes zero preparation, followed by
   same-ID reconciliation without another intent or effect.
4. Publication-commit/visibility gap keeps all fresh calls closed. Kill there,
   restart from the actual B head, and return the original receipt without
   rerunning the update attempt.
5. Both old-backend orderings around new epoch acquisition: commit first and
   reconstruct, or acquire first and reject the stale epoch. Observe real
   PostgreSQL locks/backend state and final rows, not only JavaScript flags.
6. Disable during publication/visibility preserves the historical commit,
   refuses current invocation, and remains disabled after reconstruction.
   Two overlapping mutation flights complete in both orders without a stale
   readback or first completion reopening admission.
7. A gate-bypass negative control is rejected by an independent invocation /
   PostgreSQL-head witness. Existing authority mutants need not be duplicated.

The private cluster listens on a Unix socket only, retains fsync,
full_page_writes and synchronous_commit, and reports actual PostgreSQL/psql,
Node, compiler, flock and archive identities. Missing native prerequisites
fail the required native lane; omitted execution is never a passing result.
The selected current database baseline is PostgreSQL 19.0, with the exact
official PGDG Ubuntu package cohort retained in CI evidence. This follows the
organization's current technology catalog and PostgreSQL's
[versioning policy](https://www.postgresql.org/support/versioning/); a convenient
older runner installation does not substitute for that selection.

## Execution and evidence

Run `pnpm check` with the repository's exact Node 24.22.3, pnpm 11.25.0 and
TypeScript 7.0.2 development graph. The focused native route is:

```sh
node --test tests/module/postgres-process-fixture.test.ts tests/module/postgres-authority-e2e.test.ts
```

Both routes require Linux `/proc`, util-linux `flock`, an ordinary private local
filesystem and actual PostgreSQL 19.0 server/client binaries. The default
directory is `/usr/lib/postgresql/19/bin`; `LMU_POSTGRES_BIN` selects another
genuine installation of the same version. The required existing CI job installs
the signed official PGDG cohort `19.0-2.pgdg24.04+1`. No missing-tool skip, SQLite
substitution, TCP substitution or nondurable server setting is supplied.

The consumer installs the retained private TEST archive at
`tests/module/fixtures/lmu/25679d10ddc6d24f5ba31aefc93fe61875f72060/`, with SHA-256
`334cb34a4ed477b2187441cb379508aa80ececbfe803eba8ae9a1672906b6db0`.
It verifies SRI and the complete installed file inventory, rewrites only the
fixture imports to the public package roots, and strictly compiles the emitted
Host against that installed artifact. No qualified Host runs repository `src`.
All new development sources receive an explicit mandatory stock typed lint
gate in addition to their strict TypeScript and Foundation boundary coverage.

The current process campaign requires 17 positive rows, one of which executes
all eight existing public authority laws, and three defect controls: two
gate-bypass controls and one premature exclusive-resource release. Each must
fail its independent native witness after useful setup. Evidence under
`.qualification/evidence/postgres-authority/` records the exact archive,
emitted consumer, executed SQL and scenario source digests; actual server,
client and kernel-tool versions; row outcomes; and server diagnostics.
`results.json` receives `complete: true` only after required native joins and
database shutdown have succeeded. Unsettled custody retains its recoverable
paths and original plus cleanup failures.

The development workspace's kernel rejects private Unix socket binds with
`EPERM`. Actual kernel-lock checks, installed-consumer compilation and real
PostgreSQL single-user SQL/grammar smoke are separately useful local evidence;
they do not qualify the concurrent database Host. The full unchanged socket
campaign must pass in the required native CI environment. None of these rows
claims full B installed lifecycle, EF signed-artifact/grant admission, arbitrary
effect recovery, or complete F / whole-plan qualification.

## Quiescent same-head renewal

The owner-authorized E.2 continuation adds one dedicated document ingress to
this existing Host. A fixed local Unix socket is distinct from the stable flock
inode and per-generation file descriptors. Actual document calls use that
socket and read a separate canonical document file; neither code retirement
nor process renewal owns or deletes those user bytes. A single connection
accepts one bounded request, with four simultaneous connections, a 256-byte
request frame and an 8,192-byte response ceiling. This is a purpose-specific
trusted local reference, not a reusable RPC service or hostile-code boundary.

The same-head renewal test configures two local LMU attempts, then observes
refusal before another generation's physical acquisition. The durable
PostgreSQL intent cap remains 32. Close seals fresh invocation and management
mutations synchronously; it does not release a held invocation barrier.
Draining still allows bounded inspect, original lookup/reconcile, caller
release and explicit cleanup retry. Unknown original publication continues
to hold the original close. A settled incomplete native report keeps the
closed Host and actual descriptor available for its explicit native retry.

Finalizing seals new recovery SQL before joining existing recovery commands,
original update completions and actual authority clients. The ingress retains
its original admitted responses and waits for their actual native socket
closure. This join precedes `server.close`, because Node can unlink its Unix
socket name at the start of that call. Only after original LMU/authority
settlement, actual ingress close and normal Node exit may the successor acquire
the same flock and socket address, take a fresh PostgreSQL epoch, and reconstruct
the current canonical head with a fresh LMU coordinator. Original receipts,
interrupted intent dispositions and generation identities remain intact.

No positive path manually unlinks a socket, chooses a fallback port or force-kills the
old owner to manufacture renewal. A foreign bound endpoint causes failed
construction, and that endpoint survives the failure. Emergency campaign
cleanup remains a separate harness responsibility and cannot count as a
successful renewal. An explicit early-unlink defect control must allow an
independent conflicting bind while held old work remains; the native exclusivity
oracle then rejects it. A paused publication and an actual blocked historical
SQL read separately verify original joins and the final recovery cutoff.

This contract renews the coordinator at the same canonical head after
quiescence. It does not implement exclusive-resource A-to-B generation transfer,
enable/remove installation, continuous admission during renewal, a native
keeper or a general process supervisor. The selected incremental estimate is
180–300 Host LOC and 250–400 test LOC, R/U/C 9/9/4. The full mandatory native
campaign must pass for the exact source before this extension is qualified.
An ingress socket left behind by a crashed process is not repaired by this
profile. Existing B.1 SIGKILL recovery cases do not enable this new ingress;
their success cannot qualify stale-path recovery for E.2.

## E3 — exact stale document-ingress recovery after serving-Host crash

Status: E3 private TEST qualification is merged in
[LMU #41](https://github.com/agent-teams-ai/live-module-updates/pull/41) at
[`bfb1d370`](https://github.com/agent-teams-ai/live-module-updates/commit/bfb1d3704b42c41a3f14cf27e0e424b135f43225).
The combined resulting main after security PR #43 is
[`2c166ff8`](https://github.com/agent-teams-ai/live-module-updates/commit/2c166ff84140daf5c729bd27cafb60664ad6b1a3).
Its Native 132/132, Packed 49/49, Repository Admission and CodeQL checks passed.
The resulting-main native artifact [16217170170](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48159611587/artifacts/16217170170)
has SHA-256 `9a431dbd8ebead0c3f980d6648188ce1ce5377f82255553058647fe020786da1`.
The report is `complete=true`, eight public authority laws and 62 rows
(51 passed, 11 expected rejecting controls). This extends E2's existing
single-host PostgreSQL authority reference only; it does not change the public
LMU operation, database schema, package, permissions or production Host.

The existing stable `owner.lock` inode remains the one process-exclusion and
marker owner. The same Host writes a bounded intent marker before binding and
records the exact bound socket device/inode before it reports ready. The marker
binds the path, phase, owner epoch, PID/nonce and stable lock device/inode. A
successor may remove an existing path only when the marker is complete and
bound, the lock identity matches, the previous epoch is older, the path is the
same socket inode, a real probe returns `ECONNREFUSED`, and a second marker and
inode check still match. A live endpoint, unknown probe, missing/malformed
marker, binding-phase ambiguity, changed lock identity or foreign socket is
preserved and startup fails closed. Normal close clears the marker after native
server close. No sidecar, database row, second journal, second lifecycle or
active-head store is introduced.

The native campaign proves both sides of the boundary:

- After durable B publication and a real held B ingress invocation, SIGKILL
  leaves the exact old socket pathname. The original invocation is rejected;
  a successor binds the same path, reconstructs B/head/1 and its original
  receipt, publishes C and preserves the document bytes.
- A foreign live endpoint with a distinct device/inode is not unlinked and the
  old owner marker is not cleared. Only after that endpoint closes and the path
  disappears can a later owner bind and reconstruct the original head.

On documentation-only verification checkpoint `d5dcf2bfe8d47fe9da45099f90a9241095421c2f`, Native library
[run 48113374748 / job 147644142134](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113374748/job/147644142134)
passed 132/132 with zero failures, cancellations, skips or TODOs. The complete
PostgreSQL report has `complete=true`, eight public authority laws and 62 rows
(51 positive, 11 expected rejecting controls). Packed headless
[run 48113374756 / job 147644142379](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113374756/job/147644142379)
passed 49/49. Repository admission
[run 48113375018 / job 147644143729](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113375018/job/147644143729)
reported `configured_not_qualified`, `issues: []`; this is not product
admission. The exact-head `commit-author-identity` status also passed. The
[native evidence artifact 16193501081](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113374748/artifacts/16193501081)
has SHA-256 `cda4d463c50445213c62e9da2f98ac398708e3947a8ba03adf409bfb221c0bf8`.

The guarantee is limited to a post-ready process crash in the selected trusted
Linux Host. A crash during the binding phase remains fail-closed. This does not
claim power-loss durability, hostile same-UID protection, recovery after native
owner loss, distributed/multi-host failover, production adoption or a public
LMU release. The earlier E2 result remains separately scoped to quiescent
same-head renewal; E3 adds only the exact stale-ingress recovery case.

## Selected installed-document continuation

The owner's 2026-11-28 A/B/F continuation selects the same sole PostgreSQL
owner and Linux process fence for one trusted signed document contribution.
This paragraph selects the contract before its schema and Host implementation;
the earlier executed B.1/E.2 evidence remains historical until the new native
campaign passes. Public LMU and EF contracts remain unchanged.

Each artifact installation and its one contribution source have separate,
immutable identities. A source never changes its parent artifact. A and B are
different installations even though they serve the same coherent document
domain. The existing intent table retains original publication and discriminated
management requests/receipts. Management outcomes are not LMU publication
receipts. Cold install verifies the exact signed reference and negotiates its
verified contribution metadata using the retained public EF Core matcher,
without evaluating the module or acquiring an application asset. One fixed
read-document capability is admitted; expansion refuses before evaluation.

The same owner records every physical acquisition before verification or
evaluation, with a fresh acquisition identity and owner epoch, exact source and
artifact identities, original command or bootstrap purpose, and owned path.
Reconstructing one logical head under another epoch creates a new acquisition;
it never overwrites an old disposition. Original cleanup results are immutable;
later recovery has its own current result. Unknown cleanup retains the hold.
One finite loader account belongs to the whole Node process, not each candidate.

Enable changes durable desired permission only. The selected bootstrap is
quiescent: a fresh Host takes the exact artifact reference from canonical state,
verifies it, reconstructs the current head and opens serving admission only when
ready. Compatible update uses the ordinary durable intent and LMU operation.
One publication transaction binds the current source and active acquisition to
the new head and original receipt; old admitted calls retain their actual asset
owner. Disable closes fresh admission and permits previously admitted read-only
work to finish. Removal is a separate exact command, refused while staged,
active, unknown or incompletely released acquisitions remain. After disable,
original drain and normal owner exit, the disabled management Host may retain
removed tombstones and the original receipt. It never removes user document
bytes or publisher-owned OCI content. An earlier refused removal is not rewritten
after cleanup; a new authorized command identity is necessary.

The existing bounded command/history policy remains explicit, with reserved
control capacity for this finite journey and exact replay before capacity checks.
No history pruning, generic grant issuer, second registry, lifecycle manager or
supervisor is introduced. The selected implementation estimate is 430–720 TS
and 120–220 SQL lines, plus 360–580 scenario/staging lines, R/U/C 9/9/6.
Required rejecting witnesses bypass cold contribution refusal and prematurely
dispose a held predecessor asset. Both run actual installed bytes after useful
baselines; setup/import failure cannot stand in for the intended first error.
Real native qualification must also retain lost-ack receipts, failed candidate
cleanup, same-head reconstruction and disabled/removed restart evidence.

The concrete reference now stages one public `@fixture/author-document` package
and uses its exact emitted semantic bytes as the prefix of both signed variants.
The ordinary public import and signed Host read the same canonical user document;
neither receives a copied result from the other. The maintained native campaign
keeps the prior 17 positive and three rejecting cases, then adds eight installed
journey cases and two rejecting emitted-byte controls. Its added close case pauses
the real acquisition transaction after COMMIT, proves the original acknowledgement
and physical preparation are still joined, then releases that same operation.
The same-head case also requires recovery after an actual failed PostgreSQL
readback, without replacing the original resource owner.
The cold case also pauses an original management COMMIT acknowledgement while
close seals new history and management commands. Only release of an existing
gate remains admitted during finalization; the original command must settle
before the same SQL owner closes. The unchanged pure-history renewal case
independently checks that this admission cutoff precedes the original SQL join.

The existing Resources scope owns pending verification, evaluation and native
cleanup. The durable publication intent supplies its immutable source/acquisition
binding; there is no second candidate-selection cache. Cold and failed startup
owners stay retained until their actual cleanup and canonical disposition finish.
Generation cleanup joins before the SQL owner is sealed. A retained native staging
path remains explicit debt, and a failed verification remains the first cause even
when its cleanup also fails. A process lost after publication COMMIT and before
local visibility retains the original receipt and unresolved acquisitions; its
successor refuses reconstruction rather than inventing disposal or choosing A.

The full native gate must execute on the exact final source. Strict compilation,
installed-package staging, direct OCI signing and single-user SQL smoke checks
are useful prerequisites; they do not qualify multi-process Host behavior,
registry transport, crash recovery or the actual Chromium campaign.

The implemented review candidate exceeds the initial size estimate: relative
to the Core-retention baseline it adds 892 and removes 61 mechanism TS lines,
adds 405 and removes 16 SQL lines, and adds 749 and removes 42 scenario,
staging and portable-author TS lines. The existing 77-line finite loader moves
unchanged and is excluded from those totals. Closed persisted-value parsers,
transactional replay/cleanup guards and joining original pending acquisitions
account for the additional mechanism work. The larger native scenario/staging
slice checks the installed public package, independent kernel/SQL facts and
original failures; it does not introduce another publication or lifecycle owner.

This is a trusted, finite reference installation journey. It does not admit the
producer online, implement hostile containment, a general grant engine,
distributed serving or recovery of arbitrary external effects. Original pure
authority laws and the exclusive-ingress renewal campaign remain mandatory.

## Original B.1 alternatives and size

| Option | Incremental host / test LOC | Reliability / confidence / complexity | Disposition |
| --- | --- | --- | --- |
| Same-host kernel exclusion, PG epoch and closed visibility gate | 450–750 / 600–1,000 | 8/8/5 | Selected bounded discriminator; 4–7 engineering days including review/native faults |
| Asynchronous authoritative admission for independently serving hosts | 1,400–2,500 / 1,600–2,800 | 8/5/8 | A different public/profile contract; not necessary for this domain |
| Cached head plus database CAS/lease without physical serving exclusion | 150–300 / 200–400 | 3/9/3 | Rejected: stale process can admit after another writer commits |

These are engineering estimates, not measured guarantees or full B costs.
The main counterexample is an external writer or lock-inode replacement: either
breaks the selected sole-owner proof and must not be hidden by a passing
single-process test. A local process mutex or missing-receipt read is not an
acceptable substitute for the native/transaction evidence above.

The installed document profile bounds persisted transport metadata independently
of executable and asset bytes: artifact reference 16 KiB, verified description
2 KiB, acquisition selection 1,536 bytes, cleanup disposition 2,560 bytes, and
complete management request 24 KiB. Admission checks UTF-8 bytes of JavaScript
`JSON.stringify(value)` before starting a native command; PostgreSQL also checks
UTF-8 bytes of its canonical `jsonb::text` representation, including its spacing.
Both limits must pass; the representations are not assumed byte-identical.
The fixed 24 normal / 32 total original-command slots and 64 acquisition slots
keep the complete installed inventory within the existing 1 MiB native output
budget, while an original management or finalization payload fits one bounded
`psql --set` argument. Exact replays precede capacity checks. An optional cleanup
`stagingDebt` retains the actual absolute staging path and original diagnostic
(each at most 1,024 characters) separately in original and current results;
its absence never proves native cleanup. The selected profile increases neither
transport buffers nor evaluator budgets to accommodate a rejected request.

## Selected J0 and Electron/Linux management reference

The owner's continued implementation instruction selects the explicit J fallback
and E3 discriminator in the competitive plan. This next increment remains a
maintained TEST reference. The accepted greenfield product direction is native
Fully Local V1 under Orchestrator ADR-0115; it does not supply an implemented
Desktop shell. Inspection of Orchestrator main
`2034493ec6d294e267b7bb3e7fa4d5d5d32ec4d2`, its proposed adoption in PR #111
at `c01efb6813f0c048497caeefbb8235cead480cb2`, and Platform main
`9e3526faf18a9a0ca9dab0e666c86d3107ebec4f` found no materialized native
application, management receiver or frontend framework. Orchestrator's actual
Agent Context manifest port remains the proposed product integration owner.
OD-040 retains local app materialization authority. This reference creates no
product app, public UI contribution SPI or product dependency adoption.

J0 belongs to this existing PostgreSQL Host. A management snapshot reads head,
basis, immutable installations, physical acquisitions and original operations
from one database statement snapshot. Serving visibility and useful observations
remain separately labeled facts. The view exposes bounded identities and
dispositions, not SQL credentials, artifact transport configuration, native
paths, private fences or full error graphs. No new installation table, event bus
or client lifecycle state machine is introduced.

Update preview captures the exact expected head, authority basis, immutable
candidate/source binding and original attempt. Apply carries that original
request through the existing durable acceptance and LMU operation. It never
rebuilds the baseline from a newer read. Duplicate attempt/payload conflict and
historical replay retain the existing owner ordering; stale preview refuses
before evaluation or physical acquisition. Management commands continue through
their original ManagementRequest and receipt. Read-only preview is not durable
acceptance or a reservation of future authority.

The first native profile is Electron on Linux x64, with a small semantic HTML
view and a privileged main-process receiver over that same independent Host.
The Host remains alive and owns accepted operations when the Desktop client or
window disappears. A bounded private management endpoint admits only the closed
document management command set. It exposes neither fixture fault controls nor
arbitrary Host command forwarding. Main validates the actual window/frame,
protocol version and fixed Target/domain; the Host validates current authority
and the exact request. Renderer has no Node, database or grant authority.
Existing public archives, Resources ownership, PostgreSQL lifecycle and
Playwright runner are reused. Electron is not a dependency of ordinary LMU.

Select the latest compatible stable [Electron 45.5.0](https://releases.electronjs.org/release/v45.5.0),
whose official release records Node 24.22.3 and Chromium 156.0.8078.109. The native
runner must verify the exact Linux archive and declaration inputs against
recorded SHA-256 identities before use; release labels alone are not immutable
inputs. Native evidence must name the actual executable, runtime versions,
source and complete cleanup. This choice selects no production frontend
framework or all-OS support.

The required native journey is useful A, exact B preview/apply with held A work,
useful B and sibling continuity, stale/malformed/unauthorized receiver refusal,
original receipt after window/main loss, visible unknown and cleanup debt,
disable/drain/remove with user bytes preserved, dirty-view continuity and actual
listener/connection cleanup. Unsupported old clients refuse; no silent Target
fallback, offline authority or permission expansion is supported. Host loss
retains the existing unresolved-acquisition recovery rule. Desktop client
recovery does not establish stale-socket crash repair, native supervision,
hostile isolation or production Fully Local packaging.

J0 estimate: 160–280 maintained reference TS lines and 180–300 test lines,
reliability/confidence/complexity 9/8/3. The subsequent native receiver/view
increment is 600–900 reference TS lines and 700–1,200 test lines, 8/6/5, plus
small native HTML/CSS assets. Production LOC is zero. These are incremental
estimates after reuse, not a new combined allowance for existing B/F cases.
The first negative control deliberately refreshes a stale preview at apply;
the existing public operation must then reach the forbidden effect and fail the
independent oracle. Source compilation or Chromium-only results do not qualify
the Electron/Linux profile. The maintained source and mandatory native campaign
are implemented; admission of this increment still requires the complete report
from the exact reviewed source. No new native PASS is asserted here.

The concrete receiver uses Electron 45.5.0's actual public declarations and
official Linux distribution. Playwright launches it with `chromiumSandbox: true`;
the test rejects `--no-sandbox` and `--disable-setuid-sandbox`, checks the shipped
root-owned setuid helper, actual Electron/Node/Chromium versions and the trusted
preload's `process.sandboxed`. The renderer has context isolation, no Node or
subframe integration, a local-only CSP and no delegated permissions or popup
authority. Main admits only its current window, exact main frame and configured
local URL. The Host endpoint separately checks its exact version, domain and
private 32-byte credential. This is a cooperating local-user TEST profile,
not hostile same-user process isolation or a product authorization service.

The management endpoint accepts at most 12 physical connections, one 32 KiB
request and one 64 KiB response per connection. Separate admitted-operation
limits for concurrent management calls are six observations, one apply call and
one safety/recovery call; the original LMU operation may outlive its apply reply. Excess
work refuses without a queue. Connection deadlines discard only an observer.
Every accepted original call remains in Host custody after disconnection.
Normal close seals new recovery/history admission before joining originals;
the Unix path is released only after original effects and admitted response
sockets settle. A returned recovery acknowledgement starts no additional SQL
read behind that finalizing cutoff. A new UI refresh is a separate admission.
These finite bounds do not promise latency or availability against socket abuse.

The selected client-loss discriminator is an actual renderer crash and an actual
normal Electron main-process exit while an original committed management
acknowledgement remains held in the independent Host. Main joins only its own
connections and removes its receiver; it does not await or cancel the Host
operation. Reconnection uses the same original attempt and immutable receipt.
The client stores only its permitted draft, never a replacement lifecycle ledger.
This does not qualify unexpected main-process crash supervision or cleanup of
arbitrary surviving descendants. The existing signed Host-loss rule is unchanged.

The same PostgreSQL campaign now requires three J0 positive rows and its emitted
baseline-refresh defect control, followed by six actual Electron positive rows
and an emitted privileged-sender defect control. Alongside the accepted B/E/F
rows the complete report must contain 34 positive and seven rejected defect
rows, plus the eight unchanged public authority laws. Existing accepted evidence
is preserved; these new counts are required outcomes, not results inferred from
older runs. The [owning reference](../../tests/qualification/desktop-document/README.md)
records source boundaries, invocation, input identities and exact exclusions.

## Selected finite-history control continuation

The owner's 2026-11-29 continuation keeps the existing signed-document
authority and its limits: 24 ordinary intents, 32 total intents with reserved
disable/remove capacity, and 64 cumulative physical acquisitions. Exact replay
precedes fresh admission. No rows, original receipts or cleanup history are
evicted, and normal process renewal does not reset these durable bounds.

Bootstrap returns a closed ready/refused result. The only nonfatal refusal is
the original PostgreSQL `acquisition-capacity` result, observed before the
generation creates a directory, verifier, asset or evaluated module. The same
Resources scope must join and close completely before this outcome is returned.
Unknown SQL acceptance, prior-epoch holds, verification/preparation failures
and incomplete cleanup retain their existing failed construction semantics.

That known refusal leaves the same current PostgreSQL and flock owner available
for management and original history lookup, with no callable runtime or document
ingress. Canonical head, enabled state and original outcomes remain unchanged.
The safe management projection records the actual serving refusal separately
from canonical permission; neither a disabled domain nor a null runtime invents
that reason. Fresh invocation/update refuses, while exact original replay and
the existing disable/remove commands retain their normal authority checks.

Two added native scenarios must reach the real limits through the existing
Host. The first fills ordinary and reserved control history, checks refusal
before another effect, and preserves original replay/conflict/lookup at capacity.
The second records three real cold installs, an initial bootstrap and A→B
preparation, then 59 normal same-head B renewals. Those 64 acquisitions retain
an original publication to replay and a fresh installed C to refuse. The next Host must keep management
without a 65th acquisition, verifier, asset or evaluation. Disable and removal,
the independent sibling and user document bytes remain observable. No test SQL
seeding or reduced capacity substitutes for those native paths.

The selected estimate is 45–85 maintained TEST mechanism lines and 180–280
scenario lines, R/U/C 9/9/4. This is a source decision, not an executed result.
The required combined campaign grows to 36 positive rows and the same seven
rejected defect controls, plus all eight public authority laws. Existing
unknown-outcome and custody-failure cases remain required and unchanged.
Public LMU, package inputs, schema, transport limits and cleanup authority do
not change. This does not provide unbounded history, general startup recovery,
a second lifecycle store or a new product management service.

## Selected G.1 TEST continuation: trusted document process cohorts

Status: selected TEST contract with source preparation and native qualification
in progress on 2026-11-29. The [continuation checkpoint](../research/trusted-process-cohort-checkpoint-2026-11-29.md)
separates completed checks, original failures and the final campaign still to
qualify. No completed G profile, product executor, I containment or C3 scheduling
result follows from source preparation. Existing B/E/F/J evidence keeps its
original scope. This section extends the competitive plan's G profile and the
actual native TEST owner; it creates no product default.

### Placement and sole native ownership

Keep PostgreSQL authority, the domain flock, LMU, document ingress and management
in one serving Host. Its generations become claims on compatible read-only
document child processes. The existing Campaign/LineProcess owner, outside that
serving Host, launches and retains those actual children. It already owns the
original native Host process and now retains cohort children in the same native
lifetime boundary. Host Resources owns only a claim/proxy to that original
native operation, never a second ChildProcess or a second process cleanup list.

A and B can overlap while the serving Host and an independent sibling domain
remain useful. Each child has an acquisition-specific lock inode; it never
takes the serving Host's domain lock or becomes another PostgreSQL writer.
The fixed trusted bootstrap and author do not spawn children, make outbound
network calls or receive SQL credentials or arbitrary Host services. This is
a cooperating fixture contract, not an OS capability or hostile-code boundary.

The existing E2 route remains quiescent whole-Host renewal. Starting a second
current Host against the domain lock cannot implement G: that lock deliberately
excludes a concurrent writer. Do not move native ownership into the replaceable
Host merely to reuse its generation classes.

### Durable binding and the existing owner bridge

After the Host durably accepts its existing acquisition, the native owner may
make an inert, bounded map reservation under that acquisition ID. Reservation
performs no filesystem setup, artifact transfer or process launch. It returns
an immutable binding with its actual Campaign incarnation and original launch
and stop IDs. The existing acquisition path determines the eventual lock path;
no arbitrary executable or command is accepted. Only launch creates that lock.
Its actual device/inode joins the original readiness and disposition evidence.

Add one optional immutable `native_binding` to the existing acquisition row.
The existing domain, original owner epoch, generation, artifact, source,
command and path remain authoritative. The Host first obtains the captured verified bytes, then actually joins the
original verifier/pull operation and every Host-side staging cleanup. Only
after that completed phase may an epoch-checked mutation bind the native
reservation before launch. Thus durable binding also records that no original
Host-side verification/staging work is still outstanding for this acquisition.
Exact replay is inert; changed meaning refuses. Unknown acknowledgement
forbids launch until that same row is known. There is no new launch journal,
native grant table or installation registry.

Use the already owned serving-Host pipes for a closed `native-request` /
`native-result` bridge. The existing HostClient captures the actual sender
connection; the request cannot choose a different sender or authority.
The finite native vocabulary is reserve, launch, lookup and stop, plus the
fixed document invocation/stream controls. Launch accepts only the fixed
child entry and the bound verified content. Query is observation of the same
native map entry, not discovery by PID, a new launch or permission to adopt.

The native owner retains the first 64 original reservation attempts, including
their exact refusals and failures; native entries are a subset of that history.
Each admitted native entry retains its original launch, readiness, stop and native
exit/capture promises. A Host-side cleanup port waits for that operation's
terminal evidence; the existing 15-second harness observation is not the
cleanup Promise. A missing response or disconnected observer leaves custody
pending. Repeated lookup/stop with the same exact key joins the original;
a changed key/payload refuses before capacity or native effects.
One canonical parsed-operation digest binds the original reservation selection
and launch content. Observation returns their exact settled outcomes, including
refusals and failures. Readiness or disposition alone cannot substitute for an
original result. An ambiguous write callback retains its original pending
operation and capacity until a real reply or matching observation settles it.

Reservation history is never evicted or refunded. Once its 64 slots are full,
fresh unknown reservations remain inadmissible. A lost exhaustion response for
an unrecorded attempt remains explicitly unknown; lookup cannot invent a receipt
or treat a missing entry as evidence of nonexecution. Existing observation,
stop and cancellation capacity remains available.

Readiness requires the captured ChildProcess, its actual PID, matching
lock device/inode and the closed child handshake. A reported PID or channel
field alone is insufficient. The existing kernel descriptor inheritance
discriminator remains mandatory. Native readiness is separate from LMU's
conditional publication and useful adoption.

Fresh reservations/launches require the currently registered serving-Host
connection and its accepted acquisition. Already admitted operations remain
owned through Host loss; late native acquisition is joined before disposal.
Old identities admit only original observation and private cleanup. Canonical
grant/head checks remain with the Host; the native bridge is not another grant
engine or PostgreSQL writer.

### Closed integration shape

Use the existing identifier grammar and decimal owner-epoch grammar.
The immutable acquisition key is `{ domainId, ownerEpoch, acquisitionId,
generation }`; reserve additionally binds the unchanged existing
`AcquisitionSelection` (purpose, artifact, source, command and path included).
The durable `NativeBinding` is exactly `{ campaignId, launchId, stopId }`.
All three values are generated by the actual Campaign, not plugin input.
The actual Host connection is captured in memory and is not a wire assertion.

The bridge envelope is `{ type: "native-request", id, operation }` and
`{ type: "native-result", id, outcome }`; both are closed discriminated data.
Operation-specific outcomes bind the original acquisition/native identity.
The fixed integration vocabulary and original owners are:

| Operation | Exact input and retained outcome |
| --- | --- |
| `reserve` | Acquisition key and exact existing selection; returns the same inert `NativeBinding` or a finite refusal. Retain the original attempt outcome before native effects or reply. |
| `launch` | Key, binding, separately trusted `VerifiedArtifactFacts` and captured content; joins one original readiness Promise. Native setup/launch starts only after the Host confirms the exact durable binding. |
| `lookup` | Original acquisition key, plus binding when already known; observes only that same retained original attempt or live Campaign entry. A lost reserve reply is recoverable for retained attempts by its original acquisition key. Missing entry/incarnation is unknown, never absence proof. |
| `invoke` | Key, binding, original invocation ID and bounded canonical `{ revision, text }` snapshot; creates one fixed document operation with its own finalization. No file path, function, SQL or arbitrary method crosses this call. |
| `next`, `cancel`, `finalized` | The same invocation key and bounded sequence; demand/cancellation only affect that operation, and finalization observes its original Promise. No cancellation acknowledgement replaces finalization. |
| `stop` | Key and original stop ID; seals fresh child work and joins the same original disposal Promise. It can also terminalize a known inert reservation without starting a child. |

A native readiness fact binds that key/binding, the captured positive PID and
actual lock device/inode. Native disposition binds the same identity and
separately records original process exit, capture settlement and owned asset/
staging settlement. A known never-launched reservation can settle without
fabricating a process exit. The existing cleanup booleans become complete
only when every applicable original native fact is complete.

An observer sees reserved, starting, ready, stopping or settled for a known
entry, together with its original readiness/disposition, reservation/launch
digests and settled reservation/launch/stop outcomes when available. A retained
refused reservation without a native entry has a separate closed observation;
it never acquires a fictional binding. Unknown is a distinct result. Refusals are closed reasons for capacity,
conflicting identity, stale serving connection, invalid content or invalid
operation state; arbitrary errors are bounded diagnostics, not new authority.
The adapter must preserve those distinctions rather than converting transport
loss into terminal refusal.

### Serving-Host loss and native-owner loss

A real serving-Host crash leaves the Campaign's original native handles alive.
The successor obtains the existing domain exclusion and a fresh PostgreSQL
epoch, then queries those original acquisition/native-owner keys. It may join
private cleanup of prior cohorts before reconstructing the canonical head
with a fresh acquisition. It does not reattach or adopt an old callable.

The current SQL cleanup route intentionally requires the acquisition's epoch
to equal the current epoch. G therefore needs a separate, narrow recovery
transition for a prior acquisition: current domain-owner authority, unchanged
original acquisition epoch/binding, and the exact terminal disposition from
the same live native owner. This authorizes cleanup only, never old plugin
effects. Preserve the original cleanup result and record a later current
result without rewriting the original epoch or management/publication receipt.

When the prior row still has no durable native binding, same-owner lookup may
terminalize only a known inert reservation. That proves nothing about the
Host's original verifier, pull or staging. The entire acquisition remains
charged/unknown unless its Host-side cleanup is independently established;
an absent native entry never supplies that proof. The positive Host-crash
witness therefore crashes a bound-ready child. A crash before binding must
fail closed when original Host-side cleanup is unresolved.

Extend existing cleanup values with a bounded native disposition for this
profile. Complete disposal additionally requires actual termination and
process-owned resource/capture settlement. Existing metadata byte ceilings
remain enforced; do not enlarge transport buffers to fit a rejected value.

If the native owner itself is missing or its incarnation changes, the durable
acquisition remains unresolved and charged. An empty replacement map, absent
PID or free-looking path cannot clear it. This profile does not qualify native
owner restart, automatic reattach or recovery after killing the actual test
runner. The positive crash discriminator kills only the serving Host while
the original native owner survives.

### Finite transport, allocation and stream custody

Use the existing purpose-specific framing with closed typed messages. Every
cohort request/reply binds the admitted connection, native-owner incarnation,
acquisition, generation and original request ID. Each physical child has its
own request map, never retargeted to B. Late A output may complete A's permitted
work but cannot settle B's request. Carry demand, cancellation and finalization
through the same operation identity; reuse the qualified scoped stream owner.

The initial technical envelope is two charged cohort children per domain and
four across the native campaign, at most 64 retained reservation attempts and
their native identities, four
live data requests per child, 64 retained invocation identities per child,
one cancellation control and one disposal control.
Ordinary encoded frames are at most 32 KiB, verified initialization at most
256 KiB, and at most two 8 KiB stream chunks per child may be outstanding.
Retained exact replay payload is at most 1 MiB per child; the empty terminal
demand does not reserve another payload chunk. Reserve encoded
bytes and pending slots for controls before data admission. Exact replay
precedes capacity refusal. Refuse rather than evict original identities.

Both peers enforce UTF-8 byte, pending-frame and pending-work bounds before
allocating or writing more data. Readline and write callbacks alone are not
bounds. The reader dispatches bounded data handlers without awaiting their
held results before it reads and dispatches reserved control. Control handling
cannot wait behind data-operation completion. The diagnostic tail is 64 KiB of
retained bytes. Stop through the captured native owner remains available under
data saturation; cancellation
acknowledgement does not release original work or its resources.

The serving-Host bridge preserves the same per-child reserves. Its Host totals
are eight data operations, one initialization, two cancellations and two stops;
each child still has four data slots and one slot for each control. Read-only
lookup has one slot per acquisition and four per Host, independent of held
data. Native operations dispatch independently; only actual reply write
callbacks serialize per lane. A single bounded capacity-refusal reply prevents
overload responses from creating an unbounded queue. A real HostClient witness
must dispose B while A's original stop remains physically live and charged.

Charge actual native reservations, transferred payload/buffers and retained
predecessors before launch. Unknown launch, held work and incomplete cleanup
keep those charges. With A retained and B active, C refuses before another
spawn. These are explicit process-count and application allocation limits;
they do not establish hard OS RSS isolation or a latency guarantee.

A child evaluates one artifact. Replacing children does not reset the parent
LMU attempt/history ledger or refund the existing cumulative loader account.
Finite exhaustion follows explicit refusal and the separately qualified E2
renewal path, without a hidden whole-Host restart.

### Exact verified transfer prerequisite

Use the actual public `@extension-foundation/node-artifact` contract:
`VerifiedNodeArtifact.copyContent(): CapturedArtifactContent`, with
`CapturedArtifactContent { facts: VerifiedArtifactFacts; files: readonly
ArtifactContentFile[] }` and `ArtifactContentFile { path: string; bytes:
Uint8Array }`. Each copy is independent caller-owned data in manifest order;
copying or transferring it grants no current authority and performs no
evaluation or I/O.

The reviewed producer draft was tree
`6eeab8f2839e96a0afe7e32d1f78a8ef5f4a8fc8`, contracts blob
`ede087877bac13fdc05796c0f02a8637e265fa41`. Its unchanged twelve-file delta was
qualified on current EF source as commit
`a57167cd5ec067ad8f7c6379ba15937ef25fe698`, tree
`1b86c627a6429893bbb96420ca385376b03e1597`, by original
[producer run 46261229994/1](https://github.com/agent-teams-ai/extension-foundation/actions/runs/46261229994).
The actual node-artifact archive SHA256 is
`9f86a7464506a5532f5d9df7f54a58339f6d2b98d3bb264fe86c51f44cd70ab9`;
the [retained producer receipt](../../tests/module/fixtures/ef/a57167cd5ec067ad8f7c6379ba15937ef25fe698/producer-qualification.json)
binds both hosted runtimes, actual proof steps, archive bytes and source inputs.

This is a qualified private TEST input for the separate preparation campaign.
It does not satisfy EF70 acceptance, managed admission or the candidate's
post-acceptance reconciliation prerequisite. Keep accepted adoption distinct
from preparation evidence. The historical EF archive remains intact and lacks
this API; do not shim it or import producer private modules.

The Host verifies and copies without evaluating the successor in its realm.
The closed transport encodes these owned bytes within its declared budget.
The child checks exact complete closure bytes against separately bound trusted
facts before evaluating. This receiver integrity check is not another signature
verifier or a trust grant derived from the carrier's own claimed facts.
Existing cold compatibility, fixed read-document capability and ordinary public
author behavior remain independent acceptance requirements.

### Original disposition and native envelope

The native owner keeps one original stop flight for the bound child. Graceful
disposal seals fresh child admission, joins original stream finalization and
actual resources, and observes the captured process/capture exit. Any permitted
escalation belongs to that same original stop. An observer deadline does not
settle it or authorize another stop. Genuine native failure retains the handle
and debt; any eligible private recovery must preserve the original outcome.

Independently observe the fixed child's process-owned FDs, actual exit and
retained lock identity. Unexpected descendants or a live holder keep custody
unresolved. The campaign's global PostgreSQL shutdown is emergency teardown,
not proof of per-cohort release while B and the sibling stay useful. Arbitrary
descendant cleanup, stale socket repair and a new native supervisor are excluded.

### Owned files, discriminators and size

| Existing owner | Necessary extension |
| --- | --- |
| `process-fixture.ts`, `scenario-support.ts`, `protocol.ts` | Original native handles/stop, one bounded Campaign native map and closed bidirectional bridge over existing pipes; no new service/socket/library. |
| `installed-contract.ts`, `authority.ts`, `schema.sql` | Immutable native binding in acquisitions and exact private recovery of old-epoch cleanup; preserve epoch/CAS, replay, original outcome and byte bounds. |
| `installed-owner.ts`, `artifact-generation.ts`, `host.ts` | Explicit cohort preparation proxy under existing Resources/LMU; keep canonical authority and ingress in the serving Host. |
| `postgres-package-fixture.ts`, native campaign and current source policy | Strict installed child/proxy/bridge coverage, actual public EF transfer and complete source/native identities. |
| Existing `consume-document-stream.ts` contract and stream cases | Preserve demand, cancellation latch, original finalization and held-resource lifetime across the process boundary. |

The native owner, bounded wire/proxy, fixed child and generation evaluator have
separate mechanism files. A small captured-content leaf keeps the evaluator
independent of the transport protocol; the existing stream contract is shared
without duplicating its qualified consumer. G cases have one scenario file and
focused native-owner checks. None becomes a public LMU API, generic allocator
or supervisor.

The joined journey holds A's actual stream and native FD, makes B useful in
another process, preserves useful sibling work, rejects a misbound late A
reply for B, then observes A's original complete disposition. Additional
witnesses cover partial launch/readiness cleanup, data saturation with control
admission, refusal of a third child while A is retained, lost stop reply with
same-owner original lookup, and actual serving-Host crash with retained native
handles and exact prior-acquisition cleanup before current-head reconstruction.
A mismatched/missing native-owner incarnation must refuse fresh launch and
retain debt. Exercise the parent's finite attempt bound through declared renewal.

Use at least three emitted defects after useful same-byte baselines: release
the process debit before native exit; route replies by request ID alone while
omitting the full original connection/acquisition/native binding; allow data
to consume control reservation. The
first oracles observe the forbidden live native holder/allocation, wrong
generation result and denied control, not setup/import errors. Reuse EF's
transfer corruption/alias qualification instead of duplicating its verifier.

Planning range after reuse is 850–1,400 maintained TEST mechanism lines and
950–1,550 scenario/staging lines, plus still-undelivered shared EF work charged
once in G/I. Public LMU production change is zero. Reliability/confidence/
complexity is estimated 8/7/7. Exact installed inputs, all prior campaigns,
new original native joins, complete teardown and independent review remain
required before claiming the first trusted G profile.

The implemented source exceeds that original mechanism estimate: the reviewed
checkpoint has roughly 1,800–1,950 added mechanism lines and approximately 900
scenario/staging lines before the final bridge witness. The growth covers
closed wire validation, original negative-result custody and bounded transport
accounting uncovered by review. It is charged to this TEST profile; no new
production abstraction or hidden second cleanup owner is introduced to fit the
estimate. Final source and execution evidence, not the planning range, determine
the qualification claim.
