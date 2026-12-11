node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runOrdinaryConsumer } from './consumer-contract.ts';
const inputs = JSON.parse(await readFile('inputs.json', 'utf8'));
const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
assert.equal(lock.packages['node_modules/live-module-updates'].integrity, inputs.integrity);
assert.deepEqual(Object.keys(lock.packages).sort(), ['', 'node_modules/live-module-updates']);
console.log(JSON.stringify(await runOrdinaryConsumer(), null, 2));
JS
