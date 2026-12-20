import assert from "node:assert/strict";
import type { ArtifactFile, Sha256, VerifiedArtifactFacts } from "@extension-foundation/node-artifact";
import type { AuthoritySnapshot, PublicationRequest } from "../../../src/index.ts";
import type { ArtifactDescription, ArtifactReference } from "./artifact-generation.ts";
import { identifier, record, string } from "./protocol.ts";
import { readPluginPlan } from "../plugin-contract/plugin-planning.ts";

export type InstalledProfile = "pure-document" | "signed-document";
export interface InstallationSelection {
  readonly artifactId: string;
  readonly sourceId: string;
  readonly generation: string;
  readonly reference: ArtifactReference;
}
export interface InstallationRecord extends InstallationSelection {
  readonly description: ArtifactDescription;
  readonly removed: boolean;
}
export type ManagementRequest = Pick<PublicationRequest, "domainId" | "attemptId" | "expectedHead" | "basis"> & (
  | { readonly action: "install"; readonly installation: InstallationSelection }
  | { readonly action: "enable"; readonly sourceId: string }
  | { readonly action: "disable" }
  | { readonly action: "remove"; readonly sourceIds: readonly string[] }
);
export interface ManagementSnapshot extends Pick<AuthoritySnapshot, "head" | "basis"> {
  readonly enabled: boolean;
  readonly currentSource: string | null;
}
export type ManagementReceipt = {
  readonly kind: "management";
  readonly request: ManagementRequest;
  readonly previous: ManagementSnapshot;
  readonly current: ManagementSnapshot;
} & ({ readonly status: "applied" } | { readonly status: "rejected"; readonly reason: string });
export type ManagementResult = ManagementReceipt
  | { readonly status: "accepted" }
  | { readonly status: "replayed"; readonly phase: "accepted" | "preparing" | "settled" | "interrupted"; readonly receipt: ManagementReceipt | null }
  | { readonly status: "refused"; readonly reason: string }
  | { readonly status: "unknown" };
export type ManagementLookup = { readonly status: "known"; readonly receipt: ManagementReceipt } | { readonly status: "unknown" };
export interface PublicationInstallation { readonly sourceId: string; readonly acquisitionId: string }
export interface AcquisitionSelection {
  readonly acquisitionId: string;
  readonly purpose: "install" | "bootstrap" | "prepare";
  readonly artifactId: string;
  readonly sourceId: string;
  readonly generation: string;
  readonly commandId: string | null;
  readonly path: string;
}
/** Original Campaign-owned operation; neither a PID nor a replacement owner is authority. */
export interface NativeAcquisitionKey {
  readonly domainId: string;
  readonly ownerEpoch: string;
  readonly acquisitionId: string;
  readonly generation: string;
}
export interface NativeBinding {
  readonly campaignId: string;
  readonly launchId: string;
  readonly stopId: string;
}
export interface NativeDisposition {
  readonly key: NativeAcquisitionKey;
  readonly binding: NativeBinding;
  readonly neverLaunched: boolean;
  readonly processExited: boolean;
  readonly captureSettled: boolean;
  readonly assetReleased: boolean;
  readonly stagingCleared: boolean;
  readonly observed?: { readonly pid: number; readonly lockDevice: number; readonly lockInode: number };
}
/** Host projects its actual original Resources/native outcome, never SQL absence. */
export interface AcquisitionCleanup {
  readonly complete: boolean;
  readonly settled: boolean;
  readonly assetReleased: boolean;
  readonly stagingCleared: boolean;
  readonly stagingDebt?: { readonly path: string; readonly reason: string };
  readonly native?: NativeDisposition;
}
export interface AcquisitionRecord extends AcquisitionSelection {
  readonly ownerEpoch: string;
  readonly nativeBinding: NativeBinding | null;
  readonly disposition: "held" | "ready" | "active" | "retained" | "disposed";
  readonly description: ArtifactDescription | null;
  readonly originalCleanup: AcquisitionCleanup | null;
  readonly currentCleanup: AcquisitionCleanup | null;
}
export type AcquisitionResult = { readonly status: "accepted" | "replayed"; readonly acquisition: AcquisitionRecord }
  | { readonly status: "refused"; readonly reason: string } | { readonly status: "unknown" };
export interface InstalledState {
  readonly installations: readonly InstallationRecord[];
  readonly acquisitions: readonly AcquisitionRecord[];
}
export type InstallOutcome = { readonly status: "verified"; readonly description: ArtifactDescription }
  | { readonly status: "failed"; readonly reason: string };

function fields(value: unknown, names: readonly string[]): Record<string, unknown> {
  const result = record(value); assert.deepEqual(Object.keys(result).toSorted(), names.toSorted()); return result;
}
function bytes(value: unknown, maximum: number): void {
  assert.ok(Buffer.byteLength(string(JSON.stringify(value)), "utf8") <= maximum, "installed metadata byte budget");
}
function text(value: unknown, limit: number): string { const result = string(value); assert.ok(result.length > 0 && result.length <= limit); return result; }
function flag(value: unknown): boolean { assert.ok(typeof value === "boolean"); return value; }
function generation(value: unknown): string { const result = string(value); assert.match(result, /^[A-Z][A-Z0-9_-]{0,31}$/u); return result; }
function digest(value: unknown): Sha256 {
  const result = string(value); assert.match(result, /^sha256:[a-f0-9]{64}$/u); return `sha256:${result.slice(7)}`;
}
function count(value: unknown, maximum: number): number {
  assert.ok(typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= maximum); return value;
}
function list(value: unknown, maximum: number): readonly unknown[] { assert.ok(Array.isArray(value) && value.length <= maximum); return value; }
function head(value: unknown): AuthoritySnapshot["head"] {
  const r = fields(value, ["generationId", "revision"]); const revision = string(r["revision"]);
  assert.match(revision, /^head\/\d+$/u); return { generationId: generation(r["generationId"]), revision };
}
function basis(value: unknown): string { const result = string(value); assert.match(result, /^basis\/(?:[A-Z0-9]{1,8}\/\d+\/)?\d+$/u); return result; }

export function parseArtifactReference(value: unknown): ArtifactReference {
  bytes(value, 16 * 1024);
  const r = fields(value, ["repository", "digest", "transport", "signatureBytes", "publisherId", "publisherKeyDigest", "expected"]);
  const expected = fields(r["expected"], ["target", "scope", "contract", "revision", "loader"]); const transport = r["transport"];
  assert.ok(transport === "https" || transport === "loopback-http");
  assert.deepEqual(expected, { target: "node/linux/x64", scope: "lmu/installed-document", contract: "lmu/document-view", revision: 1, loader: "lmu-document-view-v1" });
  const repository = text(r["repository"], 1024); assert.match(repository, /^[A-Za-z0-9.-]+(?::[0-9]{1,5})?\/[a-z0-9][a-z0-9/._-]*$/u);
  return { repository, digest: digest(r["digest"]), transport,
    signatureBytes: list(r["signatureBytes"], 65536).map(byte => count(byte, 255)),
    publisherId: identifier(r["publisherId"]), publisherKeyDigest: digest(r["publisherKeyDigest"]),
    expected: { target: "node/linux/x64", scope: "lmu/installed-document", contract: "lmu/document-view", revision: 1, loader: "lmu-document-view-v1" } };
}
export function parseInstallation(value: unknown): InstallationSelection {
  const r = fields(value, ["artifactId", "sourceId", "generation", "reference"]);
  return { artifactId: identifier(r["artifactId"]), sourceId: identifier(r["sourceId"]), generation: generation(r["generation"]), reference: parseArtifactReference(r["reference"]) };
}
function file(value: unknown): ArtifactFile {
  const r = fields(value, ["path", "digest", "size", "kind"]); const kind = r["kind"]; assert.ok(kind === "module" || kind === "asset");
  return { path: text(r["path"], 512), digest: digest(r["digest"]), size: count(r["size"], 1048576), kind };
}
function facts(value: unknown): VerifiedArtifactFacts {
  const r = fields(value, ["repository", "digest", "publisher", "publisherKeyDigest", "target", "scope", "contract", "revision", "loader", "entry", "files", "signatureProfile", "executableProfile"]);
  assert.equal(r["signatureProfile"], "cosign-direct-key"); assert.equal(r["executableProfile"], "self-contained-esm-v1");
  const selected = parseArtifactReference({ repository: r["repository"], digest: r["digest"], publisherId: r["publisher"], publisherKeyDigest: r["publisherKeyDigest"],
    transport: "https", signatureBytes: [], expected: { target: r["target"], scope: r["scope"], contract: r["contract"], revision: r["revision"], loader: r["loader"] } });
  return { repository: selected.repository, digest: selected.digest, publisher: selected.publisherId, publisherKeyDigest: selected.publisherKeyDigest,
    ...selected.expected, entry: text(r["entry"], 512), files: list(r["files"], 64).map(file), signatureProfile: "cosign-direct-key", executableProfile: "self-contained-esm-v1" };
}
export function parseDescription(value: unknown): ArtifactDescription {
  const raw = record(value); const retained = Object.hasOwn(raw, "planning") ? readPluginPlan(raw["planning"]) : undefined;
  bytes(value, retained === undefined ? 2 * 1024 : 6 * 1024);
  const r = fields(value, ["facts", "contributionId", "capability", "asset", "omitted", ...(retained === undefined ? [] : ["planning"])]);
  const asset = fields(r["asset"], ["path", "digest", "size"]);
  const captured = facts(r["facts"]);
  if (retained !== undefined) {
    const entry = retained.entries[0]; assert.ok(entry);
    assert.equal(entry.digest, captured.digest); assert.equal(entry.publisher, captured.publisher); assert.equal(entry.target, captured.target);
    assert.ok(captured.files.some(item => item.kind === "asset" && item.path === "release.json"));
  }
  assert.equal(r["capability"], "read-document"); assert.equal(asset["path"], "note.txt");
  return { facts: captured, ...(retained === undefined ? {} : { planning: { canonical: retained.canonical } }), contributionId: identifier(r["contributionId"]), capability: "read-document",
    asset: { path: "note.txt", digest: digest(asset["digest"]), size: count(asset["size"], 1048576) },
    omitted: list(r["omitted"], 64).map(item => {
      const omitted = fields(item, ["id", "extensionPoint", "contract", "operation", "reason"]); const reason = omitted["reason"];
      assert.ok(reason === "unknown-contract" || reason === "unsupported-revision" || reason === "unknown-point" || reason === "unsupported-point-revision");
      const coordinate = (coordinateInput: unknown) => {
        const ref = fields(coordinateInput, ["id", "revision"]); const revision = count(ref["revision"], Number.MAX_SAFE_INTEGER); assert.ok(revision > 0);
        return { id: identifier(ref["id"]), revision };
      };
      const operation = omitted["operation"]; assert.ok(operation === "add" || operation === "observe" || operation === "decorate" || operation === "replace");
      return { id: identifier(omitted["id"]), extensionPoint: coordinate(omitted["extensionPoint"]),
        contract: coordinate(omitted["contract"]), operation, reason };
    }) };
}
export function parseManagement(value: unknown): ManagementRequest {
  bytes(value, 24 * 1024);
  const r = record(value); const action = r["action"]; const common = ["domainId", "attemptId", "expectedHead", "basis", "action"];
  const selected = { domainId: identifier(r["domainId"]), attemptId: identifier(r["attemptId"]), expectedHead: head(r["expectedHead"]), basis: basis(r["basis"]) };
  if (action === "install") { fields(r, [...common, "installation"]); return { ...selected, action, installation: parseInstallation(r["installation"]) }; }
  if (action === "enable") { fields(r, [...common, "sourceId"]); return { ...selected, action, sourceId: identifier(r["sourceId"]) }; }
  if (action === "remove") {
    fields(r, [...common, "sourceIds"]); const sourceIds = list(r["sourceIds"], 8).map(identifier);
    assert.ok(sourceIds.length > 0); assert.deepEqual(sourceIds, [...new Set(sourceIds)].toSorted()); return { ...selected, action, sourceIds };
  }
  assert.equal(action, "disable"); fields(r, common); return { ...selected, action: "disable" };
}
export function parsePublicationInstallation(value: unknown): PublicationInstallation {
  const r = fields(value, ["sourceId", "acquisitionId"]); return { sourceId: identifier(r["sourceId"]), acquisitionId: identifier(r["acquisitionId"]) };
}
export function parseAcquisition(value: unknown): AcquisitionSelection {
  bytes(value, 1536);
  const r = fields(value, ["acquisitionId", "purpose", "artifactId", "sourceId", "generation", "commandId", "path"]); const purpose = r["purpose"];
  assert.ok(purpose === "install" || purpose === "bootstrap" || purpose === "prepare"); const path = text(r["path"], 512);
  assert.ok(path.startsWith("/") && !path.includes("\0"));
  return { acquisitionId: identifier(r["acquisitionId"]), purpose, artifactId: identifier(r["artifactId"]), sourceId: identifier(r["sourceId"]), generation: generation(r["generation"]),
    commandId: r["commandId"] === null ? null : identifier(r["commandId"]), path };
}
export function parseNativeKey(value: unknown): NativeAcquisitionKey {
  const r = fields(value, ["domainId", "ownerEpoch", "acquisitionId", "generation"]);
  const ownerEpoch = string(r["ownerEpoch"]); assert.match(ownerEpoch, /^[1-9]\d*$/u);
  return { domainId: identifier(r["domainId"]), ownerEpoch,
    acquisitionId: identifier(r["acquisitionId"]), generation: generation(r["generation"]) };
}
export function parseNativeBinding(value: unknown): NativeBinding {
  bytes(value, 512);
  const r = fields(value, ["campaignId", "launchId", "stopId"]);
  return { campaignId: identifier(r["campaignId"]), launchId: identifier(r["launchId"]), stopId: identifier(r["stopId"]) };
}
export function parseNativeDisposition(value: unknown): NativeDisposition {
  const names = ["key", "binding", "neverLaunched", "processExited", "captureSettled", "assetReleased", "stagingCleared"];
  const r = record(value); fields(r, r["observed"] === undefined ? names : [...names, "observed"]);
  const selected = { key: parseNativeKey(r["key"]), binding: parseNativeBinding(r["binding"]),
    neverLaunched: flag(r["neverLaunched"]), processExited: flag(r["processExited"]),
    captureSettled: flag(r["captureSettled"]), assetReleased: flag(r["assetReleased"]), stagingCleared: flag(r["stagingCleared"]) };
  if (r["observed"] === undefined) { return selected; }
  assert.equal(selected.neverLaunched, false, "an inert reservation has no process identity");
  const observed = fields(r["observed"], ["pid", "lockDevice", "lockInode"]);
  const pid = count(observed["pid"], 2147483647); assert.ok(pid > 0);
  return { ...selected, observed: { pid, lockDevice: count(observed["lockDevice"], Number.MAX_SAFE_INTEGER),
    lockInode: count(observed["lockInode"], Number.MAX_SAFE_INTEGER) } };
}
export function nativeDispositionComplete(value: NativeDisposition): boolean {
  return value.captureSettled && value.assetReleased && value.stagingCleared
    && (value.neverLaunched ? !value.processExited && value.observed === undefined : value.processExited && value.observed !== undefined);
}
export function parseCleanup(value: unknown): AcquisitionCleanup {
  bytes(value, 2560);
  const r = record(value); const names = ["complete", "settled", "assetReleased", "stagingCleared"];
  fields(r, [...names, ...(r["stagingDebt"] === undefined ? [] : ["stagingDebt"]), ...(r["native"] === undefined ? [] : ["native"])]);
  const selected = { complete: flag(r["complete"]), settled: flag(r["settled"]), assetReleased: flag(r["assetReleased"]), stagingCleared: flag(r["stagingCleared"]),
    ...(r["native"] === undefined ? {} : { native: parseNativeDisposition(r["native"]) }) };
  if (r["stagingDebt"] === undefined) { return selected; }
  const debt = fields(r["stagingDebt"], ["path", "reason"]); const path = text(debt["path"], 1024);
  assert.ok(path.startsWith("/") && !path.includes("\0")); assert.equal(selected.stagingCleared, false);
  return { ...selected, stagingDebt: { path, reason: text(debt["reason"], 1024) } };
}
function acquisitionRecord(value: unknown): AcquisitionRecord {
  const r = fields(value, ["acquisitionId", "purpose", "artifactId", "sourceId", "generation", "commandId", "path", "ownerEpoch", "nativeBinding", "disposition", "description", "originalCleanup", "currentCleanup"]);
  const { ownerEpoch, nativeBinding, disposition, description, originalCleanup, currentCleanup, ...selection } = r;
  const epoch = string(ownerEpoch); assert.match(epoch, /^[1-9]\d*$/u);
  assert.ok(disposition === "held" || disposition === "ready" || disposition === "active" || disposition === "retained" || disposition === "disposed");
  return { ...parseAcquisition(selection), ownerEpoch: epoch, nativeBinding: nativeBinding === null ? null : parseNativeBinding(nativeBinding),
    disposition, description: description === null ? null : parseDescription(description),
    originalCleanup: originalCleanup === null ? null : parseCleanup(originalCleanup), currentCleanup: currentCleanup === null ? null : parseCleanup(currentCleanup) };
}
export function parseInstalledState(value: unknown): InstalledState {
  const r = fields(value, ["installations", "acquisitions"]);
  return { installations: list(r["installations"], 24).map(item => {
    const row = fields(item, ["artifactId", "sourceId", "generation", "reference", "description", "removed"]); const { description, removed, ...selection } = row;
    return { ...parseInstallation(selection), description: parseDescription(description), removed: flag(removed) };
  }), acquisitions: list(r["acquisitions"], 64).map(acquisitionRecord) };
}
function managementSnapshot(value: unknown): ManagementSnapshot {
  const r = fields(value, ["head", "basis", "enabled", "currentSource"]);
  return { head: head(r["head"]), basis: basis(r["basis"]), enabled: flag(r["enabled"]), currentSource: r["currentSource"] === null ? null : identifier(r["currentSource"]) };
}
export function parseManagementReceipt(value: unknown): ManagementReceipt {
  const r = record(value); assert.equal(r["kind"], "management");
  const selected = { kind: "management" as const, request: parseManagement(r["request"]), previous: managementSnapshot(r["previous"]), current: managementSnapshot(r["current"]) };
  if (r["status"] === "applied") { fields(r, ["kind", "status", "request", "previous", "current"]); return { ...selected, status: "applied" }; }
  assert.equal(r["status"], "rejected"); fields(r, ["kind", "status", "request", "previous", "current", "reason"]);
  return { ...selected, status: "rejected", reason: text(r["reason"], 256) };
}
export function parseManagementResult(value: unknown): ManagementResult {
  const r = record(value); const status = r["status"];
  if (status === "applied" || status === "rejected") { return parseManagementReceipt(r); }
  if (status === "accepted" || status === "unknown") { fields(r, ["status"]); return { status }; }
  if (status === "refused") { fields(r, ["status", "reason"]); return { status, reason: text(r["reason"], 256) }; }
  assert.equal(status, "replayed"); fields(r, ["status", "phase", "receipt"]); const phase = r["phase"];
  assert.ok(phase === "accepted" || phase === "preparing" || phase === "settled" || phase === "interrupted");
  return { status: "replayed", phase, receipt: r["receipt"] === null ? null : parseManagementReceipt(r["receipt"]) };
}
export function parseAcquisitionResult(value: unknown): AcquisitionResult {
  const r = record(value); const status = r["status"];
  if (status === "unknown") { fields(r, ["status"]); return { status }; }
  if (status === "refused") { fields(r, ["status", "reason"]); return { status, reason: text(r["reason"], 256) }; }
  assert.ok(status === "accepted" || status === "replayed"); fields(r, ["status", "acquisition"]); return { status, acquisition: acquisitionRecord(r["acquisition"]) };
}
export function parseInstallOutcome(value: unknown): InstallOutcome {
  const r = record(value);
  if (r["status"] === "verified") { fields(r, ["status", "description"]); return { status: "verified", description: parseDescription(r["description"]) }; }
  assert.equal(r["status"], "failed"); fields(r, ["status", "reason"]); return { status: "failed", reason: text(r["reason"], 256) };
}
