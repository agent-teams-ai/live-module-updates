import assert from "node:assert/strict";
import { cp, mkdir, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { selectedElectron } from "./desktop-inputs.ts";
import { javascriptInventory } from "./operation-fixture.ts";
import { compiler, digest, root, run } from "./pack-operation.ts";
import type { preparePostgresFixture } from "./postgres-package-fixture.ts";

export async function prepareDesktopFixture(fixture: Awaited<ReturnType<typeof preparePostgresFixture>>) {
  const selected = process.env["LMU_ELECTRON_DIR"];
  assert.ok(selected !== undefined && selected.length > 0, "the selected real Electron distribution is required; no browser substitute or skip");
  const native = await selectedElectron(selected);
  const source = join(root, "tests/qualification/desktop-document"); const destination = join(fixture.consumer, "desktop"); await mkdir(destination);
  const inputs: Record<string, string> = {};
  for (const name of (await readdir(source)).filter(file => /\.(?:ts|html|css)$/u.test(file)).toSorted()) {
    const bytes = await readFile(join(source, name)); inputs[name] = digest(bytes);
    if (name.endsWith(".ts")) {
      // The official sandbox preload is CJS. Only its staging extension and
      // relative locations change; strict source checking stays unchanged.
      const staged = bytes.toString("utf8").replaceAll("../postgres-authority/", "../").replaceAll('"./preload.ts"', '"./preload.cts"');
      await writeFile(join(destination, name === "preload.ts" ? "preload.cts" : name), staged);
    } else { await cp(join(source, name), join(destination, name)); }
  }
  const declarations = await realpath(join(root, "node_modules/electron/electron.d.ts"));
  const configuration = { extends: "./tsconfig.json", compilerOptions: {
    lib: ["ES2024", "ESNext.Disposable", "DOM"], outDir: "desktop-out", verbatimModuleSyntax: false,
    paths: { electron: [declarations] },
  }, include: ["desktop/**/*.ts", "desktop/preload.cts"] };
  await writeFile(join(fixture.consumer, "desktop-tsconfig.json"), JSON.stringify(configuration));
  const compilerInputs = run(compiler, ["-p", "desktop-tsconfig.json", "--listFiles"], fixture.consumer).trim().split(/\r?\n/u);
  assert.ok(compilerInputs.includes(declarations), "strict native receiver must consume the actual pinned public Electron declarations");
  assert.ok(compilerInputs.every(path => /\.d\.[cm]?ts$/u.test(path) || path.startsWith(fixture.consumer + "/")), "native implementation escaped the installed consumer");
  const output = join(fixture.consumer, "desktop-out/desktop");
  for (const name of ["index.html", "style.css"]) { await cp(join(destination, name), join(output, name)); }
  const emitted = Object.fromEntries(await javascriptInventory(join(fixture.consumer, "desktop-out")));
  const preload = await readFile(join(output, "preload.cjs"));
  assert.match(preload.toString("utf8"), /require\("electron"\)/u); assert.doesNotMatch(preload.toString("utf8"), /\bimport\s/u);
  const evidence = { native: native.evidence, maintained: inputs, compilerConfiguration: configuration,
    compilerInputs: compilerInputs.map(path => relative(fixture.consumer, path)), emitted, preloadCjsSha256: digest(preload),
    assets: { "index.html": digest(await readFile(join(output, "index.html"))), "style.css": digest(await readFile(join(output, "style.css"))) } };
  await writeFile(join(fixture.destination, "desktop-identities.json"), JSON.stringify(evidence, null, 2) + "\n");
  return { native, script: join(output, "main.js"), preload: join(output, "preload.cjs"), index: join(output, "index.html"), evidence };
}
