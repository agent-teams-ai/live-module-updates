import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { createHost, observeNativeFile, type WorkloadHost } from "./adoption-workload-host.ts";
import { assertDomainView } from "./domain-scale-workload.ts";

await test("the scale oracle rejects a query accidentally routed to a different real native domain", async () => {
  const directory = mkdtempSync(join(tmpdir(), "lmu-scale-oracle-"));
  const hosts: WorkloadHost[] = [];
  const failures: unknown[] = [];
  try {
    for (const index of [0, 1]) {
      const root = join(directory, String(index)); mkdirSync(root);
      const host = await createHost("scale-oracle/" + index, root, [], performance.now()); hosts.push(host);
      assert.deepEqual(host.authority.write("A", 0, index === 0 ? "left document" : "right document"), { status: "written", revision: 1 });
    }
    const left = hosts[0]; const right = hosts[1]; assert.ok(left && right);
    const expectedLeft = { generation: "A", revision: 1, text: "left document" };
    assertDomainView(await left.runtime.invoke({ kind: "view" }), expectedLeft);
    const wronglyRouted = await right.runtime.invoke({ kind: "view" });
    assert.throws(() => { assertDomainView(wronglyRouted, expectedLeft); }, /crossed its expected state boundary/u);
    assertDomainView(wronglyRouted, { generation: "A", revision: 1, text: "right document" });
  } catch (cause) { failures.push(cause); }
  finally {
    const cleanup = await Promise.allSettled(hosts.map(async host => {
      await host.runtime.close();
      assert.equal(host.runtime.inspect().ownershipReleased, true);
      assert.equal(host.identities.filter(observeNativeFile).length, 0);
      host.authority.dispose();
    }));
    const cleanupFailures = cleanup.filter(value => value.status === "rejected");
    failures.push(...cleanupFailures.map(value => value.reason));
    if (cleanupFailures.length === 0) {
      try { rmSync(directory, { recursive: true, force: true }); } catch (cause) { failures.push(cause); }
    }
  }
  if (failures.length > 0) { throw new AggregateError(failures, "scale oracle or original owner cleanup failed"); }
});
