import assert from "node:assert/strict";
import test from "node:test";
import { matchPointContributions } from "@extension-foundation/core";
import { installedDocumentContract, installedDocumentPoint } from "../qualification/postgres-authority/artifact-generation.ts";
import { parseDescription } from "../qualification/postgres-authority/installed-contract.ts";

const entry = { schemaVersion: 2, id: "document.view", extensionPoint: installedDocumentPoint,
  contract: { id: installedDocumentContract.contract, revision: 1 }, operation: "add", required: true,
  payload: { capability: "read-document", asset: "note.txt" } };

void test("installed document metadata rejects the whole batch before payload callbacks", () => {
  let calls = 0;
  const point = { ...installedDocumentPoint, contracts: [{ id: installedDocumentContract.contract, revision: 1,
    operation: "add" as const, validate: (value: unknown): value is { readonly asset: string } => {
      calls += 1; return typeof value === "object" && value !== null && "asset" in value && value.asset === "note.txt";
    } }] };
  for (const [changed, reason] of [
    [{ ...entry, extensionPoint: { id: "foreign/views", revision: 1 } }, "unknown-required-point"],
    [{ ...entry, extensionPoint: { ...installedDocumentPoint, revision: 2 } }, "unsupported-required-point-revision"],
    [{ ...entry, contract: { ...entry.contract, revision: 2 } }, "unsupported-required-revision"],
    [{ ...entry, operation: "replace", required: false }, "unsupported-point-operation"],
    [{ id: entry.id, contract: entry.contract.id, revision: 1, required: true, payload: entry.payload }, "invalid-contribution-carrier"],
  ] as const) {
    const result = matchPointContributions([entry, { ...changed, id: "document.rejected" }], [point]);
    assert.equal(result.ok, false);
    assert.equal(result.reason, reason);
    assert.equal("selected" in result, false);
    assert.equal(calls, 0);
  }
  const result = matchPointContributions([entry, { ...entry, id: "document.optional-theme", required: false,
    contract: { id: "author/optional-theme", revision: 1 }, payload: { theme: "quiet" } }], [point]);
  assert.ok(result.ok); assert.equal(calls, 1);
  assert.deepEqual(result.omitted, [{ id: "document.optional-theme", extensionPoint: installedDocumentPoint,
    contract: { id: "author/optional-theme", revision: 1 }, operation: "add", reason: "unknown-contract" }]);
  for (const revision of [2147483648, Number.MAX_SAFE_INTEGER]) {
    const high = matchPointContributions([entry, { ...entry, id: "document.optional-high", required: false,
      extensionPoint: { ...installedDocumentPoint, revision } }], [point]);
    assert.ok(high.ok);
    assert.equal(high.selected.length, 1);
    const omission = high.omitted[0]; assert.ok(omission !== undefined);
    assert.equal(omission.extensionPoint.revision, revision);
    assert.equal(omission.reason, "unsupported-point-revision");
  }
});

void test("installed descriptions preserve modern omission coordinates and reject flat or malformed receipts", () => {
  const digest = "sha256:" + "a".repeat(64);
  const omitted = { id: "document.optional-theme", extensionPoint: installedDocumentPoint,
    contract: { id: "author/optional-theme", revision: 1 }, operation: "add", reason: "unknown-contract" };
  const description = { facts: { repository: "registry.example/document", digest, publisher: "publisher/test", publisherKeyDigest: digest,
    ...installedDocumentContract, entry: "entry.mjs", files: [{ path: "entry.mjs", digest, size: 1, kind: "module" },
      { path: "note.txt", digest, size: 1, kind: "asset" }], signatureProfile: "cosign-direct-key", executableProfile: "self-contained-esm-v1" },
    contributionId: "document.view", capability: "read-document", asset: { path: "note.txt", digest, size: 1 }, omitted: [omitted] };
  assert.deepEqual(parseDescription(description).omitted, [omitted]);
  for (const revision of [2147483648, Number.MAX_SAFE_INTEGER]) {
    const highPoint = { ...omitted, extensionPoint: { ...installedDocumentPoint, revision }, reason: "unsupported-point-revision" };
    const highContract = { ...omitted, contract: { ...omitted.contract, revision }, reason: "unsupported-revision" };
    assert.deepEqual(parseDescription({ ...description, omitted: [highPoint, highContract] }).omitted, [highPoint, highContract]);
  }
  for (const invalid of [
    { id: omitted.id, contract: omitted.contract.id, revision: 1, reason: omitted.reason },
    { ...omitted, extensionPoint: { ...installedDocumentPoint, revision: 0 } },
    { ...omitted, contract: { ...omitted.contract, extra: true } },
    { ...omitted, extensionPoint: { ...installedDocumentPoint, revision: Number.MAX_SAFE_INTEGER + 1 } },
    { ...omitted, operation: "execute" }, { ...omitted, payload: {} },
  ]) { assert.throws(() => parseDescription({ ...description, omitted: [invalid] })); }
});
