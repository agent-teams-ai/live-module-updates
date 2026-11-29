/** Local callbacks only; a Host adapter owns any physical transport. */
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

export interface DocumentStreamPort<Context> {
  readonly open: (context: Context) => {
    readonly stream: AsyncGenerator<Uint8Array, void, void>;
    readonly cancel: () => void;
    /** The original owner observation; iterator return alone is not cleanup evidence. */
    readonly finalized: Promise<void>;
  };
  readonly limits: { readonly chunkBytes: number; readonly bytes: number; readonly items: number };
}
