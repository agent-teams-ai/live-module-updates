import assert from "node:assert/strict";
import { open, type FileHandle } from "node:fs/promises";
import { createInterface } from "node:readline";
import { isMainThread, parentPort, Worker } from "node:worker_threads";
import type { BoundInvocation, CandidateDescription, PreparationPort, UpdateHandle, UpdateRuntime } from "../../src/index.ts";
import { openPostgresAuthorityStore, type PostgresAuthorityConnection, type PostgresDomainOptions, type PostgresHostSession } from "../../src/postgres.ts";

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function object(value: unknown): Record<string, unknown> { assert.ok(isRecord(value)); return value; }
function string(value: unknown): string { assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value; }
function number(value: unknown): number { assert.equal(typeof value, "number"); assert.ok(typeof value === "number"); return value; }
function candidate(id: string): CandidateDescription {
  return { generationId: id, closureId: "closure/" + id, contract: { id: "text", revision: "1" }, profile: "cooperative-operation-v1" };
}
function failure(cause: unknown): string {
  return cause instanceof Error ? cause.message + (cause.cause !== undefined ? ": " + failure(cause.cause) : "") : String(cause);
}
const input = object(JSON.parse(process.argv[2] ?? ""));
const connectionInput = object(input["connection"]);
const connection: PostgresAuthorityConnection = { host: string(connectionInput["host"]), database: string(connectionInput["database"]),
  user: string(connectionInput["user"]), ...(connectionInput["port"] === undefined ? {} : { port: number(connectionInput["port"]) }) };
const lock = string(input["lock"]); const resource = string(input["resource"]); const domainId = string(input["domain"]);
const history = object(input["history"]);
const options: PostgresDomainOptions = { domainId, incarnation: "incarnation/1", initial: candidate("A"),
  history: { maxAttempts: number(history["maxAttempts"]), maxBytes: number(history["maxBytes"]),
    ...(history["retention"] === "recent" ? { retention: "recent" as const } : {}) }, lock: { path: lock, fd: 3 } };
const store = await openPostgresAuthorityStore(connection);
if (input["install"] !== false) { await store.install(); }
const selectedOpen = input["install"] === false ? store.openExisting : store.create;
let session: PostgresHostSession | undefined; let runtime: UpdateRuntime<[string], string> | undefined;
let compatible = true; let cleanupDebt = false; let requiredBasis: string | undefined;
const held = new Map<string, PromiseWithResolvers<void>>();
const captures: Record<string, number> = {}; const prepared: Record<string, number> = {}; const released: Record<string, number> = {};
const handles = new Map<string, UpdateHandle>();
function emit(value: unknown): void { process.stdout.write(JSON.stringify(value) + "\n"); }
function requiredSession(): PostgresHostSession { assert.ok(session); return session; }
function requiredRuntime(): UpdateRuntime<[string], string> { assert.ok(runtime); return runtime; }
const preparation: PreparationPort<[string], string> = {
  open(context) {
    const generation = context.request.candidate.generationId;
    captures[generation] = (captures[generation] ?? 0) + 1;
    let file: FileHandle | undefined;
    return {
      async prepare() {
        prepared[generation] = (prepared[generation] ?? 0) + 1;
        file = await open(resource, "r");
        emit({ event: "prepared", generation, fd: file.fd });
        await held.get(generation)?.promise;
        const originalFile = file;
        return { prefix: generation, async invoke(this: { readonly prefix: string }, _context: BoundInvocation<[string], string>, text: string) {
          assert.equal(this.prefix, generation, "original prepared method receiver was lost");
          const bytes = Buffer.alloc(32);
          const result = await originalFile.read(bytes, 0, bytes.length, 0);
          return this.prefix + ":" + bytes.toString("utf8", 0, result.bytesRead) + ":" + text;
        } };
      },
      async close() {
        if (cleanupDebt && file) { return { complete: false, settled: true, debts: ["native descriptor retained"] }; }
        if (file) { await file.close(); file = undefined; }
        released[generation] = (released[generation] ?? 0) + 1;
        return { complete: true, settled: true, debts: [] };
      },
    };
  },
};
async function command(message: Record<string, unknown>): Promise<unknown> {
  switch (message["command"]) {
    case "open": session = await selectedOpen(options); return session.inspect();
    case "open-different": return await selectedOpen({ ...options, history: { ...options.history, maxAttempts: options.history.maxAttempts + 1 } });
    case "create": session = await store.create(options); return session.inspect();
    case "existing": session = await store.openExisting(options); return session.inspect();
    case "attach": {
      const attached = await requiredSession().attach({ preparation, compatibility: { check: context => compatible && (requiredBasis === undefined || context.current.basis === requiredBasis)
        ? { status: "compatible" } : { status: "refused", reason: "schema-changed" } },
      limits: { maxAttempts: 16, maxCandidates: 4, maxRetainedPredecessors: 4, maxActiveWork: 16 } });
      if (attached.status === "attached") { runtime = attached.runtime; }
      return { status: attached.status, inspect: requiredSession().inspect() };
    }
    case "update": {
      const description = candidate(string(message["generation"]));
      const result = requiredRuntime().startUpdate({ attemptId: string(message["attempt"]), candidate: message["closure"] === undefined
        ? description : { ...description, closureId: string(message["closure"]) } });
      if (result.status === "refused") { return result; }
      handles.set(result.handle.attemptId, result.handle);
      return { status: result.status, first: await result.handle.firstPublication, snapshot: result.handle.inspect() };
    }
    case "create-intent": return requiredSession().createIntent({ closureId: string(message["closure"]), contract: { id: "text", revision: "1" }, profile: "cooperative-operation-v1" });
    case "completion": { const handle = handles.get(string(message["attempt"])); assert.ok(handle); return await handle.completion; }
    case "forget-handle": return handles.delete(string(message["attempt"]));
    case "invoke": return await requiredRuntime().invoke(string(message["text"]));
    case "inspect": return { host: requiredSession().inspect(), runtime: runtime?.inspect(), captures, prepared, released };
    case "original": return await requiredSession().original(string(message["attempt"]));
    case "update-inspect": { const handle = handles.get(string(message["attempt"])); assert.ok(handle); return handle.inspect(); }
    case "reconcile": return await requiredSession().reconcile();
    default: return await controlCommand(message);
  }
}
async function controlCommand(message: Record<string, unknown>): Promise<unknown> {
  switch (message["command"]) {
    case "disable": return await requiredSession().setEnabled(false);
    case "enable": return await requiredSession().setEnabled(true);
    case "invalidate": return await requiredSession().invalidateBasis();
    case "close": return await requiredSession().close();
    case "runtime-close": return await requiredRuntime().close();
    case "retry-cleanup": return await requiredSession().retryCleanup();
    case "close-store": await store.close(); return true;
    case "thread-reentry": return await new Promise<unknown>((resolve, reject) => {
      const duplicate = new Worker(new URL(import.meta.url), { argv: [JSON.stringify(input)] });
      let observed: unknown;
      duplicate.once("message", (value: unknown) => { observed = value; }); duplicate.once("error", reject);
      duplicate.once("exit", code => { if (code === 0 && observed !== undefined) { resolve(observed); }
        else { reject(new Error("Duplicate installed Host realm did not settle: " + code)); } });
    });
    default: return fixtureCommand(message);
  }
}
function fixtureCommand(message: Record<string, unknown>): unknown {
  switch (message["command"]) {
    case "cleanup-debt": cleanupDebt = message["value"] === true; return true;
    case "compatible": compatible = message["value"] === true; return true;
    case "require-basis": requiredBasis = string(message["basis"]); return true;
    case "hold": { const generation = string(message["generation"]); assert.equal(held.has(generation), false);
      held.set(generation, Promise.withResolvers<void>()); return true; }
    case "release": { const generation = string(message["generation"]); held.get(generation)?.resolve(); held.delete(generation); return true; }
    default: throw new Error("Unknown worker command");
  }
}
if (isMainThread) {
  const reader = createInterface({ input: process.stdin });
  let pending = 0;
  reader.on("line", (text: string) => {
    assert.ok(Buffer.byteLength(text) <= 65_536 && pending < 32, "bounded native command input");
    const message = object(JSON.parse(text)); const id = number(message["id"]); pending += 1;
    void command(message).then(value => { emit({ id, value }); return null; }, (cause: unknown) => { emit({ id, error: failure(cause) }); return null; }).finally(() => { pending -= 1; });
  });
  emit({ ready: true, pid: process.pid });
} else {
  let observation: unknown;
  try { const duplicate = await store.openExisting(options); await duplicate.close(); observation = { opened: true }; }
  catch (cause) { observation = { opened: false, error: failure(cause) }; }
  await store.close(); assert.ok(parentPort); parentPort.postMessage(observation, []);
}
