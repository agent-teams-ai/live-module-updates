import assert from "node:assert/strict";
import { lstat, readdir, stat } from "node:fs/promises";
import type { ArtifactReference } from "./artifact-generation.ts";
import { nativeDescriptors } from "./process-fixture.ts";
import { record, string, type InstalledHostConfig } from "./protocol.ts";
import { eventually, number, type HostClient } from "./scenario-support.ts";

export interface InstalledCaseInputs {
  readonly config: Omit<InstalledHostConfig, "document" | "stagingRoot">;
  readonly artifacts: {
    readonly plain: ArtifactReference; readonly marked: ArtifactReference;
    readonly requiredUnknown: ArtifactReference; readonly revisionMismatch: ArtifactReference;
    readonly grantExpansion: ArtifactReference;
    readonly invalidOutput?: ArtifactReference;
  };
  readonly notes: { readonly plain: string; readonly marked: string };
  readonly consumer: string;
  readonly authorSource: string;
}
export interface Inventory {
  readonly installations: readonly Record<string, unknown>[];
  readonly acquisitions: readonly Record<string, unknown>[];
  readonly evaluations: number;
  readonly loader: unknown;
  readonly plugins?: Record<string, unknown>;
}
interface NativeAsset { readonly path: string; readonly device: string; readonly inode: string; readonly descriptors: readonly number[] }
interface ObserverHold { readonly name: string; readonly callback: Record<string, unknown>; readonly foreground: Record<string, unknown> }
function records(value: unknown): readonly Record<string, unknown>[] { assert.ok(Array.isArray(value)); return value.map(record); }

/** Read-only TEST observations of the existing installed and invocation owners. */
export async function liveAsset(owner: HostClient, item: Record<string, unknown>, oracle = "installed.held-asset-retained"): Promise<NativeAsset> {
  const path = string(item["path"]);
  const info = await lstat(path, { bigint: true }).catch((cause: unknown) => {
    if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { assert.fail(oracle); }
    throw cause;
  });
  if (!info.isFile() || info.isSymbolicLink()) { assert.fail(oracle); }
  const descriptors = await nativeDescriptors(owner.native.pid, path); if (descriptors.length === 0) { assert.fail(oracle); }
  return { path, device: String(info.dev), inode: String(info.ino), descriptors };
}
export async function releasedAsset(owner: HostClient, asset: NativeAsset): Promise<void> {
  const matches = await Promise.all((await readdir("/proc/" + owner.native.pid + "/fd")).map(async name => {
    try {
      const descriptor = await stat("/proc/" + owner.native.pid + "/fd/" + name, { bigint: true });
      return String(descriptor.dev) === asset.device && String(descriptor.ino) === asset.inode;
    } catch (cause) {
      if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { return false; } throw cause;
    }
  }));
  assert.equal(matches.some(Boolean), false, "disposed acquisition retained its original native descriptor");
  await assert.rejects(lstat(asset.path), cause => cause instanceof Error && "code" in cause && cause.code === "ENOENT");
}
export async function inventory(owner: HostClient): Promise<Inventory> {
  const result = record(await owner.call("installed")); const installed = record(result["state"]);
  return { installations: records(installed["installations"]), acquisitions: records(installed["acquisitions"]),
    evaluations: number(result["evaluations"]), loader: result["loader"],
    ...(result["plugins"] === undefined ? {} : { plugins: record(result["plugins"]) }) };
}
export function hooks(view: Inventory) {
  assert.ok(view.plugins, "installed.plugin-inspection-missing");
  const values = (key: string): readonly string[] => {
    const list = view.plugins?.[key]; assert.ok(Array.isArray(list)); return list.map(string);
  };
  return { calls: number(view.plugins["calls"]), modules: values("modules"), decorated: values("decorated"),
    validated: values("validated"), observed: records(view.plugins["observed"]), observerCompleted: values("observerCompleted"),
    observerFactories: values("observerFactories") };
}
export function plans(view: Inventory): Readonly<Record<string, string>> {
  const selected = Object.fromEntries(view.installations.map((item): readonly [string, string] => {
    const description = record(item["description"]); const canonical = string(record(description["planning"])["canonical"]);
    const entries = records(record(JSON.parse(canonical))["entries"]); assert.equal(entries.length, 1);
    const entry = entries[0]; assert.ok(entry);
    assert.equal(entry["digest"], record(item["reference"])["digest"], "installed.plugin-plan-artifact-binding");
    return [string(item["sourceId"]), canonical];
  }));
  for (const owned of view.acquisitions) {
    if (owned["description"] === null) { continue; }
    const canonical = record(record(owned["description"])["planning"])["canonical"];
    assert.equal(canonical, selected[string(owned["sourceId"])], "native acquisition must retain its original installation plan");
  }
  return selected;
}
export async function assertPluginRoots(enabled: boolean, owner: HostClient, expected: number): Promise<void> {
  if (!enabled) { return; }
  const runtime = record(record(await owner.call("inspect"))["runtime"]);
  const matches = records(runtime["generations"]).filter(item => item["generationId"] === "A"); assert.equal(matches.length, 1);
  const selected = matches[0]; assert.ok(selected);
  assert.equal(selected["pendingWork"], expected, "actual original A roots must remain owned until their own Promises settle");
}
export async function pluginBootstrap(enabled: boolean, owner: HostClient, cold: Inventory): Promise<Inventory | undefined> {
  if (!enabled) { return; }
  const booted = await inventory(owner);
  assert.equal(hooks(cold).calls, 1, "cold install must run the actual solver once");
  assert.equal(hooks(booted).calls, 0, "bootstrap must restore the original lock without solving again");
  assert.deepEqual(plans(booted), plans(cold)); return booted;
}
export async function assertUsefulPlugin(owner: HostClient, booted: Inventory | undefined): Promise<void> {
  if (booted === undefined) { return; }
  const actual = hooks(await inventory(owner)); const before = hooks(booted);
  assert.equal(actual.modules.length, 1); assert.equal(actual.decorated.length, before.decorated.length + 2);
  assert.equal(actual.validated.length, before.validated.length + 1, "actual Add validator must inspect the useful replacement result");
}
export async function heldPluginObserver(enabled: boolean, owner: HostClient, generation: "A" | "B"): Promise<ObserverHold | undefined> {
  if (!enabled) { return; }
  const name = "plugin-observer-" + generation;
  assert.deepEqual(await owner.call("observe-subscribe", { hold: name }), { status: "subscribed", generation });
  const foreground = record(await owner.call("invoke", { text: "actual authored observer " + generation }));
  assert.equal(foreground["status"], "returned"); assert.equal(foreground["generationId"], generation);
  const callback = await owner.event("observe-callback");
  assert.equal(record(callback["event"])["sourceGeneration"], generation);
  await owner.event("observer-work-held", { name });
  const observed = hooks(await inventory(owner)); const latest = observed.observed.at(-1); assert.ok(latest);
  assert.equal(latest["tag"], generation); assert.equal(record(latest["event"])["sourceGeneration"], generation);
  assert.equal(observed.observerCompleted.length, 0, "authored observer must still own its original Promise");
  if (generation === "A") {
    assert.deepEqual(observed.observerFactories, ["A"]);
    await assert.rejects(owner.call("observe-subscribe"));
    assert.deepEqual(hooks(await inventory(owner)).observerFactories, observed.observerFactories,
      "duplicate registration must refuse before executing the authored observer factory");
  }
  return { name, callback, foreground };
}
export async function assertPluginPublished(enabled: boolean, owner: HostClient, ready: Inventory, current: Inventory): Promise<void> {
  if (!enabled) { return; }
  assert.equal(hooks(current).calls, hooks(ready).calls, "B preparation restores its admitted exact lock");
  assert.deepEqual(plans(current), plans(ready));
  assert.equal(hooks(current).modules.length, 2, "only actual A and B modules evaluate");
  await owner.call("observe-unsubscribe");
}
export async function queuedPluginObservers(enabled: boolean, owner: HostClient): Promise<Record<string, unknown> | undefined> {
  if (!enabled) { return; }
  const queued = record(await owner.call("observe-inspect"));
  assert.equal(queued["active"], 2); assert.ok(number(queued["queued"]) > 0); return queued;
}
export async function assertPluginDisabled(owner: HostClient, queued: Record<string, unknown> | undefined): Promise<Record<string, unknown> | undefined> {
  if (queued === undefined) { return; }
  const sealed = record(await owner.call("observe-inspect"));
  assert.equal(sealed["active"], 2); assert.equal(sealed["queued"], 0); assert.equal(sealed["subscriptions"], 0);
  assert.equal(sealed["disclosures"], queued["disclosures"]);
  assert.ok(number(record(sealed["drops"])["activation"]) > number(record(queued["drops"])["activation"]));
  const retained = hooks(await inventory(owner)); assert.equal(retained.observed.length, 2); assert.equal(retained.observerCompleted.length, 0);
  assert.deepEqual(retained.observerFactories, ["A", "B"]);
  await assert.rejects(owner.call("observe-subscribe"));
  assert.deepEqual(hooks(await inventory(owner)).observerFactories, retained.observerFactories,
    "disabled registration must refuse before executing the authored observer factory"); return sealed;
}
export async function settlePluginObservers(owner: HostClient, observer: ObserverHold | undefined): Promise<void> {
  if (observer === undefined) { return; }
  await owner.call("release", { name: observer.name });
  const settled = await eventually("actual authored observer roots settle after disable", async () => record(await owner.call("observe-inspect")), value => value["active"] === 0);
  assert.equal(settled["queued"], 0); assert.equal(settled["disclosures"], 2);
  const complete = hooks(await inventory(owner)); assert.equal(complete.observed.length, 2); assert.equal(complete.observerCompleted.length, 2);
}
export async function assertPluginReboot(enabled: boolean, owner: HostClient, restored: Inventory, admitted: Inventory): Promise<void> {
  if (!enabled) { return; }
  assert.deepEqual(plans(restored), plans(admitted)); assert.equal(hooks(restored).calls, 0);
  assert.equal(hooks(restored).modules.length, 0); assert.equal(hooks(restored).observed.length, 0);
  const fresh = record(await owner.call("observe-inspect"));
  assert.equal(fresh["active"], 0); assert.equal(fresh["queued"], 0); assert.equal(fresh["disclosures"], 0);
}
export async function assertInvalidPluginOutput(owner: HostClient, cold: Inventory, bound: Inventory) {
  const original = hooks(bound); assert.deepEqual(plans(bound), plans(cold)); assert.equal(original.calls, hooks(cold).calls);
  const result = record(await owner.call("invoke", { text: "actual invalid output from selected B" }));
  assert.equal(result["status"], "failed"); assert.equal(result["generationId"], "B");
  const rejected = await inventory(owner); const actual = hooks(rejected);
  assert.equal(actual.validated.length, original.validated.length + 1, "actual Add validator must reject B after its provider returns");
  assert.equal(actual.decorated.length, original.decorated.length + 2); assert.equal(actual.calls, original.calls);
  assert.deepEqual(actual.modules, original.modules); assert.deepEqual(plans(rejected), plans(bound));
  return { outcome: result, originalPlans: plans(cold), retainedPlans: plans(rejected), hooks: actual };
}
