"""Read-only verification of retained provider evidence. No package execution or repack."""
from pathlib import Path
import base64
import hashlib
import io
import json
import subprocess
import tarfile
import zipfile

ROOT = Path('/tmp/lmu-scale-main-delivery')
REPO = Path('/tmp/lmu-scale-20261211')
OUT = Path('/tmp/lmu-scale-retention-review-inputs')
SOURCE = '67bea1f3b8a914e9fa10e649191bf61c4f86299a'
BASE = '43c03c7a66776b80e0348d4fe7b51032e8b97a8c'
ARCHIVE = 'live-module-updates-0.2.0.tgz'
OUT.mkdir(parents=True, exist_ok=True)

def sha(value):
    return hashlib.sha256(value).hexdigest()

def git(path, ref=SOURCE):
    return subprocess.check_output(['git', 'show', ref + ':' + path], cwd=REPO)

def record(path, data):
    target = OUT / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    return {'path': path, 'bytes': len(data), 'sha256': sha(data)}

provider = json.loads((ROOT / 'provider-readback.json').read_bytes())
expected = json.loads(Path('/tmp/lmu-scale-postgres-expected-rows.json').read_bytes())
inputs = [record('provider-readback.json', (ROOT / 'provider-readback.json').read_bytes()),
          record('postgres-expected-rows.json', Path('/tmp/lmu-scale-postgres-expected-rows.json').read_bytes()),
          record('postgres-row-census.md', Path('/tmp/lmu-scale-postgres-row-census.md').read_bytes())]
assert provider['sourceCommit'] == SOURCE
run = provider['run']
assert (run['id'], run['head_sha'], run['event'], run['head_branch'], run['status'], run['conclusion'], run['run_attempt']) == (48892338429, SOURCE, 'push', 'main', 'completed', 'success', 1)
jobs = {job['name']: job for job in provider['jobs']}
for name in ['native-library', 'native-library-node26', 'node26-input-selection', 'native-qualification-gate']:
    assert jobs[name]['run_id'] == run['id'] and jobs[name]['conclusion'] == 'success'
for check in provider['checks']['check_runs']:
    assert check['head_sha'] == SOURCE and check['status'] == 'completed' and check['conclusion'] == 'success'
source_tree = subprocess.check_output(['git', 'rev-parse', SOURCE + '^{tree}'], cwd=REPO, text=True).strip()
assert source_tree == provider['mergedCommit']['tree']['sha'] == run['head_commit']['tree_id']
root_lock = sha(git('pnpm-lock.yaml'))
for item in expected['sourceFiles']:
    data = git(item['path'])
    assert len(data) == item['bytes'] and sha(data) == item['sha256']
    inputs.append(record('source/' + item['path'], data))

archives = []
summaries = []
artifact_metadata = {a['name']: a for a in provider['artifacts']}
for version, stem, job in [('24.22.3', 'native-library-evidence', 'native-library'), ('26.12.1', 'native-library-evidence-node26', 'native-library-node26')]:
    path = ROOT / (stem + '-67bea1f.zip')
    raw = path.read_bytes()
    metadata = artifact_metadata[stem]
    assert len(raw) == metadata['size_in_bytes'] and 'sha256:' + sha(raw) == metadata['digest']
    assert not metadata['expired'] and metadata['workflow_run']['id'] == run['id'] and metadata['workflow_run']['head_sha'] == SOURCE
    z = zipfile.ZipFile(io.BytesIO(raw))
    assert z.testzip() is None
    assert len(z.namelist()) == len(set(z.namelist()))
    inputs.append({'path': str(path), 'bytes': len(raw), 'sha256': sha(raw), 'providerArtifactId': metadata['id']})
    log = (ROOT / ('node-' + version + '-job.log')).read_bytes()
    inputs.append(record('node-' + version + '-job.log', log))
    text = log.decode()
    for value in [SOURCE, 'node: v' + version, 'TypeScript 7.0.2', 'ℹ tests 159', 'ℹ pass 159', 'ℹ fail 0', 'ℹ cancelled 0', 'ℹ skipped 0', 'ℹ todo 0', metadata['digest'].split(':')[1], 'Artifact ID ' + str(metadata['id'])]:
        assert value in text, (version, value)
    npm = '11.19.1' if version == '24.22.3' else '11.20.0'
    assert 'npm: ' + npm in text
    packed = json.loads(z.read('packed-consumers.json'))
    provenance = json.loads(z.read('postgres-authority/archive-provenance.json'))
    for name in ['packed-consumers.json', 'postgres-authority/archive-provenance.json', 'postgres-authority/identities.json', 'postgres-authority/native-identities.json', 'postgres-authority/results.json', 'ordinary-consumer-lock.json', 'postgres-authority/consumer-lock.json', 'history-workload.json', 'domain-scale-workload.json', 'state-readiness-workload.json', 'retained-consumer/packed-consumers.json', 'retained-consumer/publication-property-diagnostics.txt']:
        inputs.append(record(version + '/' + name, z.read(name)))
    assert packed['source'] == provenance['sourceCommit'] == SOURCE
    assert packed['node'] == provenance['node'] == 'v' + version
    assert packed['compiler'] == provenance['compiler'] == '7.0.2'
    assert packed['rootLockSha256'] == root_lock
    assert packed['observations']['publication'] == {'providingArtifact': True, 'directAwait': 'passed', 'ordinaryResultUnchanged': True,
        'sourceSha256': sha(git('tests/module/publication-contract.ts').replace(b'../../src/index.ts', b'live-module-updates'))}
    for location in [ARCHIVE, 'postgres-authority/' + ARCHIVE]:
        data = z.read(location)
        integrity = 'sha512-' + base64.b64encode(hashlib.sha512(data).digest()).decode()
        assert len(data) == 32474 and sha(data) == '2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05'
        assert packed['artifact']['sha256'] == provenance['archiveSha256'] == sha(data)
        assert packed['artifact']['integrity'] == provenance['archiveIntegrity'] == integrity
        with tarfile.open(fileobj=io.BytesIO(data), mode='r:gz') as tar:
            members = tar.getmembers()
            assert len(members) == 41 and all(m.isfile() for m in members)
            names = [m.name for m in members]
            assert len(names) == len(set(names))
            assert all(n.startswith('package/') and '..' not in n.split('/') for n in names)
            inventory = {m.name: sha(tar.extractfile(m).read()) for m in members}
            assert inventory == provenance['packedSha256']
            assert sorted(n[len('package/'):] for n in names) == sorted(packed['artifact']['files'])
            for file in ['package.json', 'README.md', 'LICENSE']:
                assert tar.extractfile('package/' + file).read() == git(file)
            manifest = json.loads(tar.extractfile('package/package.json').read())
            assert manifest['version'] == '0.2.0' and manifest['private'] is True
            assert b'readonly firstPublication: Promise<PublicationState>' in tar.extractfile('package/dist/features/update-operation/application/models.d.ts').read()
        archives.append(data)
    ordinary_lock = json.loads(z.read('ordinary-consumer-lock.json'))
    assert sorted(ordinary_lock['packages']) == ['', 'node_modules/live-module-updates']
    assert ordinary_lock['packages']['node_modules/live-module-updates']['integrity'] == packed['artifact']['integrity']
    identities = json.loads(z.read('postgres-authority/identities.json'))
    native = json.loads(z.read('postgres-authority/native-identities.json'))
    for receipt in [identities, native]:
        assert receipt['source'] == receipt['installedSource'] == SOURCE
        assert receipt['node'] == 'v' + version and receipt['compiler'] == '7.0.2'
        assert receipt['archiveSha256'] == sha(archives[-1]) and receipt['archiveIntegrity'] == packed['artifact']['integrity']
        assert receipt['rootLockSha256'] == root_lock and receipt['lockSha256'] == sha(z.read('postgres-authority/consumer-lock.json'))
    pglock = json.loads(z.read('postgres-authority/consumer-lock.json'))
    assert pglock['packages']['node_modules/live-module-updates']['integrity'] == packed['artifact']['integrity']
    assert native['postgres']['serverVersionNumber'] == '190000'
    assert all('19.0' in native['postgres'][key] for key in ['postgres', 'psql', 'initdb', 'pg_ctl'])
    results = json.loads(z.read('postgres-authority/results.json'))
    rows = [{'name': row['name'], 'outcome': row['outcome']} for row in results['rows']]
    assert results['complete'] is True and results['publicAuthorityLaws'] == 8
    assert rows == expected['rows'] and len({r['name'] for r in rows}) == 64
    assert sum(r['outcome'] == 'passed' for r in rows) == 53 and sum(r['outcome'] == 'rejected' for r in rows) == 11
    assert 'postgres-authority/failure.txt' not in z.namelist() and 'postgres-authority/cleanup-failures.json' not in z.namelist()
    for name in ['history-workload.json', 'domain-scale-workload.json', 'state-readiness-workload.json']:
        receipt = json.loads(z.read(name))
        assert receipt['source'] == SOURCE and receipt['node'] == 'v' + version and receipt['compiler'] == '7.0.2'
        assert receipt['artifact']['sha256'] == packed['artifact']['sha256'] and receipt['artifact']['integrity'] == packed['artifact']['integrity']
        assert receipt['consumerLockSha256'] == sha(z.read('ordinary-consumer-lock.json')) and receipt['rootLockSha256'] == root_lock
        assert receipt['observations']['outcome'] == 'passed'
        for filename, digest in receipt['consumerSourcesSha256'].items():
            assert sha(git('tests/module/' + filename).replace(b'../../src/index.ts', b'live-module-updates')) == digest
    legacy = z.read('retained-consumer/live-module-updates-0.1.0.tgz')
    assert legacy == git('tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/live-module-updates-0.1.0.tgz', BASE)
    legacy_receipt = json.loads(z.read('retained-consumer/packed-consumers.json'))
    assert legacy_receipt['artifact']['sha256'] == sha(legacy)
    assert legacy_receipt['observations']['publication'] == {'providingArtifact': False, 'rejectedProperty': [{'filename': 'publication-property.ts', 'line': 3, 'code': 'TS2339'}]}
    diagnostic = z.read('retained-consumer/publication-property-diagnostics.txt').decode()
    assert "Property 'firstPublication' does not exist on type 'UpdateHandle'" in diagnostic
    summaries.append({'node': version, 'npm': npm, 'jobId': jobs[job]['id'], 'artifactId': metadata['id'], 'zipSha256': sha(raw), 'zipBytes': len(raw),
        'archiveSha256': sha(archives[-1]), 'archiveBytes': len(archives[-1]), 'memberCount': len(members), 'rootLockSha256': root_lock,
        'pgLockSha256': identities['lockSha256'], 'pgRows': len(rows), 'pgPassed': 53, 'pgRejected': 11, 'pgComplete': results['complete'],
        'outerTests': 159, 'outerPassed': 159, 'outerFailCancelSkipTodo': 0})
assert all(data == archives[0] for data in archives)
old_paths = subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', BASE, '--', 'tests/module/fixtures/lmu'], cwd=REPO, text=True).splitlines()
old_records = []
for path in old_paths:
    before = git(path, BASE)
    assert git(path) == before and (REPO / path).read_bytes() == before
    old_records.append({'path': path, 'bytes': len(before), 'sha256': sha(before)})
selection_raw = (ROOT / 'node26-selection-67bea1f.zip').read_bytes()
assert sha(selection_raw) == artifact_metadata['node26-selection']['digest'].split(':')[1]
selection_zip = zipfile.ZipFile(io.BytesIO(selection_raw))
selection = json.loads(selection_zip.read('node26-selection.json'))
assert selection['candidate'] == SOURCE and selection['selected'] is True and selection['reason'] == 'complete-non-pr-qualification'
inputs.append(record('node26-selection.json', selection_zip.read('node26-selection.json')))
output = {'kind': 'independent-static-original-artifact-review-no-execution', 'sourceCommit': SOURCE, 'sourceTree': source_tree, 'runId': run['id'], 'runAttempt': 1,
    'fourArchiveCopiesIdentical': True, 'runtimes': summaries, 'oldRetainedInputsUnchanged': old_records, 'stagedRetentionReview': 'pending-root-ready-signal', 'inputs': inputs}
(OUT / 'original-input-review.json').write_text(json.dumps(output, indent=2) + '\n')
print(json.dumps({k: v for k, v in output.items() if k not in ['inputs', 'oldRetainedInputsUnchanged']}, indent=2))
print('old unchanged files:', len(old_records))
print('reviewed input records:', len(inputs))
print('original-input-review.json SHA256:', sha((OUT / 'original-input-review.json').read_bytes()))
