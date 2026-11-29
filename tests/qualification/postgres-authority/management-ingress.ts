import assert from "node:assert/strict";
import { timingSafeEqual } from "node:crypto";
import { chmod } from "node:fs/promises";
import { createServer, type Socket } from "node:net";
import { managementLane, parseManagementCall, parseManagementEndpoint, type ManagementCall, type ManagementEndpoint } from "./management-wire.ts";
import { record, type Emit } from "./protocol.ts";

/** One bounded administrative request per private connection; no fixture controls. */
export class ManagementIngress {
  readonly #endpoint: ManagementEndpoint;
  readonly #domain: string;
  readonly #dispatch: (call: ManagementCall) => Promise<unknown>;
  readonly #emit: Emit;
  readonly #server = createServer(socket => { this.#accept(socket); });
  readonly #sockets = new Map<Socket, Promise<void>>();
  readonly #admitted = new Set<Socket>();
  readonly #calls = new Set<Promise<void>>();
  readonly #lanes = { read: 0, update: 0, safety: 0 };
  #phase: "starting" | "open" | "draining" | "finalizing" | "closed" = "starting";
  #owned = false;
  #failed = false;
  #close: Promise<void> | undefined;
  constructor(endpoint: ManagementEndpoint, domain: string, dispatch: (call: ManagementCall) => Promise<unknown>, emit: Emit) {
    this.#endpoint = parseManagementEndpoint(endpoint); this.#domain = domain; this.#dispatch = dispatch; this.#emit = emit;
    this.#server.maxConnections = 12; this.#server.on("error", () => { this.#failed = true; });
  }
  async open(): Promise<void> {
    assert.equal(this.#phase, "starting");
    await new Promise<void>((resolve, reject) => {
      const failed = (cause: Error) => { this.#server.removeListener("listening", listening); reject(cause); };
      const listening = () => { this.#server.removeListener("error", failed); this.#owned = true; resolve(); };
      this.#server.once("error", failed); this.#server.once("listening", listening);
      this.#server.listen({ path: this.#endpoint.path, backlog: 12 });
    });
    await chmod(this.#endpoint.path, 0o600); this.#phase = "open";
    this.#emit({ type: "management-listening", path: this.#endpoint.path });
  }
  seal(): void { if (this.#phase === "open") { this.#phase = "draining"; } }
  sealRecovery(): void { if (this.#owned) { this.#phase = "finalizing"; } }
  recover(): void { if (this.#owned && this.#phase === "finalizing") { this.#phase = "draining"; } }
  inspect() { return { phase: this.#phase, owned: this.#owned, connections: this.#sockets.size, calls: this.#calls.size, lanes: { ...this.#lanes }, failed: this.#failed }; }
  #reply(socket: Socket, value: unknown): void {
    const bytes = JSON.stringify(value) + "\n"; assert.ok(Buffer.byteLength(bytes) <= 64 * 1024, "bounded management response exceeded");
    if (!socket.destroyed) { socket.end(bytes); }
  }
  #request(input: unknown): ManagementCall {
    const row = record(input); assert.deepEqual(Object.keys(row).toSorted(), ["call", "credential", "domainId", "version"]);
    assert.equal(row["version"], 1); assert.equal(row["domainId"], this.#domain);
    const credential = row["credential"]; assert.ok(typeof credential === "string" && /^[a-f0-9]{64}$/u.test(credential));
    assert.equal(timingSafeEqual(Buffer.from(credential, "hex"), Buffer.from(this.#endpoint.credential, "hex")), true);
    return parseManagementCall(row["call"]);
  }
  #admit(call: ManagementCall): boolean {
    if (this.#failed || this.#phase === "starting" || this.#phase === "finalizing" || this.#phase === "closed") { return false; }
    if (this.#phase === "draining" && !["view", "receipt", "reconcile", "retry-cleanup"].includes(call.action)) { return false; }
    const lane = managementLane(call);
    // Read/update saturation cannot consume the reserved safety admission slot.
    return this.#lanes[lane] < (lane === "read" ? 6 : 1);
  }
  #accept(socket: Socket): void {
    socket.on("error", () => {});
    if (this.#sockets.size >= 12 || this.#phase === "finalizing" || this.#phase === "closed") { socket.destroy(); return; }
    const closed = Promise.withResolvers<void>(); this.#sockets.set(socket, closed.promise);
    socket.once("close", () => { this.#sockets.delete(socket); this.#admitted.delete(socket); closed.resolve(); });
    // Input/response idleness closes only the connection. Accepted operation
    // settlement remains owned even when its original caller disappears.
    socket.setTimeout(10_000, () => { socket.destroy(); });
    let bytes = Buffer.alloc(0); let consumed = false;
    socket.on("data", (chunk: Buffer) => {
      if (consumed || bytes.length + chunk.length > 32 * 1024) { socket.destroy(); return; }
      bytes = Buffer.concat([bytes, chunk]); const end = bytes.indexOf(10); if (end < 0) { return; }
      consumed = true; let call: ManagementCall;
      try {
        assert.equal(end, bytes.length - 1); call = this.#request(JSON.parse(bytes.subarray(0, end).toString("utf8")));
      } catch { this.#reply(socket, { status: "refused", reason: "invalid-or-unauthorized-management-request" }); return; }
      if (!this.#admit(call)) { this.#reply(socket, { status: "refused", reason: "management-admission-closed-or-full" }); return; }
      this.#admitted.add(socket); const lane = managementLane(call); this.#lanes[lane] += 1;
      const original = this.#serve(socket, call); this.#calls.add(original);
      const settled = () => { this.#calls.delete(original); this.#lanes[lane] -= 1; return null; };
      void original.then(settled, settled);
    });
  }
  async #serve(socket: Socket, call: ManagementCall): Promise<void> {
    try { this.#reply(socket, await this.#dispatch(call)); }
    catch { this.#reply(socket, { status: managementLane(call) === "read" ? "unavailable" : "unknown", reason: "original-owner-observation-required" }); }
  }
  close(): Promise<void> {
    this.sealRecovery();
    if (!this.#owned) { return Promise.resolve(); }
    this.#close ??= this.#closeOriginal(); return this.#close;
  }
  async #closeOriginal(): Promise<void> {
    for (const socket of this.#sockets.keys()) { if (!this.#admitted.has(socket)) { socket.destroy(); } }
    const results = await Promise.allSettled(this.#calls);
    for (const result of results) { if (result.status === "rejected") { throw result.reason; } }
    await Promise.all([...this.#admitted].map(socket => { const closed = this.#sockets.get(socket); assert.ok(closed); return closed; }));
    // Node unlinks the Unix path at server.close: original work and every
    // admitted response have already settled before the name becomes reusable.
    await new Promise<void>((resolve, reject) => { this.#server.close(cause => { if (cause) { reject(cause); } else { resolve(); } }); });
    this.#owned = false; this.#phase = "closed"; this.#emit({ type: "management-closed", path: this.#endpoint.path });
  }
}
