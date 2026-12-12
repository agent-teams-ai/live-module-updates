import assert from "node:assert/strict";

/** Opt-in policy of the PostgreSQL TEST owner, not a production storage adapter. */
export interface HistoryPolicy {
  readonly incarnation: string;
  readonly retentionMilliseconds: number;
  readonly maxClosedEras: number;
  readonly maxRecords: number;
  readonly maxBytes: number;
}
export interface HistoryState {
  readonly incarnation: string;
  readonly era: string;
  readonly phase: "open" | "draining";
  readonly expiredThrough: string;
  readonly purgedThrough: string;
}
export type HistoryAction = "seal" | "rollover" | "cutoff" | "delete";
export interface HistoryRequest {
  readonly domainId: string;
  readonly incarnation: string;
  readonly era: string;
}
function object(value: unknown): Record<string, unknown> {
  assert.ok(value !== null && typeof value === "object" && !Array.isArray(value));
  return value as Record<string, unknown>;
}
function integer(value: unknown, minimum: number, maximum: number): number {
  assert.ok(typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum);
  return value;
}
function incarnation(value: unknown): string {
  assert.ok(typeof value === "string" && /^[A-Z0-9]{1,8}$/u.test(value)); return value;
}
function era(value: unknown, minimum = 0): string {
  assert.ok(typeof value === "string" && /^-?\d{1,9}$/u.test(value));
  assert.ok(BigInt(value) >= BigInt(minimum) && BigInt(value) <= 999_999_999n && String(BigInt(value)) === value);
  return value;
}
export function parseHistoryPolicy(value: unknown): HistoryPolicy {
  const row = object(value);
  assert.deepEqual(Object.keys(row).toSorted(), ["incarnation", "maxBytes", "maxClosedEras", "maxRecords", "retentionMilliseconds"]);
  return { incarnation: incarnation(row["incarnation"]), retentionMilliseconds: integer(row["retentionMilliseconds"], 1, 86_400_000),
    maxClosedEras: integer(row["maxClosedEras"], 1, 8), maxRecords: integer(row["maxRecords"], 16, 1_024),
    maxBytes: integer(row["maxBytes"], 1_048_576, 268_435_456) };
}
export function parseHistoryState(value: unknown): HistoryState {
  const row = object(value); const phase = row["phase"];
  assert.ok(phase === "open" || phase === "draining");
  return { incarnation: incarnation(row["incarnation"]), era: era(row["era"]), phase,
    expiredThrough: era(row["expiredThrough"], -1), purgedThrough: era(row["purgedThrough"], -1) };
}
export function parseHistoryRequest(value: unknown): HistoryRequest {
  const row = object(value);
  assert.deepEqual(Object.keys(row).toSorted(), ["domainId", "era", "incarnation"]);
  const domainId = row["domainId"]; assert.ok(typeof domainId === "string" && /^[A-Za-z0-9:/._-]{1,128}$/u.test(domainId));
  return { domainId, incarnation: incarnation(row["incarnation"]), era: era(row["era"]) };
}
export function historyRequest(state: { readonly domainId: string; readonly history?: HistoryState }): HistoryRequest {
  assert.ok(state.history); return { domainId: state.domainId, incarnation: state.history.incarnation, era: state.history.era };
}
/** IDs are scoped by the owner; a local label never becomes global replay identity. */
export function historyId(state: { readonly history?: HistoryState }, local: string): string {
  assert.match(local, /^[A-Za-z0-9:/._-]{1,90}$/u);
  return state.history === undefined ? local : "h/" + state.history.incarnation + "/" + state.history.era + "/" + local;
}
export function historyGeneration(state: { readonly history?: HistoryState }, local: string): string {
  assert.match(local, /^[A-Z][A-Z0-9]{0,7}$/u);
  const generation = state.history === undefined ? local : "H" + state.history.incarnation + "_E" + state.history.era + "_" + local;
  assert.ok(generation.length <= 32); return generation;
}
