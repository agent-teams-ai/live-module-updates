import type { DocumentReply } from "@fixture/composed-document";
import type { CandidateEnvelope } from "@ef-qualification/document-review-contract";

/** These finite application ports belong to this private Document Host. */
export interface FormatDeclaration { readonly profile: "configured" }
export interface OutputDeclaration { readonly maxText: number }
export interface AuditDeclaration { readonly tag: string }
export type PluginDeclaration = CandidateEnvelope<FormatDeclaration | OutputDeclaration | AuditDeclaration>;
export interface Observation {
  readonly occurrence: number;
  readonly sourceGeneration: string;
  readonly status: "returned" | "failed";
  readonly operation?: string;
}
export type PluginCommand = { readonly kind: "view" | "summary" } | { readonly kind: "held-view"; readonly barrier: string };
export type NextDocument = (command: PluginCommand) => Promise<DocumentReply>;
export interface PluginHooks {
  readonly createOutputValidator: (settings: OutputDeclaration) => (command: PluginCommand, reply: DocumentReply) => boolean;
  readonly createInvocationDecorator: (settings: AuditDeclaration) => (command: PluginCommand, next: NextDocument) => Promise<DocumentReply>;
  readonly createObserver: (settings: AuditDeclaration) => (event: Observation) => void | Promise<void>;
}

/** Test transport only. The native run owns this witness and never passes it to the plugin. */
export interface PluginWitness {
  readonly modules: string[];
  readonly decorated: string[];
  readonly validated: string[];
  readonly observed: { readonly tag: string; readonly event: Observation }[];
  readonly observerWork: (tag: string, event: Observation) => Promise<void>;
  readonly observerCompleted: string[];
}
