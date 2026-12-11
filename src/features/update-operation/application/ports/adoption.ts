/**
 * A real invocation after commit, not a readiness gate or dry-run. The owner
 * supplies read-only behavior or a qualified effect/idempotency policy. Failure
 * does not undo publication or establish that a business effect was absent.
 */
export interface AdoptionProbe<Args extends readonly unknown[], Result> {
  readonly args: Args;
  readonly accept: (value: Result) => boolean;
}
