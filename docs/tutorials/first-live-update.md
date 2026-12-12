---
id: docs.tutorial.first-live-update
type: tutorial
status: active
owner: live-module-updates/maintainers
summary: Install the qualified private artifact, run the maintained first live-update consumer, qualify Host ports and identify the applicable owner recipes.
---

# Your first installed live update

## Goal

Install LMU outside its repository and perform a useful live replacement:
`A(21) = 42`, keep one A call alive, publish B, obtain `B(21) = 63`, then let
the original call and its nested invocation finish through A. The example
checks actual owner release, refusal after close, compatibility before candidate
evaluation, caller cleanup after failed construction and recovery from a
definite publication refusal. A second replacement to C returns 84 and checks
that retiring B closes B's exact owner while C remains usable.

This is the ordinary **trusted cooperative, finite-work TEST profile**. The
small in-memory authority belongs to this consumer. It is an executable recipe
for the three Host ports, not durable storage, a product Host or hostile-code
isolation. Native-resource and persistent profiles have separate references.

## Choose the work you actually own

| Entry path | Work to do |
| --- | --- |
| Add a module to an existing qualified Host | Implement the capability's typed entry and ports, compatible retained accesses and actual resource ownership. Supply the existing Host's candidate description and preparation seam. Reuse its runtime, state and publication owner; the module does not construct another coordinator. |
| Build the first Host for an application | Follow the installed exercise below, then implement the three Host ports against the application's actual owners. Run the eight authority laws and the selected useful, rejecting and native-cleanup cases. Record the [compact consumer profile](../architecture/agent-module-reference.md#declare-the-consumer-profile-before-implementing-its-adapter). |
| Add an independent activation domain | Reuse the already qualified Host construction path with a distinct domain, canonical authority/state ownership, exact initial owner and finite limits. Qualify useful sibling work and independent teardown. Borrow shared infrastructure only under its existing owner; a second domain is not another coordinator over the same live authority. |

Choose a cohesive capability as the replacement unit. Several modules that must
stay coherent belong in one selected closure; 500 independent domains do not
prove that a 500-member coherent composition was qualified. The
[agent reference](../architecture/agent-module-reference.md) links the portable,
GM, signed and native paths without making them prerequisites for this exercise.

The transcript below installs the qualified private **0.2.0** archive and uses
its passive `firstPublication` observation through the
[maintained caller](../../tests/module/publication-contract.ts). The archive is
the original successful-main CI output, retained with its
[source receipts](../../tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/README.md).
The [historical 0.1 tutorial](https://github.com/agent-teams-ai/live-module-updates/blob/67bea1f3b8a914e9fa10e649191bf61c4f86299a/docs/tutorials/first-live-update.md)
keeps its compatible example and immutable archive; that older artifact does not
provide the new observation. The
[current delivery ledger](../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
records source qualification, archive retention and published installation separately.

## Prerequisites

Use **Node 24.22.3 or 26.12.1**, npm executing under that runtime, a writable empty
directory and HTTPS access to `raw.githubusercontent.com`. Record the actual
`node --version` and `npm --version`; a Node executable supplied separately
does not imply a bundled npm. The retained producer receipts record npm
11.19.1 with Node24 and 11.20.0 with Node26. Record the npm actually used for
your own installation separately from those producer inputs. Run the commands in
a POSIX shell. No producer checkout, GM, EF, database, browser or registry token
is needed. Windows readers can execute the same JavaScript files from their
own shell; this exact shell transcript is the POSIX path.

The maintained sources use erasable TypeScript, executed here by Node's native
TypeScript support. Native execution does not typecheck them. The repository's
installed-consumer gate separately compiles the maintained scenario's current
consumer files against the installed declarations with **TypeScript 7.0.2**,
strict checking, ES2024 only and no Node/DOM ambient types. Integrations must
retain their own strict compiler gate. The exact pins and support limits are in the
[maintenance policy](../architecture/cooperative-operation-usage.md#support-and-independent-consumer-upgrades).

## Steps

### 1. Create a consumer and download exact inputs

Use a new directory name if `lmu-first-update` already exists:

```sh
mkdir lmu-first-update
cd lmu-first-update
node --version
npm --version
```

Create `setup.mjs` with the following content. The retained archive and example
are pinned separately: the archive contains the qualified library; the example
commit contains the maintained consumer. A package version alone does not
identify these bytes. The setup verifies both archive SHA-256 and SRI before
writing the dependency, and relinks each example's one deliberate public import
to the installed package. It does not copy LMU implementation source.

```sh
cat > setup.mjs <<'JS'
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

if (!['24.22.3', '26.12.1'].includes(process.versions.node)) {
  throw new Error('Use qualified Node 24.22.3 or 26.12.1 for this reproduction.');
}
const base = 'https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/';
const retention = '2f02751878869634353806d83ce2420bac1ef6a0';
const examples = '67bea1f3b8a914e9fa10e649191bf61c4f86299a';
const archivePath = 'tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/live-module-updates-0.2.0.tgz';
const expectedSha256 = '2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05';
const integrity = 'sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==';
async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Download failed: ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}
const archive = await download(base + retention + '/' + archivePath);
const sha256 = createHash('sha256').update(archive).digest('hex');
const sri = 'sha512-' + createHash('sha512').update(archive).digest('base64');
if (archive.length !== 32474 || sha256 !== expectedSha256 || sri !== integrity) throw new Error('Archive identity mismatch.');
await mkdir('vendor', { recursive: true });
await writeFile('vendor/live-module-updates-0.2.0.tgz', archive);
for (const [name, oldEntry, entry] of [
  ['consumer-contract.ts', '../../src/index.ts', 'live-module-updates'],
  ['consumer-authority.ts', '../../src/index.ts', 'live-module-updates'],
  ['consumer-testing.ts', '../../src/testing.ts', 'live-module-updates/testing'],
  ['publication-contract.ts', '../../src/index.ts', 'live-module-updates'],
]) {
  const source = (await download(base + examples + '/tests/module/' + name)).toString('utf8');
  if (source.split(oldEntry).length !== 2) throw new Error('Unexpected public entry in ' + name);
  await writeFile(name, source.replace(oldEntry, entry));
}
await writeFile('package.json', JSON.stringify({
  name: 'lmu-first-update', private: true, type: 'module',
  dependencies: { 'live-module-updates': 'file:vendor/live-module-updates-0.2.0.tgz' },
}, null, 2) + '\n');
await writeFile('inputs.json', JSON.stringify({
  retention, examples, archivePath, archiveBytes: archive.length, sha256, integrity, node: process.version,
}, null, 2) + '\n');
console.log('Verified retained archive and downloaded four maintained consumer files.');
JS
node setup.mjs
npm install --ignore-scripts --no-audit --no-fund
```

Keep `vendor/`, `package.json`, `package-lock.json` and `inputs.json` together.
The generated ordinary lock records the archive SRI. Reinstallation of this
directory uses `npm ci --ignore-scripts --no-audit --no-fund`; it does not require
changing the pinned dependency to `latest`.

### 2. Run the useful replacement

The repository's isolated installed harness also qualifies the maintained
scenario. These downloaded files remain fixed at the example commit above;
published reader evidence records their actual source hashes. Check the
installed identity and run it:

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runPublicationConsumer } from './publication-contract.ts';
const inputs = JSON.parse(await readFile('inputs.json', 'utf8'));
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const installed = JSON.parse(await readFile('node_modules/live-module-updates/package.json', 'utf8'));
assert.equal(installed.name, 'live-module-updates');
assert.equal(installed.version, '0.2.0');
assert.equal(lock.packages['node_modules/live-module-updates'].version, '0.2.0');
assert.equal(lock.packages['node_modules/live-module-updates'].integrity, inputs.integrity);
assert.deepEqual(Object.keys(lock.packages).sort(), ['', 'node_modules/live-module-updates']);
console.log(JSON.stringify(await runPublicationConsumer(), null, 2));
JS
```

Expected result:

```json
{
  "value": 42,
  "next": 63,
  "retained": 42,
  "nestedGeneration": "A",
  "successor": 84,
  "exactOwnerBinding": true,
  "incompatibleBeforeEvaluation": true,
  "refusedAfterClose": true,
  "releases": 3,
  "initialFailureReleases": 1,
  "publicationRefusalRecovered": true
}
```

The assertions observe useful B **before** releasing the held A call. Waiting
for the entire update's completion before releasing A would deadlock this
example: predecessor retirement is part of that completion. Publication, useful
new work and complete retirement are separate observations.

The executed `publication-contract.ts` caller reuses the ordinary scenario and
awaits `handle.firstPublication` directly. It checks committed publication before
invoking useful B and releasing held A; the expected useful result stays the same.
The Promise observes the first actual publication or
explicit lookup result; it does not automatically reconcile. An actual `unknown`
fulfills and remains the first result even if later reconciliation proves
commitment. A final `not-requested` means that planning/preparation ended without
publication; the initial preparation state does not fulfill it. See the
[publication contract](../architecture/cooperative-operation-usage.md#observe-publication-without-waiting-for-retirement)
for the distinctions between the first observation, current `inspect()`, useful
adoption and original completion. This observation does not require a UI.

Open `consumer-contract.ts` to follow the three supplied ports:

| Port | Example responsibility | Real consumer responsibility |
| --- | --- | --- |
| `compatibility.check` | Reject contract revision 2 before acquisition | Inspect inert metadata against the accepted capability/profile |
| `preparation.open` | Create an inert owner; acquire the candidate inside `prepare` | Keep one truthful owner for partial, late, failed and successful preparation |
| `authority` | One finite synchronous memory owner from `consumer-authority.ts` | One canonical conditional-publication and original-receipt owner for the activation domain |

The initial owner stays with the caller when construction throws. A successful
construction transfers it to the runtime. Generation-bound calls keep their
generation across `await`; permission to commit effects still belongs to the
current Host/effect receiver. These are separate contracts, described in
[usage and ownership](../architecture/cooperative-operation-usage.md).

Each preparation owner captures its own acquired resource, and its prepared
entry and cleanup use that same resource. Do not bind cleanup to a shared
"latest resource" variable: the subsequent B → C check proves that B's disposer
releases B and preserves C. The example's observation map is not a lifetime owner.

### 3. Run the existing eight authority laws

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { runTestingConsumer } from './consumer-testing.ts';
const result = await runTestingConsumer();
assert.equal(result.passed, 8);
assert.equal(result.disposed, 8);
assert.equal(result.acquisitionFailurePreserved, true);
console.log(JSON.stringify(result, null, 2));
JS
```

The names are `detached-read`, `canonical-publication`, `original-payload`,
`stale-head`, `stale-basis`, `pending-original`, `lost-acknowledgement` and
`immutable-receipt`. The example executes the package's actual
`authorityContractCases`; it does not copy their implementation. For your Host,
register those runner-neutral cases in your existing runner and supply actual
fixture controls plus independent native observations. Passing the memory
example does not qualify a database or network authority.

### 4. Identify the next owner before extending the example

| Observation or next task | Route |
| --- | --- |
| Publication is `unknown` | Reconcile the original attempt through its authority; [runbook](../architecture/cooperative-operation-usage.md#diagnosing-and-recovering-an-operation) |
| Publication is `refused` or `rejected` | Preserve that original outcome, inspect the stated reason, and use a distinct authorized attempt where appropriate |
| Publication committed but adoption failed/superseded | Observe the canonical head and adoption separately; do not infer rollback |
| Cleanup is incomplete | Inspect actual owner, pending work and original/latest cleanup; retry only eligible settled failure |
| History or work capacity is exhausted | Keep original receipts/custody; use the documented owner-directed admission and session lifecycle |
| Upgrade the LMU library dependency | Close/drain the old coordinator according to its owner, change only that consumer's artifact pin and rerun its qualification |

Replacing application generation A with B does not hot-swap the LMU coordinator
dependency. Two consumers can retain independent locks and runtime domains.
The installed harness verifies that upgrading one dependency pin preserves
the sibling's accepted lock, package inventory and useful result.

## Next steps

Select the [ordinary, GM, signed or native owner route](../architecture/agent-module-reference.md)
that matches your integration. The existing signed, PostgreSQL/process and
Electron/Linux references have their own prerequisites and exact qualification
limits; they are not prerequisites for this first ordinary path.

For workload and recovery evidence, the installed harness runs
[`adoption-workload.ts`](../../tests/module/adoption-workload.ts) against the fresh
current artifact and the retained legacy 0.1 archive. It records a pilot and three bounded repetitions, equal
useful static/live work, raw timing samples, finite-capacity refusal and actual
native file observations. Those measurements are observations of the named
machine/profile, not a universal latency promise or months-long leak claim.

The retained 0.2 delivery profile reuses the ordinary, direct-publication and
public testing consumers, with exact installed-file, archive and lock checks.
It does not repeat the native workload merely because the same qualified
library now has a retained artifact identity.

The [scale and continuity ledger](../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
records this delivery; the [earlier adoption programme](../reference/lmu-adoption-programme.md)
retains its original source identities, reproductions and qualification.
The independent human-author trial remains [issue #46](https://github.com/agent-teams-ai/live-module-updates/issues/46).
