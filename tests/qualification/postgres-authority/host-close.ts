import assert from "node:assert/strict";
import type { CleanupReport, CloseSnapshot, UpdateSnapshot } from "../../../src/index.ts";
import type { PostgresAuthority } from "./authority.ts";
import type { ExclusiveDocumentIngress } from "./exclusive-ingress.ts";
import type { HistoryRequest } from "./history.ts";
import type { installedDocuments } from "./installed-owner.ts";
import type { ManagementIngress } from "./management-ingress.ts";
import type { createHostObservation, HostRuntime } from "./observation-bridge.ts";
import type { Emit } from "./protocol.ts";

type HostPhase = "open" | "draining" | "finalizing" | "closed";
interface ClosingOwners {
  readonly authority: PostgresAuthority;
  readonly runtime: HostRuntime | undefined;
  readonly ingress: ExclusiveDocumentIngress | undefined;
  readonly observation: ReturnType<typeof createHostObservation>;
  readonly installed: ReturnType<typeof installedDocuments> | undefined;
  readonly management: () => ManagementIngress | undefined;
  readonly originalCommands: ReadonlySet<Promise<unknown>>;
  readonly completions: ReadonlyMap<string, Promise<UpdateSnapshot>>;
  readonly originalHistory: HistoryRequest | undefined;
  readonly descriptors: readonly unknown[];
  readonly getPhase: () => HostPhase;
  readonly setPhase: (phase: HostPhase) => void;
  readonly unsafeEarlyIngressRelease: boolean;
  readonly emit: Emit;
}
const complete: CleanupReport = { complete: true, settled: true, debts: [] };

/** One closer for the existing Host owners; phase and management stay live in the Host. */
export function createHostClose(owners: ClosingOwners): (recover: boolean) => Promise<Record<string, unknown>> {
  const { authority, runtime, ingress, observation, installed, management, originalCommands,
    completions, originalHistory, descriptors, getPhase, setPhase, unsafeEarlyIngressRelease, emit } = owners;
  let originalRuntimeClose: Promise<CloseSnapshot> | undefined;
  let originalClose: Promise<Record<string, unknown>> | undefined;
  let finalization: Promise<Record<string, unknown>> | undefined;
  let historySealed = false; let historyDrainStarted = false;
  let historyRollover: Record<string, unknown> | undefined;
  function currentOwners() {
    return { currentRuntime: runtime?.inspect() ?? null, ingress: ingress?.inspect() ?? null, management: management()?.inspect() ?? null };
  }
  function resumeRecovery(): void { setPhase("draining"); management()?.recover(); }
  async function prepareHistoryClose(): Promise<Record<string, unknown> | undefined> {
    if (originalHistory === undefined) { return undefined; }
    if (!historySealed) {
      const sealed = await authority.historyControl("seal", originalHistory);
      if (sealed["status"] !== "sealed") {
        return { complete: false, runtime: null, ...currentOwners(), native: { complete: false, joined: false }, history: sealed, issues: [], phase: getPhase() };
      }
      historySealed = true;
    }
    if (!historyDrainStarted) {
      historyDrainStarted = true; observation.close(); originalRuntimeClose = runtime?.close();
      emit({ type: "history-draining", request: originalHistory });
    }
    return undefined;
  }
  async function finishHistoryClose(original: CloseSnapshot | null, issues: readonly string[]): Promise<Record<string, unknown> | undefined> {
    if (originalHistory === undefined || historyRollover?.["status"] === "rolled") { return undefined; }
    const joined = await authority.joinHistoryCalls();
    if (!joined.complete) {
      resumeRecovery();
      return { complete: false, runtime: original, native: joined, issues, phase: getPhase() };
    }
    historyRollover = await authority.historyControl("rollover", originalHistory);
    if (historyRollover["status"] !== "rolled") {
      resumeRecovery();
      return { complete: false, runtime: original, native: { complete: false, joined: true }, history: historyRollover, issues, phase: getPhase() };
    }
    return undefined;
  }
  async function finishClosing(): Promise<Record<string, unknown>> {
    const beforeDrain = await prepareHistoryClose();
    if (beforeDrain !== undefined) { return beforeDrain; }
    const original = await originalRuntimeClose ?? null;
    if (runtime !== undefined && !runtime.inspect().ownershipReleased) {
      return { complete: false, runtime: original, currentRuntime: runtime.inspect(), native: { complete: false, joined: false }, issues: [], phase: getPhase() };
    }
    await observation.drain();
    // Seal new history/recovery SQL before joining the original commands.
    // Existing release gates remain usable; they admit no new operation.
    setPhase("finalizing"); management()?.sealRecovery(); emit({ type: "close-finalizing" });
    const commands = await Promise.allSettled(originalCommands);
    const updates = await Promise.allSettled(completions.values());
    const cold = await installed?.closeCold() ?? complete;
    const issues = [...commands, ...updates].flatMap(outcome => outcome.status === "rejected"
      ? [outcome.reason instanceof Error ? outcome.reason.message : String(outcome.reason)] : []);
    if (!cold.complete || issues.length > 0) {
      resumeRecovery();
      return { complete: false, runtime: original, cold, native: { complete: false, joined: false }, issues, phase: getPhase() };
    }
    const afterDrain = await finishHistoryClose(original, issues);
    if (afterDrain !== undefined) { return afterDrain; }
    const native = await authority.close();
    if (!native.complete || issues.length > 0) {
      resumeRecovery();
      return { complete: false, runtime: original, native, issues, phase: getPhase() };
    }
    try { await ingress?.close(); await management()?.close(); }
    catch (cause) {
      resumeRecovery();
      return { complete: false, runtime: original, native, issues: [cause instanceof Error ? cause.message : String(cause)], phase: getPhase() };
    }
    setPhase("closed");
    return { complete: true, runtime: original, ...currentOwners(), native, descriptors, issues, phase: getPhase(),
      ...(historyRollover === undefined ? {} : { history: historyRollover }) };
  }
  function closeHost(recover: boolean): Promise<Record<string, unknown>> {
    if (!recover && originalClose !== undefined) { return originalClose; }
    if (finalization !== undefined) { return finalization; }
    assert.ok(getPhase() === "open" || getPhase() === "draining");
    if (getPhase() === "open") {
      setPhase("draining"); ingress?.seal(); management()?.seal();
      if (originalHistory === undefined) { observation.close(); originalRuntimeClose = runtime?.close(); }
      if (unsafeEarlyIngressRelease) { ingress?.deliberatelyReleasePath(); }
      emit({ type: "close-draining" });
    }
    // Held admitted work is released only by its actual caller/control, never
    // by shutdown convenience. Incomplete close keeps the endpoint and owner.
    const current = finishClosing(); finalization = current; originalClose ??= current;
    void current.then(() => { finalization = undefined; return null; }, () => { finalization = undefined; return null; });
    return current;
  }
  return closeHost;
}
