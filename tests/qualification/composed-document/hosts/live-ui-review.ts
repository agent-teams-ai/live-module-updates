import type { ConfigurePreview, ConfigureRefusal } from "./configure-authoring.js";
import { requireFact } from "./environment.js";
import type { ComposedRuntime } from "./runtime-host.js";

function button(id: string, name: string): HTMLButtonElement {
  const value = document.createElement("button");
  value.id = id; value.type = "button"; value.textContent = name; return value;
}

/** Presentation-only review pointer. Host still decides compatibility, permission and publication. */
export function createLiveReview(host: ComposedRuntime, draft: HTMLTextAreaElement) {
  const panel = document.createElement("section");
  panel.id = "live-ui-review"; panel.setAttribute("aria-label", "Review summary changes");
  const title = document.createElement("input");
  title.id = "live-ui-title"; title.setAttribute("aria-label", "Summary title prefix"); title.value = "Memo r";
  const inspect = button("live-ui-preview", "Preview changes");
  const decline = button("live-ui-decline", "Decline changes");
  const confirm = button("live-ui-confirm", "Apply reviewed changes");
  confirm.setAttribute("aria-keyshortcuts", "Control+Enter");
  const status = document.createElement("output");
  status.id = "live-ui-review-status"; status.setAttribute("aria-live", "polite");
  const sample = document.createElement("pre"); sample.id = "live-ui-review-sample";
  const scope = document.createElement("p"); scope.id = "live-ui-review-scope";
  panel.append(title, inspect, decline, confirm, status, sample, scope);

  const approval = Promise.withResolvers<ConfigurePreview>();
  const facts = { invalid: 0, reviewed: 0, declined: 0, invalidated: 0, approved: 0, refusedReasons: [] as string[] };
  let selected: ConfigurePreview | undefined;
  let version = 0; let ready = false; let busy = false; let approved = false; let disposed = false;
  const initialCalls = host.environment.authority.publicationCalls();
  const initialResources = host.environment.acquired().join();

  function controls(): void {
    inspect.disabled = !ready || busy || approved || disposed;
    title.disabled = !ready || approved || disposed;
    confirm.disabled = selected === undefined || approved || disposed;
    decline.disabled = confirm.disabled;
  }
  function display(state: string, message: string): void {
    panel.dataset["state"] = state; status.textContent = message; controls();
  }
  function clearReview(): void {
    selected = undefined; sample.textContent = ""; scope.textContent = "";
  }
  function inert(): void {
    requireFact(host.environment.authority.publicationCalls() === initialCalls
      && host.environment.acquired().join() === initialResources
      && host.environment.authority.read().head.generationId === "A", "c.ui-review-no-effect-before-approval");
  }
  function refusal(result: ConfigureRefusal): void {
    facts.invalid += 1; facts.refusedReasons.push(result.reason); inert();
    display("invalid", result.remediation ?? result.reason);
  }
  async function review(): Promise<void> {
    const requested = ++version; busy = true; clearReview(); display("checking", "Checking changes");
    try {
      const edited = host.configure.edit({ source: JSON.stringify({ version: 1, titlePrefix: title.value, bodyPrefix: "→ " }),
        intent: "Change only the reviewed summary presentation" });
      if ("status" in edited) { refusal(edited); return; }
      const checked = host.configure.check();
      if (checked.status === "refused") { refusal(checked); return; }
      const preview = await host.configure.preview(checked);
      if (requested !== version || disposed) { return; }
      if (preview.status === "refused") { refusal(preview); return; }
      inert();
      requireFact(preview.impact.domains.length === 1 && preview.impact.domains[0] === host.environment.authority.read().domainId,
        "c.ui-review-exact-region");
      const current = host.environment.deliveries().findLast(value => value.generation === "A");
      requireFact(current !== undefined, "c.ui-review-actual-current-output");
      sample.textContent = "Current output:\n" + current.content + "\nCandidate sample:\n" + preview.sample.title + "\n" + preview.sample.body;
      scope.textContent = "Changes: summary action. Keep: document draft, selection and unrelated action.";
      selected = preview; facts.reviewed += 1; display("ready", "Review changes before applying. Use Apply or Ctrl+Enter in the draft.");
    } finally { busy = false; controls(); }
  }
  const onReview = () => {
    if (ready && !busy && !approved && !disposed) { void review().catch((cause: unknown) => { approval.reject(cause); }); }
  };
  const onEdit = () => {
    if (!ready || approved || disposed) { return; }
    if (selected !== undefined) { facts.invalidated += 1; }
    version += 1; clearReview(); display("edited", "Preview the edited changes");
  };
  const onDecline = () => {
    if (selected === undefined || approved || disposed) { return; }
    version += 1; clearReview(); facts.declined += 1;
    try { inert(); display("declined", "Changes declined; current view kept"); }
    catch (cause) { approval.reject(cause); }
  };
  const onConfirm = () => {
    if (selected === undefined || approved || disposed) { return; }
    const original = selected; selected = undefined; approved = true; facts.approved += 1;
    try { inert(); display("applying", "Applying reviewed changes"); approval.resolve(original); }
    catch (cause) { approval.reject(cause); }
  };
  const onShortcut = (event: KeyboardEvent) => {
    if (ready && !disposed && event.ctrlKey && event.key === "Enter" && !event.isComposing) {
      event.preventDefault(); onConfirm();
    }
  };
  title.addEventListener("input", onEdit); inspect.addEventListener("click", onReview);
  decline.addEventListener("click", onDecline); confirm.addEventListener("click", onConfirm);
  draft.addEventListener("keydown", onShortcut);
  display("idle", "Preparing current view");
  return { panel, approval: approval.promise,
    begin: () => { ready = true; display("idle", "Preview changes before applying"); },
    published: () => { display("applied", "Reviewed changes applied"); },
    inspect: () => ({ ...facts, refusedReasons: [...facts.refusedReasons], status: status.textContent }),
    dispose: () => {
      disposed = true; version += 1; clearReview(); controls();
      title.removeEventListener("input", onEdit); inspect.removeEventListener("click", onReview);
      decline.removeEventListener("click", onDecline); confirm.removeEventListener("click", onConfirm);
      draft.removeEventListener("keydown", onShortcut);
    } };
}
