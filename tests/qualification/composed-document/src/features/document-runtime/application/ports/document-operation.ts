import type { DocumentCommands, DocumentSnapshot, EditResult, ExportCommands, ExportResult } from "@fixture/portable-document";
import type { BoundInvocation, InvocationFacade } from "live-module-updates";
import type { SummaryCommands, SummaryOutcome } from "../../../export-summary/application/ports/export-summary.js";

/** This application owns its finite operations; the LMU library owns admission outcomes. */
export type DocumentCommand =
  | { readonly kind: "view" | "export" | "summary" }
  | { readonly kind: "edit"; readonly expected: number; readonly text: string }
  | { readonly kind: "nested-summary" | "held-view"; readonly barrier: string }
  | DocumentStreamCommand;

/** Local callbacks only: neither this command nor its producer is an IPC message. */
export interface DocumentStreamCommand {
  readonly kind: "stream";
  readonly cancellation: {
    readonly requested: () => boolean;
    readonly subscribe: (listener: () => void) => () => void;
  };
  readonly receive: (chunk: Uint8Array) => PromiseLike<"continue" | "stop">;
}

export interface DocumentStreamResult {
  readonly status: "completed" | "cancelled" | "stopped" | "limit" | "failed";
  readonly items: number;
  readonly bytes: number;
  readonly failure?: { readonly phase: "open" | "producer" | "consumer" | "cancel"; readonly cause: unknown };
  readonly subscriptionFailure?: { readonly cause: unknown };
  readonly finalization: { readonly status: "not-opened" | "completed" }
    | { readonly status: "failed"; readonly cause: unknown };
}

export interface DocumentStreamPort {
  readonly open: (context: BoundInvocation<readonly [DocumentCommand], DocumentReply>) => {
    readonly stream: AsyncGenerator<Uint8Array, void, void>;
    readonly cancel: () => void;
    /** The original owner observation; iterator return alone is not cleanup evidence. */
    readonly finalized: Promise<void>;
  };
  readonly limits: { readonly chunkBytes: number; readonly bytes: number; readonly items: number };
}

export type DocumentReply =
  | { readonly kind: "document"; readonly snapshot: DocumentSnapshot }
  | { readonly kind: "edit"; readonly result: EditResult }
  | { readonly kind: "export"; readonly result: ExportResult }
  | { readonly kind: "summary"; readonly result: SummaryOutcome }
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
}
