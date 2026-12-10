import assert from "node:assert/strict";
import type { SignedFormatInput } from "./ef-contract.ts";
import type { prepareSignedComposedFixture } from "./ef-composed-fixture.ts";
import { runNative, type createEfRegistry } from "./ef-registry.ts";
import { object } from "./pack-operation.ts";

type Fixture = Awaited<ReturnType<typeof prepareSignedComposedFixture>>;
type Registry = Awaited<ReturnType<typeof createEfRegistry>>;
type Execute = (fixture: Fixture, input: SignedFormatInput, name: string) => Promise<Record<string, unknown>>;
type Passed = (report: Record<string, unknown>, name: string) => void;
export const pluginCases = ["plugin-four-modes-held-update", "plugin-current-disclosure-grant", "plugin-metadata-refused",
  "plugin-catalog-refused", "plugin-host-pruned", "plugin-operation-refused", "plugin-cardinality-refused",
  "plugin-request-mutation-refused", "plugin-output-refused", "plugin-failed-provider-no-fallback"] as const;

async function authored(fixture: Fixture, tag: "A" | "B"): Promise<readonly unknown[]> {
  const program = 'import { pluginDeclarations } from "./out/joined/signed-node/plugin-author.js";\n'
    + 'console.log(JSON.stringify(pluginDeclarations(' + JSON.stringify(tag) + ')));\n';
  const result = await runNative(process.execPath, ["--input-type=module", "--eval", program], {
    cwd: fixture.consumer, timeout: 30_000, maxBuffer: 65_536,
  });
  const declarations: unknown = JSON.parse(result.stdout); assert.ok(Array.isArray(declarations));
  return declarations as readonly unknown[];
}

function release(version: string, declarations: readonly unknown[], hostRange = "^1"): string {
  const extensions = declarations.map(value => {
    const contribution = object(value); const point = object(contribution["extensionPoint"]);
    return { point: point["id"], revision: point["revision"], operation: contribution["operation"] };
  });
  return JSON.stringify({ publisher: "publisher/lmu-joint-fixture", id: "format-plugin", version, target: "node/linux/x64",
    requires: [], host: [{ id: "document-host", range: hostRange }], peers: [], optional: [], provides: [], extensions, permissions: ["document/read"] });
}

function executable(fixture: Fixture, label: "A" | "B", changed?: string): string {
  return fixture.compiledFactory + "\n" + (changed ?? fixture.compiledPlugin)
    + '\nconst witness = globalThis["__lmuSignedFormatEvaluation"];\n'
    + 'if (witness !== undefined) { witness.modules.push(' + JSON.stringify(label) + '); }\n';
}

/** One existing signed registry/installed Host campaign, using actual compiler-emitted author declarations. */
export async function runPluginCampaign(fixture: Fixture, input: SignedFormatInput, registry: Registry, execute: Execute, passed: Passed) {
  const authoredA = await authored(fixture, "A"); const authoredB = await authored(fixture, "B");
  const metadataA = release("1.0.0", authoredA); const metadataB = release("1.1.0", authoredB);
  const initial = await registry.publishFormat("plugin-a", executable(fixture, "A"), metadataA, authoredA);
  const candidate = await registry.publishFormat("plugin-b", executable(fixture, "B"), metadataB, authoredB);
  const base: SignedFormatInput = { ...input, initial, candidate, pluginCatalog: { snapshot: "signed-private-c6a-pair/1",
    entries: [{ digest: initial.digest, metadata: metadataA }, { digest: candidate.digest, metadata: metadataB }] } };
  const rows: { readonly name: string; readonly report: Record<string, unknown> }[] = [];
  async function run(name: string, selected: SignedFormatInput): Promise<void> {
    const report = await execute(fixture, selected, name); passed(report, name); rows.push({ name, report });
  }
  for (const name of ["plugin-four-modes-held-update", "plugin-current-disclosure-grant"]) { await run(name, base); }
  async function changed(name: string, declarations: readonly unknown[], metadata: string, advertised = metadata, source?: string): Promise<void> {
    const selected = await registry.publishFormat(name, executable(fixture, "B", source), metadata, declarations);
    await run(name, { ...base, candidate: selected, pluginCatalog: { snapshot: "signed-private-c6a-pair/" + name,
      entries: [{ digest: initial.digest, metadata: metadataA }, { digest: selected.digest, metadata: advertised }] } });
  }
  const wrongPayload = authoredB.map(value => {
    const entry = object(value); return entry["id"] === "document.output" ? { ...entry, payload: { tag: "B" } } : entry;
  });
  await changed("plugin-metadata-refused", wrongPayload, metadataB);
  await changed("plugin-catalog-refused", authoredB, metadataB, release("1.1.0", authoredB, "^2"));
  await changed("plugin-host-pruned", authoredB, release("1.1.0", authoredB, "^2"));
  const wrongOperation = authoredB.map(value => {
    const entry = object(value); return entry["id"] === "document.output" ? { ...entry, required: false, operation: "observe" } : entry;
  });
  await changed("plugin-operation-refused", wrongOperation, metadataB);
  const extra = { ...object(authoredB[0]), id: "document.extra-format" };
  await changed("plugin-cardinality-refused", [...authoredB, extra], metadataB);
  const nextSite = "const reply = await next(command);";
  assert.equal(fixture.compiledPlugin.split(nextSite).length, 2, "one real authored invocation boundary");
  const changedRequest = fixture.compiledPlugin.replace(nextSite,
    'const reply = await next({ kind: "edit", expected: 0, text: "unauthorized plugin mutation" });');
  await changed("plugin-request-mutation-refused", authoredB, metadataB, metadataB, changedRequest);
  const returnSite = "return reply;"; assert.equal(fixture.compiledPlugin.split(returnSite).length, 2);
  const invalidOutput = fixture.compiledPlugin.replace(returnSite,
    'if (reply.kind === "document") { return { ...reply, snapshot: { ...reply.snapshot, text: "x".repeat(257) } }; } return reply;');
  await changed("plugin-output-refused", authoredB, metadataB, metadataB, invalidOutput);
  const failedAfterEffect = fixture.compiledPlugin.replace(returnSite,
    'if (command.kind === "summary") { throw new Error("deliberate signed outer failure"); } return reply;');
  await changed("plugin-failed-provider-no-fallback", authoredB, metadataB, metadataB, failedAfterEffect);
  assert.deepEqual(rows.map(row => row.name).toSorted(), [...pluginCases].toSorted());
  return rows;
}
