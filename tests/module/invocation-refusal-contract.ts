import type { InvocationOutcome, InvocationRefusal } from "../../src/index.ts";

/** Every actual admission refusal belongs to the public reason vocabulary. */
export function describeRefusal(reason: InvocationRefusal): string {
  return reason;
}

/** Compile from source and fresh installed declarations without weakening cause. */
export function describeRefused(outcome: InvocationOutcome<unknown>): string | undefined {
  return outcome.status === "refused" ? describeRefusal(outcome.reason) : undefined;
}
