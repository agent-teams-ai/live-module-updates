/** Installed-only GM0.9/Resources0.3 input; compiled and executed by the peer gate, not the producer GM0.8 project. */
export const gmPreparationSource = String.raw`import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate as nextTurn } from "node:timers/promises";
import { assemblyFor, declareModule, defineContract, implement, type CapabilitiesOf } from "@get-modular/assembly";
import { scoped, type ModuleContext } from "@get-modular/resources";
import { createResourcesPreparation } from "live-module-updates/resources";
import { createUpdateRuntime } from "live-module-updates";
import { createOperationAuthority } from "./operation-authority.ts";
import { description, updateRequest } from "./recovery-fixture.ts";

await test("GM scoped preparation stays with the LMU native owner through B held work on close", async () => {
  const Value = defineContract<{ readonly read: () => Promise<string> }>()({ id: "test/value", revision: 1 });
  interface Capabilities extends CapabilitiesOf<typeof Value> {}
  let acquired = 0; let released = 0;
  const entered = Promise.withResolvers<void>();
  const held = Promise.withResolvers<void>();
  const entry = implement<Capabilities>()(declareModule({ moduleId: "test/value", implementationId: "test/value/default",
    owner: { authority: "test", path: ["value"] }, provides: [Value.provide()], slots: [] }), async (_deps, { resources }: ModuleContext) => {
      await resources.setup({ name: "native-resource", setup: () => { acquired += 1; return 7; }, cleanup: () => { released += 1; } });
      const port = { read: async () => { entered.resolve(); await held.promise; return "B"; } };
      return { instance: port, capabilities: { "test/value": port } };
    }, scoped);
  const prepared = await assemblyFor<Capabilities>().prepare({ profileId: "test/lmu-gm", modules: [entry], roots: { value: entry } });
  assert.equal(prepared.status, "prepared");
  const state = createOperationAuthority();
  const runtime = createUpdateRuntime<readonly [], string>({ domainId: "document", authority: state.authority,
    compatibility: { check: () => ({ status: "compatible" }) },
    initial: { candidate: description("A"), invoke: () => "A", release: async () => ({ complete: true, settled: true, debts: [] }) },
    preparation: createResourcesPreparation<readonly [], string>(async (_context, resources) => {
      const outcome = await prepared.prepared.run({ signal: resources.signal, scope: resources });
      assert.equal(outcome.status, "succeeded");
      return { invoke: () => outcome.roots.value.read() };
    }), limits: { maxAttempts: 8, maxCandidates: 2, maxRetainedPredecessors: 2, maxActiveWork: 8 } });
  let closing: ReturnType<typeof runtime.close> | undefined;
  let closeCompleted = false;
  try {
    const update = runtime.startUpdate(updateRequest("B")); assert.equal(update.status, "started");
    await update.handle.completion; assert.equal(acquired, 1);
    const work = runtime.invoke();
    await entered.promise;
    closing = runtime.close();
    void closing.then(() => { closeCompleted = true; }, () => { closeCompleted = true; });
    await nextTurn();
    assert.equal(closeCompleted, false);
    assert.equal(released, 0); assert.equal(runtime.inspect().ownershipReleased, false);
    held.resolve(); assert.deepEqual(await work, { status: "returned", generationId: "B", value: "B" });
    assert.equal((await closing).complete, true); assert.equal(released, 1);
  } finally { held.resolve(); await (closing ??= runtime.close()); }
});
`;
