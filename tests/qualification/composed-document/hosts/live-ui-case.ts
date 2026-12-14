import type { DocumentReply } from "@fixture/composed-document";
import type { InvocationOutcome } from "live-module-updates";
import { createBrowserEnvironment } from "./browser-environment.js";
import { requireFact, throwFailures, type ArtifactInputs } from "./environment.js";
import { baseline, summary } from "./live-cases.js";
import { createComposedRuntime, type ComposedRuntime } from "./runtime-host.js";

const barrier = "live-ui-original-summary";

/** Private browser presentation owner. The stable draft and shell do not belong to a generation. */
function createSurface(host: ComposedRuntime) {
  const shell = document.createElement("section");
  shell.id = "live-ui-shell";
  const draft = document.createElement("textarea");
  draft.id = "live-ui-draft"; draft.setAttribute("aria-label", "Document draft");
  const sibling = document.createElement("button");
  sibling.id = "live-ui-sibling"; sibling.type = "button"; sibling.textContent = "Unrelated action";
  const region = document.createElement("div");
  const status = document.createElement("output");
  status.setAttribute("aria-live", "polite");
  shell.append(draft, sibling, region, status);
  document.body.append(shell);

  let draftValue = ""; let inputEvents = 0; let siblingCalls = 0; let revision = 0;
  const apply = Promise.withResolvers<void>();
  const siblingSecond = Promise.withResolvers<void>();
  const onInput = () => { draftValue = draft.value; inputEvents += 1; };
  const onSibling = () => { siblingCalls += 1; if (siblingCalls === 2) { siblingSecond.resolve(); } };
  const onApply = () => { apply.resolve(); };
  draft.addEventListener("input", onInput);
  sibling.addEventListener("click", onSibling);
  shell.addEventListener("live-ui-apply", onApply);

  function createView(label: string, viewRevision: number) {
    const button = document.createElement("button");
    button.id = "live-ui-action"; button.type = "button"; button.textContent = "Summarize " + label;
    let calls = 0;
    const result = Promise.withResolvers<InvocationOutcome<DocumentReply>>();
    const listener = () => {
      calls += 1;
      if (calls !== 1) { return; }
      status.textContent = label + ":pending";
      result.resolve(host.document.invoke({ kind: "summary" }).then(reply => {
        // A completion belongs to its admitted presentation, not the latest view.
        if (revision === viewRevision) {
          status.textContent = label + ":" + (reply.status === "returned" && reply.value.kind === "summary"
            ? reply.value.result.status : reply.status);
        }
        return reply;
      }));
    };
    button.addEventListener("click", listener);
    return { button, result: result.promise, calls: () => calls, detach: () => { button.removeEventListener("click", listener); } };
  }
  let current: ReturnType<typeof createView> | undefined;
  function mount(label: string) {
    current?.detach();
    revision += 1;
    current = createView(label, revision);
    region.replaceChildren(current.button);
    return current;
  }
  function dispose(): void {
    revision += 1; current?.detach(); current = undefined;
    draft.removeEventListener("input", onInput);
    sibling.removeEventListener("click", onSibling);
    shell.removeEventListener("live-ui-apply", onApply);
    shell.remove();
  }
  return { shell, draft, sibling, region, status, mount, dispose, apply: apply.promise,
    siblingSecond: siblingSecond.promise, siblingCalls: () => siblingCalls,
    readDraft: () => ({ value: draft.value, ownedValue: draftValue, inputEvents, focused: document.activeElement === draft,
      start: draft.selectionStart, end: draft.selectionEnd, direction: draft.selectionDirection }) };
}
type Surface = ReturnType<typeof createSurface>;

async function replacePresentation(host: ComposedRuntime) {
  const edit = host.configure.edit({ source: JSON.stringify({ version: 1, titlePrefix: "Memo r", bodyPrefix: "→ " }),
    intent: "Change only the reviewed summary presentation" });
  requireFact(!("status" in edit), "c.ui-edit");
  const checked = host.configure.check();
  requireFact(checked.status === "checked", "c.ui-check");
  const preview = await host.configure.preview(checked);
  requireFact(preview.status === "ready" && preview.sample.title === "Memo r0", "c.ui-reviewed-preview");
  const applied = host.configure.apply(preview);
  requireFact(applied.status === "started", "c.ui-apply");
  requireFact((await applied.handle.firstPublication).status === "committed", "c.ui-publication");
  return { generation: checked.candidate.generationId, update: applied.handle };
}

function checkRetainedInteraction(surface: Surface, before: ReturnType<Surface["readDraft"]>): void {
  requireFact(before.value === "draft from keyboard" && before.ownedValue === before.value && before.inputEvents > 0
    && before.focused && before.start === 0 && before.end === 5, "c.ui-real-input-focus-selection");
  requireFact(JSON.stringify(surface.readDraft()) === JSON.stringify(before)
    && document.querySelector("#live-ui-draft") === surface.draft
    && document.querySelector("#live-ui-sibling") === surface.sibling
    && document.querySelector("#live-ui-shell") === surface.shell && surface.siblingCalls() === 1,
  "c.ui-retained-interaction");
}

async function observeSuccessor(host: ComposedRuntime, surface: Surface,
  successor: ReturnType<Surface["mount"]>, generation: string) {
  const fresh = await successor.result;
  requireFact(fresh.status === "returned" && fresh.generationId === generation && fresh.value.kind === "summary"
    && fresh.value.result.status === "published" && surface.status.textContent === "B:published", "c.ui-useful-successor");
  const delivery = host.environment.deliveries().findLast(value => value.generation === generation);
  requireFact(delivery?.content === "Memo r0\n→ seed", "c.ui-native-successor-output");
  return { fresh, delivery };
}

function checkOriginalResult(host: ComposedRuntime, surface: Surface, old: InvocationOutcome<DocumentReply>,
  before: ReturnType<Surface["readDraft"]>): void {
  requireFact(old.status === "returned" && old.generationId === "A" && old.value.kind === "summary"
    && old.value.result.status === "rejected" && old.value.result.reason === "closed", "c.ui-original-effect-refused");
  requireFact(surface.status.textContent === "B:published" && surface.readDraft().value === before.value
    && surface.siblingCalls() === 2 && host.environment.deliveries().length === 2, "c.ui-stale-completion-inert");
}

async function exercise(host: ComposedRuntime, surface: Surface) {
  await baseline(host); await summary(host, "A", "Document r0\nseed");
  host.environment.holdDelivery("A", barrier);
  const original = surface.mount("A");
  surface.shell.dataset["stage"] = "ready";
  await Promise.race([host.environment.entered(barrier), original.result.then(reply => {
    throw new Error("c.ui-original-not-held", { cause: reply });
  })]);
  surface.shell.dataset["stage"] = "held";
  await surface.apply;
  const before = surface.readDraft();
  checkRetainedInteraction(surface, before);
  const { generation, update } = await replacePresentation(host);
  const successor = surface.mount("B");
  checkRetainedInteraction(surface, before);
  original.button.click();
  requireFact(!original.button.isConnected && original.calls() === 1 && successor.button.isConnected
    && await host.environment.probeAlive("A") && host.environment.releases("A") === 0, "c.ui-exact-old-listener-and-retained-work");
  surface.shell.dataset["stage"] = "updated";
  const { fresh, delivery } = await observeSuccessor(host, surface, successor, generation);
  surface.shell.dataset["stage"] = "fresh";
  await surface.siblingSecond;
  host.environment.resume(barrier);
  const old = await original.result;
  checkOriginalResult(host, surface, old, before);
  requireFact((await update.completion).publication.status === "committed"
    && !await host.environment.probeAlive("A") && host.environment.releases("A") === 1
    && await host.environment.probeAlive(generation), "c.ui-original-native-retirement");
  const after = surface.readDraft();
  surface.dispose(); successor.button.click();
  requireFact(successor.calls() === 1 && !surface.shell.isConnected && !successor.button.isConnected, "c.ui-final-listener-teardown");
  return { before, after, generation, original: old, successor: fresh, delivery, siblingCalls: surface.siblingCalls(),
    originalReleases: host.environment.releases("A"), currentStatus: surface.status.textContent };
}

export async function runLiveUiCase(artifacts: ArtifactInputs) {
  const environment = createBrowserEnvironment({ domain: "composed/live-ui" });
  const host = createComposedRuntime(environment, { artifacts });
  const failures: unknown[] = [];
  let surface: Surface | undefined;
  let observation: Awaited<ReturnType<typeof exercise>> | undefined;
  try {
    await host.construct();
    surface = createSurface(host);
    observation = await exercise(host, surface);
  } catch (cause) { failures.push(cause); }
  try { surface?.dispose(); } catch (cause) { failures.push(cause); }
  try {
    await host.dispose();
    if (observation !== undefined) {
      requireFact(!await environment.probeAlive(observation.generation)
        && environment.releases(observation.generation) === 1 && environment.foreignIntact(), "c.ui-successor-native-teardown");
    }
  } catch (cause) { failures.push(cause); }
  try { environment.dispose(); } catch (cause) { failures.push(cause); }
  throwFailures(failures, "live UI scenario and native disposal failed");
  requireFact(observation !== undefined, "c.ui-observation");
  return [{ name: "live-ui-retained-interaction", outcome: "passed", result: { ...observation, successorReleasedOnce: true } }];
}
