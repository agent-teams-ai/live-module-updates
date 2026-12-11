cat > setup.mjs <<'JS'
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

if (!['24.22.3', '26.12.1'].includes(process.versions.node)) {
  throw new Error('Use qualified Node 24.22.3 or 26.12.1 for this reproduction.');
}
const base = 'https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/';
const retention = 'e525b13352b2f17c3e04750797ec4fe899eacd5b';
const examples = '400d4d75731ce8df0e367167d328c4a4b2d4919b';
const archivePath = 'tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/live-module-updates-0.1.0.tgz';
const expectedSha256 = '031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8';
const integrity = 'sha512-c9q17K3gO4DZH3hbX1qDUXMcBEoXe5izhnhe/qNLHYOb/EHK/yGRye7gK+4URBfVmbJolq1IjqQYszXMbIhGng==';
async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Download failed: ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}
const archive = await download(base + retention + '/' + archivePath);
const sha256 = createHash('sha256').update(archive).digest('hex');
const sri = 'sha512-' + createHash('sha512').update(archive).digest('base64');
if (sha256 !== expectedSha256 || sri !== integrity) throw new Error('Archive identity mismatch.');
await mkdir('vendor', { recursive: true });
await writeFile('vendor/live-module-updates-0.1.0.tgz', archive);
for (const [name, oldEntry, entry] of [
  ['consumer-contract.ts', '../../src/index.ts', 'live-module-updates'],
  ['consumer-authority.ts', '../../src/index.ts', 'live-module-updates'],
  ['consumer-testing.ts', '../../src/testing.ts', 'live-module-updates/testing'],
]) {
  const source = (await download(base + examples + '/tests/module/' + name)).toString('utf8');
  if (source.split(oldEntry).length !== 2) throw new Error('Unexpected public entry in ' + name);
  await writeFile(name, source.replace(oldEntry, entry));
}
await writeFile('package.json', JSON.stringify({
  name: 'lmu-first-update', private: true, type: 'module',
  dependencies: { 'live-module-updates': 'file:vendor/live-module-updates-0.1.0.tgz' },
}, null, 2) + '\n');
await writeFile('inputs.json', JSON.stringify({
  retention, examples, sha256, integrity, node: process.version,
}, null, 2) + '\n');
console.log('Verified retained archive and downloaded three maintained consumer files.');
JS
node setup.mjs
npm install --ignore-scripts --no-audit --no-fund
