import { identifier, readState as readDomainState, type DomainState as SharedDomainState } from "../../application/durable/state.ts";
import type { LockIdentity } from "./lock.ts";

/** PostgreSQL v1 retains its original native lock and process identity fields. */
export interface DomainState extends SharedDomainState {
  readonly lock: LockIdentity;
  processIdentity: string;
}

export function readState(value: unknown): DomainState {
  const state = readDomainState(value);
  if (typeof value !== "object" || value === null || !("lock" in value) || !("processIdentity" in value)) {
    throw new Error("Invalid durable authority record");
  }
  const lock: unknown = value.lock;
  if (typeof lock !== "object" || lock === null || Array.isArray(lock) || !("path" in lock) || !("device" in lock) || !("inode" in lock)
    || typeof lock.path !== "string" || lock.path.length > 4096) { throw new Error("Unsupported durable authority schema"); }
  return { ...state, lock: { path: lock.path, device: identifier(lock.device, "Device"), inode: identifier(lock.inode, "Inode") },
    processIdentity: identifier(value.processIdentity, "Process owner") };
}
