import type { FormatPort } from "@fixture/portable-document";
import type { CandidateDescription, CompatibilityResult, StartUpdateResult } from "live-module-updates";
import type { HostImpact, HostImpactResult } from "./runtime-host.js";

export interface ConfigureValue {
  readonly version: 1;
  readonly titlePrefix: string;
  readonly bodyPrefix: string;
}
export interface ConfigureOrigin {
  readonly implementation: string;
  readonly contract: "fixture/format";
  readonly revision: 1;
}
export interface ConfigureDraft {
  readonly revision: number;
  readonly source: string;
  readonly intent: string;
  readonly origin: ConfigureOrigin;
}
export interface ConfigureChecked {
  readonly status: "checked";
  readonly draft: ConfigureDraft;
  readonly config: ConfigureValue;
  readonly candidate: CandidateDescription;
  readonly schema: string;
}
export interface ConfigurePreview {
  readonly status: "ready";
  readonly checked: ConfigureChecked;
  readonly impact: HostImpact;
  readonly sample: { readonly revision: 0; readonly text: "Preview text"; readonly title: string; readonly body: string };
}
export interface ConfigureRefusal {
  readonly status: "refused";
  readonly reason: string;
  readonly field?: string;
  readonly remediation?: string;
}
interface ConfigurePorts {
  readonly origin: ConfigureOrigin;
  readonly schema: () => string;
  readonly compatible: (candidate?: CandidateDescription) => CompatibilityResult;
  readonly register: (config: ConfigureValue) => CandidateDescription | undefined;
  readonly preview: (generation: string) => Promise<HostImpactResult>;
  readonly apply: (impact: HostImpact) => StartUpdateResult | ConfigureRefusal;
}
const refused = (reason: string, diagnostic?: { readonly field: string; readonly remediation: string }): ConfigureRefusal =>
  ({ status: "refused", reason, ...diagnostic });
const bytes = (value: string): number => new TextEncoder().encode(value).byteLength;

function parse(source: string): ConfigureValue | ConfigureRefusal {
  let value: unknown;
  try { value = JSON.parse(source); }
  catch { return refused("invalid-configure-json", { field: "source", remediation: "Repair JSON syntax and check this draft again." }); }
  if (typeof value !== "object" || value === null || Array.isArray(value)
    || Object.keys(value).toSorted().join(",") !== "bodyPrefix,titlePrefix,version") {
    return refused("invalid-configure-shape", { field: "source", remediation: "Use exactly version, titlePrefix and bodyPrefix in a JSON object." });
  }
  if (!("version" in value) || value.version !== 1) {
    return refused("invalid-configure-shape", { field: "version", remediation: "Set version to 1; other revisions are unsupported." });
  }
  if (!("titlePrefix" in value) || typeof value.titlePrefix !== "string") {
    return refused("invalid-configure-shape", { field: "titlePrefix", remediation: "Supply a string for titlePrefix." });
  }
  if (!("bodyPrefix" in value) || typeof value.bodyPrefix !== "string") {
    return refused("invalid-configure-shape", { field: "bodyPrefix", remediation: "Supply a string for bodyPrefix." });
  }
  const config: ConfigureValue = Object.freeze({ version: 1, titlePrefix: value.titlePrefix, bodyPrefix: value.bodyPrefix });
  for (const field of ["titlePrefix", "bodyPrefix"] as const) {
    if (bytes(config[field]) > 128) {
      return refused("configure-prefix-over-limit", { field, remediation: "Shorten this prefix to at most 128 UTF-8 bytes." });
    }
  }
  return config;
}

/** Known trusted code; illustrative preview and actual generation use these functions. */
export function createConfiguredFormat(config: ConfigureValue): FormatPort {
  return { title: revision => config.titlePrefix + String(revision), body: text => config.bodyPrefix + text };
}

/** Session-only author interaction; canonical authority and original operations remain elsewhere. */
export function createConfigureAuthoring(ports: ConfigurePorts) {
  const origin = Object.freeze({ ...ports.origin });
  let revision = 0;
  let previewRevision = 0;
  let draft: ConfigureDraft | undefined;
  let checked: ConfigureChecked | undefined;
  let preview: ConfigurePreview | undefined;
  function invalidate(): void { checked = undefined; preview = undefined; previewRevision += 1; }
  function current(candidate?: CandidateDescription): ConfigureRefusal | undefined {
    const compatibility = ports.compatible(candidate);
    if (compatibility.status === "refused") { invalidate(); return refused(compatibility.reason); }
    if (checked !== undefined && checked.schema !== ports.schema()) { invalidate(); return refused("configure-base-changed"); }
    return undefined;
  }
  function edit(input: { readonly source: string; readonly intent: string }): ConfigureDraft | ConfigureRefusal {
    if (bytes(input.source) > 4096) {
      return refused("configure-draft-over-limit", { field: "source", remediation: "Shorten source to at most 4096 UTF-8 bytes, then edit again." });
    }
    if (bytes(input.intent) > 1024) {
      return refused("configure-draft-over-limit", { field: "intent", remediation: "Shorten intent to at most 1024 UTF-8 bytes, then edit again." });
    }
    if (revision === Number.MAX_SAFE_INTEGER) { return refused("configure-revision-exhausted"); }
    revision += 1; invalidate();
    draft = Object.freeze({ revision, source: input.source, intent: input.intent, origin });
    return draft;
  }
  function check(): ConfigureChecked | ConfigureRefusal {
    if (draft === undefined) { return refused("configure-draft-required"); }
    const unavailable = current(checked?.candidate); if (unavailable !== undefined) { return unavailable; }
    if (checked !== undefined) { return checked; }
    const config = parse(draft.source); if ("status" in config) { return config; }
    const candidate = ports.register(config); if (candidate === undefined) { return refused("configure-binding-capacity"); }
    checked = Object.freeze({ status: "checked", draft, config, candidate, schema: ports.schema() });
    return checked;
  }
  async function review(input: ConfigureChecked): Promise<ConfigurePreview | ConfigureRefusal> {
    if (input !== checked || input.draft !== draft) { return refused("stale-configure-check"); }
    const unavailable = current(input.candidate); if (unavailable !== undefined) { return unavailable; }
    const requested = ++previewRevision; preview = undefined;
    const impact = await ports.preview(input.candidate.generationId);
    if (requested !== previewRevision || input !== checked || input.draft !== draft) { return refused("stale-configure-preview"); }
    const changed = current(input.candidate); if (changed !== undefined) { return changed; }
    if (impact.status === "refused") {
      return impact.reason === "generation-reused" ? refused(impact.reason, { field: "source",
        remediation: "Edit the retained source and intent, then check and preview a fresh candidate before applying. The same text is allowed." })
        : impact;
    }
    const format = createConfiguredFormat(input.config);
    const sample = Object.freeze({ revision: 0 as const, text: "Preview text" as const,
      title: format.title(0), body: format.body("Preview text") });
    preview = Object.freeze({ status: "ready", checked: input, impact, sample });
    return preview;
  }
  function apply(input: ConfigurePreview): StartUpdateResult | ConfigureRefusal {
    if (input !== preview || input.checked !== checked || input.checked.draft !== draft) { return refused("stale-configure-preview"); }
    const unavailable = current(input.checked.candidate); if (unavailable !== undefined) { return unavailable; }
    preview = undefined;
    return ports.apply(input.impact);
  }
  return { edit, check, preview: review, apply,
    inspect: () => Object.freeze({ draft, checked, preview }) };
}
