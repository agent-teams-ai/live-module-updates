import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { prepareSignedComposedFixture } from "./ef-composed-fixture.ts";
import { runNative } from "./ef-registry.ts";
import { compiler, compilerVersion, digest, object, run } from "./pack-operation.ts";

type Fixture = Awaited<ReturnType<typeof prepareSignedComposedFixture>>;

/** One deterministic author edit, not a generic build runner or an isolation claim. */
export async function buildAuthorEdit(fixture: Fixture) {
  const workspace = join(fixture.consumer, "author-edit");
  await mkdir(workspace);
  const original = await readFile(join(fixture.consumer, "hosts/configured-format.ts"), "utf8");
  const marker = "config.bodyPrefix + text";
  assert.equal(original.split(marker).length, 2, "one permitted source edit");
  const invalid = original.replace(marker, "text.length");
  const candidate = original.replace(marker, "config.bodyPrefix + text.toUpperCase()");
  const source = join(workspace, "format.ts");
  const output = join(workspace, "out/format.js");
  await writeFile(join(workspace, "tsconfig.json"), JSON.stringify({ compilerOptions: {
    target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024"], types: [],
    strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, verbatimModuleSyntax: true,
    erasableSyntaxOnly: true, rewriteRelativeImportExtensions: true, skipLibCheck: false, noEmitOnError: true,
    rootDir: ".", outDir: "out",
  }, files: ["format.ts"] }));
  const version = compilerVersion();
  await writeFile(source, invalid);
  const diagnostic = run(compiler, ["-p", "tsconfig.json", "--pretty", "false"], workspace, 1);
  assert.match(diagnostic, /error TS2322:/u, "incompatible author edit must fail its actual type contract");
  await assert.rejects(readFile(output), { code: "ENOENT" }, "rejected source must not emit a candidate");

  await writeFile(source, candidate);
  run(compiler, ["-p", "tsconfig.json", "--pretty", "false"], workspace);
  const inputs = run(compiler, ["-p", "tsconfig.json", "--listFilesOnly"], workspace).trim().split(/\r?\n/u);
  assert.deepEqual(inputs.filter(file => !/\.d\.[cm]?ts$/u.test(file)), [source]);
  assert.ok(inputs.includes(join(fixture.consumer, "node_modules/@fixture/portable-document/dist/index.d.ts")),
    "the changed source must consume the installed public contract");
  const emitted = await readFile(output, "utf8");
  assert.notEqual(digest(emitted), digest(fixture.compiledFactory));
  const previewProgram = 'import { createConfiguredFormat } from "./out/format.js";\n'
    + 'const format = createConfiguredFormat({ version: 1, titlePrefix: "Document r", bodyPrefix: "" });\n'
    + 'console.log(JSON.stringify({ title: format.title(0), body: format.body("seed") }));\n';
  const preview = await runNative(process.execPath, ["--input-type=module", "--eval", previewProgram], {
    cwd: workspace, env: {}, timeout: 30_000, maxBuffer: 65_536,
  });
  const sample = object(JSON.parse(preview.stdout));
  assert.deepEqual(sample, { title: "Document r0", body: "SEED" });
  for (const [name, bytes] of [["original.ts", original], ["invalid.ts", invalid], ["candidate.ts", candidate],
    ["candidate.js", emitted], ["preview.mjs", previewProgram]] as const) {
    await writeFile(join(fixture.destination, "author-edit-" + name), bytes);
  }
  return { emitted, evidence: { compiler: version, inputs, originalSourceSha256: digest(original),
    originalEmitSha256: digest(fixture.compiledFactory), rejectedSourceSha256: digest(invalid), diagnostic,
    rejectedEmit: "absent", candidateSourceSha256: digest(candidate), candidateEmitSha256: digest(emitted),
    previewDriverSha256: digest(previewProgram), sample } };
}
