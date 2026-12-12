import assert from "node:assert/strict";
import type { ArtifactRequest, NodeArtifactTools, Sha256 } from "@extension-foundation/node-artifact";
import type { AuthoritySnapshot, CandidateDescription, PublicationReceipt, PublicationRequest } from "../../../src/index.ts";
import type { PgConnection } from "./infrastructure.ts";
import type { ManagementEndpoint } from "./management-wire.ts";
import type { AcquisitionSelection, NativeAcquisitionKey, NativeBinding, NativeDisposition } from "./installed-contract.ts";
import type { CohortLaunchContent } from "./cohort-content.ts";
import type { PluginCatalog } from "../plugin-contract/plugin-planning.ts";
import { parseHistoryPolicy, parseHistoryState, type HistoryPolicy, type HistoryState } from "./history.ts";
export type { CohortContent } from "./cohort-content.ts";

export interface State extends AuthoritySnapshot {
  readonly stateRevision: string;
  readonly ownerEpoch: string;
  readonly enabled: boolean;
  readonly profile: "pure-document" | "signed-document";
  readonly currentSource: string | null;
  readonly history?: HistoryState;
}
export interface HostConfig {
  readonly connection: PgConnection;
  readonly domain: string;
  readonly directory: string;
  readonly mode: "runtime" | "laws";
  readonly law?: string;
  readonly unsafeGate?: boolean;
  readonly maxAttempts?: number;
  readonly history?: HistoryPolicy;
  readonly ingress?: { readonly path: string; readonly document: string };
  readonly management?: ManagementEndpoint;
  readonly unsafeEarlyIngressRelease?: boolean;
  readonly incompleteInitialRelease?: boolean;
  readonly installed?: InstalledHostConfig;
  readonly failInstalledPreparation?: boolean;
  readonly processCohort?: boolean;
}
export interface InstalledHostConfig {
  readonly tools: NodeArtifactTools;
  readonly trustedPublisher: ArtifactRequest["trustedPublisher"];
  readonly stagingRoot: string;
  readonly document: string;
  readonly registryConfig?: string;
  readonly pluginCatalog?: PluginCatalog;
}
export type DocumentCall = ({ readonly kind: "text"; readonly text: string } | { readonly kind: "document" }) & { readonly hold?: string };
export type BarrierPhase = "after-commit" | "after-readback" | "after-lookup";
export type MutationKind = "intent" | "preparation" | "publication" | "control" | "installation" | "history";
export interface NativeBarrier { readonly phase: "before-row" | "after-row"; readonly key: string }
export type Emit = (message: Readonly<Record<string, unknown>>) => void;

/** Closed TEST transport for the existing Campaign-owned document process. */
export interface CohortIdentity { readonly key: NativeAcquisitionKey; readonly binding: NativeBinding }
export interface CohortReadiness {
  readonly observed: { readonly pid: number; readonly lockDevice: number; readonly lockInode: number };
  readonly asset: { readonly path: string; readonly descriptor: number; readonly device: number; readonly inode: number };
  readonly evaluations: number;
  readonly composition: { readonly artifactDigest: Sha256; readonly planDigest: string } | null;
}
export type CohortOperation =
  | { readonly action: "reserve"; readonly key: NativeAcquisitionKey; readonly selection: AcquisitionSelection }
  | (CohortIdentity & CohortLaunchContent & { readonly action: "launch" })
  | { readonly action: "lookup"; readonly key: NativeAcquisitionKey; readonly binding?: NativeBinding }
  | (CohortIdentity & { readonly action: "invoke"; readonly invocationId: string; readonly document: { readonly revision: number; readonly text: string } })
  | (CohortIdentity & { readonly action: "next"; readonly invocationId: string; readonly sequence: number })
  | (CohortIdentity & { readonly action: "cancel"; readonly invocationId: string })
  | (CohortIdentity & { readonly action: "finalized"; readonly invocationId: string })
  | (CohortIdentity & { readonly action: "stop" });
export type CohortPhase = "reserved" | "starting" | "ready" | "stopping" | "settled";
export type CohortRefusal = "capacity" | "conflicting-identity" | "stale-connection" | "invalid-content" | "invalid-state";
export type CohortRefusedOutcome = { readonly status: "refused"; readonly key: NativeAcquisitionKey; readonly reason: CohortRefusal };
export type CohortFailedOutcome = { readonly status: "failed"; readonly key: NativeAcquisitionKey; readonly error: string };
export type CohortReserveOutcome = (CohortIdentity & { readonly status: "reserved" }) | CohortRefusedOutcome | CohortFailedOutcome;
export type CohortLaunchOutcome = (CohortIdentity & { readonly status: "ready"; readonly native: CohortReadiness })
  | CohortRefusedOutcome | CohortFailedOutcome;
export type CohortStopOutcome = (CohortIdentity & { readonly status: "disposed"; readonly disposition: NativeDisposition }) | CohortFailedOutcome;
export type CohortOutcome =
  | CohortReserveOutcome | CohortLaunchOutcome | CohortStopOutcome
  | (CohortIdentity & { readonly status: "observed"; readonly phase: CohortPhase; readonly ready: CohortReadiness | null;
    readonly disposition: NativeDisposition | null; readonly reserveDigest: string; readonly launchDigest: string | null;
    readonly reserveOutcome: CohortReserveOutcome; readonly launchOutcome: CohortLaunchOutcome | null; readonly stopOutcome: CohortStopOutcome | null })
  | { readonly status: "reservation-observed"; readonly key: NativeAcquisitionKey;
    readonly reserveDigest: string; readonly reserveOutcome: CohortReserveOutcome }
  | (CohortIdentity & { readonly status: "invoked" | "cancelled" | "finalized"; readonly invocationId: string })
  | (CohortIdentity & { readonly status: "chunk"; readonly invocationId: string; readonly sequence: number; readonly done: boolean; readonly base64: string })
  | { readonly status: "unknown"; readonly key: NativeAcquisitionKey };
export interface CohortRequest { readonly type: "native-request"; readonly id: string; readonly operation: CohortOperation }
export interface CohortResult { readonly type: "native-result"; readonly id: string; readonly outcome: CohortOutcome }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function record(value: unknown): Record<string, unknown> {
  assert.ok(isRecord(value));
  return value;
}
export function string(value: unknown): string { assert.equal(typeof value, "string"); assert.ok(typeof value === "string"); return value; }
export function identifier(value: unknown): string { const id = string(value); assert.match(id, /^[A-Za-z0-9:/._-]{1,128}$/u); return id; }
export function candidate(generationId: string): CandidateDescription {
  assert.match(generationId, /^[A-Z][A-Z0-9_-]{0,31}$/u);
  return { generationId, closureId: "fixture/" + generationId, contract: { id: "document-operation", revision: "1" }, profile: "cooperative-operation-v1" };
}
export function parseRequest(value: unknown): PublicationRequest {
  const r = record(value); const c = record(r["candidate"]); const contract = record(c["contract"]); const head = record(r["expectedHead"]);
  assert.deepEqual(Object.keys(r).toSorted(), ["attemptId", "basis", "candidate", "domainId", "expectedHead"]);
  assert.deepEqual(Object.keys(c).toSorted(), ["closureId", "contract", "generationId", "profile"]);
  assert.deepEqual(Object.keys(head).toSorted(), ["generationId", "revision"]);
  assert.deepEqual(contract, { id: "document-operation", revision: "1" });
  const selected = candidate(string(c["generationId"]));
  assert.equal(c["closureId"], selected.closureId); assert.equal(c["profile"], selected.profile);
  const revision = string(head["revision"]); const basis = string(r["basis"]);
  assert.match(revision, /^head\/\d+$/u); assert.match(basis, /^basis\/(?:[A-Z0-9]{1,8}\/\d+\/)?\d+$/u);
  const generationId = string(head["generationId"]); assert.match(generationId, /^[A-Z][A-Z0-9_-]{0,31}$/u);
  return { domainId: identifier(r["domainId"]), attemptId: identifier(r["attemptId"]), candidate: selected,
    expectedHead: { generationId, revision }, basis };
}
export function parseState(value: unknown): State {
  const r = record(value); const head = record(r["head"]);
  const stateRevision = string(r["stateRevision"]); const ownerEpoch = string(r["ownerEpoch"]);
  assert.match(stateRevision, /^\d+$/u); assert.match(ownerEpoch, /^[1-9]\d*$/u);
  const enabled = r["enabled"]; assert.equal(typeof enabled, "boolean"); assert.ok(typeof enabled === "boolean");
  const profile = r["profile"] ?? "pure-document";
  assert.ok(profile === "pure-document" || profile === "signed-document");
  const currentSource = r["currentSource"];
  return { domainId: identifier(r["domainId"]), head: { generationId: identifier(head["generationId"]), revision: string(head["revision"]) },
    basis: string(r["basis"]), stateRevision, ownerEpoch, enabled, profile,
    currentSource: currentSource === null || currentSource === undefined ? null : identifier(currentSource),
    ...(r["history"] === undefined ? {} : { history: parseHistoryState(r["history"]) }) };
}
export function parseReceipt(value: unknown): PublicationReceipt {
  const r = record(value); const request = parseRequest(r["request"]); const previous = record(r["previousHead"]);
  const previousHead = { generationId: identifier(previous["generationId"]), revision: string(previous["revision"]) };
  if (r["status"] === "committed") {
    const head = record(r["head"]);
    return { status: "committed", request, previousHead, head: { generationId: identifier(head["generationId"]), revision: string(head["revision"]) } };
  }
  assert.equal(r["status"], "rejected");
  return { status: "rejected", request, previousHead, reason: string(r["reason"]) };
}
function configuredHistory(config: Readonly<Record<string, unknown>>, mode: HostConfig["mode"]): HistoryPolicy | undefined {
  const input = config["history"];
  if (input === undefined) { return undefined; }
  assert.ok(mode === "runtime" && config["processCohort"] !== true, "history-profile-combination-unqualified");
  return parseHistoryPolicy(input);
}

export function parseConfig(value: unknown): HostConfig {
  const r = record(value); const p = record(r["connection"]); const mode = r["mode"];
  assert.ok(mode === "runtime" || mode === "laws");
  const history = configuredHistory(r, mode);
  const connection: PgConnection = { bin: string(p["bin"]), socket: string(p["socket"]), database: string(p["database"]), user: string(p["user"]) };
  const maxAttempts = r["maxAttempts"]; assert.ok(maxAttempts === undefined || (typeof maxAttempts === "number" && Number.isSafeInteger(maxAttempts) && maxAttempts >= 1 && maxAttempts <= 32));
  const ingress = r["ingress"] === undefined ? undefined : record(r["ingress"]);
  const management = r["management"] === undefined ? undefined : record(r["management"]);
  return { connection, domain: identifier(r["domain"]), directory: string(r["directory"]), mode,
    ...(mode === "laws" ? { law: identifier(r["law"]) } : {}),
    ...(maxAttempts === undefined ? {} : { maxAttempts }),
    ...(history === undefined ? {} : { history }),
    ...(ingress === undefined ? {} : { ingress: { path: string(ingress["path"]), document: string(ingress["document"]) } }),
    ...(management === undefined ? {} : { management: { path: string(management["path"]), credential: string(management["credential"]) } }),
    ...(r["unsafeEarlyIngressRelease"] === true ? { unsafeEarlyIngressRelease: true } : {}),
    ...(r["incompleteInitialRelease"] === true ? { incompleteInitialRelease: true } : {}),
    ...(r["installed"] === undefined ? {} : { installed: parseInstalledConfig(r["installed"]) }),
    ...(r["failInstalledPreparation"] === true ? { failInstalledPreparation: true } : {}),
    ...(r["processCohort"] === true ? { processCohort: true } : {}),
    ...(r["unsafeGate"] === true ? { unsafeGate: true } : {}) };
}

function sha256(value: unknown): Sha256 {
  assert.ok(typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value));
  return `sha256:${value.slice(7)}`;
}
function parsePluginCatalog(value: unknown): PluginCatalog {
  const row = record(value); assert.deepEqual(Object.keys(row).toSorted(), ["entries", "snapshot"]);
  const snapshot = string(row["snapshot"]); assert.ok(snapshot.length > 0 && snapshot.length <= 256);
  const entries = row["entries"]; assert.ok(Array.isArray(entries) && entries.length > 0 && entries.length <= 4);
  return { snapshot, entries: entries.map((entry: unknown) => {
    const item = record(entry); assert.deepEqual(Object.keys(item).toSorted(), ["digest", "metadata"]);
    const metadata = string(item["metadata"]); assert.ok(Buffer.byteLength(metadata) <= 65_536);
    return { digest: sha256(item["digest"]), metadata };
  }) };
}
function parseInstalledConfig(value: unknown): InstalledHostConfig {
  const r = record(value); const tools = record(r["tools"]); const publisher = record(r["trustedPublisher"]);
  const oras = record(tools["oras"]); const cosign = record(tools["cosign"]);
  const publicKeyPem = string(publisher["publicKeyPem"]); assert.ok(publicKeyPem.length <= 8192);
  return { tools: { oras: { path: string(oras["path"]), digest: sha256(oras["digest"]) },
    cosign: { path: string(cosign["path"]), digest: sha256(cosign["digest"]) } },
  trustedPublisher: { id: identifier(publisher["id"]), publicKeyPem, keyDigest: sha256(publisher["keyDigest"]) },
  stagingRoot: string(r["stagingRoot"]), document: string(r["document"]),
  ...(r["registryConfig"] === undefined ? {} : { registryConfig: string(r["registryConfig"]) }),
  ...(r["pluginCatalog"] === undefined ? {} : { pluginCatalog: parsePluginCatalog(r["pluginCatalog"]) }) };
}

/** Caller purpose-specific SQL, never arbitrary RPC SQL accepted from plugins. */
export function transaction(expression: string, applicationName: string, barrier?: NativeBarrier): { readonly text: string; readonly variables: Readonly<Record<string, string>> } {
  return { text: "SELECT set_config('application_name', :'application', false) AS ignored \\gset\nBEGIN;\n"
    + "SELECT set_config('test_lmu.barrier_phase', :'barrier_phase', true) AS selected_phase, set_config('test_lmu.barrier_key', :'barrier_key', true) AS selected_key \\gset\n"
    + "SELECT " + expression + " AS reply \\gset\nCOMMIT;\n\\echo :reply\n",
  variables: { application: applicationName, barrier_phase: barrier?.phase ?? "", barrier_key: barrier?.key ?? "" } };
}

export function requestFor(state: AuthoritySnapshot, attemptId: string, generation: string): PublicationRequest {
  return { domainId: state.domainId, attemptId: identifier(attemptId), candidate: candidate(generation), expectedHead: { ...state.head }, basis: state.basis };
}
