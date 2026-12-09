import type { AuditDeclaration, OutputDeclaration, PluginDeclaration, PluginHooks, PluginWitness } from "./plugin-contract.js";

function pluginWitness(): PluginWitness | undefined {
  const value: unknown = Reflect.get(globalThis, "__lmuSignedFormatEvaluation");
  if (typeof value !== "object" || value === null || !("decorated" in value) || !Array.isArray(value.decorated)
    || !("observed" in value) || !Array.isArray(value.observed) || !("validated" in value) || !Array.isArray(value.validated)
    || !("observerCompleted" in value) || !Array.isArray(value.observerCompleted)
    || !("observerWork" in value) || typeof value.observerWork !== "function"
    || !("modules" in value) || !Array.isArray(value.modules)) { return undefined; }
  return value as PluginWitness;
}

/** Actual authored declarations are compiled, emitted, signed and read as inert assets. */
export function pluginDeclarations(tag: string): readonly PluginDeclaration[] {
  return [
    { schemaVersion: 2, id: "document.format", extensionPoint: { id: "document/format", revision: 1 },
      contract: { id: "document/format-settings", revision: 1 }, operation: "replace", required: true, payload: { profile: "configured" } },
    { schemaVersion: 2, id: "document.output", extensionPoint: { id: "document/output-validation", revision: 1 },
      contract: { id: "document/output-settings", revision: 1 }, operation: "add", required: true, payload: { maxText: 256 } },
    { schemaVersion: 2, id: "document.audit", extensionPoint: { id: "document/invocation", revision: 1 },
      contract: { id: "document/audit-settings", revision: 1 }, operation: "decorate", required: true, payload: { tag } },
    { schemaVersion: 2, id: "document.observer", extensionPoint: { id: "document/outcome", revision: 1 },
      contract: { id: "document/audit-settings", revision: 1 }, operation: "observe", required: true, payload: { tag } },
  ];
}

export const createOutputValidator: PluginHooks["createOutputValidator"] = (settings: OutputDeclaration) => (command, reply) => {
  pluginWitness()?.validated.push(command.kind);
  return reply.kind !== "document" || reply.snapshot.text.length <= settings.maxText;
};

export const createInvocationDecorator: PluginHooks["createInvocationDecorator"] = (settings: AuditDeclaration) => async (command, next) => {
  pluginWitness()?.decorated.push(settings.tag + ":before:" + command.kind);
  const reply = await next(command);
  pluginWitness()?.decorated.push(settings.tag + ":after:" + command.kind);
  return reply;
};

export const createObserver: PluginHooks["createObserver"] = (settings: AuditDeclaration) => {
  pluginWitness()?.observerFactories?.push(settings.tag);
  return async event => {
    const witness = pluginWitness();
    witness?.observed.push({ tag: settings.tag, event });
    await witness?.observerWork(settings.tag, event);
    witness?.observerCompleted.push(settings.tag + ":" + event.occurrence);
  };
};
