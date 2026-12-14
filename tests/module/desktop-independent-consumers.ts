import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { compiler, digest, object, run } from "./pack-operation.ts";
import { runNative } from "./ef-registry.ts";

interface ArchivePin { readonly path: string; readonly sha256: string; readonly integrity: string }
const packageName = "@fixture/author-document";
const source = 'import { createPlainDocumentView, createMarkedDocumentView, type AuthorDocumentPort } from "@fixture/author-document";\n'
  + 'const document: AuthorDocumentPort = { read: () => ({ revision: 9, text: "  user-owned native document\\n第二行" }) };\n'
  + 'export function observe() { return { plain: createPlainDocumentView(document, "Plain note").render(), marked: createMarkedDocumentView(document, "Marked note").render() }; }\n';
const originalOutput = { plain: "Plain note\nDocument r9\n  user-owned native document\n第二行",
  marked: "Marked note\n[Document r9]\n>   user-owned native document\n第二行" };
const editedOutput = { ...originalOutput, marked: "Marked note\n[Document r9]\n>   USER-OWNED NATIVE DOCUMENT\n第二行" };

async function prepare(directory: string): Promise<void> {
  await mkdir(directory); await mkdir(join(directory, "cache"));
  await writeFile(join(directory, "consumer.ts"), source);
  await writeFile(join(directory, "tsconfig.json"), JSON.stringify({ compilerOptions: {
    target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024"], types: [],
    strict: true, noUncheckedIndexedAccess: true, exactOptionalPropertyTypes: true, skipLibCheck: false,
    noEmitOnError: true, outDir: "out",
  }, files: ["consumer.ts"] }));
}

async function pin(directory: string, name: string, archive: ArchivePin): Promise<void> {
  assert.equal(digest(await readFile(archive.path)), archive.sha256);
  await writeFile(join(directory, "package.json"), JSON.stringify({ name, private: true, type: "module",
    dependencies: { "@fixture/author-document": "file:" + archive.path } }, null, 2) + "\n");
  const flags = ["--offline", "--ignore-scripts", "--no-audit", "--no-fund", "--engine-strict", "--cache", join(directory, "cache")];
  run("npm", ["install", "--package-lock-only", ...flags], directory);
  const lock = await readFile(join(directory, "package-lock.json"));
  const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
  const installed = "node_modules/" + packageName;
  assert.deepEqual(Object.keys(packages).toSorted(), ["", installed]);
  assert.equal(object(packages[installed])["integrity"], archive.integrity);
  run("npm", ["ci", ...flags], directory);
  assert.deepEqual(await readFile(join(directory, "package-lock.json")), lock);
}

async function inspect(directory: string) {
  const inputs = run(compiler, ["-p", "tsconfig.json", "--listFiles", "--pretty", "false"], directory).trim().split(/\r?\n/u);
  const installed = join(directory, "node_modules", packageName, "dist");
  assert.ok(inputs.includes(join(installed, "index.d.ts")));
  assert.ok(inputs.every(path => /\.d\.[cm]?ts$/u.test(path) || path === join(directory, "consumer.ts")),
    "independent consumer must use only its own source and installed declarations");
  const program = 'import { observe } from "./out/consumer.js"; console.log(JSON.stringify(observe()));';
  const result = await runNative(process.execPath, ["--input-type=module", "--eval", program], {
    cwd: directory, env: {}, timeout: 30_000, maxBuffer: 65_536,
  });
  return { manifest: await readFile(join(directory, "package.json"), "utf8"),
    lock: await readFile(join(directory, "package-lock.json"), "utf8"),
    sourceSha256: digest(await readFile(join(directory, "consumer.ts"))),
    implementationSha256: digest(await readFile(join(installed, "index.js"))),
    declarationSha256: digest(await readFile(join(installed, "index.d.ts"))),
    output: object(JSON.parse(result.stdout)) };
}

/** Two real ordinary independent installations; only A's immutable archive selection changes. */
export async function qualifyIndependentAuthorPins(workspace: string, original: ArchivePin, edited: ArchivePin) {
  assert.notEqual(original.sha256, edited.sha256);
  const a = join(workspace, "independent-a"); const b = join(workspace, "independent-b");
  await prepare(a); await prepare(b);
  await pin(a, "independent-a", original); await pin(b, "independent-b", original);
  const beforeA = await inspect(a); const beforeB = await inspect(b);
  assert.deepEqual(beforeA.output, originalOutput); assert.deepEqual(beforeB.output, originalOutput);
  await pin(a, "independent-a", edited);
  const afterA = await inspect(a); const afterB = await inspect(b);
  assert.deepEqual(afterA.output, editedOutput);
  assert.deepEqual(afterB, beforeB, "other consumer's lock, bytes and useful behavior must not change");
  assert.notEqual(afterA.lock, beforeA.lock);
  assert.notEqual(afterA.implementationSha256, beforeA.implementationSha256);
  assert.equal(afterA.sourceSha256, beforeA.sourceSha256);
  assert.equal(afterA.declarationSha256, beforeA.declarationSha256);
  assert.equal(afterA.declarationSha256, beforeB.declarationSha256);
  return { consumerSource: source, beforeA, beforeB, afterA, afterB, unchangedB: true, samePublicDeclaration: true, original, edited };
}
