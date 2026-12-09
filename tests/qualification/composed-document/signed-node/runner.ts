import { readdir } from "node:fs/promises";
import { createNodeEnvironment } from "../hosts/node-environment.js";
import { requireFact, throwFailures, type ArtifactInputs } from "../hosts/environment.js";
import { createComposedRuntime, type ComposedRuntime } from "../hosts/runtime-host.js";
import { createArtifactFormats } from "./format-source.js";
import { runSignedCase, signedCases } from "./cases.js";
import type { SignedFormatInput } from "../../../module/ef-contract.ts";
import { createPluginAdmission } from "./plugin-admission.js";
import { runPluginCase } from "./plugin-cases.js";
import type { PluginWitness } from "../../plugin-contract/plugin-contract.ts";

/** One fresh native process per case; the existing Map owner, GM runtime and Resources obligations remain intact. */
export async function runSignedFormatCase(artifacts: ArtifactInputs, input: SignedFormatInput, name: string): Promise<readonly object[]> {
  requireFact(process.platform === "linux" && process.arch === "x64", "c.signed-linux-node-profile");
  requireFact(signedCases.some(value => value === name), "c.signed-case-census");
  const environment = createNodeEnvironment({ domain: "signed-composed/" + name });
  const witness: PluginWitness = { modules: [], decorated: [], validated: [], observed: [], observerCompleted: [],
    observerWork: tag => tag === "A" && name === "plugin-four-modes-held-update"
      ? environment.wait("signed-observer-A") : Promise.resolve() };
  const key = "__lmuSignedFormatEvaluation";
  requireFact(Object.getOwnPropertyDescriptor(globalThis, key) === undefined, "c.signed-exclusive-witness");
  Object.defineProperty(globalThis, key, { value: witness, configurable: true });
  const siblingEnvironment = name === "plugin-four-modes-held-update" ? createNodeEnvironment({ domain: "signed-plugin-sibling" }) : undefined;
  const failures: unknown[] = [];
  const rows: object[] = [];
  let host: ComposedRuntime | undefined;
  let sibling: ComposedRuntime | undefined;
  try {
    if (siblingEnvironment !== undefined) { sibling = createComposedRuntime(siblingEnvironment, { artifacts }); await sibling.construct(); }
    const plugins = await createPluginAdmission(input, environment);
    const formats = createArtifactFormats(input, environment, () => host === undefined || !host.hasRoot() || !host.runtime.inspect().closed, plugins);
    host = createComposedRuntime(environment, { artifacts, artifactFormats: formats.formats,
      ...(plugins === undefined ? {} : { decorators: plugins.decorators }) });
    requireFact(witness.modules.length === 0 && environment.acquired().length === 0, "c.signed-inert-host-construction");
    await host.construct();
    requireFact(witness.modules.join() === "A" && formats.inspect().calls.length === 1, "c.signed-initial-through-same-custody");
    const result = name.startsWith("plugin-") ? await runPluginCase({ host, formats, plugins, witness, sibling }, name)
      : await runSignedCase(host, formats, witness.modules, name);
    rows.push({ name, outcome: "passed", result, formats: formats.inspect(), moduleEvaluations: [...witness.modules] });
  } catch (cause) { failures.push(cause); }
  try { await host?.dispose(); } catch (cause) { failures.push(cause); }
  try { await sibling?.dispose(); } catch (cause) { failures.push(cause); }
  try {
    requireFact((await readdir(input.stagingRoot)).length === 0, "c.signed-original-verification-stage-empty");
    requireFact(environment.acquired().every(generation => !environment.alive(generation)
      && environment.releases(generation) === 1), "c.signed-exact-native-cleanup");
  } catch (cause) { failures.push(cause); }
  try { environment.dispose(); } catch (cause) { failures.push(cause); }
  try { siblingEnvironment?.dispose(); } catch (cause) { failures.push(cause); }
  if (Object.getOwnPropertyDescriptor(globalThis, key)?.value === witness) { Reflect.deleteProperty(globalThis, key); }
  throwFailures(failures, "signed composed case and original cleanup failed");
  return rows;
}
