import { createHash } from "node:crypto";
import { closeSync, fstatSync, lstatSync, openSync, readSync, unlinkSync, writeFileSync } from "node:fs";
import { matchPointContributions, type OmittedPointContribution } from "@extension-foundation/core";
import { ArtifactCleanupError, createNodeArtifactVerifier, type ArtifactRequest, type CapturedArtifactContent, type NodeArtifactTools,
  type Sha256, type VerifiedArtifactFacts, type VerifiedNodeArtifact } from "@extension-foundation/node-artifact";
import { createScope } from "@get-modular/resources";
import { createFiniteArtifactLoader } from "./artifact-loader.ts";
import { composeSignedDocument } from "./signed-document-composition.ts";
import { decorateEntry } from "../composed-document/hosts/decoration/policy.ts";
import { knownPluginHooks } from "../plugin-contract/plugin-points.ts";
import type { PluginCommand, PluginDocument, PluginHooks } from "../plugin-contract/plugin-contract.ts";
import type { PluginPlanBasis, PluginPlanReceipt, PluginPlanner } from "../plugin-contract/plugin-planning.ts";

export interface ArtifactReference {
  readonly repository: string; readonly digest: Sha256; readonly transport: "https" | "loopback-http";
  readonly signatureBytes: readonly number[]; readonly publisherId: string; readonly publisherKeyDigest: Sha256;
  readonly expected: ArtifactRequest["expected"];
}
export interface ArtifactEnvironment {
  readonly tools: NodeArtifactTools; readonly trustedPublisher: ArtifactRequest["trustedPublisher"];
  readonly registryConfig?: string; readonly stagingRoot: string;
  readonly loader: ReturnType<typeof createFiniteArtifactLoader>;
  readonly plugins?: () => Promise<PluginPlanner>;
}
export interface DocumentReadPort { readonly read: () => { readonly revision: number; readonly text: string } }
export interface ArtifactDescription {
  readonly facts: VerifiedArtifactFacts; readonly contributionId: string; readonly capability: "read-document";
  readonly asset: { readonly path: "note.txt"; readonly digest: Sha256; readonly size: number };
  readonly omitted: readonly OmittedPointContribution[];
  readonly planning?: PluginPlanReceipt;
}
interface DocumentView { readonly render: () => string }
interface DocumentFactory { readonly createDocumentView: (port: DocumentReadPort, note: string) => DocumentView }
interface Payload { readonly capability: "read-document"; readonly asset: "note.txt" }
interface AssetOwner { descriptor: number | undefined; device: number | undefined; inode: number | undefined }
type PluginSettings = ReturnType<PluginPlanner["restore"]>["settings"];

export const installedDocumentContract = Object.freeze({ target: "node/linux/x64", scope: "lmu/installed-document",
  contract: "lmu/document-view", revision: 1, loader: "lmu-document-view-v1" });
/** Owner-scoped metadata point; independent of the unchanged artifact loader binding. */
export const installedDocumentPoint = Object.freeze({ id: "lmu/document-views", revision: 1 });
const witnessKey = "__lmuInstalledDocumentEvaluation";
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Optional TEST observation, owned by the process; it is never a required author export or grant. */
export function artifactEvaluationCount(): number {
  const witness: unknown = Reflect.get(globalThis, witnessKey);
  if (witness === undefined) { return 0; }
  if (!isRecord(witness) || typeof witness["evaluations"] !== "number" || !Number.isSafeInteger(witness["evaluations"])) {
    throw new Error("installed.invalid-evaluation-witness");
  }
  return witness["evaluations"];
}
function ensureEvaluationWitness(): void {
  if (Reflect.get(globalThis, witnessKey) === undefined) {
    Object.defineProperty(globalThis, witnessKey, { value: { evaluations: 0 }, configurable: true });
  }
  artifactEvaluationCount();
}
function isPayload(value: unknown): value is Payload {
  return isRecord(value) && Object.keys(value).toSorted().join(",") === "asset,capability"
    && value["capability"] === "read-document" && value["asset"] === "note.txt";
}
function isFactory(value: unknown): value is DocumentFactory {
  return isRecord(value) && typeof value["createDocumentView"] === "function";
}
function isDocument(value: unknown): value is PluginDocument {
  if (!isRecord(value) || value["kind"] !== "document" || !isRecord(value["snapshot"])) { return false; }
  const snapshot = value["snapshot"];
  return typeof snapshot["revision"] === "number" && Number.isSafeInteger(snapshot["revision"]) && snapshot["revision"] >= 0
    && typeof snapshot["text"] === "string";
}
function protectedInvocation(hooks: PluginHooks<PluginDocument>, settings: PluginSettings, render: () => PluginDocument) {
  const validate = hooks.createOutputValidator(settings.output);
  const decorate = hooks.createInvocationDecorator(settings.decorator);
  return decorateEntry(async (wait: () => Promise<void>, _command: PluginCommand) => {
    await wait(); return render();
  }, [{ id: "installed-document-plugin", invoke: async (original, next) => {
    const result: unknown = await decorate(original, requested => {
      if (!isRecord(requested) || requested["kind"] !== "view" || Object.keys(requested).length !== 1) {
        throw new Error("installed.plugin-request-refused");
      }
      return next(original);
    });
    if (!isDocument(result) || !validate(original, result)) { throw new Error("installed.plugin-output-refused"); }
    return result;
  } }]);
}
function artifactRequest(reference: ArtifactReference, environment: ArtifactEnvironment): ArtifactRequest {
  if (reference.publisherId !== environment.trustedPublisher.id || reference.publisherKeyDigest !== environment.trustedPublisher.keyDigest) {
    throw new Error("installed.publisher-reference");
  }
  if (Object.entries(installedDocumentContract).some(([key, value]) => Reflect.get(reference.expected, key) !== value)) {
    throw new Error("installed.contract-reference");
  }
  if (reference.signatureBytes.length > 64 * 1024 || !reference.signatureBytes.every(value => Number.isInteger(value) && value >= 0 && value <= 255)) {
    throw new Error("installed.signature-reference");
  }
  return { repository: reference.repository, digest: reference.digest, transport: reference.transport,
    signatureBundle: Uint8Array.from(reference.signatureBytes), trustedPublisher: environment.trustedPublisher, expected: reference.expected,
    ...(environment.registryConfig === undefined ? {} : { registryConfig: environment.registryConfig }) };
}
function describe(verified: VerifiedNodeArtifact, loader: ArtifactEnvironment["loader"]): ArtifactDescription {
  let metadata: unknown;
  try { metadata = JSON.parse(Buffer.from(loader.readAsset(verified, "contributions.json")).toString("utf8")); }
  catch (cause) { throw new Error("installed.cold.metadata", { cause }); }
  const matched = matchPointContributions(metadata, [{ ...installedDocumentPoint, contracts: [{
    id: installedDocumentContract.contract, revision: 1, operation: "add", validate: isPayload }] }]);
  if (!matched.ok) { throw new Error("installed.cold." + matched.reason); }
  const contribution = matched.selected[0];
  if (matched.selected.length !== 1 || contribution === undefined || !contribution.required) { throw new Error("installed.cold.document-contribution"); }
  const asset = verified.facts.files.find(file => file.kind === "asset" && file.path === contribution.payload.asset);
  if (asset === undefined) { throw new Error("installed.cold.asset"); }
  return Object.freeze({ facts: verified.facts, contributionId: contribution.id, capability: "read-document",
    asset: Object.freeze({ path: "note.txt", digest: asset.digest, size: asset.size }), omitted: matched.omitted });
}
function requireOpenArtifact(closed: boolean, signal: AbortSignal): void {
  if (closed || signal.aborted) { throw new Error("installed.owner-closed"); }
}

/** Synchronous inert owner. The PG owner reserves its original acquisition before verify/prepare. */
export function openArtifactGeneration(input: {
  readonly environment: ArtifactEnvironment; readonly reference: ArtifactReference;
  readonly assetPath: string; readonly authorize: () => boolean;
  readonly planning?: PluginPlanBasis & { readonly receipt?: PluginPlanReceipt };
}) {
  const scope = createScope({ name: "installed-artifact" });
  const { environment, assetPath, authorize } = input;
  const reference = structuredClone(input.reference);
  const request = artifactRequest(reference, environment);
  const verifier = createNodeArtifactVerifier({ tools: environment.tools, stagingRoot: environment.stagingRoot });
  const recovery: { debt: ArtifactCleanupError | undefined } = { debt: undefined };
  let verified: VerifiedNodeArtifact | undefined;
  let description: ArtifactDescription | undefined;
  let verification: Promise<ArtifactDescription> | undefined;
  let preparation: Promise<void> | undefined;
  let capture: Promise<CapturedArtifactContent> | undefined;
  let composed: Awaited<ReturnType<typeof composeSignedDocument>> | undefined;
  let port: DocumentReadPort | undefined;
  let asset: AssetOwner | undefined;
  let settings: PluginSettings | undefined;
  let hooks: PluginHooks<PluginDocument> | undefined;
  let invokeProtected: ((wait: () => Promise<void>, command: PluginCommand) => PluginDocument | PromiseLike<PluginDocument>) | undefined;
  let released = false;
  let closed = false;
  function current(): boolean { return !closed && !scope.resources.signal.aborted && authorize(); }
  function requireCurrent(): void { if (!current()) { throw new Error("installed.authority-denied"); } }
  async function verifyOnce(): Promise<ArtifactDescription> {
    await scope.resources.setup({ name: "verification-recovery", setup: () => recovery,
      cleanup: value => { if (value.debt !== undefined) { throw value.debt; } } });
    const captured = await scope.resources.setup({ name: "captured-verification", setup: async () => {
      try { return await verifier.verify(request); }
      catch (cause) { if (cause instanceof ArtifactCleanupError) { recovery.debt = cause; } throw cause; }
    }, cleanup: () => { verified = undefined; } });
    if (closed) { throw new Error("installed.owner-closed"); }
    verified = captured;
    if (environment.plugins === undefined) { description = describe(verified, environment.loader); }
    else {
      const basis = input.planning;
      if (basis === undefined) { throw new Error("installed.missing-planning-basis"); }
      const planner = await environment.plugins(); requireOpenArtifact(closed, scope.resources.signal);
      const read = (path: string) => environment.loader.readAsset(captured, path);
      let receipt: PluginPlanReceipt;
      if (basis.receipt !== undefined) {
        const restored = planner.restore(captured.facts, read, basis.scope, basis.receipt, "release.json");
        settings = restored.settings; receipt = restored.receipt;
      } else {
        const selected = planner.admit(captured.facts, read, basis, "release.json");
        if (selected.result.status !== "planned") { throw new Error("c6a.plan:" + selected.result.reason); }
        settings = selected.settings; receipt = Object.freeze({ canonical: selected.result.canonical });
      }
      const note = captured.facts.files.find(file => file.kind === "asset" && file.path === "note.txt");
      if (note === undefined || settings.omitted.length !== 0) { throw new Error("installed.plugin-profile"); }
      description = Object.freeze({ facts: captured.facts, contributionId: "document.format", capability: "read-document",
        asset: Object.freeze({ path: "note.txt", digest: note.digest, size: note.size }), omitted: [], planning: receipt });
    }
    return description;
  }
  function verify(): Promise<ArtifactDescription> {
    if (closed) { return Promise.reject(new Error("installed.owner-closed")); }
    verification ??= verifyOnce(); return verification;
  }
  function releaseAsset(value: AssetOwner): void {
    if (value.descriptor !== undefined) {
      const actual = fstatSync(value.descriptor);
      if ((value.device !== undefined && actual.dev !== value.device) || (value.inode !== undefined && actual.ino !== value.inode)) {
        throw new Error("installed.asset-owner-changed");
      }
      value.device = actual.dev; value.inode = actual.ino;
      closeSync(value.descriptor); value.descriptor = undefined;
    }
    const actual = lstatSync(assetPath);
    if (actual.isSymbolicLink() || actual.dev !== value.device || actual.ino !== value.inode) { throw new Error("installed.asset-path-changed"); }
    unlinkSync(assetPath); released = true;
  }
  async function prepareOnce(document: DocumentReadPort): Promise<void> {
    const admitted = await verify(); requireCurrent();
    const captured = verified;
    if (captured === undefined) { throw new Error("installed.missing-captured-artifact"); }
    const bytes = environment.loader.readAsset(captured, admitted.asset.path);
    asset = await scope.resources.setup({ name: "companion-asset", setup: () => {
      requireCurrent();
      const descriptor = openSync(assetPath, "wx+", 0o600);
      asset = { descriptor, device: undefined, inode: undefined };
      return asset;
    }, cleanup: releaseAsset });
    if (asset.descriptor === undefined) { throw new Error("installed.asset-closed-during-acquisition"); }
    const actual = fstatSync(asset.descriptor); asset.device = actual.dev; asset.inode = actual.ino;
    writeFileSync(asset.descriptor, bytes); requireCurrent(); ensureEvaluationWitness();
    const evaluated = await scope.resources.setup({ name: "evaluated-factory",
      setup: () => environment.loader.evaluate(captured, { contract: installedDocumentContract.contract,
        revision: installedDocumentContract.revision, loader: installedDocumentContract.loader,
        validate: (value): value is DocumentFactory => isFactory(value) && (settings === undefined || knownPluginHooks<PluginDocument>(value)), authorize: current }),
      cleanup: () => { composed = undefined; port = undefined; hooks = undefined; invokeProtected = undefined; } });
    requireCurrent();
    const built = await composeSignedDocument(evaluated.value, admitted.facts.digest, scope.resources);
    requireCurrent(); composed = built; port = document;
    if (settings !== undefined) {
      if (!knownPluginHooks<PluginDocument>(evaluated.value)) { throw new Error("installed.plugin-exports"); }
      hooks = evaluated.value;
      invokeProtected = protectedInvocation(hooks, settings, render);
    }
  }
  function readNote(): string {
    if (closed || composed === undefined || port === undefined || asset?.descriptor === undefined || description === undefined) {
      throw new Error("installed.generation-unavailable");
    }
    const actual = fstatSync(asset.descriptor);
    if (actual.size !== description.asset.size || actual.dev !== asset.device || actual.ino !== asset.inode) { throw new Error("installed.asset-owner-changed"); }
    const bytes = Buffer.alloc(description.asset.size);
    if (readSync(asset.descriptor, bytes, 0, bytes.length, 0) !== bytes.length
      || "sha256:" + createHash("sha256").update(bytes).digest("hex") !== description.asset.digest) { throw new Error("installed.asset-content-changed"); }
    return bytes.toString("utf8");
  }
  function render(): PluginDocument {
    const note = readNote();
    if (port === undefined || composed === undefined) { throw new Error("installed.generation-unavailable"); }
    const snapshot = port.read();
    return { kind: "document", snapshot: { revision: snapshot.revision,
      text: composed.render({ read: () => structuredClone(snapshot) }, note) } };
  }
  return {
    verify,
    captureForCohort: (): Promise<CapturedArtifactContent> => {
      capture ??= (async () => {
        await verify(); requireCurrent();
        if (preparation !== undefined || verified === undefined) { throw new Error("installed.capture-state"); }
        return environment.loader.captureForCohort(verified, current);
      })();
      return capture;
    },
    prepare: (document: DocumentReadPort): Promise<void> => {
      if (preparation !== undefined) { return Promise.reject(new Error("installed.preparation-already-started")); }
      preparation = prepareOnce(document); return preparation;
    },
    invoke: async (wait: () => Promise<void> = async () => {}): Promise<string> => {
      if (invokeProtected !== undefined) {
        return (await invokeProtected(wait, Object.freeze({ kind: "view" }))).snapshot.text;
      }
      await wait(); const note = readNote();
      if (port === undefined || composed === undefined) { throw new Error("installed.generation-unavailable"); }
      return composed.render(port, note);
    },
    probe: () => { readNote(); if (port === undefined) { throw new Error("installed.generation-unavailable"); } port.read(); },
    observer: () => hooks === undefined || settings === undefined ? undefined
      : { tag: settings.observer.tag, receive: hooks.createObserver(settings.observer) },
    close: () => { closed = true; return scope.control.close(); },
    inspect: () => ({ assetPath, descriptor: asset?.descriptor, acquired: asset !== undefined, released,
      stagingDebt: recovery.debt?.stagingDirectory, composition: composed?.binding }),
  };
}
