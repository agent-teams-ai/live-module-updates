node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { runTestingConsumer } from './consumer-testing.ts';
const result = await runTestingConsumer();
assert.equal(result.passed, 8);
assert.equal(result.disposed, 8);
assert.equal(result.acquisitionFailurePreserved, true);
console.log(JSON.stringify(result, null, 2));
JS
