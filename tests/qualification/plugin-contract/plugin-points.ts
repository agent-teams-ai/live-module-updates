import { ArtifactError } from "@extension-foundation/node-artifact";
import { matchPointContributions, type OwnerExtensionPoint } from "@extension-foundation/core";
import type { AuditDeclaration, FormatDeclaration, OutputDeclaration, PluginHooks } from "./plugin-contract.js";

const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const single = (value: unknown, key: string): value is Record<string, unknown> => record(value) && Object.keys(value).join() === key;
const format = (value: unknown): value is FormatDeclaration => single(value, "profile") && value["profile"] === "configured";
const output = (value: unknown): value is OutputDeclaration => single(value, "maxText")
  && typeof value["maxText"] === "number" && Number.isSafeInteger(value["maxText"]) && value["maxText"] > 0 && value["maxText"] <= 1024;
const audit = (value: unknown): value is AuditDeclaration => single(value, "tag")
  && typeof value["tag"] === "string" && /^[A-Z]{1,8}$/u.test(value["tag"]);

const points: readonly OwnerExtensionPoint<unknown>[] = [
  { id: "document/format", revision: 1, contracts: [{ operation: "replace", id: "document/format-settings", revision: 1, validate: format }] },
  { id: "document/output-validation", revision: 1, contracts: [{ operation: "add", id: "document/output-settings", revision: 1, validate: output }] },
  { id: "document/invocation", revision: 1, contracts: [{ operation: "decorate", id: "document/audit-settings", revision: 1, validate: audit }] },
  { id: "document/outcome", revision: 1, contracts: [{ operation: "observe", id: "document/audit-settings", revision: 1, validate: audit }] },
];

/** Whole-set metadata admission is complete before any authored module evaluates. */
export function admitPluginPoints(encoded: string) {
  if (encoded.length > 65_536 || Buffer.byteLength(encoded, "utf8") > 65_536) {
    throw new ArtifactError("artifact.binding", "c6a.metadata:encoded-byte-limit");
  }
  let metadata: unknown;
  try { metadata = JSON.parse(encoded); }
  catch { throw new ArtifactError("artifact.binding", "c6a.metadata:invalid-json"); }
  const decision = matchPointContributions(metadata, points);
  if (!decision.ok) { throw new ArtifactError("artifact.binding", "c6a.metadata:" + decision.reason); }
  const selections = points.map(point => decision.selected.filter(value => value.extensionPoint.id === point.id));
  if (selections.some(selected => selected.length !== 1) || decision.selected.length !== 4) {
    throw new ArtifactError("artifact.binding", "c6a.metadata:point-cardinality");
  }
  const formatSettings = selections[0]?.[0]?.payload; const outputSettings = selections[1]?.[0]?.payload;
  const decorator = selections[2]?.[0]?.payload; const observer = selections[3]?.[0]?.payload;
  if (!format(formatSettings) || !output(outputSettings) || !audit(decorator) || !audit(observer)) {
    throw new ArtifactError("artifact.binding", "c6a.metadata:owner-payload");
  }
  return Object.freeze({ output: outputSettings, decorator, observer, omitted: decision.omitted,
    extensions: Object.freeze(decision.selected.map(value => Object.freeze({ point: value.extensionPoint.id,
      revision: value.extensionPoint.revision, operation: value.operation }))) });
}

/** Literal export names belong to this Host; no declaration can supply an import path. */
export function knownPluginHooks<Reply>(value: unknown): value is PluginHooks<Reply> {
  return record(value) && typeof value["createOutputValidator"] === "function"
    && typeof value["createInvocationDecorator"] === "function" && typeof value["createObserver"] === "function";
}

export const pluginPoints = Object.freeze(points.map(point => Object.freeze({ id: point.id,
  revision: point.revision, operations: Object.freeze(point.contracts.map(binding => binding.operation)) })));
