import assert from "node:assert/strict";
import { lstatSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

/** Permit aliases of the consumer root, but never follow links inside the consumer. */
function ownedFile(root: string, path: string): string {
  const local = relative(root, path);
  assert.ok(local !== "" && local !== ".." && !local.startsWith(".." + sep) && !isAbsolute(local),
    "compiler input escapes the isolated consumer");
  let current = root;
  for (const part of local.split(sep)) {
    current = join(current, part);
    assert.equal(lstatSync(current).isSymbolicLink(), false, "compiler input traverses a symbolic link inside the consumer");
  }
  const physical = realpathSync(path);
  const contained = relative(root, physical);
  assert.ok(contained !== "" && contained !== ".." && !contained.startsWith(".." + sep) && !isAbsolute(contained),
    "compiler input escapes the isolated consumer");
  return physical;
}

/** Compare identities while requiring this physical installation and only its selected sources. */
export function assertInstalledCompilerPaths(listed: readonly string[], consumer: string, sources: readonly string[], entry: string): void {
  const root = realpathSync(consumer);
  const installedEntry = ownedFile(root, join(root, "node_modules/live-module-updates/dist", entry));
  const selectedSources = sources.map(path => ownedFile(root, join(root, path))).toSorted();
  const identities = listed.map(path => realpathSync(path));
  assert.ok(identities.includes(installedEntry), "compiler did not consume the installed public declarations");
  const actualSources = listed.filter(path => !/\.d\.[cm]?ts$/u.test(path)).map(path => realpathSync(path)).toSorted();
  assert.deepEqual(actualSources, selectedSources, "compiler consumed implementation source outside the isolated consumer");
}

/** Classify only physical declarations from this installation or the selected compiler library. */
export function classifyFrozenDeclarations(consumer: string, listed: readonly string[], compilerLib: string): readonly string[] {
  const root = realpathSync(consumer);
  const installed = ownedFile(root, join(root, "node_modules/live-module-updates/dist"));
  const compiler = realpathSync(compilerLib);
  return listed.filter(path => /\.d\.[cm]?ts$/u.test(path)).map(path => {
    // Walk lexical ancestors to recognize any filesystem alias of the consumer.
    // Validate the remaining components before resolving the listed file itself.
    const absolute = resolve(path);
    let ancestor = dirname(absolute);
    for (;;) {
      if (realpathSync(ancestor) === root) {
        ownedFile(root, join(root, relative(ancestor, absolute)));
        break;
      }
      const parent = dirname(ancestor);
      if (parent === ancestor) break;
      ancestor = parent;
    }
    const physical = realpathSync(path);
    const within = relative(installed, physical);
    if (within !== "" && within !== ".." && !within.startsWith(".." + sep) && !isAbsolute(within)) {
      ownedFile(root, join(installed, within));
      return "installed/" + within.split(sep).join("/");
    }
    const compilerFile = relative(compiler, physical);
    assert.ok(!isAbsolute(compilerFile) && !compilerFile.includes(sep) &&
      /^lib\.(?:es[\w.]*|decorators(?:\.legacy)?)\.d\.ts$/u.test(compilerFile),
    "frozen consumer admitted an unexpected declaration: " + path);
    return "compiler/" + compilerFile;
  });
}
