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
