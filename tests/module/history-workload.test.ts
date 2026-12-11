import assert from "node:assert/strict";
import test from "node:test";
import { runHistoryWorkload } from "./history-workload.ts";

for (const limit of [64, 128, 256, 512]) {
  await test(`finite history ${limit} retains every original handle and receipt through actual close`, async () => {
    assert.deepEqual(await runHistoryWorkload(limit), { limit, attempts: limit, receipts: limit,
      acquisitions: limit + 1, releases: limit + 1, usefulValue: 42 + limit,
      replayedBeforeClose: limit, replayedAfterClose: limit, capacityBeforeAcquire: true });
  });
}
