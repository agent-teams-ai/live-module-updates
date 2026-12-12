import assert from "node:assert/strict";
import { digest, object } from "./pack-operation.ts";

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
    guide: { path: "docs/tutorials/first-live-update.md", sha256: digest(guide) },
    input: { publishedUrl: input.publishedUrl, exampleCommit: checked.examples, archiveBytes: input.archiveBytes },
    checks: ["archive-identity", "node-cohort", "vendor-dependency", "four-public-relinks", "publication-caller", "useful-output", "authority-law-step"],
    controls, rowOrderAndWhitespace: "passed", publishedHttpsReplay: "not-performed-by-this-check" };
}
