import assert from "node:assert/strict";
import { execFileSync, execSync } from "node:child_process";
import { copyFile, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { selectedBrowserElectron } from "./desktop-inputs.ts";

// Installs a packed archive into an empty project and runs the maintained
// consumers through the public entries: under the current Node, and also in an
// Electron main process when LMU_ELECTRON_DIR names a verified distribution.
const root = fileURLToPath(new URL("../../", import.meta.url));
const argument = process.argv[2];
assert.ok(argument !== undefined, "usage: node scripts/installed-consumer.ts <archive.tgz>");
const archive = resolve(argument);
const manifest = JSON.parse(await readFile(join(root, "package.json"), "utf8")) as {
  readonly version: string;
  readonly engines: { readonly node: string };
  readonly peerDependencies: Readonly<Record<string, string>>;
};
const consumer = await mkdtemp(join(process.env["RUNNER_TEMP"] ?? tmpdir(), "lmu-installed-consumer-"));

// The maintained consumers from the first-live-update guide, relinked from
// repository sources to the installed public entries.
for (const file of ["consumer-contract.ts", "consumer-authority.ts", "publication-contract.ts", "consumer-testing.ts"]) {
  const source = await readFile(join(root, "tests/module", file), "utf8");
  const relinked = source
    .replaceAll("../../src/index.ts", "live-module-updates")
    .replaceAll("../../src/testing.ts", "live-module-updates/testing");
  assert.notEqual(relinked, source, file + " has no public import to relink");
  await writeFile(join(consumer, file), relinked);
}

await copyFile(archive, join(consumer, basename(archive)));
await writeFile(join(consumer, "package.json"), JSON.stringify({
  name: "lmu-installed-consumer", private: true, type: "module",
  dependencies: {
    "live-module-updates": "file:./" + basename(archive),
    "@get-modular/resources": manifest.peerDependencies["@get-modular/resources"],
  },
}));
// A constant command line, so the shell that Windows needs for npm sees no input.
execSync("npm install --ignore-scripts --no-audit --no-fund --engine-strict", { cwd: consumer, stdio: "inherit" });

await writeFile(join(consumer, "run.mjs"), `
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

try {
  const installed = JSON.parse(await readFile(new URL("./node_modules/live-module-updates/package.json", import.meta.url), "utf8"));
  assert.equal(installed.name, "live-module-updates");
  assert.equal(installed.version, ${JSON.stringify(manifest.version)});
  assert.equal(installed.private, undefined);
  assert.equal(installed.engines.node, ${JSON.stringify(manifest.engines.node)});
  const { runPublicationConsumer } = await import("./publication-contract.ts");
  const { runTestingConsumer } = await import("./consumer-testing.ts");
  const resources = await import("live-module-updates/resources");
  assert.equal(typeof resources.createResourcesPreparation, "function");
  // Useful replacement A -> B -> C through the installed package.
  assert.deepEqual(await runPublicationConsumer(), {
    value: 42, next: 63, retained: 42, nestedGeneration: "A", successor: 84,
    exactOwnerBinding: true, incompatibleBeforeEvaluation: true, refusedAfterClose: true,
    releases: 3, initialFailureReleases: 1, publicationRefusalRecovered: true,
  });
  // The eight authority laws through the installed testing entry.
  const laws = await runTestingConsumer();
  assert.equal(laws.passed, 8);
  assert.equal(laws.disposed, 8);
  assert.equal(laws.acquisitionFailurePreserved, true);
  console.log("installed consumer ok", installed.version, process.platform, process.arch,
    "node", process.versions.node, "electron", process.versions.electron ?? "none", process.type ?? "");
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
`);
execFileSync(process.execPath, ["run.mjs"], { cwd: consumer, stdio: "inherit", timeout: 120_000 });

const electron = process.env["LMU_ELECTRON_DIR"];
if (electron !== undefined) {
  const { executablePath } = await selectedBrowserElectron(electron);
  const flags = process.platform === "linux" ? ["--no-sandbox"] : [];
  execFileSync(executablePath, [...flags, "run.mjs"], { cwd: consumer, stdio: "inherit", timeout: 120_000 });
}
