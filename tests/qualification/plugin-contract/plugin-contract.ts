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
export interface PluginDocument { readonly kind: "document"; readonly snapshot: { readonly revision: number; readonly text: string } }
export type PluginReply = PluginDocument | { readonly kind: "summary"; readonly result: unknown };
export type NextDocument<Reply> = (command: PluginCommand) => Promise<Reply>;
export interface PluginHooks<Reply = PluginReply> {
  readonly createOutputValidator: (settings: OutputDeclaration) => (command: PluginCommand, reply: Reply) => boolean;
  readonly createInvocationDecorator: (settings: AuditDeclaration) => (command: PluginCommand, next: NextDocument<Reply>) => Promise<Reply>;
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
  readonly observerFactories?: string[];
}
