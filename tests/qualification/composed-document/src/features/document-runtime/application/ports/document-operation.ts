import type { DocumentCommands, DocumentSnapshot, EditResult, ExportCommands, ExportResult } from "@fixture/portable-document";
import type { BoundInvocation, InvocationFacade } from "live-module-updates";
import type { SummaryCommands, SummaryOutcome } from "../../../export-summary/application/ports/export-summary.js";
import type { DocumentStreamCommand, DocumentStreamPort as StreamPort, DocumentStreamResult } from "./document-stream/contract.js";
export type { DocumentStreamCommand, DocumentStreamResult } from "./document-stream/contract.js";

/** This application owns its finite operations; the LMU library owns admission outcomes. */
export type DocumentCommand =
  | { readonly kind: "view" | "export" | "summary" }
  | { readonly kind: "edit"; readonly expected: number; readonly text: string }
  | { readonly kind: "nested-summary" | "held-view"; readonly barrier: string }
  | { readonly kind: "observe-delivery"; readonly activation: object; readonly occurrence: number }
  | DocumentStreamCommand;

/** Preserve the existing authored operation's exact invocation context. */
export type DocumentStreamPort = StreamPort<BoundInvocation<readonly [DocumentCommand], DocumentReply>>;

export type DocumentReply =
  | { readonly kind: "document"; readonly snapshot: DocumentSnapshot }
  | { readonly kind: "edit"; readonly result: EditResult }
  | { readonly kind: "export"; readonly result: ExportResult }
  | { readonly kind: "summary"; readonly result: SummaryOutcome }
  | { readonly kind: "observation"; readonly status: "delivered" | "dropped" }
  | { readonly kind: "stream"; readonly result: DocumentStreamResult };

/** This descriptor's semantic owner fixes the complete command and result union. */
export type DocumentInvocation = InvocationFacade<readonly [DocumentCommand], DocumentReply>;

export interface DocumentOperationPorts {
  readonly document: DocumentCommands;
  readonly publication: ExportCommands;
  readonly summary: SummaryCommands;
  readonly wait: (name: string) => Promise<void>;
  readonly use: () => void;
  readonly stream: DocumentStreamPort;
  /** Private finite delivery seam; the Host owns subscription policy, LMU owns its work. */
  readonly observe: (generation: string, command: Extract<DocumentCommand, { readonly kind: "observe-delivery" }>) => Promise<"delivered" | "dropped">;
}
