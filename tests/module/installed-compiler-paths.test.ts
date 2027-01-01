import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { assertInstalledCompilerPaths, classifyFrozenDeclarations } from "./installed-compiler-paths.ts";

test("compiler paths follow filesystem identity without admitting another package or source", () => {
  const root = mkdtempSync(join(tmpdir(), "lmu-compiler-paths-"));
  try {
    const consumer = join(root, "consumer");
    const directory = join(consumer, "node_modules/live-module-updates/dist");
    const other = join(root, "other/node_modules/live-module-updates/dist");
    mkdirSync(directory, { recursive: true }); mkdirSync(other, { recursive: true });
    const entry = join(directory, "index.d.ts"), otherEntry = join(other, "index.d.ts");
    const source = join(consumer, "source.ts"), extra = join(root, "extra.ts");
    for (const path of [entry, otherEntry, source, extra]) writeFileSync(path, "");
    const alias = join(root, "alias");
    symlinkSync(consumer, alias, process.platform === "win32" ? "junction" : "dir");
    assertInstalledCompilerPaths([entry, source], alias, ["source.ts"], "index.d.ts");
    assert.throws(() => assertInstalledCompilerPaths([otherEntry, source], alias, ["source.ts"], "index.d.ts"), /compiler did not consume the installed public declarations/u);
    assert.throws(() => assertInstalledCompilerPaths([entry, source, extra], alias, ["source.ts"], "index.d.ts"), /compiler consumed implementation source outside the isolated consumer/u);
    const externalSource = join(root, "external-source"); mkdirSync(externalSource);
    const outside = join(externalSource, "source.ts"); writeFileSync(outside, "");
    symlinkSync(externalSource, join(consumer, "linked-source"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(() => assertInstalledCompilerPaths([entry, outside], alias, ["linked-source/source.ts"], "index.d.ts"), /symbolic link inside the consumer/u);
    assert.throws(() => assertInstalledCompilerPaths([entry, extra], alias, ["../extra.ts"], "index.d.ts"), /escapes the isolated consumer/u);
    const externalPackage = join(root, "external-package");
    mkdirSync(join(externalPackage, "dist"), { recursive: true });
    const externalEntry = join(externalPackage, "dist/index.d.ts"); writeFileSync(externalEntry, "");
    rmSync(join(consumer, "node_modules/live-module-updates"), { recursive: true });
    symlinkSync(externalPackage, join(consumer, "node_modules/live-module-updates"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(() => assertInstalledCompilerPaths([externalEntry, source], alias, ["source.ts"], "index.d.ts"), /symbolic link inside the consumer/u);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("frozen declarations admit only the actual installation and compiler library", () => {
  const root = mkdtempSync(join(tmpdir(), "lmu-frozen-paths-"));
  try {
    const consumer = join(root, "consumer"), dist = join(consumer, "node_modules/live-module-updates/dist");
    const compiler = join(root, "compiler"), foreign = join(root, "foreign");
    for (const path of [dist, compiler, foreign]) mkdirSync(path, { recursive: true });
    const entry = join(dist, "index.d.ts"), nestedDir = join(dist, "nested"), lib = join(compiler, "lib.es2024.d.ts");
    mkdirSync(nestedDir); const nested = join(nestedDir, "api.d.ts"), other = join(foreign, "index.d.ts");
    for (const path of [entry, nested, lib, other]) writeFileSync(path, "");
    const alias = join(root, "alias"); symlinkSync(consumer, alias, process.platform === "win32" ? "junction" : "dir");
    assert.deepEqual(classifyFrozenDeclarations(alias, [entry, nested, lib], compiler),
      ["installed/index.d.ts", "installed/nested/api.d.ts", "compiler/lib.es2024.d.ts"]);
    assert.throws(() => classifyFrozenDeclarations(alias, [other], compiler), /unexpected declaration/u);
    if (process.platform !== "win32") {
      symlinkSync(lib, join(dist, "compiler-alias.d.ts"), "file");
      assert.throws(() => classifyFrozenDeclarations(alias, [join(dist, "compiler-alias.d.ts")], compiler), /symbolic link inside the consumer/u);
    }
    symlinkSync(compiler, join(dist, "compiler-link"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(() => classifyFrozenDeclarations(alias, [join(dist, "compiler-link/lib.es2024.d.ts")], compiler), /symbolic link inside the consumer/u);
    assert.throws(() => classifyFrozenDeclarations(alias, [join(alias, "node_modules/live-module-updates/dist/compiler-link/lib.es2024.d.ts")], compiler), /symbolic link inside the consumer/u);
    symlinkSync(foreign, join(dist, "external"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(() => classifyFrozenDeclarations(alias, [join(dist, "external/index.d.ts")], compiler), /symbolic link inside the consumer/u);
    assert.throws(() => classifyFrozenDeclarations(alias, [join(foreign, "missing.d.ts")], compiler));
    rmSync(join(consumer, "node_modules/live-module-updates"), { recursive: true });
    const outsidePackage = join(root, "outside-package"); mkdirSync(join(outsidePackage, "dist"), { recursive: true });
    const externalEntry = join(outsidePackage, "dist/index.d.ts"); writeFileSync(externalEntry, "");
    symlinkSync(outsidePackage, join(consumer, "node_modules/live-module-updates"), process.platform === "win32" ? "junction" : "dir");
    assert.throws(() => classifyFrozenDeclarations(alias, [externalEntry], compiler), /symbolic link inside the consumer/u);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
