import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { closeSync, fstatSync, ftruncateSync, fsyncSync, lstatSync, openSync, readFileSync, unlinkSync, writeSync } from "node:fs";
import { createConnection, createServer, type Socket } from "node:net";
import { dirname } from "node:path";
import type { InvocationOutcome } from "../../../src/index.ts";
import { identifier, record, string, type DocumentCall, type Emit } from "./protocol.ts";

interface IngressOwnerMarker {
  readonly version: 1;
  readonly path: string;
  readonly phase: "binding" | "bound";
  readonly nonce: string;
  readonly pid: number;
  readonly ownerEpoch: string;
  readonly lockDevice: string;
  readonly lockInode: string;
  readonly socketDevice?: string;
  readonly socketInode?: string;
}
type EndpointProbe = "live" | "stale" | "missing";

function parseOwnerMarker(raw: string, path: string): IngressOwnerMarker {
  assert.ok(Buffer.byteLength(raw, "utf8") <= 1_024, "ingress-owner-marker-size");
  const value = record(JSON.parse(raw));
  const phase = string(value["phase"]);
  assert.ok(phase === "binding" || phase === "bound", "ingress-owner-marker-phase");
  const common = ["lockDevice", "lockInode", "nonce", "ownerEpoch", "path", "phase", "pid", "version"];
  const expected = phase === "bound" ? [...common, "socketDevice", "socketInode"].toSorted() : common.toSorted();
  assert.deepEqual(Object.keys(value).toSorted(), expected, "ingress-owner-marker-shape");
  assert.equal(value["version"], 1, "ingress-owner-marker-version");
  assert.equal(string(value["path"]), path, "ingress-owner-marker-path");
  const pid = value["pid"];
  assert.ok(typeof pid === "number" && Number.isSafeInteger(pid) && pid > 0, "ingress-owner-marker-pid");
  const ownerEpoch = string(value["ownerEpoch"]);
  assert.match(ownerEpoch, /^[1-9]\d*$/u, "ingress-owner-marker-epoch");
  const marker: IngressOwnerMarker = {
    version: 1, path, phase, nonce: identifier(value["nonce"]), pid, ownerEpoch,
    lockDevice: string(value["lockDevice"]), lockInode: string(value["lockInode"]),
    ...(phase === "bound" ? { socketDevice: string(value["socketDevice"]), socketInode: string(value["socketInode"]) } : {}),
  };
  return marker;
}

function probeEndpoint(path: string): Promise<EndpointProbe> {
  return new Promise((resolve, reject) => {
    const socket = createConnection(path);
    let settled = false;
    const timer = setTimeout(() => {
      finish(undefined, new Error("ingress-owner-probe-timeout"));
    }, 1_000);
    timer.unref();
    const finish = (result?: EndpointProbe, cause?: unknown): void => {
      if (settled) { return; }
      settled = true; clearTimeout(timer); socket.destroy();
      if (cause !== undefined) { reject(cause); return; }
      assert.ok(result !== undefined); resolve(result);
    };
    socket.once("connect", () => {
      finish("live");
    });
    socket.once("error", (cause: NodeJS.ErrnoException) => {
      if (cause.code === "ECONNREFUSED") { finish("stale"); }
      else if (cause.code === "ENOENT") { finish("missing"); }
      else { finish(undefined, cause); }
    });
  });
}

/** One useful document request per local connection; not a general RPC surface. */
export class ExclusiveDocumentIngress {
  readonly #path: string;
  readonly #lockFile: string;
  readonly #ownerEpoch: string;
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
  #lockFd: number | undefined;
  #lockDevice: string | undefined;
  #lockInode: string | undefined;
  #markerNonce: string | undefined;

  constructor(path: string, lockFile: string, ownerEpoch: string,
    invoke: (call: DocumentCall) => Promise<InvocationOutcome<string>>, emit: Emit) {
    assert.ok(path.startsWith("/") && Buffer.byteLength(path) <= 100, "selected Linux socket path must be absolute and at most 100 bytes");
    assert.equal(dirname(lockFile), dirname(path), "ingress-owner-lock-directory");
    assert.match(ownerEpoch, /^[1-9]\d*$/u, "ingress-owner-epoch");
    this.#path = path; this.#lockFile = lockFile; this.#ownerEpoch = ownerEpoch;
    this.#invoke = invoke; this.#emit = emit;
    this.#server.maxConnections = 4;
    this.#server.on("error", (cause: Error) => { this.#failure = cause; });
  }

  async open(): Promise<void> {
    assert.equal(this.#phase, "starting");
    this.#openOwnerLock();
    await this.#recoverStalePath();
    const marker: IngressOwnerMarker = {
      version: 1, path: this.#path, phase: "binding", nonce: randomUUID(), pid: process.pid,
      ownerEpoch: this.#ownerEpoch, lockDevice: this.#requiredLockDevice(), lockInode: this.#requiredLockInode(),
    };
    this.#writeMarker(marker);
    try {
      await new Promise<void>((resolve, reject) => {
        const failed = (cause: Error) => { this.#server.removeListener("listening", listening); reject(cause); };
        const listening = () => { this.#server.removeListener("error", failed); this.#owned = true; this.#phase = "open"; resolve(); };
        this.#server.once("error", failed); this.#server.once("listening", listening);
        this.#server.listen({ path: this.#path, backlog: 4 });
      });
      const socket = lstatSync(this.#path);
      assert.ok(socket.isSocket(), "ingress-bound-path-is-socket");
      this.#writeMarker({ ...marker, phase: "bound", socketDevice: String(socket.dev), socketInode: String(socket.ino) });
      this.#emit({ type: "ingress-listening", path: this.#path, ownerEpoch: this.#ownerEpoch, socketDevice: String(socket.dev), socketInode: String(socket.ino) });
    } catch (cause) {
      if (!this.#owned && this.#markerNonce !== undefined) {
        try { this.#clearRawMarker(); }
        catch (cleanup) {
          throw new AggregateError([cause, cleanup], "ingress bind and owner-marker cleanup failed", { cause: cleanup });
        }
      }
      throw cause instanceof Error ? cause : new Error("ingress bind failed", { cause });
    }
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

  #openOwnerLock(): void {
    const uid = process.getuid?.();
    assert.ok(uid !== undefined, "ingress-owner-requires-unix-uid");
    const directory = lstatSync(dirname(this.#path));
    assert.ok(directory.isDirectory() && !directory.isSymbolicLink(), "ingress-owner-directory");
    assert.equal(directory.uid, uid, "ingress-owner-directory-uid");
    assert.equal(directory.mode & 0o077, 0, "ingress-owner-directory-private");
    const before = lstatSync(this.#lockFile);
    assert.ok(before.isFile() && !before.isSymbolicLink(), "ingress-owner-lock-file");
    assert.equal(before.uid, uid, "ingress-owner-lock-uid");
    this.#lockFd = openSync(this.#lockFile, "r+");
    const actual = fstatSync(this.#lockFd);
    assert.ok(actual.isFile(), "ingress-owner-lock-open-file");
    assert.equal(actual.dev, before.dev, "ingress-owner-lock-device-stable");
    assert.equal(actual.ino, before.ino, "ingress-owner-lock-inode-stable");
    this.#lockDevice = String(actual.dev); this.#lockInode = String(actual.ino);
  }

  async #recoverStalePath(): Promise<void> {
    this.#assertLockPathStable();
    const existing = this.#lstatOrMissing();
    const raw = readFileSync(this.#lockFile, "utf8");
    if (existing === undefined) {
      // A normal close may unlink the socket immediately before a process
      // crash. Clear only a valid record for this exact path and stable lock.
      if (raw.length > 0) {
        const marker = parseOwnerMarker(raw, this.#path);
        assert.equal(marker.lockDevice, this.#requiredLockDevice(), "ingress-owner-lock-device-mismatch");
        assert.equal(marker.lockInode, this.#requiredLockInode(), "ingress-owner-lock-inode-mismatch");
        this.#clearRawMarker();
      }
      return;
    }
    assert.ok(existing.isSocket(), "ingress-existing-path-not-socket");
    assert.ok(raw.length > 0, "ingress-existing-path-unowned");
    const marker = parseOwnerMarker(raw, this.#path);
    assert.equal(marker.lockDevice, this.#requiredLockDevice(), "ingress-owner-lock-device-mismatch");
    assert.equal(marker.lockInode, this.#requiredLockInode(), "ingress-owner-lock-inode-mismatch");
    assert.equal(marker.phase, "bound", "ingress-owner-bind-outcome-unknown");
    assert.equal(marker.socketDevice, String(existing.dev), "ingress-owner-device-mismatch");
    assert.equal(marker.socketInode, String(existing.ino), "ingress-owner-inode-mismatch");
    assert.ok(BigInt(marker.ownerEpoch) < BigInt(this.#ownerEpoch), "ingress-owner-epoch-not-advanced");

    // The stable flock has already admitted this Host. A successful connection
    // still proves a live endpoint; any probe error except ECONNREFUSED/ENOENT
    // is unknown and fails closed.
    const probe = await probeEndpoint(this.#path);
    if (probe === "live") { throw new Error("ingress-existing-endpoint-live"); }
    if (probe === "missing") {
      if (this.#lstatOrMissing() === undefined) { this.#clearRawMarker(); return; }
      throw new Error("ingress-path-changed-during-owner-probe");
    }
    this.#assertLockPathStable();
    const after = this.#lstatOrMissing();
    if (after === undefined) { this.#clearRawMarker(); return; }
    assert.ok(after.isSocket(), "ingress-path-replaced-during-probe");
    assert.equal(after.dev, existing.dev, "ingress-path-device-changed-during-probe");
    assert.equal(after.ino, existing.ino, "ingress-path-inode-changed-during-probe");
    const current = parseOwnerMarker(readFileSync(this.#lockFile, "utf8"), this.#path);
    assert.equal(current.nonce, marker.nonce, "ingress-owner-marker-changed-during-probe");
    assert.equal(current.socketDevice, String(after.dev)); assert.equal(current.socketInode, String(after.ino));
    unlinkSync(this.#path);
    this.#clearRawMarker();
    this.#emit({ type: "ingress-stale-path-recovered", path: this.#path, priorOwnerEpoch: marker.ownerEpoch, priorPid: marker.pid, ownerEpoch: this.#ownerEpoch });
  }

  #lstatOrMissing(): ReturnType<typeof lstatSync> | undefined {
    try { return lstatSync(this.#path); }
    catch (cause) {
      if (cause instanceof Error && "code" in cause && cause.code === "ENOENT") { return undefined; }
      throw cause;
    }
  }

  #requiredLockDevice(): string { assert.ok(this.#lockDevice !== undefined); return this.#lockDevice; }
  #requiredLockInode(): string { assert.ok(this.#lockInode !== undefined); return this.#lockInode; }
  #requiredLockFd(): number { assert.ok(this.#lockFd !== undefined); return this.#lockFd; }

  #assertLockPathStable(): void {
    const fd = this.#requiredLockFd(); const pathStat = lstatSync(this.#lockFile); const fdStat = fstatSync(fd);
    assert.ok(pathStat.isFile() && !pathStat.isSymbolicLink(), "ingress-owner-lock-path-type");
    assert.equal(pathStat.dev, fdStat.dev, "ingress-owner-lock-path-device");
    assert.equal(pathStat.ino, fdStat.ino, "ingress-owner-lock-path-inode");
  }

  #writeMarker(marker: IngressOwnerMarker): void {
    this.#assertLockPathStable();
    this.#markerNonce = marker.nonce;
    const bytes = Buffer.from(JSON.stringify(marker) + "\n", "utf8");
    const fd = this.#requiredLockFd();
    ftruncateSync(fd, 0);
    let offset = 0;
    while (offset < bytes.length) {
      const written = writeSync(fd, bytes, offset, bytes.length - offset, offset);
      assert.ok(written > 0, "ingress-owner-marker-write");
      offset += written;
    }
    fsyncSync(fd);
  }

  #clearRawMarker(): void {
    this.#assertLockPathStable();
    const fd = this.#requiredLockFd();
    ftruncateSync(fd, 0); fsyncSync(fd); this.#markerNonce = undefined;
  }

  #closeOwnerLock(): void {
    if (this.#lockFd !== undefined) { closeSync(this.#lockFd); this.#lockFd = undefined; }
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
    if (!this.#owned) { this.#closeOwnerLock(); return Promise.resolve(); } // A failed bind never owns or unlinks a foreign endpoint.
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
    try { if (this.#markerNonce !== undefined) { this.#clearRawMarker(); } }
    finally { this.#closeOwnerLock(); }
    this.#emit({ type: "ingress-closed", path: this.#path, ownerEpoch: this.#ownerEpoch });
  }
}
