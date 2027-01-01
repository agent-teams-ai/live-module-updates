import assert from "node:assert/strict";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { prepareScopePreflightProbe } from "@fixture/composed-document";
import { createScope, type CloseReport, type Scope, type ScopeOptions } from "@get-modular/resources";
import { throwFailures } from "./environment.js";

function isScopeFactory(value: unknown): value is typeof createScope {
  return typeof value === "function";
}

function assertContextRefusal(outcome: unknown, name: string, causeCode: string): void {
  assert.ok(outcome !== null && typeof outcome === "object" && "status" in outcome && "phase" in outcome && "code" in outcome && "created" in outcome && "cause" in outcome && "implementationId" in outcome, name);
  assert.equal(outcome.status, "failed", name);
  assert.equal(outcome.phase, "context", name);
  assert.equal(outcome.code, "assembly.run.invalid-context", name);
  assert.equal(outcome.implementationId, "reference/document-analysis/normalization/default", name);
  assert.ok(outcome.cause instanceof Error && "code" in outcome.cause, name);
  assert.equal(outcome.cause.code, causeCode, name);
  assert.deepEqual(outcome.created, [], name);
}

interface PreflightHooks {
  readonly create?: (options: ScopeOptions) => Scope;
  readonly makeDirectory?: () => Promise<string>;
  readonly copyPackage?: (source: string, destination: string) => Promise<void>;
  readonly close?: (scope: Scope) => Promise<CloseReport>;
  readonly removeDirectory?: (directory: string) => Promise<void>;
}

interface PreflightOwners {
  readonly valid: Scope | undefined;
  readonly closing: Scope | undefined;
  readonly foreign: Scope | undefined;
  readonly closeFlight: Promise<CloseReport> | undefined;
  readonly directory: string | undefined;
}

async function releaseOwners(owners: PreflightOwners, close: (scope: Scope) => Promise<CloseReport>,
  remove: (directory: string) => Promise<void>, record: (error: unknown) => void): Promise<void> {
  const cleanup = async (action: () => Promise<void>) => { try { await action(); } catch (error) { record(error); } };
  if (owners.closing !== undefined) {
    const owned = owners.closing;
    await cleanup(async () => { assert.equal((await (owners.closeFlight ?? close(owned))).complete, true); });
  }
  if (owners.valid !== undefined) {
    const owned = owners.valid;
    await cleanup(async () => { assert.equal((await close(owned)).complete, true); });
  }
  if (owners.foreign !== undefined) {
    const owned = owners.foreign;
    await cleanup(async () => { assert.equal((await close(owned)).complete, true); });
  }
  if (owners.directory !== undefined) {
    const owned = owners.directory;
    await cleanup(async () => { await remove(owned); });
  }
}

/** Runs against installed artifacts; hooks are for TEST-only custody controls. */
export async function runScopePreflight(hooks: PreflightHooks = {}) {
  const { prepared, calls, bindingFailure } = await prepareScopePreflightProbe();
  assert.ok(bindingFailure instanceof Error && "code" in bindingFailure && "cause" in bindingFailure);
  assert.equal(bindingFailure.code, "assembly.bind.invalid-factory");
  assert.ok(bindingFailure.cause instanceof TypeError);
  assert.equal(bindingFailure.cause.message, "Factory property validateRunScope is reserved; pass an unwrapped factory and scoped as the third argument of implement for Resources");
  assert.deepEqual(calls, []);
  assert.equal(prepared.status, "prepared");
  let valid: Scope | undefined;
  let closing: Scope | undefined;
  let foreign: Scope | undefined;
  let closeFlight: Promise<CloseReport> | undefined;
  let directory: string | undefined;
  const held = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  const failures: unknown[] = [];
  const record = (error: unknown) => { if (!failures.includes(error)) { failures.push(error); } };
  const create = hooks.create ?? createScope;
  const close = hooks.close ?? (scope => scope.control.close());
  try {
    valid = create({ name: "preflight-valid" });
    closing = create({ name: "preflight-closing" });
    await closing.resources.setup({ name: "hold-close", setup: () => {},
      cleanup: async () => { started.resolve(); await held.promise; } });
    const closingOwner = closing;
    closeFlight = Promise.resolve().then(() => close(closingOwner));
    await Promise.race([started.promise, closeFlight.then(() => { throw new Error("closing scope finished before hold"); })]);
    directory = await (hooks.makeDirectory ?? (() => mkdtemp(join(tmpdir(), "lmu-foreign-scope-"))))();
    const packageRoot = dirname(dirname(fileURLToPath(import.meta.resolve("@get-modular/resources"))));
    await (hooks.copyPackage ?? (async (source, destination) => { await cp(source, destination, { recursive: true }); }))(packageRoot, directory);
    const other: unknown = await import(pathToFileURL(join(directory, "dist/index.js")).href);
    assert.ok(typeof other === "object" && other !== null && "createScope" in other && isScopeFactory(other.createScope));
    foreign = other.createScope({ name: "foreign" });
    for (const [name, scope, causeCode] of [
      ["missing", undefined, "resources.scoped.invalid-run-scope"],
      ["forged", { ...valid.resources }, "resources.scoped.invalid-run-scope"],
      ["foreign", foreign.resources, "resources.scoped.invalid-run-scope"],
      ["closing", closing.resources, "resources.scope.closed"],
    ] as const) {
      const outcome: unknown = await Reflect.apply(prepared.prepared.run, prepared.prepared, [{ scope }]);
      assertContextRefusal(outcome, name, causeCode);
      assert.deepEqual(calls, [], name);
    }
    const success = await prepared.prepared.run({ scope: valid.resources });
    assert.equal(success.status, "succeeded");
    assert.equal(success.roots.normalized.normalize("abc"), "ABC");
    assert.deepEqual(calls, ["native factory", "normalization factory", "setup"]);
  } catch (error) { record(error); }
  held.resolve();
  await releaseOwners({ valid, closing, foreign, closeFlight, directory }, close,
    hooks.removeDirectory ?? (path => rm(path, { recursive: true, force: true })), record);
  throwFailures(failures, "scope preflight and cleanup failed");
  assert.equal(calls.filter(item => item === "cleanup").length, 1);
  return { cases: ["binding", "missing", "forged", "foreign", "closing", "valid"], cleanup: "once" } as const;
}

/** Failure controls use real scopes and verify every independently owned cleanup. */
export async function runScopePreflightCleanupControls() {
  const created: Scope[] = [];
  const closed: Scope[] = [];
  const removed: string[] = [];
  const track = (options: ScopeOptions) => { const scope = createScope(options); created.push(scope); return scope; };
  const close = async (scope: Scope) => { closed.push(scope); return scope.control.close(); };
  const remove = async (path: string) => { removed.push(path); await rm(path, { recursive: true, force: true }); };
  const reset = () => { created.length = 0; closed.length = 0; removed.length = 0; };
  const verifyOwnedClosed = () => { assert.ok(created.every(scope => scope.resources.signal.aborted)); };

  const creationFailure = new Error("scope acquisition refused");
  await assert.rejects(() => runScopePreflight({ create: options => {
    if (options.name === "preflight-closing") { throw creationFailure; }
    return track(options);
  }, close, makeDirectory: async () => { throw new Error("directory unexpectedly acquired"); } }), error => error === creationFailure);
  assert.equal(created.length, 1); assert.deepEqual(closed, created); verifyOwnedClosed();
  reset();

  const setupFailure = new Error("scope setup refused");
  await assert.rejects(() => runScopePreflight({ create: options => {
    const scope = track(options);
    if (options.name !== "preflight-closing") { return scope; }
    return { ...scope, resources: { ...scope.resources, setup: async () => { throw setupFailure; } } };
  }, close }), error => error === setupFailure);
  assert.equal(created.length, 2); assert.equal(closed.length, 2); verifyOwnedClosed(); reset();

  const directoryFailure = new Error("directory acquisition refused");
  await assert.rejects(() => runScopePreflight({ create: track, close,
    makeDirectory: async () => { throw directoryFailure; } }), error => error === directoryFailure);
  assert.equal(created.length, 2); assert.equal(closed.length, 2);
  assert.ok(created.every(scope => closed.filter(owner => owner === scope).length === 1)); verifyOwnedClosed();
  assert.deepEqual(removed, []); reset();

  const original = new Error("copy refused"); const cleanupFailure = new Error("valid close failed");
  await assert.rejects(() => runScopePreflight({ create: track, copyPackage: async () => { throw original; },
    close: async scope => { const report = await close(scope); if (scope === created[0]) { throw cleanupFailure; } return report; },
    removeDirectory: remove }), error => error instanceof AggregateError
      && error.errors.length === 2 && error.errors[0] === original && error.errors[1] === cleanupFailure);
  assert.equal(closed.length, 2); assert.ok(created.every(scope => closed.filter(owner => owner === scope).length === 1));
  assert.equal(removed.length, 1); verifyOwnedClosed(); reset();

  await assert.rejects(() => runScopePreflight({ create: track,
    close: async scope => { const report = await close(scope); if (scope === created[0]) { throw cleanupFailure; } return report; },
    removeDirectory: remove }), error => error === cleanupFailure);
  assert.equal(closed.length, 3, "foreign scope must close after valid cleanup fails");
  assert.ok(closed.every(scope => scope.resources.signal.aborted));
  assert.equal(removed.length, 1, "directory must be removed after scope cleanup fails"); verifyOwnedClosed();
  return { cases: ["scope-acquisition", "scope-setup", "directory-acquisition", "primary-and-cleanup", "independent-cleanup"] } as const;
}
