import assert from "node:assert/strict";
import { closeSync, fstatSync, openSync, readFileSync, readdirSync, readSync, statSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import type { BoundInvocation, CandidateDescription, InvocationOutcome, PreparationPort, UpdateHandle, UpdateRuntime } from "../../src/index.ts";
import { openPostgresAuthorityStore } from "../../src/postgres.ts";

function record(value: unknown): Record<string, unknown> {
  assert.ok(typeof value === "object" && value !== null && !Array.isArray(value)); return value as Record<string, unknown>;
}
function string(value: unknown): string { assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value; }
const input = record(JSON.parse(process.argv[2] ?? "null"));
const database = record(input["connection"]);
const connection = { host: string(database["host"]), database: string(database["database"]), user: string(database["user"]) };
const directory = string(input["directory"]); const domainId = string(input["domainId"]);
const lockPath = join(directory, "host.lock"); const lockStat = statSync(lockPath, { bigint: true });
const lockDescriptors = readdirSync("/proc/self/fd").map(Number).filter(fd => {
  try {
    const actual = fstatSync(fd, { bigint: true });
    return actual.dev === lockStat.dev && actual.ino === lockStat.ino;
  } catch (cause) {
    if (cause instanceof Error && "code" in cause && cause.code === "EBADF") { return false; }
    throw cause;
  }
});
assert.equal(lockDescriptors.length, 1, "the exec'd Node must retain the single original flock descriptor");
const lockFd = lockDescriptors[0]; assert.ok(lockFd !== undefined);
assert.match(readFileSync("/proc/self/fdinfo/" + lockFd, "utf8"), new RegExp("FLOCK\\s+ADVISORY\\s+WRITE\\s+" + process.pid + "\\s"));
const foreignFd = openSync(join(directory, "foreign.txt"), "r");
const candidate = (generationId: string): CandidateDescription => ({ generationId, closureId: "document/" + generationId,
  contract: { id: "native-document", revision: "1" }, profile: "cooperative-operation-v1" });
const captures: Record<string, number> = {}; const acquisitions: Record<string, number> = {};
const closes: Record<string, number> = {}; const physicalCloses: Record<string, number> = {};
const holds = new Map<string, PromiseWithResolvers<void>>(); const handles = new Map<string, UpdateHandle>();
let invocationHold: PromiseWithResolvers<void> | undefined;
let heldInvocation: Promise<InvocationOutcome<string>> | undefined;
let heldInvocationEntered = false; let heldInvocationSettled = false;
let cleanupAllowed = input["cleanupAllowed"] !== false;
const preparation: PreparationPort<readonly [string], string> = {
  open(context) {
    const generation = context.request.candidate.generationId;
    captures[generation] = (captures[generation] ?? 0) + 1;
    let descriptor: number | undefined;
    return {
      async prepare() {
        assert.equal(descriptor, undefined, "the original preparation is never rerun");
        descriptor = openSync(join(directory, generation + ".txt"), "r");
        acquisitions[generation] = (acquisitions[generation] ?? 0) + 1;
        if (input["failInitial"] === true && generation === "A") { throw new Error("native initial readiness failed"); }
        await holds.get(generation)?.promise;
        const prepared = { async invoke(invocation: BoundInvocation<readonly [string], string>, text: string): Promise<string> {
          assert.equal(this, prepared, "prepared receiver must survive initial attachment and update");
          assert.equal(invocation.generationId, generation);
          if (invocationHold !== undefined && text === "held-A") {
            assert.equal(generation, "A"); heldInvocationEntered = true;
            await invocationHold.promise;
          }
          assert.ok(descriptor !== undefined); const size = fstatSync(descriptor).size;
          assert.ok(size < 4096); const bytes = Buffer.alloc(size);
          assert.equal(readSync(descriptor, bytes, 0, size, 0), size);
          return generation + ":" + bytes.toString("utf8") + ":" + text;
        } };
        return prepared;
      },
      async close() {
        closes[generation] = (closes[generation] ?? 0) + 1;
        if (descriptor === undefined) { return { complete: true, settled: true, debts: [] }; }
        if (!cleanupAllowed) { return { complete: false, settled: true, debts: ["native descriptor still owned"] }; }
        closeSync(descriptor); descriptor = undefined;
        physicalCloses[generation] = (physicalCloses[generation] ?? 0) + 1;
        return { complete: true, settled: true, debts: [] };
      },
    };
  },
};
const store = await openPostgresAuthorityStore(connection); await store.install();
const openDomain = input["existing"] === true ? store.openExisting : store.create;
const session = await openDomain({ domainId, incarnation: "process-qualification-v1", initial: candidate("A"),
  history: { maxAttempts: 3, maxBytes: 65_536 }, lock: { path: lockPath, fd: lockFd } });
let runtime: UpdateRuntime<readonly [string], string> | undefined;
async function attach(): Promise<string> {
  const attached = await session.attach({ preparation, compatibility: { check: () => ({ status: "compatible" }) },
    limits: { maxAttempts: 16, maxCandidates: 8, maxRetainedPredecessors: 8, maxActiveWork: 8 } });
  if (attached.status === "attached") { runtime = attached.runtime; }
  return attached.status;
}
function witness(): unknown {
  fstatSync(foreignFd);
  return { pid: process.pid, state: session.inspect(), captures: { ...captures }, acquisitions: { ...acquisitions },
    closes: { ...closes }, physicalCloses: { ...physicalCloses }, foreignOpen: true, heldInvocationEntered, heldInvocationSettled };
}
function output(value: unknown): void { process.stdout.write(JSON.stringify(value) + "\n"); }
let attachment: string;
try { attachment = await attach(); }
catch (cause) { attachment = "failed"; assert.ok(cause instanceof Error); }
output({ type: "ready", attachment, witness: witness() });

// Fixed, sequential TEST controls; native Host authority always comes from the installed package.
const lines = createInterface({ input: process.stdin });
for await (const line of lines) {
  assert.ok(Buffer.byteLength(line) <= 4096, "bounded process qualification command");
  const message = record(JSON.parse(line)); const op = string(message["op"]);
  try {
    let result: unknown;
    switch (op) {
      case "witness": result = witness(); break;
      case "invoke": assert.ok(runtime); result = await runtime.invoke(string(message["text"])); break;
      case "hold-invocation": {
        assert.ok(runtime); assert.equal(heldInvocation, undefined); invocationHold = Promise.withResolvers<void>();
        heldInvocation = runtime.invoke("held-A");
        void heldInvocation.then(() => { heldInvocationSettled = true; return void 0; }, () => { heldInvocationSettled = true; return void 0; });
        result = witness(); break;
      }
      case "release-invocation": assert.ok(invocationHold); invocationHold.resolve(); result = true; break;
      case "held-result": assert.ok(heldInvocation); result = await heldInvocation; break;
      case "start": {
        assert.ok(runtime); const generation = string(message["generation"]); const attempt = string(message["attempt"]);
        if (message["hold"] === true) { holds.set(generation, Promise.withResolvers<void>()); }
        const started = runtime.startUpdate({ attemptId: attempt, candidate: candidate(generation) });
        if (started.status !== "refused") { handles.set(attempt, started.handle); }
        result = started.status === "refused" ? started : { status: started.status }; break;
      }
      case "completion": {
        const handle = handles.get(string(message["attempt"])); assert.ok(handle); result = await handle.completion; break;
      }
      case "first-publication": {
        const handle = handles.get(string(message["attempt"])); assert.ok(handle); result = await handle.firstPublication; break;
      }
      case "original": result = await session.original(string(message["attempt"])); break;
      case "reconcile": result = await session.reconcile(); break;
      case "enabled": assert.equal(typeof message["value"], "boolean"); result = await session.setEnabled(message["value"] === true); break;
      case "attach": result = await attach(); break;
      case "cleanup": cleanupAllowed = message["value"] === true; result = witness(); break;
      case "close": result = await session.close(); break;
      case "retry": result = await session.retryCleanup(); break;
      case "quit": {
        const closed = await session.close(); assert.equal(closed.complete, true);
        await store.close(); closeSync(foreignFd); output({ ok: true, value: closed }); lines.close(); process.stdin.destroy(); break;
      }
      default: throw new Error("unknown process qualification command: " + op);
    }
    if (op === "quit") { break; }
    output({ ok: true, value: result });
  } catch (cause) {
    output({ ok: false, error: cause instanceof Error ? cause.message : String(cause) });
  }
}
