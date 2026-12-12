import assert from "node:assert/strict";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { FrozenConsumerInput } from "./frozen-consumer-input.ts";
import { digest, object, root, run } from "./pack-operation.ts";

const memberNames = ["consumer-authority.js", "consumer-contract.js", "publication-contract.js"] as const;
const entryCommand = 'import { runPublicationConsumer } from "./frozen-emitted/publication-contract.js"; console.log(JSON.stringify(await runPublicationConsumer()));';
type ArtifactIdentity = { readonly sha256: string; readonly integrity: string };

/**
 * Capture genuine output only after the existing installed compiler and useful
 * compiled caller passed. This establishes a new baseline now; it does not
 * retroactively claim that the historical reader preserved emitted JavaScript.
 */
export async function captureEmittedConsumer(options: {
  readonly consumer: string;
  readonly destination: string;
  readonly compiler: string;
  readonly artifact: ArtifactIdentity;
  readonly input: FrozenConsumerInput;
  readonly compiledStdout: string;
}) {
  const { consumer, destination, compiler, artifact, input, compiledStdout } = options;
  assert.deepEqual(JSON.parse(compiledStdout), input.expected);
  const directory = join(consumer, "frozen-out");
  assert.deepEqual((await readdir(directory)).filter(name => name.endsWith(".js")).toSorted(), [...memberNames]);
  const members = [];
  for (const filename of memberNames) {
    const content = await readFile(join(directory, filename), "utf8");
    members.push({ filename, content, sha256: digest(content), bytes: Buffer.byteLength(content) });
  }
  const configurations = [];
  for (const filename of ["tsconfig.json", "tsconfig.frozen.json"]) {
    const content = await readFile(join(consumer, filename), "utf8");
    configurations.push({ filename, content, sha256: digest(content) });
  }
  const captured = {
    schema: 1,
    kind: "newly-emitted-root-publication-consumer",
    scope: "One unchanged emitted-JavaScript caller from this capture forward; not historical emitted code or all-version compatibility",
    producer: {
      source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished",
      node: process.version, compiler,
      workflowRun: process.env["GITHUB_RUN_ID"] ?? null,
      workflowAttempt: process.env["GITHUB_RUN_ATTEMPT"] ?? null,
      artifact: { sha256: artifact.sha256, integrity: artifact.integrity },
      producerLockSha256: digest(await readFile(join(root, "pnpm-lock.yaml"))),
      consumerLockSha256: digest(await readFile(join(consumer, "package-lock.json"))),
      configurations,
    },
    sourceInput: {
      packet: { sha256: input.packet.sha256, bytes: input.packet.bytes, manifestSha256: input.packet.manifestSha256 },
      provenance: input.provenance,
      sources: input.sources.map(({ filename, sha256, bytes }) => ({ filename, sha256, bytes })),
    },
    members, expected: input.expected, compiledStdout,
  };
  const serialized = JSON.stringify(captured, null, 2) + "\n";
  await writeFile(join(destination, "emitted-consumer-candidate.json"), serialized);
  return { captured, sha256: digest(serialized), bytes: Buffer.byteLength(serialized) };
}

/** Replay exact retained JS against the installation; this path never compiles it. */
export async function replayEmittedConsumer(options: {
  readonly consumer: string;
  readonly destination: string;
  readonly artifact: ArtifactIdentity;
  readonly baseline: { readonly path: string; readonly sha256: string };
}) {
  const { consumer, destination, artifact, baseline } = options;
  const observations: Record<string, unknown> = { status: "running" };
  const receipt = {
    source: process.env["QUALIFICATION_SOURCE_SHA"] ?? "local-unpublished",
    node: process.version, artifact: { sha256: artifact.sha256, integrity: artifact.integrity }, baseline, observations,
    scope: "Unchanged retained JavaScript executed against this installed artifact; no recompilation",
  };
  try {
    const bytes = await readFile(join(root, baseline.path));
    assert.equal(digest(bytes), baseline.sha256, "frozen emitted-consumer baseline changed");
    const input = object(JSON.parse(bytes.toString("utf8")));
    assert.equal(input["schema"], 1);
    assert.equal(input["kind"], "newly-emitted-root-publication-consumer");
    const members = input["members"];
    assert.ok(Array.isArray(members));
    const entries = members.map((value: unknown) => object(value));
    assert.deepEqual(entries.map(entry => entry["filename"]), [...memberNames]);
    const directory = join(consumer, "frozen-emitted");
    await mkdir(directory);
    const hashes: Record<string, string> = {};
    for (const entry of entries) {
      const filename = entry["filename"]; const content = entry["content"];
      assert.ok(typeof filename === "string" && typeof content === "string");
      assert.equal(Buffer.byteLength(content), entry["bytes"]);
      assert.equal(digest(content), entry["sha256"]);
      await writeFile(join(directory, filename), content, { flag: "wx" });
      hashes[filename] = digest(await readFile(join(directory, filename)));
      assert.equal(hashes[filename], entry["sha256"], "frozen emitted consumer changed while staging");
    }
    observations["memberSha256"] = hashes;
    observations["producer"] = input["producer"];
    const stdout = run(process.execPath, ["--input-type=module", "-e", entryCommand], consumer);
    observations["stdout"] = stdout;
    const result: unknown = JSON.parse(stdout);
    observations["result"] = result;
    assert.deepEqual(result, input["expected"], "unchanged emitted caller behavior changed");
    observations["status"] = "passed";
  } catch (cause) {
    observations["status"] = "failed";
    observations["cause"] = cause instanceof Error ? cause.stack ?? cause.message : String(cause);
    throw cause;
  } finally {
    await writeFile(join(destination, "emitted-consumer.json"), JSON.stringify(receipt, null, 2) + "\n");
  }
  return { status: observations["status"], receipt: "emitted-consumer.json" };
}
