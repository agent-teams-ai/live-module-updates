import assert from "node:assert/strict";
import { createConnection, createServer, type Socket } from "node:net";
import { join } from "node:path";

export type PostgresFault = "acquire-commit" | "reserve-commit" | "publish-commit" | "publish-readback" | "held-publish-commit";
export interface PostgresFaultObservation { readonly fault: PostgresFault; readonly commitObserved: boolean; readonly commitReplyForwarded: boolean }
interface ArmedFault {
  readonly kind: PostgresFault;
  readonly attempt: string;
  readonly result: PromiseWithResolvers<PostgresFaultObservation>;
  committed: boolean;
}
interface HeldCommit {
  readonly pid: number;
  readonly backend: Socket;
  readonly packets: Buffer[];
  readonly acknowledged: PromiseWithResolvers<number>;
  released: boolean;
}

function framed(startup: boolean, consume: (frame: Buffer, initial: boolean) => void): (bytes: Buffer) => void {
  let pending = Buffer.alloc(0);
  return bytes => {
    pending = Buffer.concat([pending, bytes]); assert.ok(pending.length <= 32 * 1024 * 1024, "bounded native wire frame");
    while (pending.length >= (startup ? 4 : 5)) {
      const size = pending.readInt32BE(startup ? 0 : 1) + (startup ? 0 : 1);
      assert.ok(size >= (startup ? 8 : 5) && size <= 32 * 1024 * 1024);
      if (pending.length < size) { return; }
      const frame = pending.subarray(0, size); pending = pending.subarray(size); const initial = startup;
      if (startup) { startup = size === 8; }
      consume(frame, initial);
    }
  };
}
function queryText(frame: Buffer): string | undefined {
  const tag = frame.toString("ascii", 0, 1);
  if (tag === "Q") { return frame.toString("utf8", 5, frame.length - 1); }
  if (tag !== "P") { return undefined; }
  const end = frame.indexOf(0, 5); assert.ok(end >= 5);
  const sqlEnd = frame.indexOf(0, end + 1); assert.ok(sqlEnd > end); return frame.toString("utf8", end + 1, sqlEnd);
}

/** Transparent local failure of actual PostgreSQL traffic; no authority response or SQL effect is fabricated. */
export async function startPostgresHostProxy(socketDirectory: string) {
  const sockets = new Set<Socket>();
  let armed: ArmedFault | undefined; let held: HeldCommit | undefined;
  const server = createServer(client => {
    const backend = createConnection(join(socketDirectory, ".s.PGSQL.5432"));
    sockets.add(client); sockets.add(backend);
    let mutating = false; let inserted = false; let transactionTarget = false; let commitPending = false;
    let readingTarget = false; let failed = false; let detached = false; let backendPid: number | undefined;
    let holding: HeldCommit | undefined; let heldFault: ArmedFault | undefined;
    const close = () => { client.destroy(); backend.destroy(); };
    client.on("error", () => { if (!detached) { close(); } }); backend.on("error", close);
    client.on("close", () => { sockets.delete(client); if (!detached) { backend.destroy(); } });
    backend.on("close", () => { sockets.delete(backend); client.destroy(); });
    const fail = (fault: ArmedFault, commitReplyForwarded: boolean): void => {
      failed = true; armed = undefined;
      fault.result.resolve({ fault: fault.kind, commitObserved: true, commitReplyForwarded }); close();
    };
    const query = (text: string): void => {
      const normalized = text.trim().toLowerCase();
      if (/^begin\b/u.test(normalized)) { mutating = false; inserted = false; transactionTarget = false; commitPending = false; }
      if (/^commit\b/u.test(normalized)) { commitPending = true; }
      if (!normalized.includes("lmu_authority_domains_v1")) { return; }
      if (/^insert\b/u.test(normalized)) { mutating = true; inserted = true; }
      else if (/^update\b/u.test(normalized)) { mutating = true; }
      else if (/^select\b/u.test(normalized) && armed?.kind === "publish-readback" && armed.committed) { readingTarget = true; }
    };
    const hold = (frame: Buffer, tag: string): void => {
      if (!holding) {
        assert.ok(backendPid !== undefined && armed?.kind === "held-publish-commit");
        holding = { pid: backendPid, backend, packets: [], acknowledged: Promise.withResolvers<number>(), released: false };
        held = holding; heldFault = armed;
      }
      assert.ok(holding.packets.length < 8); holding.packets.push(Buffer.from(frame));
      if (tag !== "Q" && tag !== "S") { return; }
      // The complete original COMMIT stays unsent; the old native transaction retains its row lock.
      assert.ok(heldFault); detached = true; armed = undefined; client.destroy();
      heldFault.result.resolve({ fault: heldFault.kind, commitObserved: false, commitReplyForwarded: false });
    };
    const frontend = framed(true, (frame, initial) => {
      if (detached) { return; }
      if (initial) { backend.write(frame); return; }
      const tag = frame.toString("ascii", 0, 1); const sql = queryText(frame);
      if (sql !== undefined) { query(sql); }
      if (tag === "B" && mutating && armed !== undefined) {
        const payload = frame.toString("utf8");
        const marker = armed.kind === "reserve-commit" ? '"disposition":"reserved"' : '"disposition":"completed"';
        transactionTarget ||= payload.includes('"attemptId":"' + armed.attempt + '"') && payload.includes(marker);
      }
      if (holding !== undefined || (armed?.kind === "held-publish-commit" && commitPending && transactionTarget)) { hold(frame, tag); }
      else { backend.write(frame); }
    });
    const commit = (fault: ArmedFault | undefined): boolean => {
      commitPending = false;
      if (holding?.released === true) { holding.acknowledged.resolve(holding.pid); backend.destroy(); return true; }
      if (fault === undefined || !((fault.kind === "acquire-commit" && inserted) || transactionTarget)) { return false; }
      fault.committed = true;
      if (fault.kind === "publish-readback") { return false; }
      fail(fault, false); return true;
    };
    const response = framed(false, frame => {
      if (failed) { return; }
      const tag = frame.toString("ascii", 0, 1); const fault = armed;
      if (tag === "K") { backendPid = frame.readInt32BE(5); }
      const committed = tag === "C" && commitPending && frame.toString("utf8", 5) === "COMMIT\0";
      if (committed && commit(fault)) { return; }
      if (fault?.kind === "publish-readback" && fault.committed && readingTarget && tag === "D") { fail(fault, true); return; }
      if (!client.destroyed) { client.write(frame); }
      if (tag === "Z") { readingTarget = false; }
    });
    client.on("data", (bytes: Buffer) => { try { frontend(bytes); } catch { close(); } });
    backend.on("data", (bytes: Buffer) => { try { response(bytes); } catch { close(); } });
  });
  await new Promise<void>((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const address = server.address(); assert.ok(address !== null && typeof address === "object");
  return {
    host: "127.0.0.1", port: address.port,
    arm: (kind: PostgresFault, attempt = ""): Promise<PostgresFaultObservation> => {
      assert.equal(armed, undefined, "one original native fault at a time");
      const result = Promise.withResolvers<PostgresFaultObservation>(); armed = { kind, attempt, result, committed: false }; return result.promise;
    },
    heldBackend: (): number => { assert.ok(held !== undefined && !held.released); return held.pid; },
    releaseHeldCommit: async (): Promise<number> => {
      assert.ok(held !== undefined && !held.released); const original = held; original.released = true;
      for (const packet of original.packets) { original.backend.write(packet); }
      return await original.acknowledged.promise;
    },
    close: async () => {
      for (const socket of sockets) { socket.destroy(); }
      await new Promise<void>((resolve, reject) => { server.close(cause => { if (cause !== undefined) { reject(cause); } else { resolve(); } }); });
    },
  };
}
