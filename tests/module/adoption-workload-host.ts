import assert from "node:assert/strict";
import { closeSync, fstatSync, openSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createUpdateRuntime, type CleanupReport, type UpdateHandle, type UpdateLimits } from "../../src/index.ts";
import { candidate, createBarriers, type Command, type DocumentState, type Entry, type Reply } from "./host-contract.ts";
import { createNodeAuthority } from "./native-node-authority.ts";
export interface FileIdentity { readonly descriptor: number; readonly device: string; readonly inode: string }
export interface OwnedFile extends FileIdentity { readonly path: string }

/** The original close failed during acquisition. Descriptor/path identify unresolved custody, not release. */
export class FileAcquisitionCleanupError extends AggregateError {
  readonly descriptor: number;
  readonly path: string;
  constructor(descriptor: number, path: string, primary: unknown, cleanup: unknown) {
    super([primary, cleanup], "file acquisition and original descriptor cleanup failed", { cause: { descriptor, path } });
    this.name = "FileAcquisitionCleanupError";
    this.descriptor = descriptor; this.path = path;
  }
}

/** Inspect the kernel descriptor, including identity after descriptor-number reuse. */
export function observeNativeFile(identity: FileIdentity): boolean {
  try {
    const actual = fstatSync(identity.descriptor);
    return String(actual.dev) === identity.device && String(actual.ino) === identity.inode;
  } catch (cause) {
    if (cause instanceof Error && "code" in cause && cause.code === "EBADF") { return false; }
    throw cause;
  }
}

export const workloadLimits: UpdateLimits = { maxAttempts: 16, maxCandidates: 1, maxRetainedPredecessors: 1, maxActiveWork: 8 };
const complete: CleanupReport = { complete: true, settled: true, debts: [] };
export interface WorkloadPhase { readonly name: string; readonly generation: string; readonly milliseconds: number; readonly atMilliseconds: number }

export function fileOwner(directory: string, generation: string, identities: OwnedFile[], debt: ReadonlySet<string>) {
  const path = join(directory, generation);
  const descriptor = openSync(path, "wx+");
  let identity: OwnedFile;
  try {
    writeFileSync(descriptor, "owned document capability\n");
    const stat = fstatSync(descriptor);
    identity = { descriptor, device: String(stat.dev), inode: String(stat.ino), path };
    identities.push(identity);
  } catch (cause) {
    try { closeSync(descriptor); }
    catch (cleanup) { throw new FileAcquisitionCleanupError(descriptor, path, cause, cleanup); }
    throw cause;
  }
  let closed = false;
  return {
    use: () => { assert.ok(observeNativeFile(identity), "the exact native file is still owned"); },
    close: (): Promise<CleanupReport> => {
      if (closed) { return Promise.resolve(complete); }
      if (debt.has(generation)) {
        return Promise.resolve({ complete: false, settled: true, debts: [{ generation, reason: "injected-close-debt" }] });
      }
      assert.ok(observeNativeFile(identity), "owner must close its original descriptor identity");
      closeSync(descriptor); closed = true;
      return Promise.resolve(complete);
    },
  };
}

/** Both the static and live paths perform this same useful operation and native check. */
export function view(generation: string, document: DocumentState, use: () => void): Reply {
  use();
  return { kind: "view", generation, revision: document.revision,
    text: generation === "A" ? document.text : document.text.toUpperCase() };
}

export async function createHost(id: string, directory: string, phases: WorkloadPhase[], epoch: number) {
  const authority = createNodeAuthority(id);
  const barriers = createBarriers();
  const identities: OwnedFile[] = [];
  const unresolvedAcquisitions: FileAcquisitionCleanupError[] = [];
  const debt = new Set<string>();
  const adopted = new Map<string, PromiseWithResolvers<void>>();
  const started = new Map<string, number>();
  const phase = (name: string, generation: string, began: number) => {
    phases.push({ name, generation, milliseconds: performance.now() - began, atMilliseconds: began - epoch });
  };
  function adoption(generation: string) {
    let result = adopted.get(generation);
    if (!result) { result = Promise.withResolvers<void>(); adopted.set(generation, result); }
    return result;
  }
  function prepare(generation: string) {
    const began = performance.now();
    let owner: ReturnType<typeof fileOwner>;
    try { owner = fileOwner(directory, generation, identities, debt); }
    catch (cause) {
      if (cause instanceof FileAcquisitionCleanupError) { unresolvedAcquisitions.push(cause); }
      throw cause;
    }
    const invoke: Entry = async (context, command) => {
      if ("barrier" in command) { await barriers.wait(command.barrier); }
      if (command.kind === "nested") {
        const child = await context.invoke({ kind: "view" });
        assert.ok(child.status === "returned");
        return child.value;
      }
      if (command.kind === "edit" || command.kind === "held-edit") {
        owner.use();
        return { kind: "effect", effect: authority.write(generation, command.expected, command.text) };
      }
      return view(generation, authority.document(), owner.use);
    };
    phase("preparation", generation, began);
    return { invoke, close: async () => {
      const cleanup = performance.now();
      try { return await owner.close(); } finally { phase("native-cleanup", generation, cleanup); }
    } };
  }
  const initial = prepare("A");
  try {
    const runtime = createUpdateRuntime<readonly [Command], Reply>({
      domainId: id, limits: workloadLimits,
      authority: { read: authority.read, lookup: authority.lookup, publish: async request => {
        const began = performance.now();
        try { return await authority.publish(request); }
        finally { phase("authority-publication", request.candidate.generationId, began); }
      } },
      compatibility: { check: ({ candidate: value }) => value.contract.id === "document-operation" && value.contract.revision === "1"
        ? { status: "compatible" } : { status: "refused", reason: "unsupported-contract" } },
      initial: { candidate: candidate("A"), invoke: initial.invoke, release: initial.close },
      preparation: { open: context => {
        let owner: ReturnType<typeof prepare> | undefined;
        let acquisitionFailure: FileAcquisitionCleanupError | undefined;
        return { prepare: () => {
          try { owner = prepare(context.request.candidate.generationId); return owner; }
          catch (cause) { if (cause instanceof FileAcquisitionCleanupError) { acquisitionFailure = cause; } throw cause; }
        }, close: () => owner?.close() ?? Promise.resolve(acquisitionFailure
          ? { complete: false, settled: true, debts: [{ reason: "unresolved-file-acquisition",
            descriptor: acquisitionFailure.descriptor, path: acquisitionFailure.path }] } : complete) };
      } },
      adoption: { args: [{ kind: "view" }], accept: value => {
        assert.ok(value.kind === "view");
        const useful = value.text === authority.document().text.toUpperCase();
        assert.ok(useful);
        phase("start-to-useful-adoption", value.generation, started.get(value.generation) ?? epoch);
        adoption(value.generation).resolve();
        return useful;
      } },
    });
    return { authority, runtime, barriers, identities, unresolvedAcquisitions, debt, adopted: (generation: string) => adoption(generation).promise,
      start: (generation: string, revision = "1"): UpdateHandle => {
        const value = candidate(generation);
        started.set(generation, performance.now());
        const result = runtime.startUpdate({ attemptId: "update/" + generation, candidate: { ...value, contract: { ...value.contract, revision } } });
        assert.ok(result.status === "started");
        return result.handle;
      } };
  } catch (cause) {
    // Construction did not transfer the initial native owner.
    try { await initial.close(); }
    catch (cleanup) { throw new AggregateError([cause, cleanup], "construction and untransferred-owner cleanup failed"); }
    authority.dispose(); throw cause;
  }
}
export type WorkloadHost = Awaited<ReturnType<typeof createHost>>;


