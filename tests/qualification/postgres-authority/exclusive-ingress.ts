import assert from "node:assert/strict";
import { unlinkSync } from "node:fs";
import { createServer, type Socket } from "node:net";
import type { InvocationOutcome } from "../../../src/index.ts";
import { identifier, record, type DocumentCall, type Emit } from "./protocol.ts";

/** One useful document request per local connection; not a general RPC surface. */
export class ExclusiveDocumentIngress {
  readonly #path: string;
  readonly #invoke: (call: DocumentCall) => Promise<InvocationOutcome<string>>;
  readonly #emit: Emit;
  readonly #server = createServer(socket => { this.#accept(socket); });
  readonly #sockets = new Set<Socket>();
  readonly #admitted = new Set<Socket>();
  readonly #socketCloses = new Map<Socket, Promise<void>>();
  readonly #calls = new Set<Promise<void>>();
  #phase: "starting" | "open" | "draining" | "finalizing" | "closed" = "starting";
  #owned = false;
  #close: Promise<void> | undefined;
  #failure: unknown;

  constructor(path: string, invoke: (call: DocumentCall) => Promise<InvocationOutcome<string>>, emit: Emit) {
    assert.ok(path.startsWith("/") && Buffer.byteLength(path) <= 100, "selected Linux socket path must be absolute and at most 100 bytes");
    this.#path = path; this.#invoke = invoke; this.#emit = emit;
    this.#server.maxConnections = 4;
    this.#server.on("error", (cause: Error) => { this.#failure = cause; });
  }
  async open(): Promise<void> {
    assert.equal(this.#phase, "starting");
    await new Promise<void>((resolve, reject) => {
      const failed = (cause: Error) => { this.#server.removeListener("listening", listening); reject(cause); };
      const listening = () => { this.#server.removeListener("error", failed); this.#owned = true; this.#phase = "open"; resolve(); };
      this.#server.once("error", failed); this.#server.once("listening", listening);
      this.#server.listen({ path: this.#path, backlog: 4 });
    });
    this.#emit({ type: "ingress-listening", path: this.#path });
  }
  inspect() { return { phase: this.#phase, connections: this.#sockets.size, calls: this.#calls.size, owned: this.#owned, failed: this.#failure !== undefined }; }
  seal(): void { if (this.#phase === "open") { this.#phase = "draining"; } }
  deliberatelyReleasePath(): void {
    assert.equal(this.#owned, true); assert.equal(this.#phase, "draining");
    // Defect control only: a replacement can now bind while original admitted
    // work still holds this live native listener/connection. Positive paths
    // never unlink, including after an unsuccessful bind.
    unlinkSync(this.#path);
  }
  #accept(socket: Socket): void {
    socket.on("error", () => { /* Actual close below discharges only this native connection. */ });
    if (this.#sockets.size >= 4) { socket.destroy(); return; }
    this.#sockets.add(socket);
    const closed = Promise.withResolvers<void>(); this.#socketCloses.set(socket, closed.promise);
    socket.once("close", () => { this.#sockets.delete(socket); this.#admitted.delete(socket); this.#socketCloses.delete(socket); closed.resolve(); });
    if (this.#phase === "finalizing" || this.#phase === "closed") { socket.destroy(); return; }
    if (this.#phase !== "open" || this.#failure !== undefined) {
      socket.end(JSON.stringify({ status: "refused", reason: "admission-closed" }) + "\n"); return;
    }
    let bytes = Buffer.alloc(0); let consumed = false;
    socket.on("data", (chunk: Buffer) => {
      if (consumed) { socket.destroy(); return; }
      if (bytes.length + chunk.length > 256) { socket.destroy(); return; }
      bytes = Buffer.concat([bytes, chunk]); const end = bytes.indexOf(10);
      if (end < 0) { return; }
      consumed = true;
      if (end !== bytes.length - 1 || this.#phase !== "open" || this.#failure !== undefined) { socket.destroy(); return; }
      let call: DocumentCall;
      try {
        const input = record(JSON.parse(bytes.subarray(0, end).toString("utf8")));
        assert.equal(input["operation"], "format");
        assert.deepEqual(Object.keys(input).toSorted(), input["hold"] === undefined ? ["operation"] : ["hold", "operation"]);
        call = { kind: "document", ...(input["hold"] === undefined ? {} : { hold: identifier(input["hold"]) }) };
      } catch { socket.destroy(); return; }
      this.#admitted.add(socket);
      const original = this.#serve(socket, call); this.#calls.add(original);
      void original.then(() => { this.#calls.delete(original); return null; }, () => { this.#calls.delete(original); return null; });
    });
  }
  async #serve(socket: Socket, call: DocumentCall): Promise<void> {
    try {
      const result = await this.#invoke(call);
      const response = JSON.stringify(result) + "\n"; assert.ok(Buffer.byteLength(response) <= 8192, "bounded document result exceeded");
      if (!socket.destroyed) { socket.end(response); }
    } catch (cause) {
      if (!socket.destroyed) { socket.end(JSON.stringify({ status: "failed", reason: cause instanceof Error ? cause.message.slice(0, 256) : "native invocation failed" }) + "\n"); }
    }
  }
  close(): Promise<void> {
    this.seal();
    if (!this.#owned) { return Promise.resolve(); } // A failed bind never owns or unlinks a foreign endpoint.
    this.#close ??= this.#closeOriginal(); return this.#close;
  }
  async #closeOriginal(): Promise<void> {
    this.#phase = "finalizing";
    // Idle, unadmitted input is ours to stop. Admitted work and its original
    // response retain their native connection until actual settlement.
    for (const socket of this.#sockets) { if (!this.#admitted.has(socket)) { socket.destroy(); } }
    const results = await Promise.allSettled(this.#calls);
    for (const result of results) { if (result.status === "rejected") { throw result.reason; } }
    // server.close unlinks its Unix path before all connections have closed.
    // Keep that name exclusive until every admitted response's native socket
    // has really closed, not merely until socket.end queued its bytes.
    await Promise.all([...this.#admitted].map(socket => { const closed = this.#socketCloses.get(socket); assert.ok(closed); return closed; }));
    await new Promise<void>((resolve, reject) => {
      this.#server.close(cause => { if (cause) { reject(cause); } else { resolve(); } });
    });
    this.#owned = false; this.#phase = "closed";
    this.#emit({ type: "ingress-closed", path: this.#path });
  }
}
