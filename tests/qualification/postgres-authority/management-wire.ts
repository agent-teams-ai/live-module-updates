import assert from "node:assert/strict";
import { parseManagement, type ManagementRequest } from "./installed-contract.ts";
import { parseUpdatePreview, type UpdatePreview } from "./management.ts";
import { identifier, record } from "./protocol.ts";

export type ManagementCall =
  | { readonly action: "view" | "invoke" | "retry-cleanup" }
  | { readonly action: "preview"; readonly attempt: string; readonly generation: string }
  | { readonly action: "apply"; readonly preview: UpdatePreview }
  | { readonly action: "manage"; readonly request: ManagementRequest & { readonly action: "disable" | "remove" } }
  | { readonly action: "receipt"; readonly attempt: string }
  | { readonly action: "reconcile"; readonly attempt?: string };

export function parseManagementCall(input: unknown): ManagementCall {
  const row = record(input); const action = row["action"];
  const exact = (keys: readonly string[]) => { assert.deepEqual(Object.keys(row).toSorted(), keys.toSorted()); };
  if (action === "view" || action === "invoke" || action === "retry-cleanup") { exact(["action"]); return { action }; }
  if (action === "preview") { exact(["action", "attempt", "generation"]); return { action, attempt: identifier(row["attempt"]), generation: identifier(row["generation"]) }; }
  if (action === "apply") { exact(["action", "preview"]); return { action, preview: parseUpdatePreview(row["preview"]) }; }
  if (action === "manage") {
    exact(["action", "request"]); const request = parseManagement(row["request"]);
    assert.ok(request.action === "disable" || request.action === "remove", "this receiver owns disable/remove only"); return { action, request };
  }
  if (action === "receipt") { exact(["action", "attempt"]); return { action, attempt: identifier(row["attempt"]) }; }
  assert.equal(action, "reconcile"); const attempt = row["attempt"];
  exact(attempt === undefined ? ["action"] : ["action", "attempt"]);
  return { action: "reconcile", ...(attempt === undefined ? {} : { attempt: identifier(attempt) }) };
}
export function managementLane(call: ManagementCall): "read" | "update" | "safety" {
  if (call.action === "apply") { return "update"; }
  return call.action === "manage" || call.action === "reconcile" || call.action === "retry-cleanup" ? "safety" : "read";
}

export interface ManagementEndpoint { readonly path: string; readonly credential: string }
export function parseManagementEndpoint(value: unknown): ManagementEndpoint {
  const row = record(value); assert.deepEqual(Object.keys(row).toSorted(), ["credential", "path"]);
  const path = row["path"]; const credential = row["credential"];
  assert.ok(typeof path === "string" && path.startsWith("/") && Buffer.byteLength(path) <= 100);
  assert.ok(typeof credential === "string" && /^[a-f0-9]{64}$/u.test(credential)); return { path, credential };
}
