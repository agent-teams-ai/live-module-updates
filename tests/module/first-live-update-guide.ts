import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compiler, digest, object, root, run } from "./pack-operation.ts";

export interface FirstLiveUpdateGuideInput {
  readonly sha256: string;
  readonly integrity: string;
  readonly archiveBytes: number;
  readonly publishedUrl: string;
  readonly exampleCommit: string;
  readonly archiveFilename: string;
  readonly nodeVersions: readonly string[];
  readonly ordinary: unknown;
  readonly publication: unknown;
  readonly testing: unknown;
}

function capture(text: string, pattern: RegExp, fact: string): string {
  const matches = [...text.matchAll(pattern)];
  assert.equal(matches.length, 1, "guide-shape: one " + fact + " is required");
  const value = matches[0]?.[1];
  assert.ok(value !== undefined, "guide-shape: missing " + fact);
  return value;
}
function replaceOnce(text: string, original: string, replacement: string): string {
  assert.equal(text.split(original).length, 2, "guide-control: mutation must select exactly one original");
  assert.notEqual(original, replacement, "guide-control: mutation must change its input");
  return text.replace(original, replacement);
}

// Inspect only this guide's known literal recipe. No Markdown or JavaScript is executed.
function inspectGuide(guide: string, input: FirstLiveUpdateGuideInput) {
  const text = guide.replaceAll("\r\n", "\n");
  const setup = capture(text, /^cat[ \t]+>[ \t]*setup\.mjs[ \t]+<<'JS'\n([\s\S]*?)\nJS$/gmu, "setup heredoc");
  const literal = (name: string) => capture(setup,
    new RegExp("^\\s*const\\s+" + name + "\\s*=\\s*'([^']+)'\\s*;[ \\t]*$", "gmu"), name);
  const base = literal("base"), retention = literal("retention"), examples = literal("examples"), archivePath = literal("archivePath");
  assert.match(retention, /^[a-f0-9]{40}$/u, "guide-identity: immutable retention");
  assert.match(examples, /^[a-f0-9]{40}$/u, "guide-identity: immutable examples");
  assert.equal(base + retention + "/" + archivePath, input.publishedUrl, "guide-identity: published archive");
  assert.equal(examples, input.exampleCommit, "guide-identity: selected example source");
  assert.equal(literal("expectedSha256"), input.sha256, "guide-identity: archive SHA-256");
  assert.equal(literal("integrity"), input.integrity, "guide-identity: archive SRI");
  const bytes = capture(setup, /if\s*\(\s*archive\.length\s*!==\s*(\d+)\s*\|\|\s*sha256\s*!==\s*expectedSha256\s*\|\|\s*sri\s*!==\s*integrity\s*\)/gu, "archive identity condition");
  assert.equal(Number(bytes), input.archiveBytes, "guide-identity: archive byte count");
  assert.match(setup, /const\s+archive\s*=\s*await\s+download\(\s*base\s*\+\s*retention\s*\+\s*'\/'\s*\+\s*archivePath\s*\)/u, "guide-identity: archive download route");
  const versions = capture(setup, /if\s*\(\s*!\[([^\]]+)\]\.includes\(\s*process\.versions\.node\s*\)\s*\)/gu, "Node allowlist");
  assert.deepEqual(versions.split(",").map(value => value.trim().replace(/^'|'$/gu, "")).toSorted(), input.nodeVersions.toSorted(), "guide-runtime: exact Node cohort");
  const vendor = "vendor/" + input.archiveFilename;
  assert.equal(capture(setup, /await\s+writeFile\(\s*'([^']+)'\s*,\s*archive\s*\)/gu, "vendored archive"), vendor, "guide-dependency: vendor pathname");
  assert.equal(capture(setup, /dependencies:\s*\{\s*'live-module-updates':\s*'([^']+)'\s*\}/gu, "file dependency"), "file:" + vendor, "guide-dependency: installed file pin");
  const loop = capture(setup, /(for\s*\(\s*const\s+\[name,\s*oldEntry,\s*entry\]\s+of\s+\[[\s\S]*?\]\s*\)\s*\{[\s\S]*?\n\})/gu, "download/relink loop");
  const table = capture(loop, /\bof\s+\[([\s\S]*?)\]\s*\)\s*\{/gu, "download/relink table");
  const rowPattern = /\[\s*'([^']+)'\s*,\s*'([^']+)'\s*,\s*'([^']+)'\s*\]\s*,?/gu;
  const rows = [...table.matchAll(rowPattern)];
  assert.equal(table.replace(rowPattern, "").trim(), "", "guide-entry: only literal relink rows");
  const entries = [
    ["consumer-contract.ts", "../../src/index.ts", "live-module-updates"],
    ["consumer-authority.ts", "../../src/index.ts", "live-module-updates"],
    ["consumer-testing.ts", "../../src/testing.ts", "live-module-updates/testing"],
    ["publication-contract.ts", "../../src/index.ts", "live-module-updates"],
  ];
  assert.deepEqual(rows.map(row => JSON.stringify(row.slice(1))).toSorted(), entries.map(row => JSON.stringify(row)).toSorted(), "guide-entry: four public relinks");
  assert.match(loop, /download\(\s*base\s*\+\s*examples\s*\+\s*'\/tests\/module\/'\s*\+\s*name\s*\)/u, "guide-entry: example download route");
  assert.match(loop, /source\.split\(oldEntry\)\.length\s*!==\s*2/u, "guide-entry: one deliberate source entry");
  assert.match(loop, /writeFile\(\s*name\s*,\s*source\.replace\(\s*oldEntry\s*,\s*entry\s*\)\s*\)/u, "guide-entry: relinked source write");
  const usefulStep = capture(text, /^### 2\.[^\n]*\n([\s\S]*?)(?=^### 3\.)/gmu, "useful step");
  const lawStep = capture(text, /^### 3\.[^\n]*\n([\s\S]*?)(?=^### 4\.)/gmu, "authority-law step");
  const command = (step: string) => capture(step, /^node\s+--input-type=module\s+<<'JS'\n([\s\S]*?)\nJS$/gmu, "native command");
  const useful = command(usefulStep), laws = command(lawStep);
  assert.match(useful, /import\s*\{\s*runPublicationConsumer\s*\}\s*from\s*'\.\/publication-contract\.ts'/u, "guide-caller: publication import");
  assert.match(useful, /JSON\.stringify\(\s*await\s+runPublicationConsumer\(\s*\)\s*,\s*null\s*,\s*2\s*\)/u, "guide-caller: publication invocation");
  const version = capture(input.archiveFilename, /^live-module-updates-(\d+\.\d+\.\d+)\.tgz$/gu, "selected package version");
  assert.match(useful, /assert\.equal\(\s*installed\.name\s*,\s*'live-module-updates'\s*\)/u, "guide-package: installed name");
  assert.equal(capture(useful, /assert\.equal\(\s*installed\.version\s*,\s*'([^']+)'\s*\)/gu, "installed version"), version, "guide-package: installed version");
  assert.equal(capture(useful, /assert\.equal\(\s*lock\.packages\['node_modules\/live-module-updates'\]\.version\s*,\s*'([^']+)'\s*\)/gu, "locked version"), version, "guide-package: locked version");
  assert.match(useful, /assert\.equal\(\s*lock\.packages\['node_modules\/live-module-updates'\]\.integrity\s*,\s*inputs\.integrity\s*\)/u, "guide-package: locked integrity");
  const expected = capture(usefulStep, /Expected result:\s*\n```json[ \t]*\n([\s\S]*?)\n```/gu, "expected JSON");
  assert.deepEqual(JSON.parse(expected), input.ordinary, "guide-result: actual retained-current useful output");
  assert.match(laws, /import\s*\{\s*runTestingConsumer\s*\}\s*from\s*'\.\/consumer-testing\.ts'/u, "guide-laws: public testing import");
  assert.match(laws, /const\s+result\s*=\s*await\s+runTestingConsumer\(\s*\)/u, "guide-laws: actual invocation");
  const testing = object(input.testing);
  for (const name of ["passed", "disposed"]) {
    const count = capture(laws, new RegExp("assert\\.equal\\(\\s*result\\." + name + "\\s*,\\s*(\\d+)\\s*\\)", "gu"), "law " + name);
    assert.equal(Number(count), testing[name], "guide-laws: observed " + name);
  }
  assert.equal(testing["acquisitionFailurePreserved"], true, "guide-laws: actual acquisition failure");
  assert.match(laws, /assert\.equal\(\s*result\.acquisitionFailurePreserved\s*,\s*true\s*\)/u, "guide-laws: acquisition-failure assertion");
  return { text, setup, examples, table, rows, usefulStep, useful, expected };
}

/** Static checks join the already passing installed observations; HTTPS execution is separate. */
export function qualifyFirstLiveUpdateGuide(guide: string, input: FirstLiveUpdateGuideInput) {
  const publication = object(input.publication);
  assert.equal(publication["providingArtifact"], true, "guide-input: providing publication artifact");
  assert.equal(publication["directAwait"], "passed", "guide-input: actual firstPublication caller");
  assert.equal(publication["ordinaryResultUnchanged"], true, "guide-input: publication/ordinary equality");
  const checked = inspectGuide(guide, input);
  const changeSetup = (before: string, after: string) =>
    replaceOnce(checked.text, checked.setup, replaceOnce(checked.setup, before, after));
  const changeUseful = (before: string, after: string) =>
    replaceOnce(checked.text, checked.usefulStep, replaceOnce(checked.usefulStep, before, after));
  const reject = (name: string, changed: string, message: RegExp) => {
    assert.throws(() => inspectGuide(changed, input), { code: "ERR_ASSERTION", message });
    return name;
  };
  const testingRow = checked.rows.find(row => row[1] === "consumer-testing.ts")?.[0];
  assert.ok(testingRow !== undefined);
  const next = object(input.ordinary)["next"];
  assert.ok(typeof next === "number");
  assert.equal(checked.useful.split("runPublicationConsumer").length, 3, "guide-control: one publication import and call");
  const controls = [
    reject("archive-digest", changeSetup(input.sha256, (input.sha256.startsWith("0") ? "1" : "0") + input.sha256.slice(1)), /guide-identity: archive SHA-256/u),
    reject("useful-result", changeUseful(checked.expected, JSON.stringify({ ...object(JSON.parse(checked.expected)), next: next + 1 }, null, 2)), /guide-result:/u),
    reject("testing-entry", changeSetup(testingRow, testingRow.replace("'live-module-updates/testing'", "'live-module-updates'")), /guide-entry: four public relinks/u),
    reject("publication-caller", changeUseful(checked.useful, checked.useful.replaceAll("runPublicationConsumer", "runOrdinaryConsumer").replace("./publication-contract.ts", "./consumer-contract.ts")), /guide-caller: publication import/u),
  ];
  const reordered = "\n" + checked.rows.toReversed().map(row => "    " + row[0].trim().replaceAll(",", ",  ")).join("\n") + "\n";
  inspectGuide(changeSetup(checked.table, reordered), input);
  return { status: "passed", scope: "first-live-update-selected-literals-and-observed-output",
    guide: { path: "tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/first-live-update-afcb2273.md", sha256: digest(guide) },
    input: { publishedUrl: input.publishedUrl, exampleCommit: checked.examples, archiveBytes: input.archiveBytes },
    checks: ["archive-identity", "node-cohort", "vendor-dependency", "four-public-relinks", "publication-caller", "useful-output", "authority-law-step"],
    controls, rowOrderAndWhitespace: "passed", publishedHttpsReplay: "not-performed-by-this-check" };
}

/** Exercise the tutorial handler; every rewrite must match once or the gate fails. */
export async function qualifyTutorialCloseCustody(directory: string, example: string,
  options: { readonly compilerPath?: string; readonly typeRoots?: string } = {}): Promise<void> {
  const instrumented = replaceOnce(example, "let operationError: unknown;\ntry {", `let operationError: unknown;
const savedDispose = memory.dispose;
memory.dispose = () => { globalThis.__disposeCount++; savedDispose(); };
globalThis.__runtime = runtime; globalThis.__authority = memory;
try {`);
  const close = "    closed = await runtime.close();";
  const inspect = "    ownershipReleased = runtime.inspect().ownershipReleased;";
  const cleanup = "close: async () => ({ complete: true, settled: true, debts: [] })";
  const useful = "  console.log(JSON.stringify({ A: before.value, incompatible: rejection.planning.status, B: after.value }));";
  const files: string[] = ["authority.ts", "example.ts", "laws.ts", "close-custody-probe.mts", "close-custody-entry.mts"];
  const caseLoaders: string[] = [];
  for (const mode of ["incomplete", "reject", "throw", "inspect"] as const) {
    for (const withOperation of [false, true]) {
      let source = replaceOnce(instrumented, "release: async () => ({ complete: true, settled: true, debts: [] })",
        "release: async () => { globalThis.__releaseA++; return { complete: true, settled: true, debts: [] }; }");
      source = replaceOnce(source, cleanup,
        "close: async () => { globalThis.__closeB++; return { complete: !globalThis.__failCleanup, settled: true, debts: [] }; }");
      if (mode === "incomplete") {
        source = replaceOnce(source, close, close + "\n    globalThis.__closeResult = closed;");
      } else if (mode === "reject") {
        source = replaceOnce(source, close, "    closed = await Promise.reject(globalThis.__closeFailure);");
      } else if (mode === "throw") {
        source = replaceOnce(source, close, "    closed = await (() => { throw globalThis.__closeFailure; })();");
      } else {
        source = replaceOnce(source, close, close + "\n    globalThis.__closeResult = closed;");
        source = replaceOnce(source, inspect, "    throw globalThis.__inspectionFailure;");
      }
      if (withOperation) source = replaceOnce(source, useful, "  throw globalThis.__operationFailure;");
      const name = `close-${mode}-${Number(withOperation)}.ts`;
      files.push(name);
      caseLoaders.push(`{ mode: ${JSON.stringify(mode)}, withOperation: ${String(withOperation)}, load: () => import(${JSON.stringify("./" + name)}) }`);
      await writeFile(join(directory, name), source);
      if (mode === "inspect" && !withOperation) {
        const failure = "    throw new IncompleteCloseError(runtime, memory, { status: 'inspection-failed', result: closed, error }, operationError);";
        const mutant = replaceOnce(source, failure, "    memory.dispose();\n" + failure);
        for (const mutantName of ["close-mutant.ts", "close-mutant-combined.ts"]) {
          files.push(mutantName);
          await writeFile(join(directory, mutantName), mutant);
        }
      }
    }
  }
  const probe = await readFile(join(root, "tests/module/first-live-update-close-probe.mts"), "utf8");
  await writeFile(join(directory, "close-custody-probe.mts"), replaceOnce(probe, 'from "../../src/index.ts"', 'from "live-module-updates"'));
  const entry = 'import { runCloseCustodyCases } from "./close-custody-probe.mts";\n'
    + `await runCloseCustodyCases({ cases: [${caseLoaders.join(", ")}], `
    + 'mutant: () => import("./close-mutant.ts"), combinedMutant: () => import("./close-mutant-combined.ts") });\n';
  await writeFile(join(directory, "close-custody-entry.mts"), entry);
  run(options.compilerPath ?? compiler, ["--noEmit", "--strict", "--target", "es2024", "--module", "nodenext",
    "--moduleResolution", "nodenext", "--allowImportingTsExtensions", "--types", "node", "--typeRoots",
    options.typeRoots ?? join(root, "node_modules/@types"), ...files], directory);
  assert.match(run(process.execPath, ["close-custody-entry.mts"], directory), /close custody: eight cases and disposal mutant passed/u);
}

// Execute exactly the documented source blocks against the retained public npm bytes.
export async function qualifyPublicFirstGuide(guide: string) {
  const text = guide.replaceAll("\r\n", "\n");
  assert.match(text, /npm install --save-exact live-module-updates@0\.6\.0/u, "public-guide: package pin");
  assert.match(text, /npm install --save-dev --save-exact typescript@7\.0\.2/u, "public-guide: compiler pin");
  const integrity = "sha512-8QmFeimPNSEwrHrfwMbZJfdOEyNUyMfxQUvkFT4D7Ufz/SPmK+XSKUgAuWMUK9lvMuxoqDAbvAPt7qng+SyBQQ==";
  assert.ok(text.includes(integrity), "public-guide: archive integrity");
  const sections = ["Create the authority", "Run a useful update"];
  const authority = capture(text, /## Create the authority[\s\S]*?```ts\n([\s\S]*?)```/gu, sections[0]!);
  const examples = capture(text, /## Run a useful update[\s\S]*?```ts\n([\s\S]*?)```/gu, sections[1]!);
  const laws = capture(text, /Create `laws\.ts`[\s\S]*?```ts\n([\s\S]*?)```/gu, "authority laws");
  const next = capture(text, /## Add the next implementation C[\s\S]*?```ts\n([\s\S]*?)```/gu, "next implementation example");
  const unknown = capture(text, /## Resolve an unknown publication[\s\S]*?```ts\n([\s\S]*?)```/gu, "unknown publication example");
  const pathChecks = (currentNext: string, currentUnknown: string) => {
    assert.match(currentNext, /generation === 'C' \? 4 \* n : 3 \* n/u, "public-guide: new implementation");
    assert.match(currentUnknown, /memory\.loseAcknowledgement\(\)/u, "public-guide: lost acknowledgement");
    assert.match(currentUnknown, /await update\.handle\.reconcile\(\)/u, "public-guide: original-attempt reconcile");
  };
  pathChecks(next, unknown);
  assert.throws(() => pathChecks(next.replace("4 * n", "3 * n"), unknown), /public-guide: new implementation/u);
  assert.throws(() => pathChecks(next, unknown.replace("await update.handle.reconcile()", "void update")), /public-guide: original-attempt reconcile/u);
  const staticChecks = (currentAuthority: string, currentExample: string, currentLaws: string) => {
  assert.match(currentAuthority, /from 'live-module-updates'/u, "public-guide: public authority entry");
  assert.match(currentExample, /from 'live-module-updates'/u, "public-guide: public runtime entry");
  assert.match(currentLaws, /from 'live-module-updates\/testing'/u, "public-guide: public testing entry");
  assert.match(currentExample, /rejection\.planning\.status !== 'refused'/u, "public-guide: refusal assertion");
  assert.match(currentExample, /rejection\.preparation\.status !== 'not-started'/u, "public-guide: preparation assertion");
  assert.match(currentExample, /await runtime\.close\(\)/u, "public-guide: close");
  assert.match(currentLaws, /for \(const law of laws\) await law\.run\(\)/u, "public-guide: law execution");
  };
  staticChecks(authority, examples, laws);
  assert.throws(() => staticChecks(authority.replace("from 'live-module-updates'", "from './private.ts'"), examples, laws), /public-guide: public authority entry/u);
  assert.throws(() => staticChecks(authority, examples.replace("rejection.preparation.status !== 'not-started'", "true"), laws), /public-guide: preparation assertion/u);
  assert.throws(() => staticChecks(authority, examples, laws.replace("for (const law of laws) await law.run()", "void laws")), /public-guide: law execution/u);
  const archive = join(root, "tests/module/fixtures/lmu/public-0.6.0/live-module-updates-0.6.0.tgz");
  const bytes = await readFile(archive);
  assert.equal(bytes.length, 55543, "public-guide: archive size");
  assert.equal(digest(bytes), "daa5d5ba5bb9ba3d320178658fbb716912e24a5de1f8d881ab62d31d68272963", "public-guide: archive sha256");
  assert.equal("sha512-" + createHash("sha512").update(bytes).digest("base64"), integrity, "public-guide: archive integrity");
  const directory = await mkdtemp(join(tmpdir(), "lmu-public-guide-"));
  try {
    const commands: { readonly executable: string; readonly argv: readonly string[]; readonly cwd: string; readonly exit: 0 }[] = [];
    const checkedRun = (executable: string, argv: readonly string[]) => {
      const output = run(executable, argv, directory);
      commands.push({ executable, argv, cwd: directory, exit: 0 });
      return output;
    };
    await writeFile(join(directory, "package.json"), JSON.stringify({ private: true, type: "module", dependencies: { "live-module-updates": "file:" + archive } }));
    for (const [name, source] of [["authority.ts", authority], ["example.ts", examples], ["laws.ts", laws], ["next.ts", next], ["unknown.ts", unknown]] as const) {
      await writeFile(join(directory, name), source);
    }
    checkedRun("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"]);
    const lock = object(JSON.parse(await readFile(join(directory, "package-lock.json"), "utf8")));
    const entry = object(object(lock["packages"])["node_modules/live-module-updates"]);
    assert.equal(entry["version"], "0.6.0"); assert.equal(entry["integrity"], integrity);
    const files = ["authority.ts", "example.ts", "laws.ts", "next.ts", "unknown.ts"];
    checkedRun(compiler, ["--noEmit", "--strict", "--target", "es2024", "--module", "nodenext", "--moduleResolution", "nodenext", "--allowImportingTsExtensions", "--lib", "es2024,dom", ...files]);
    const useful = JSON.parse(checkedRun(process.execPath, ["example.ts"])) as unknown;
    assert.deepEqual(useful, { A: 42, incompatible: "refused", B: 63 });
    assert.equal(checkedRun(process.execPath, ["laws.ts"]).trim(), "Passed 8 authority laws");
    const nextResult = JSON.parse(checkedRun(process.execPath, ["next.ts"])) as unknown;
    assert.deepEqual(nextResult, { C: 84 });
    const unknownResult = JSON.parse(checkedRun(process.execPath, ["unknown.ts"])) as unknown;
    assert.deepEqual(unknownResult, { first: "unknown", reconciled: "committed", B: 63 });
    await qualifyTutorialCloseCustody(directory, examples);
    return { status: "passed", guideSha256: digest(guide), archiveSha256: digest(bytes), integrity, useful, authorityLaws: 8,
      nextImplementation: nextResult, unknownPublication: unknownResult, closeCustody: "passed", commands };
  } finally { await rm(directory, { recursive: true, force: true }); }
}
