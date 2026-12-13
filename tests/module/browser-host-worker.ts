import { createUpdateRuntime, type BoundInvocation, type CandidateDescription, type PreparationPort, type UpdateHandle, type UpdateRuntime } from "../../src/index.ts";
import { BrowserAuthorityRefused, openBrowserAuthorityStore, type BrowserDomainOptions, type BrowserHostSession } from "../../src/browser.ts";
import { armBrowserFault, inspectBrowserFault, releaseBrowserCompletion } from "./browser-host-faults.ts";

function check(value: boolean, message: string): asserts value { if (!value) { throw new Error(message); } }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function record(value: unknown): Record<string, unknown> {
  check(isRecord(value), "expected object"); return value;
}
function string(value: unknown): string { check(typeof value === "string", "expected string"); return value; }
function number(value: unknown): number { check(typeof value === "number", "expected number"); return value; }
function candidate(id: string): CandidateDescription {
  return { generationId: id, closureId: "closure/" + id, contract: { id: "text", revision: "1" }, profile: "cooperative-operation-v1" };
}
function failure(cause: unknown): unknown {
  return cause instanceof Error ? { name: cause.name, message: cause.message,
    ...(cause instanceof BrowserAuthorityRefused ? { code: cause.code } : {}),
    ...(cause.cause === undefined ? {} : { cause: failure(cause.cause) }) } : { message: "Non-Error browser failure" };
}
function serializable(value: unknown): unknown {
  const encoded = string(JSON.stringify(value, (_key: string, item: unknown) => item instanceof Error ? failure(item) : item));
  const decoded: unknown = JSON.parse(encoded); return decoded;
}

check(typeof createUpdateRuntime === "function", "ordinary public entry must remain independently importable");
let databaseName = "";
let store: Awaited<ReturnType<typeof openBrowserAuthorityStore>> | undefined;
let session: BrowserHostSession | undefined;
let runtime: UpdateRuntime<[string], string> | undefined;
let siblingSession: BrowserHostSession | undefined;
let siblingRuntime: UpdateRuntime<[string], string> | undefined;
let options: BrowserDomainOptions | undefined;
let savedOriginal: unknown;
let compatible = true;
const preparationHolds = new Map<string, PromiseWithResolvers<void>>();
const invocationHolds = new Map<string, PromiseWithResolvers<void>>();
const failPreparation = new Set<string>(); const cleanupDebt = new Set<string>();
const captures: Record<string, number> = {}; const prepared: Record<string, number> = {};
const released: Record<string, number> = {}; const entered: Record<string, number> = {};
const handles = new Map<string, UpdateHandle>();
const delivered: string[] = []; let sentinel = 0;
document.addEventListener("lmu-native-resource", () => { sentinel += 1; });

function requiredStore() { check(store !== undefined, "open the store first"); return store; }
function requiredSession(): BrowserHostSession { check(session !== undefined, "open the domain first"); return session; }
function requiredRuntime(): UpdateRuntime<[string], string> { check(runtime !== undefined, "attach the runtime first"); return runtime; }
function requiredSibling(): BrowserHostSession { check(siblingSession !== undefined, "create the sibling first"); return siblingSession; }

const preparation: PreparationPort<[string], string> = {
  open(context) {
    const generation = context.request.candidate.generationId;
    captures[generation] = (captures[generation] ?? 0) + 1;
    let element: HTMLSpanElement | undefined;
    const listener = () => { delivered.push(generation); };
    return {
      async prepare() {
        prepared[generation] = (prepared[generation] ?? 0) + 1;
        element = document.createElement("span"); element.dataset["generation"] = generation;
        document.body.append(element); document.addEventListener("lmu-native-resource", listener);
        await preparationHolds.get(generation)?.promise;
        if (failPreparation.has(generation)) { throw new Error("Actual native readiness failed for " + generation); }
        const original = element;
        return { prefix: generation, async invoke(this: { readonly prefix: string }, _context: BoundInvocation<[string], string>, text: string) {
          check(this.prefix === generation, "prepared method receiver was lost");
          entered[generation] = (entered[generation] ?? 0) + 1;
          if (text === "held") { await invocationHolds.get(generation)?.promise; }
          check(original.isConnected && original.dataset["generation"] === generation, "original DOM resource retired before its admitted work");
          return this.prefix + ":" + text;
        } };
      },
      close() {
        if (element && cleanupDebt.has(generation)) { return Promise.resolve({ complete: false, settled: true, debts: ["native listener remains owned"] }); }
        if (element) { document.removeEventListener("lmu-native-resource", listener); element.remove(); element = undefined; }
        released[generation] = (released[generation] ?? 0) + 1;
        return Promise.resolve({ complete: true, settled: true, debts: [] });
      },
    };
  },
};

function domainOptions(message: Record<string, unknown>): BrowserDomainOptions {
  const history = record(message["history"]);
  return { domainId: string(message["domain"]), incarnation: string(message["incarnation"] ?? "incarnation/1"),
    initial: candidate(string(message["initial"] ?? "A")), history: { maxAttempts: number(history["maxAttempts"]), maxBytes: number(history["maxBytes"]),
      ...(history["retention"] === "recent" ? { retention: "recent" as const } : {}) } };
}
async function openDomain(message: Record<string, unknown>, existing: boolean) {
  const input = domainOptions(message);
  const opened = existing ? await requiredStore().openExisting(input) : await requiredStore().create(input);
  options = input; session = opened; runtime = undefined; return opened.inspect();
}
function attachHost(target: BrowserHostSession) {
  return target.attach({ preparation, compatibility: { check: () => compatible
    ? { status: "compatible" } : { status: "refused", reason: "schema-changed" } },
  limits: { maxAttempts: 32, maxCandidates: 8, maxRetainedPredecessors: 8, maxActiveWork: 32 } });
}
async function attach() {
  const attached = await attachHost(requiredSession());
  if (attached.status === "attached") { runtime = attached.runtime; }
  return { status: attached.status, host: requiredSession().inspect() };
}
async function createSibling(message: Record<string, unknown>) {
  check(siblingSession === undefined, "the original sibling is already owned");
  siblingSession = await requiredStore().create(domainOptions(message));
  const attached = await attachHost(siblingSession);
  if (attached.status === "attached") { siblingRuntime = attached.runtime; }
  return { status: attached.status, host: siblingSession.inspect() };
}
async function update(message: Record<string, unknown>) {
  const description = candidate(string(message["generation"]));
  const result = requiredRuntime().startUpdate({ attemptId: string(message["attempt"]), candidate: message["closure"] === undefined
    ? description : { ...description, closureId: string(message["closure"]) } });
  if (result.status === "refused") { return result; }
  handles.set(result.handle.attemptId, result.handle);
  return { status: result.status, first: await result.handle.firstPublication, snapshot: result.handle.inspect() };
}
function inspect() {
  return { host: session?.inspect(), runtime: runtime?.inspect(), siblingHost: siblingSession?.inspect(),
    siblingRuntime: siblingRuntime?.inspect(), captures: { ...captures }, prepared: { ...prepared },
    released: { ...released }, entered: { ...entered }, faults: inspectBrowserFault(), sentinel };
}
function ping() {
  delivered.length = 0; document.dispatchEvent(new Event("lmu-native-resource"));
  return { delivered: [...delivered].toSorted(), sentinel };
}

/** Independent native connection observes durable bytes, rather than the adapter projection. */
async function nativeRecord(message: Record<string, unknown>): Promise<unknown> {
  const domain = message["domain"] === undefined ? options?.domainId : string(message["domain"]);
  check(domain !== undefined, "domain identity is required");
  return await new Promise((resolve, reject) => {
    const opened = indexedDB.open(databaseName);
    opened.addEventListener("upgradeneeded", () => { opened.transaction?.abort(); });
    opened.addEventListener("error", () => { reject(opened.error); });
    opened.addEventListener("success", () => {
      const connection = opened.result;
      const transaction = connection.transaction("lmu_authority_domains_v1", "readonly");
      const request = transaction.objectStore("lmu_authority_domains_v1").get(domain);
      let result: unknown;
      request.addEventListener("success", () => { result = request.result; });
      transaction.addEventListener("complete", () => { connection.close(); resolve(result); });
      transaction.addEventListener("abort", () => { connection.close(); reject(transaction.error); });
    });
  });
}
async function upgrade(message: Record<string, unknown>): Promise<unknown> {
  return await new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 2);
    let abortedUpgrade = false;
    request.addEventListener("upgradeneeded", () => {
      if (message["abort"] === true) { abortedUpgrade = true; request.transaction?.abort(); }
    });
    request.addEventListener("blocked", () => { reject(new Error("Actual database upgrade remains blocked")); });
    request.addEventListener("error", () => {
      if (abortedUpgrade && request.error?.name === "AbortError") { resolve({ aborted: true }); }
      else { reject(request.error); }
    });
    request.addEventListener("success", () => { request.result.close(); resolve({ aborted: false }); });
  });
}
function hold(map: Map<string, PromiseWithResolvers<void>>, generation: string): boolean {
  check(!map.has(generation), "original hold already exists"); map.set(generation, Promise.withResolvers<void>()); return true;
}
function release(map: Map<string, PromiseWithResolvers<void>>, generation: string): boolean {
  const original = map.get(generation); check(original !== undefined, "original hold is absent"); original.resolve(); map.delete(generation); return true;
}
function toggle(set: Set<string>, message: Record<string, unknown>): boolean {
  const generation = string(message["generation"]);
  if (message["value"] === true) { set.add(generation); } else { set.delete(generation); } return true;
}

const actions: Readonly<Record<string, (message: Record<string, unknown>) => unknown>> = {
  store: async message => {
    databaseName = string(message["database"]);
    const persistence = message["persistence"];
    check(persistence === undefined || persistence === "required" || persistence === "best-effort", "invalid persistence policy");
    store = await openBrowserAuthorityStore({ databaseName, ...(persistence === undefined ? {} : { persistence }) });
    return { persistence: store.persistence, nativePersistent: await navigator.storage.persisted() };
  },
  create: message => openDomain(message, false), existing: message => openDomain(message, true), attach,
  "create-sibling": createSibling,
  "invoke-sibling": message => { check(siblingRuntime !== undefined, "attach the sibling first"); return siblingRuntime.invoke(string(message["text"])); },
  "close-sibling": () => requiredSibling().close(),
  update, invoke: message => requiredRuntime().invoke(string(message["text"])), inspect, ping,
  "create-intent": message => requiredSession().createIntent({ closureId: string(message["closure"]), contract: { id: "text", revision: "1" }, profile: "cooperative-operation-v1" }),
  completion: message => { const handle = handles.get(string(message["attempt"])); check(handle !== undefined, "original update handle is absent"); return handle.completion; },
  "forget-handle": message => handles.delete(string(message["attempt"])),
  "first-publication": message => {
    const original = handles.get(string(message["attempt"])); check(original !== undefined, "original update handle is absent");
    return original.firstPublication;
  },
  original: message => requiredSession().original(string(message["attempt"])),
  remember: async message => { savedOriginal = await requiredSession().original(string(message["attempt"])); return savedOriginal; },
  remembered: () => savedOriginal,
  reconcile: () => requiredSession().reconcile(), disable: () => requiredSession().setEnabled(false), enable: () => requiredSession().setEnabled(true),
  invalidate: () => requiredSession().invalidateBasis(), close: () => requiredSession().close(), retry: () => requiredSession().retryCleanup(),
  "close-store": async () => { await requiredStore().close(); return true; },
  "hold-prepare": message => hold(preparationHolds, string(message["generation"])),
  "release-prepare": message => release(preparationHolds, string(message["generation"])),
  "hold-invoke": message => hold(invocationHolds, string(message["generation"])),
  "release-invoke": message => release(invocationHolds, string(message["generation"])),
  "fail-prepare": message => toggle(failPreparation, message), "cleanup-debt": message => toggle(cleanupDebt, message),
  compatible: message => { compatible = message["value"] === true; return true; },
  fault: message => { armBrowserFault(databaseName, string(message["fault"])); return true; },
  "release-completion": () => { releaseBrowserCompletion(); return true; },
  "native-record": nativeRecord, "native-locks": () => navigator.locks.query(), upgrade,
};

export async function command(message: Record<string, unknown>): Promise<unknown> {
  try {
    const action = actions[string(message["command"])]; check(action !== undefined, "unknown browser Host command");
    return { ok: true, value: serializable(await action(message)) };
  } catch (cause) { return { ok: false, error: failure(cause) }; }
}
