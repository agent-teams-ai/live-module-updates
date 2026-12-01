import assert from "node:assert/strict";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { startOwner, type OwnedProcess } from "./process-fixture.ts";
import { sql, type PgConnection } from "./infrastructure.ts";
import { parseState, record, string, type HostConfig, type State } from "./protocol.ts";

type Message = Record<string, unknown>;
interface Waiter { readonly matches: (message: Message) => boolean; readonly reply: PromiseWithResolvers<Message> }

async function observed<T>(original: Promise<T>, description: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([original, new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => { reject(new Error("native observation timed out: " + description)); }, 15_000);
      timer.unref();
    })]);
  } finally { if (timer !== undefined) { clearTimeout(timer); } }
}

/** Only transport/observation; the parent never supplies authoritative answers. */
export class HostClient {
  readonly native: OwnedProcess;
  readonly lockFile: string;
  readonly #clients: Set<number>;
  readonly #pending = new Map<string, PromiseWithResolvers<unknown>>();
  readonly #events: Message[] = [];
  readonly #waiters: Waiter[] = [];
  #sequence = 0;
  #failure: unknown;
  constructor(native: OwnedProcess, lockFile: string, clients: Set<number>) {
    this.native = native; this.lockFile = lockFile; this.#clients = clients;
    void this.#pump().catch((cause: unknown) => {
      this.#failure = cause;
      for (const pending of this.#pending.values()) { pending.reject(cause); } this.#pending.clear();
      for (const waiter of this.#waiters.splice(0)) { waiter.reply.reject(cause); }
    });
  }
  async #pump(): Promise<void> {
    for (;;) {
      const message = record(await this.native.nextMessage());
      if (message["type"] === "reply") {
        const id = string(message["id"]); const pending = this.#pending.get(id); assert.ok(pending, "unowned Host reply");
        this.#pending.delete(id);
        if (message["ok"] === true) { pending.resolve(message["value"]); }
        else { pending.reject(new Error(string(message["error"]))); }
      } else {
        const index = this.#waiters.findIndex(waiter => waiter.matches(message));
        if (index >= 0) { this.#waiters.splice(index, 1)[0]?.reply.resolve(message); }
        else { this.#events.push(message); assert.ok(this.#events.length < 256, "bounded observer event history"); }
      }
    }
  }
  call(command: string, fields: Readonly<Record<string, unknown>> = {}): Promise<unknown> {
    if (this.#failure !== undefined) { return Promise.reject(this.#failure); }
    const id = "request/" + ++this.#sequence; const pending = Promise.withResolvers<unknown>(); this.#pending.set(id, pending);
    // Tests may intentionally kill the owner before awaiting the original reply.
    void pending.promise.catch(() => null);
    void this.native.send({ id, command, ...fields }).catch((cause: unknown) => { this.#pending.delete(id); pending.reject(cause); });
    const observation = observed(pending.promise, "Host command " + command);
    void observation.catch(() => null); return observation;
  }
  event(type: string, fields: Readonly<Record<string, unknown>> = {}): Promise<Message> {
    const matches = (message: Message) => message["type"] === type && Object.entries(fields).every(([key, value]) => message[key] === value);
    const index = this.#events.findIndex(matches);
    if (index >= 0) { const found = this.#events.splice(index, 1)[0]; assert.ok(found); return Promise.resolve(found); }
    if (this.#failure !== undefined) { return Promise.reject(this.#failure); }
    const reply = Promise.withResolvers<Message>(); this.#waiters.push({ matches, reply });
    void reply.promise.catch(() => null); return observed(reply.promise, "Host event " + type + " " + JSON.stringify(fields));
  }
  async ready(): Promise<State> {
    const ready = await this.event("ready"); assert.equal(ready["pid"], this.native.pid);
    return parseState(ready["state"]);
  }
  async finish(original?: Promise<unknown>): Promise<Message> {
    const result = record(await (original ?? this.call("close")));
    assert.equal(result["complete"], true, "Host retained native ownership");
    assert.deepEqual(result["issues"], [], "normal Host close retained original operation failures");
    assert.equal(record(result["native"])["complete"], true, "normal close retained uncertain original calls");
    const runtime = result["runtime"];
    if (runtime !== null) { assert.equal(record(runtime)["complete"], true, "LMU ownership did not close"); }
    assert.deepEqual(await observed(this.native.exited, "normal Node owner exit"), { code: 0, signal: null }, this.native.stderr());
    return result;
  }
  async kill(): Promise<void> {
    await this.terminate(); assert.deepEqual(await observed(this.native.exited, "killed Node owner exit"), { code: null, signal: "SIGKILL" });
  }
  async terminate(): Promise<void> {
    const failures: unknown[] = [];
    try {
      const initial = await processState(this.native.pid);
      if (!["gone", "Z", "X"].includes(initial)) {
        this.native.signal("SIGSTOP");
        const stopped = await eventually("Node quiesced before original SQL child census", () => processState(this.native.pid), value => ["T", "gone", "Z", "X"].includes(value));
        if (stopped === "T") {
          // All SQL clients are direct execFile children. With every Node
          // thread stopped, no callback can spawn another readback/lookup child
          // between this actual kernel census and the owner's SIGKILL.
          const children = await readFile("/proc/" + this.native.pid + "/task/" + this.native.pid + "/children", "utf8");
          for (const child of children.trim().split(/\s+/u).filter(value => value.length > 0)) {
            const pid = Number(child); assert.ok(Number.isSafeInteger(pid) && pid > 0); this.#clients.add(pid);
          }
        }
      }
    } catch (cause) { failures.push(cause); }
    try { await this.native.close(); } catch (cause) { failures.push(cause); }
    if (failures.length === 1) { throw failures[0]; }
    if (failures.length > 1) { throw new AggregateError(failures, "native owner census and/or original process exit failed"); }
  }
}

export interface Campaign {
  readonly connection: PgConnection;
  readonly directory: string;
  readonly script: string;
  readonly owners: HostClient[];
  readonly orphanClients: Set<number>;
}
export async function launch(campaign: Campaign, domain: string, options: Partial<Pick<HostConfig, "unsafeGate" | "mode" | "law" | "maxAttempts" | "ingress" | "management" | "unsafeEarlyIngressRelease" | "incompleteInitialRelease" | "installed" | "failInstalledPreparation">> = {}): Promise<HostClient> {
  const directory = join(campaign.directory, domain); await mkdir(directory, { recursive: true, mode: 0o700 });
  const config: HostConfig = { connection: campaign.connection, domain, directory, mode: options.mode ?? "runtime",
    ...(options.maxAttempts === undefined ? {} : { maxAttempts: options.maxAttempts }),
    ...(options.ingress === undefined ? {} : { ingress: options.ingress }),
    ...(options.management === undefined ? {} : { management: options.management }),
    ...(options.unsafeEarlyIngressRelease === true ? { unsafeEarlyIngressRelease: true } : {}),
    ...(options.incompleteInitialRelease === true ? { incompleteInitialRelease: true } : {}),
    ...(options.installed === undefined ? {} : { installed: options.installed }),
    ...(options.failInstalledPreparation === true ? { failInstalledPreparation: true } : {}),
    ...(options.law === undefined ? {} : { law: options.law }),
    ...(options.unsafeGate === true ? { unsafeGate: true } : {}) };
  const path = join(directory, "config-" + campaign.owners.length + ".json"); await writeFile(path, JSON.stringify(config), { mode: 0o600 });
  const lockFile = join(directory, "owner.lock");
  const native = await startOwner({ lockFile, script: campaign.script, args: [path] });
  const owner = new HostClient(native, lockFile, campaign.orphanClients); campaign.owners.push(owner); return owner;
}

/** Timeout is a failing observation, never evidence of release or noncommit. */
export async function eventually<T>(description: string, read: () => Promise<T>, accepts: (value: T) => boolean): Promise<T> {
  const deadline = performance.now() + 10_000; let value: T;
  do {
    value = await read(); if (accepts(value)) { return value; }
    await delay(10);
  } while (performance.now() < deadline);
  throw new Error("native evidence did not establish " + description + ": " + JSON.stringify(value));
}
export async function state(connection: PgConnection, domain: string): Promise<State> {
  return parseState(JSON.parse(await sql(connection,
    "SELECT test_lmu_authority.snapshot(d) FROM test_lmu_authority.domains d WHERE domain_id=:'domain';", { domain })));
}
export async function originalIntent(connection: PgConnection, domain: string, attempt: string): Promise<Message | null> {
  const value: unknown = JSON.parse(await sql(connection,
    "SELECT coalesce((SELECT jsonb_build_object('phase',phase,'request',request,'receipt',receipt) FROM test_lmu_authority.intents WHERE domain_id=:'domain' AND attempt_id=:'attempt'),'null'::jsonb);", { domain, attempt }));
  return value === null ? null : record(value);
}
export async function backend(connection: PgConnection, applicationName: string): Promise<Message | undefined> {
  const rows: unknown = JSON.parse(await sql(connection,
    "SELECT coalesce(jsonb_agg(jsonb_build_object('pid',pid,'waitType',wait_event_type,'waitEvent',wait_event,'state',state,'blockers',pg_blocking_pids(pid))), '[]'::jsonb) FROM pg_stat_activity WHERE application_name=:'application';",
    { application: applicationName }));
  assert.ok(Array.isArray(rows)); assert.ok(rows.length <= 1, "native backend identity is ambiguous");
  return rows.length === 0 ? undefined : record(rows[0]);
}
export async function processState(pid: number): Promise<string> {
  try {
    const text = await readFile("/proc/" + pid + "/status", "utf8"); const value = /^State:\s+([A-Z])/mu.exec(text)?.[1];
    assert.ok(value !== undefined && value.length > 0); return value;
  }
  catch (cause) {
    // A task may exit after procfs opens its status file; read then reports ESRCH.
    // Native ownership still settles through each original captured exit/cleanup join.
    if (cause instanceof Error && "code" in cause && (cause.code === "ENOENT" || cause.code === "ESRCH")) { return "gone"; }
    throw cause;
  }
}
export async function useful(owner: HostClient, generation: string, text = "useful document"): Promise<void> {
  assert.deepEqual(await owner.call("invoke", { text }), { status: "returned", generationId: generation, value: generation + ":" + text });
}
export async function closed(owner: HostClient): Promise<void> { assert.equal(record(await owner.call("invoke", { text: "must refuse" }))["status"], "refused"); }
export async function update(owner: HostClient, attempt: string, generation: string): Promise<Message> {
  const start = record(await owner.call("start", { attempt, generation })); assert.equal(start["status"], "started");
  const result = record(await owner.call("completion", { attempt })); assert.equal(record(result["publication"])["status"], "committed");
  return start;
}
export function number(value: unknown): number { assert.equal(typeof value, "number"); assert.ok(typeof value === "number" && Number.isSafeInteger(value)); return value; }
