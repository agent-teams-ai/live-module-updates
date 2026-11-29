import assert from "node:assert/strict";
import { createConnection, type Socket } from "node:net";
import { parseManagementCall, parseManagementEndpoint, type ManagementEndpoint } from "../postgres-authority/management-wire.ts";

/** Observation custody only: disconnecting this client never closes the Host. */
export class ManagementClient {
  readonly #endpoint: ManagementEndpoint;
  readonly #domain: string;
  readonly #sockets = new Map<Socket, Promise<void>>();
  #closed = false;
  constructor(endpoint: ManagementEndpoint, domain: string) {
    this.#endpoint = parseManagementEndpoint(endpoint); this.#domain = domain;
  }
  request(input: unknown): Promise<unknown> {
    const call = parseManagementCall(input);
    assert.equal(this.#closed, false, "desktop client is closed"); assert.ok(this.#sockets.size < 8, "desktop observation capacity exhausted");
    const bytes = JSON.stringify({ version: 1, domainId: this.#domain, credential: this.#endpoint.credential, call }) + "\n";
    assert.ok(Buffer.byteLength(bytes) <= 32 * 1024);
    const original = Promise.withResolvers<unknown>(); const joined = Promise.withResolvers<void>();
    const socket = createConnection(this.#endpoint.path); this.#sockets.set(socket, joined.promise);
    let received = Buffer.alloc(0); let ended = false;
    socket.once("connect", () => { socket.write(bytes); });
    socket.setTimeout(15_000, () => { socket.destroy(new Error("desktop observation timed out; original outcome remains unknown")); });
    socket.on("data", (chunk: Buffer) => {
      if (received.length + chunk.length > 64 * 1024) { socket.destroy(new Error("desktop response exceeds byte budget")); return; }
      received = Buffer.concat([received, chunk]);
    });
    socket.once("end", () => {
      ended = true;
      try {
        assert.equal(received.at(-1), 10); assert.equal(received.indexOf(10), received.length - 1);
        original.resolve(JSON.parse(received.subarray(0, -1).toString("utf8")));
      } catch (cause) { original.reject(cause); }
    });
    socket.once("error", cause => { original.reject(cause); });
    socket.once("close", () => {
      this.#sockets.delete(socket); joined.resolve();
      if (!ended) { original.reject(new Error("desktop connection ended without an original observation")); }
    });
    return original.promise;
  }
  inspect() { return { closed: this.#closed, connections: this.#sockets.size }; }
  async close(): Promise<void> {
    this.#closed = true; const original = [...this.#sockets.values()];
    for (const socket of this.#sockets.keys()) { socket.destroy(); }
    await Promise.all(original);
  }
}
