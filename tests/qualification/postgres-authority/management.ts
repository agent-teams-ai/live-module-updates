import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { historyId } from "./history.ts";
import type { PublicationRequest, RuntimeSnapshot } from "../../../src/index.ts";
import type { PostgresAuthority } from "./authority.ts";
import { parseInstalledState, parsePublicationInstallation, type InstalledState, type PublicationInstallation } from "./installed-contract.ts";
import { identifier, parseRequest, parseState, record, requestFor, string, type State } from "./protocol.ts";

interface OperationFact {
  readonly attemptId: string;
  readonly kind: "publication" | "management";
  readonly action: string;
  readonly phase: string;
  readonly status: string | null;
  readonly reason: string | null;
}
export interface CanonicalManagement {
  readonly state: State;
  readonly installed: InstalledState;
  readonly operations: readonly OperationFact[];
}
export interface UpdatePreview {
  readonly version: 1;
  readonly mode: "pin-drain";
  readonly request: PublicationRequest;
  readonly binding: PublicationInstallation | null;
  readonly artifact: { readonly artifactId: string; readonly digest: string } | null;
}
function nullableText(value: unknown): string | null { return value === null ? null : string(value); }
function publicReason(value: unknown): string | null {
  const text = nullableText(value); return text === null || /^[a-z][a-z0-9-]{0,80}$/u.test(text) ? text : "owner-reported-failure";
}
function exact(value: unknown, keys: readonly string[]): Record<string, unknown> {
  const result = record(value); assert.deepEqual(Object.keys(result).toSorted(), keys.toSorted()); return result;
}
export function parseCanonicalManagement(value: unknown): CanonicalManagement {
  const raw = exact(value, ["state", "installed", "operations"]); const operations = raw["operations"];
  assert.ok(Array.isArray(operations) && operations.length <= 32);
  return { state: parseState(raw["state"]), installed: parseInstalledState(raw["installed"]), operations: operations.map(operation => {
    const row = exact(operation, ["attemptId", "kind", "action", "phase", "status", "reason"]); const kind = row["kind"];
    assert.ok(kind === "publication" || kind === "management");
    return { attemptId: identifier(row["attemptId"]), kind, action: string(row["action"]), phase: string(row["phase"]),
      status: nullableText(row["status"]), reason: publicReason(row["reason"]) };
  }) };
}
export function parseUpdatePreview(value: unknown): UpdatePreview {
  const row = exact(value, ["version", "mode", "request", "binding", "artifact"]);
  assert.equal(row["version"], 1); assert.equal(row["mode"], "pin-drain");
  const artifact = row["artifact"] === null ? null : exact(row["artifact"], ["artifactId", "digest"]);
  const digest = artifact === null ? null : string(artifact["digest"]);
  assert.ok(digest === null || /^sha256:[a-f0-9]{64}$/u.test(digest));
  const binding = row["binding"] === null ? null : parsePublicationInstallation(row["binding"]);
  assert.equal(binding === null, artifact === null);
  return { version: 1, mode: "pin-drain", request: parseRequest(row["request"]), binding,
    artifact: artifact === null || digest === null ? null : { artifactId: identifier(artifact["artifactId"]), digest } };
}

/** This query observes one PostgreSQL statement snapshot, not an event projection. */
export const managementSnapshotSql = "SELECT jsonb_build_object('state',test_lmu_authority.snapshot(d),"
  + "'installed',test_lmu_authority.installed_state(d.domain_id),'operations',coalesce((SELECT jsonb_agg("
  + "jsonb_build_object('attemptId',attempt_id,'kind',kind,'action',coalesce(request->>'action','update'),"
  + "'phase',phase,'status',receipt->>'status','reason',receipt->>'reason') ORDER BY attempt_id COLLATE \"C\")"
  + " FROM test_lmu_authority.intents WHERE domain_id=d.domain_id AND (d.history_policy IS NULL OR history_era=d.history_era)),'[]'::jsonb))"
  + " FROM test_lmu_authority.domains d WHERE domain_id=:'domain';";

function cleanup(value: InstalledState["acquisitions"][number]["currentCleanup"]) {
  return value === null ? null : { complete: value.complete, settled: value.settled,
    assetReleased: value.assetReleased, stagingCleared: value.stagingCleared, stagingDebt: value.stagingDebt !== undefined };
}
/** Canonical facts are distinct from local serving knowledge; native paths stay private. */
export function managementView(canonical: CanonicalManagement, visibility: ReturnType<PostgresAuthority["inspect"]>, runtime?: RuntimeSnapshot,
  servingRefusal: "acquisition-capacity" | "history-capacity" | "history-sealed" | null = null) {
  const same = canonical.state.ownerEpoch === visibility.ownerEpoch && canonical.state.stateRevision === visibility.stateRevision;
  const state = canonical.state;
  return { version: 1 as const, canonical: { domainId: state.domainId, head: state.head, basis: state.basis,
    stateRevision: state.stateRevision, enabled: state.enabled, profile: state.profile, currentSource: state.currentSource,
    ...(state.history === undefined ? {} : { history: state.history }) },
    visibility: { current: same && visibility.pending === 0 && !visibility.closed,
      pending: visibility.pending, closed: visibility.closed, runtimeConstructed: runtime !== undefined, servingRefusal },
    installations: canonical.installed.installations.map(row => ({ artifactId: row.artifactId, sourceId: row.sourceId,
      generation: row.generation, digest: row.reference.digest, removed: row.removed, capability: row.description.capability })),
    acquisitions: canonical.installed.acquisitions.map(row => ({ acquisitionId: row.acquisitionId, sourceId: row.sourceId,
      generation: row.generation, purpose: row.purpose, disposition: row.disposition,
      originalCleanup: cleanup(row.originalCleanup), currentCleanup: cleanup(row.currentCleanup) })),
    operations: canonical.operations,
    runtime: runtime === undefined ? null : { closed: runtime.closed,
      ownershipReleased: runtime.ownershipReleased, retainedPredecessors: runtime.retainedPredecessors,
      generations: runtime.generations.map(row => ({ generationId: row.generationId, pendingWork: row.pendingWork,
        installed: row.installed, retained: row.retained, sealed: row.sealed })),
      observations: runtime.attempts.map(row => ({ attemptId: row.attemptId, generation: row.candidate.generationId,
        adoption: row.adoption.status, holds: row.holds })) } };
}

export async function previewUpdate(authority: PostgresAuthority, attempt: string, generation: string) {
  if (await authority.expiredHistory(attempt)) { return { status: "refused", reason: "history-expired" } as const; }
  const canonical = await authority.managementSnapshot(); const current = authority.read();
  assert.deepEqual(current, { domainId: canonical.state.domainId, head: canonical.state.head, basis: canonical.state.basis });
  if (generation === current.head.generationId) { return { status: "refused", reason: "no-material-change" } as const; }
  if (canonical.operations.some(row => row.attemptId === attempt)) { return { status: "refused", reason: "attempt-already-exists" } as const; }
  const installation = canonical.installed.installations.find(row => row.generation === generation && !row.removed);
  if (canonical.state.profile === "signed-document" && installation === undefined) {
    return { status: "refused", reason: "generation-not-installed" } as const;
  }
  const preview: UpdatePreview = { version: 1, mode: "pin-drain", request: requestFor(current, attempt, generation),
    binding: installation === undefined ? null : { sourceId: installation.sourceId, acquisitionId: historyId(canonical.state, "acq-" + randomUUID()) },
    artifact: installation === undefined ? null : { artifactId: installation.artifactId, digest: installation.reference.digest } };
  return { status: "ready", preview } as const;
}
export async function validatePreviewInstallation(authority: PostgresAuthority, preview: UpdatePreview): Promise<void> {
  const canonical = await authority.managementSnapshot();
  assert.equal(preview.request.domainId, canonical.state.domainId, "preview domain mismatch");
  if (canonical.state.profile === "pure-document") { assert.equal(preview.binding, null); return; }
  assert.ok(preview.binding !== null && preview.artifact !== null);
  const installation = canonical.installed.installations.find(row => row.sourceId === preview.binding?.sourceId);
  assert.ok(installation, "preview source not installed");
  assert.deepEqual({ artifactId: installation.artifactId, digest: installation.reference.digest }, preview.artifact);
  assert.equal(installation.generation, preview.request.candidate.generationId);
  // Removal/current permission and baseline are decided by the same canonical
  // accept transaction. Historical replay must not be hidden by current state.
}

export async function originalManagementObservation(authority: PostgresAuthority, attempt: string) {
  if (await authority.expiredHistory(attempt)) { return { status: "expired", attemptId: attempt } as const; }
  const original = await authority.findIntent(attempt);
  if (original === undefined) { return { status: "unknown", attemptId: attempt } as const; }
  const request = record(original["request"]); const receipt = original["receipt"];
  const observed = receipt === null ? null : record(receipt);
  return { status: observed === null ? "unresolved" : "known", attemptId: attempt, kind: original["kind"], phase: original["phase"],
    request: { expectedHead: request["expectedHead"], basis: request["basis"], action: request["action"] ?? "update" },
    receipt: observed === null ? null : { status: observed["status"], reason: publicReason(observed["reason"] ?? null),
      sha256: createHash("sha256").update(JSON.stringify(observed)).digest("hex") } };
}
