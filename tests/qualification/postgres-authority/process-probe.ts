import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { openSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { nativeDescriptors, observeProcess } from "./process-fixture.ts";

const [mode, lockFile, document] = process.argv.slice(2);
assert.ok(lockFile !== undefined && lockFile.length > 0 && document !== undefined && document.length > 0,
  "process probe requires its owned native file paths");
const documentDescriptor = mode === "owner" ? openSync(document, "r") : undefined;
const descriptor = {
  pid: process.pid,
  lock: await nativeDescriptors(process.pid, lockFile),
  document: await nativeDescriptors(process.pid, document),
};
if (mode === "child" || mode === "held-child") {
  process.stdout.write(JSON.stringify(descriptor) + "\n");
  if (mode === "held-child") { process.stdin.resume(); }
} else if (mode === "parent") {
  const child = await observeProcess(spawn(process.execPath, [fileURLToPath(import.meta.url), "held-child", lockFile, document],
    { stdio: ["pipe", "pipe", "pipe"] }));
  try {
    const observed: unknown = JSON.parse(await child.nextLine());
    process.stdout.write(JSON.stringify({ type: "census-ready", pid: process.pid, child: child.pid, observed }) + "\n");
    await new Promise<void>(resolve => { process.stdin.once("data", () => { resolve(); }); process.stdin.resume(); });
  } finally {
    await child.close(); await child.captured;
    process.stdout.write(JSON.stringify({ type: "census-closed", child: child.pid, exit: await child.exited }) + "\n");
    process.stdin.pause();
  }
} else {
  assert.equal(mode, "owner");
  assert.ok(documentDescriptor !== undefined);
  const child = await new Promise<unknown>((resolve, reject) => {
    execFile(process.execPath, [fileURLToPath(import.meta.url), "child", lockFile, document], { encoding: "utf8" },
      (cause, stdout) => {
        if (cause) { reject(cause); return; }
        try { const value: unknown = JSON.parse(stdout); resolve(value); } catch (parse) { reject(parse); }
      });
  });
  process.stdout.write(JSON.stringify({ type: "ready", ...descriptor, child, text: readFileSync(documentDescriptor, "utf8") }) + "\n");
  // The parent owns this native pipe. No timer stands in for process liveness.
  process.stdin.resume();
}
