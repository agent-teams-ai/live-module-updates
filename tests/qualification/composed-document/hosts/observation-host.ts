import type { DocumentCommand, DocumentInvocation, DocumentOperationPorts } from "@fixture/composed-document";
import { createObservationPolicy } from "./observation-policy.js";
import type { NativeEnvironment } from "./environment.js";
export type { ObservedInvocation, ObserverDefinition } from "./observation-policy.js";

/** The composed Host maps its real capability, grant owner and native generation into the one policy. */
export function createDocumentObservers(environment: NativeEnvironment, native: DocumentInvocation["invoke"], maxActiveWork: number) {
  const policy = createObservationPolicy({
    maxActiveWork, currentGeneration: () => environment.authority.read().head.generationId,
    permitted: scope => {
      const current = environment.authority.read();
      // Read-only disclosure uses current grants/schema; admission affinity is checked separately.
      return current.domainId === scope
        && environment.authority.checkEffect(current.head.generationId, environment.authority.document().revision).status === "allowed";
    },
    dispatch: command => native({ kind: "observe-delivery", ...command }),
  });
  const deliver: DocumentOperationPorts["observe"] = async (generation, command) => {
    environment.use(generation);
    const status = await policy.deliver(generation, command);
    environment.use(generation); return status;
  };
  return { ...policy, deliver, invoke: async (command: DocumentCommand) => {
    const operation = command.kind; const outcome = await native(command);
    // Origin is Host-owned; observers receive no nested port and internal delivery is excluded.
    if (operation !== "observe-delivery") { policy.publish(operation, outcome); }
    return outcome;
  } };
}
