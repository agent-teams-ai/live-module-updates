import type { DesktopBridge } from "./preload.ts";

declare global { interface Window { readonly documentManagement: DesktopBridge } }
function isObject(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function object(value: unknown): Record<string, unknown> { if (!isObject(value)) { throw new Error("Invalid owner projection"); } return value; }
function text(value: unknown): string { if (typeof value !== "string") { throw new Error("Invalid owner text"); } return value; }
function rows(value: unknown): readonly Record<string, unknown>[] { if (!Array.isArray(value)) { throw new Error("Invalid owner inventory"); } return value.map(object); }
function element<T extends Element>(id: string, kind: { new(): T }): T {
  const found = document.getElementById(id); if (!(found instanceof kind)) { throw new Error("Missing view element: " + id); } return found;
}
function show(id: string, value: string): void { element(id, HTMLElement).textContent = value; }
function printable(value: unknown): string { return JSON.stringify(value, null, 2); }
const bridge = window.documentManagement; const domain = new URL(location.href).searchParams.get("domain");
if (domain === null || !/^[A-Za-z0-9:/._-]{1,128}$/u.test(domain)) { throw new Error("Invalid configured domain"); }
if (!bridge.sandboxed) { throw new Error("The selected native view requires its Chromium sandbox"); }
const candidate = element("candidate", HTMLSelectElement); const apply = element("apply", HTMLButtonElement);
const confirmation = element("confirm-remove", HTMLInputElement); const remove = element("remove", HTMLButtonElement);
let current: Record<string, unknown> | undefined; let reviewed: unknown; let removal: Record<string, unknown> | undefined;
let selectedPublication: string | undefined;
let viewSequence = 0;
show("target", "Domain " + domain + " · Electron " + (bridge.electron ?? "unknown") + " · sandboxed native view");

function attempt(): string { return "desktop/" + crypto.randomUUID(); }
function status(value: unknown): string {
  const row = object(value); const state = row["status"];
  return typeof state === "string" ? state + (typeof row["reason"] === "string" ? ": " + row["reason"] : "") : "Canonical facts observed";
}
async function act(work: () => Promise<void>): Promise<void> {
  try { await work(); }
  catch { show("status", "Observation unavailable. Query the original operation before deciding on another action."); }
}
function bind(id: string, work: () => Promise<void>): void { element(id, HTMLButtonElement).addEventListener("click", () => { void act(work); }); }
async function receipt(attemptId: string): Promise<void> {
  show("status", "Reading the original receipt…");
  const original = await bridge.request({ action: "receipt", attempt: attemptId });
  selectedPublication = object(original)["kind"] === "publication" ? attemptId : undefined;
  show("receipt", printable(original)); show("status", status(original));
}
function renderInstallations(view: Record<string, unknown>): void {
  const body = element("installations", HTMLTableSectionElement); body.replaceChildren();
  const previous = candidate.value; candidate.replaceChildren();
  for (const row of rows(view["installations"])) {
    const tr = document.createElement("tr"); const generation = text(row["generation"]); const removed = row["removed"] === true;
    for (const value of [generation, text(row["sourceId"]), text(row["digest"]), removed ? "removed" : "installed · " + text(row["capability"])]) {
      const td = document.createElement("td"); td.textContent = value; tr.append(td);
    }
    body.append(tr);
    if (!removed) { const option = document.createElement("option"); option.value = generation; option.textContent = generation; candidate.append(option); }
  }
  if (Array.from(candidate.options).some(option => option.value === previous)) { candidate.value = previous; }
}
function renderOwnership(view: Record<string, unknown>): void {
  const list = element("acquisitions", HTMLUListElement); list.replaceChildren();
  for (const row of rows(view["acquisitions"])) {
    const item = document.createElement("li"); const original = row["originalCleanup"]; const cleanup = row["currentCleanup"];
    item.dataset["acquisition"] = text(row["acquisitionId"]);
    item.textContent = text(row["generation"]) + " · " + text(row["purpose"]) + " · " + text(row["disposition"])
      + " · original cleanup: " + (original === null ? "not reported" : object(original)["complete"] === true ? "complete" : "incomplete")
      + " · current cleanup: " + (cleanup === null ? "unresolved" : object(cleanup)["complete"] === true ? "complete" : "debt retained");
    list.append(item);
  }
}
function renderOperations(view: Record<string, unknown>): void {
  const list = element("operations", HTMLUListElement); list.replaceChildren();
  for (const row of rows(view["operations"])) {
    const item = document.createElement("li"); const id = text(row["attemptId"]); item.dataset["attempt"] = id;
    item.textContent = text(row["action"]) + " · " + id + " · " + (row["status"] === null ? "unresolved" : text(row["status"]))
      + (row["reason"] === null ? "" : " · " + text(row["reason"]));
    const button = document.createElement("button"); button.type = "button"; button.textContent = "Original receipt";
    button.addEventListener("click", () => { void act(async () => { await receipt(id); }); }); item.append(button); list.append(item);
  }
}
function renderRuntime(view: Record<string, unknown>): void {
  const list = element("runtime-facts", HTMLUListElement); list.replaceChildren();
  if (view["runtime"] === null) { return; }
  const runtime = object(view["runtime"]);
  for (const generation of rows(runtime["generations"])) {
    const item = document.createElement("li"); item.textContent = text(generation["generationId"])
      + " · " + (generation["retained"] === true ? "retained" : "current") + " · pending work " + printable(generation["pendingWork"]); list.append(item);
  }
  for (const operation of rows(runtime["observations"])) {
    const item = document.createElement("li"); item.textContent = text(operation["attemptId"]) + " · adoption " + text(operation["adoption"]); list.append(item);
  }
}
function render(view: Record<string, unknown>): void {
  const canonical = object(view["canonical"]); const visibility = object(view["visibility"]); const head = object(canonical["head"]);
  if (canonical["domainId"] !== domain) { throw new Error("Wrong canonical domain"); }
  show("selected", "Selected " + text(head["generationId"]) + " · " + text(head["revision"]) + " · " + text(canonical["basis"])
    + " · " + (canonical["enabled"] === true ? "enabled" : "disabled"));
  show("visibility", visibility["current"] === true && visibility["runtimeConstructed"] === true && canonical["enabled"] === true
    ? "Serving knowledge is current. Read the document to observe useful behavior."
    : "Serving is unavailable or pending reconciliation. Canonical facts remain independently observable.");
  renderInstallations(view); renderOwnership(view); renderOperations(view); renderRuntime(view); current = view;
}
async function refresh(): Promise<void> {
  show("status", "Reading canonical facts…");
  const requested = ++viewSequence; const view = object(await bridge.request({ action: "view" }));
  if (requested !== viewSequence) { return; }
  if (view["version"] !== 1) { show("status", status(view)); return; }
  render(view); show("status", "Canonical facts refreshed");
}
function management(action: "disable" | "remove", sourceIds?: readonly string[]) {
  if (current === undefined) { throw new Error("Read canonical facts before reviewing a command"); }
  const canonical = object(current["canonical"]);
  return { domainId: domain, attemptId: attempt(), expectedHead: canonical["head"], basis: canonical["basis"], action,
    ...(sourceIds === undefined ? {} : { sourceIds }) };
}
async function executeManagement(request: Record<string, unknown>): Promise<void> {
  show("status", "Submitting original operation " + text(request["attemptId"]));
  const result = await bridge.request({ action: "manage", request }); await refresh();
  await receipt(text(request["attemptId"])); show("status", status(result));
}
bind("refresh", refresh);
bind("invoke", async () => {
  const result = object(await bridge.request({ action: "invoke" }));
  show("useful", result["status"] === "returned" ? text(result["value"]) : status(result)); show("status", status(result));
});
/** A matching verified artifact is a display fact, not permission or a reusable generation. */
function matchingArtifact(view: Record<string, unknown> | undefined, preview: Record<string, unknown>): string {
  if (view === undefined || preview["artifact"] === null) { return ""; }
  const artifact = object(preview["artifact"]); const request = object(preview["request"]);
  const target = text(object(request["candidate"])["generationId"]);
  const matching = rows(view["installations"]).filter(row => row["generation"] !== target
    && row["removed"] !== true && row["digest"] === artifact["digest"]).map(row => text(row["generation"])).toSorted();
  return matching.length === 0 ? "" : " Same verified bytes as installed revision " + matching.join(", ")
    + ". Activation requires a fresh generation, not previous authority.";
}
bind("preview", async () => {
  reviewed = undefined; apply.disabled = true; show("status", "Reviewing update…");
  const result = object(await bridge.request({ action: "preview", attempt: attempt(), generation: candidate.value }));
  reviewed = result["status"] === "ready" ? result["preview"] : undefined; apply.disabled = reviewed === undefined;
  if (reviewed !== undefined) {
    const request = object(object(reviewed)["request"]);
    show("review-summary", text(object(request["expectedHead"])["generationId"]) + " → " + text(object(request["candidate"])["generationId"])
      + " in " + text(request["domainId"]) + ". Permission stays read-document. Existing calls keep their original revision until they finish."
      + " Apply uses this reviewed baseline; intervening changes require a new review." + matchingArtifact(current, object(reviewed)));
  } else { show("review-summary", status(result)); }
  show("review", printable(result)); show("status", status(result));
});
bind("apply", async () => {
  if (reviewed === undefined) { return; }
  const original = reviewed; const result = await bridge.request({ action: "apply", preview: original });
  await refresh(); show("status", status(result));
  if (status(result) === "refused: generation-reused") {
    show("review-summary", "This generation has already been used. Choose a freshly installed revision and review its current authority.");
  }
});
bind("reconcile", async () => {
  const runtime = current?.["runtime"];
  const locallyOwned = runtime !== undefined && runtime !== null && rows(object(runtime)["observations"]).some(row => row["attemptId"] === selectedPublication);
  const result = await bridge.request({ action: "reconcile", ...(locallyOwned ? { attempt: selectedPublication } : {}) });
  await refresh(); show("status", status(result));
});
bind("cleanup", async () => { const result = await bridge.request({ action: "retry-cleanup" }); await refresh(); show("status", status(result)); });
bind("disable", async () => { await executeManagement(management("disable")); });
confirmation.addEventListener("change", () => {
  removal = undefined;
  if (confirmation.checked && current !== undefined) {
    const sourceIds = rows(current["installations"]).filter(row => row["removed"] !== true).map(row => text(row["sourceId"])).toSorted();
    removal = management("remove", sourceIds);
  }
  remove.disabled = removal === undefined; show("remove-review", removal === undefined ? "No removal is reviewed." : printable(removal));
});
bind("remove", async () => { if (removal !== undefined) { await executeManagement(removal); } });
const draft = element("draft", HTMLTextAreaElement); const draftKey = "lmu-document-draft/" + domain;
draft.value = localStorage.getItem(draftKey) ?? "";
draft.addEventListener("input", () => { localStorage.setItem(draftKey, draft.value); });
await act(refresh);
