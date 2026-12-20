import assert from "node:assert/strict";
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { basename, join, resolve } from "node:path";
import { checkComposedConsumers } from "../../scripts/check-composed-source.ts";
import { prepareComposedFixture, reference } from "./composed-fixture.ts";
import { readEfRetainedInputs } from "./ef-package-fixture.ts";
import { isolateEfPointEvidence, selectEfPointInputs } from "./ef-point-cohort.ts";
import { readCandidateInputs } from "./ef-candidate-inputs.ts";
import { compiler, digest, evidence, object, root, run } from "./pack-operation.ts";

const maintained = ["cases.ts", "format-source.ts", "runner.ts", "plugin-admission.ts", "plugin-cases.ts"] as const;
const shared = ["plugin-contract.ts", "plugin-points.ts", "plugin-planning.ts", "plugin-author.ts"] as const;

/** Reuses both existing archive installers; the joined consumer imports public roots only. */
export async function prepareSignedComposedFixture() {
  await isolateEfPointEvidence(evidence, "signed-composed-document");
  const fixture = await prepareComposedFixture("signed-composed-document");
  try {
    const retained = await readEfRetainedInputs();
    const candidate = await readCandidateInputs();
    const pointInputs = await selectEfPointInputs(fixture.temporary, [...retained.archives, ...candidate.archives]);
    const archives = [...fixture.archives, ...pointInputs.archives];
    const { consumer, destination, temporary } = fixture;
    const manifest = object(JSON.parse(await readFile(join(consumer, "package.json"), "utf8")));
    await writeFile(join(consumer, "package.json"), JSON.stringify({ ...manifest,
      dependencies: Object.fromEntries(archives.map(archive => [archive.name, "file:" + archive.path])) }));
    run("npm", ["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], consumer);
    const lock = await readFile(join(consumer, "package-lock.json"));
    const packages = object(object(JSON.parse(lock.toString("utf8")))["packages"]);
    assert.deepEqual(Object.keys(packages).toSorted(), ["", ...archives.map(archive => "node_modules/" + archive.name)].toSorted(),
      "joined consumer has one closed actual archive cohort");
    for (const archive of archives) {
      const installed = object(packages["node_modules/" + archive.name]);
      assert.equal(installed["version"], archive.version); assert.equal(installed["integrity"], archive.integrity);
      assert.equal(digest(await readFile(archive.path)), archive.sha256);
    }
    const sourceRoot = join(root, reference, "signed-node");
    const entries = await readdir(sourceRoot, { withFileTypes: true });
    assert.deepEqual(entries.filter(entry => entry.name.endsWith(".ts")).map(entry => entry.name).toSorted(), [...maintained].toSorted());
    assert.ok(entries.every(entry => !entry.isSymbolicLink()));
    const staged = join(consumer, "signed-node"); await mkdir(staged);
    const sources: { source: string; staged: string; sha256: string; stagedSha256: string }[] = [];
    for (const filename of [...maintained, ...shared]) {
      const source = shared.some(value => value === filename)
        ? join("tests/qualification/plugin-contract", filename) : join(reference, "signed-node", filename);
      const original = await readFile(join(root, source), "utf8");
      const content = original.replaceAll("../../../module/ef-contract.ts", "./ef-contract.ts")
        .replaceAll("../../postgres-authority/artifact-loader.ts", "./artifact-loader.ts")
        .replaceAll("../../plugin-contract/", "./");
      const target = join(staged, filename); await writeFile(target, content, { flag: "wx" });
      sources.push({ source, staged: target, sha256: digest(original), stagedSha256: digest(content) });
    }
    for (const [filename, source] of [
      ["ef-contract.ts", "tests/module/ef-contract.ts"],
      ["artifact-loader.ts", "tests/qualification/postgres-authority/artifact-loader.ts"],
    ] as const) {
      const original = await readFile(join(root, source), "utf8");
      const content = original.replaceAll("../qualification/postgres-authority/artifact-loader.ts", "./artifact-loader.ts");
      const target = join(staged, filename); await writeFile(target, content, { flag: "wx" });
      sources.push({ source, staged: target, sha256: digest(original), stagedSha256: digest(content) });
    }
    const config = "tsconfig.signed-node.json";
    await writeFile(join(consumer, config), JSON.stringify({ compilerOptions: {
      target: "ES2024", module: "NodeNext", moduleResolution: "NodeNext", lib: ["ES2024", "ESNext.Disposable"],
      types: ["node"], typeRoots: [join(root, "node_modules/@types")], strict: true, noUncheckedIndexedAccess: true,
      exactOptionalPropertyTypes: true, verbatimModuleSyntax: true, erasableSyntaxOnly: true,
      rewriteRelativeImportExtensions: true, skipLibCheck: false, noEmitOnError: true, declaration: true,
      rootDir: ".", outDir: "out/joined",
    }, files: ["signed-node/runner.ts", "signed-node/plugin-author.ts"] }));
    run(compiler, ["-p", config], consumer);
    const compilerInputs = run(compiler, ["-p", config, "--listFilesOnly"], consumer).trim().split(/\r?\n/u);
    const allowed = new Set([...sources.map(value => value.staged), ...fixture.identities.sources
      .filter(value => value.staged.startsWith("consumer/hosts/")).map(value => join(temporary, value.staged))]);
    const actual = compilerInputs.filter(file => !/\.d\.[cm]?ts$/u.test(file));
    assert.ok(actual.every(file => allowed.has(resolve(file))), "joined compiler implementation may not reach repository-private source");
    assert.ok(sources.every(value => actual.includes(value.staged)), "every maintained and borrowed join input must be compiled");
    for (const name of ["@extension-foundation/node-artifact", "live-module-updates", "@get-modular/assembly", "@fixture/composed-document"]) {
      assert.ok(compilerInputs.includes(join(consumer, "node_modules", name, "dist/index.d.ts")), "joined installed root declaration: " + name);
    }
    const typedProject = object(JSON.parse(await readFile(join(consumer, "tsconfig.json"), "utf8")));
    await writeFile(join(consumer, "tsconfig.json"), JSON.stringify({ ...typedProject, include: ["hosts/**/*.ts", "signed-node/**/*.ts"] }));
    const quality = await checkComposedConsumers(consumer, [...maintained, ...shared].map(filename => join(staged, filename)), run);
    const compiledFactory = await readFile(join(consumer, "out/joined/hosts/configured-format.js"), "utf8");
    const compiledPlugin = await readFile(join(consumer, "out/joined/signed-node/plugin-author.js"), "utf8");
    assert.equal(compiledFactory, await readFile(join(consumer, "out/node/configured-format.js"), "utf8"),
      "ordinary preview and signed bundle use the same actual strict compiler emit");
    const cohortInputs = { profile: pointInputs.profile, archives: archives.map(({ name, version, sha256 }) => ({ name, version, sha256 })),
      recipeSources: sources.map(({ source, sha256, stagedSha256 }) => ({ source, sha256, stagedSha256 })),
      factorySha256: digest(compiledFactory), pluginSha256: digest(compiledPlugin) };
    const packageCohort = "sha256:" + digest(JSON.stringify(cohortInputs));
    const identities = { ...fixture.identities, profile: "private-signed-linux-node-format-join", producerInputs: retained.record,
      historicalProducerProofDoesNotQualifyCurrentCore: true,
      efPointTestCohort: pointInputs.candidate === undefined ? null : { sha256: digest(pointInputs.candidate.bytes), source: pointInputs.candidate.record["source"] },
      candidateInputs: candidate.record, candidateInputsSha256: digest(candidate.bytes),
      joinedConsumerLockSha256: digest(lock), packageCohort, cohortInputs, joinedCompilerInputs: compilerInputs, joinedQuality: quality,
      joinedSources: sources.map(value => ({ ...value, staged: value.staged.slice(temporary.length + 1) })) };
    for (const archive of pointInputs.archives) { await cp(archive.path, join(destination, basename(archive.path))); }
    await writeFile(join(destination, "joined-consumer-lock.json"), lock);
    await writeFile(join(destination, "producer-inputs.json"), retained.bytes);
    await writeFile(join(destination, "joined-identities.json"), JSON.stringify(identities, null, 2) + "\n");
    await writeFile(join(destination, "candidate-inputs.json"), candidate.bytes);
    if (pointInputs.candidate) { await writeFile(join(destination, "ef-point-test-cohort.json"), pointInputs.candidate.bytes); }
    return { ...fixture, identities, packageCohort, compiledFactory, compiledPlugin, archives };
  } catch (cause) { await fixture.dispose(); throw cause; }
}
