import { createHash } from 'node:crypto';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
const base = 'https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/';
const exampleCommit = '08b547241cbdd67082a2714214b1b0e068f79645';
const guideCommit = '38de8c3cac890b898c7cdbdfb63084cf02125f11';
await mkdir('originals', { recursive: true });
const specs = [
  { name: 'consumer-contract.ts', commit: exampleCommit, path: 'tests/module/consumer-contract.ts', oldEntry: '../../src/index.ts', installedEntry: 'live-module-updates' },
  { name: 'consumer-authority.ts', commit: exampleCommit, path: 'tests/module/consumer-authority.ts', oldEntry: '../../src/index.ts', installedEntry: 'live-module-updates' },
  { name: 'consumer-testing.ts', commit: exampleCommit, path: 'tests/module/consumer-testing.ts', oldEntry: '../../src/testing.ts', installedEntry: 'live-module-updates/testing' },
  { name: 'retained-artifact-README.md', commit: guideCommit, path: 'tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md' },
];
const result = await Promise.all(specs.map(async (spec) => {
 const url = base + spec.commit + '/' + spec.path;
 const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
 if (!response.ok) throw new Error(response.status + ' ' + url);
 const content = Buffer.from(await response.arrayBuffer());
 await writeFile('originals/' + spec.name, content);
 const result = { ...spec, url, sha256: createHash('sha256').update(content).digest('hex'), bytes: content.length };
 if (spec.installedEntry) {
  const installed = await readFile('lmu-first-update/' + spec.name);
  result.installedSha256 = createHash('sha256').update(installed).digest('hex');
  result.onlyPublicImportChanged = installed.toString('utf8') === content.toString('utf8').replace(spec.oldEntry, spec.installedEntry);
  if (!result.onlyPublicImportChanged) throw new Error('Unexpected content modification: ' + spec.name);
 }
 return result;
}));
await writeFile('source-audit.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify(result, null, 2));
