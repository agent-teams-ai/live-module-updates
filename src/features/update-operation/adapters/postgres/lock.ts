import { fstatSync, lstatSync, readFileSync, realpathSync } from "node:fs";
import { resolve } from "node:path";
import type { AuthorityClaim } from "../../application/durable/contract.ts";
import type { ExclusiveProcessLock } from "./contract.ts";

export interface LockIdentity { readonly path: string; readonly device: string; readonly inode: string }
export interface ProcessLockClaim extends AuthorityClaim {
  readonly identity: LockIdentity;
  readonly processIdentity: string;
}

// This is an exclusion guard for the selected package instance, not a resolver or capability registry.
const claims = new Set<string>();

function observe(input: ExclusiveProcessLock): LockIdentity {
  if (process.platform !== "linux" || !Number.isSafeInteger(input.fd) || input.fd < 0
    || typeof input.path !== "string" || input.path.length > 4096 || resolve(input.path) !== input.path
    || realpathSync(input.path) !== input.path) { throw new Error("A stable absolute Linux flock path and descriptor are required"); }
  const path = lstatSync(input.path, { bigint: true });
  const descriptor = fstatSync(input.fd, { bigint: true });
  if (!path.isFile() || !descriptor.isFile() || path.dev !== descriptor.dev || path.ino !== descriptor.ino
    || descriptor.nlink !== 1n) { throw new Error("The exclusive descriptor does not identify the stable lock file"); }
  const information = readFileSync("/proc/self/fdinfo/" + input.fd, "utf8");
  const held = information.split("\n").some(line => {
    const match = /^lock:\s+\d+:\s+FLOCK\s+ADVISORY\s+WRITE\s+(\d+)\s/u.exec(line);
    return match?.[1] === String(process.pid);
  });
  if (!held) { throw new Error("This exact process must hold the exclusive flock"); }
  return Object.freeze({ path: input.path, device: descriptor.dev.toString(), inode: descriptor.ino.toString() });
}

export function claimProcessLock(value: ExclusiveProcessLock): ProcessLockClaim {
  const input = Object.freeze({ path: value.path, fd: value.fd });
  const identity = observe(input);
  const stat = readFileSync("/proc/self/stat", "utf8");
  const start = stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19];
  if (start === undefined || start.length === 0 || !/^[0-9]+$/u.test(start)) { throw new Error("Cannot observe the process start identity"); }
  const processIdentity = JSON.stringify([readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim(), process.pid, start]);
  const key = identity.device + "/" + identity.inode;
  if (claims.has(key)) { throw new Error("This process already has an attached owner for the lock"); }
  claims.add(key);
  let released = false;
  return Object.freeze({
    identity,
    processIdentity,
    check: () => {
      if (released || !claims.has(key)) { throw new Error("The process lock claim has been released"); }
      const current = observe(input);
      if (current.device !== identity.device || current.inode !== identity.inode) { throw new Error("The domain lock identity changed"); }
    },
    release: () => { if (!released) { released = true; claims.delete(key); } },
  });
}
