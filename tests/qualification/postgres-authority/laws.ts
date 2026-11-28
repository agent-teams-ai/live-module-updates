import assert from "node:assert/strict";
import { authorityContractCases } from "../../../src/testing.ts";
import type { PublicationRequest, PublicationResult, UpdateAuthority } from "../../../src/index.ts";
import { PostgresAuthority } from "./authority.ts";
import { candidate, parseRequest, type Emit, type HostConfig } from "./protocol.ts";

/** Existing public laws execute in the actual flock-owned Host, never a parent mirror. */
export async function runLaws(config: HostConfig, emit: Emit): Promise<void> {
  emit({ type: "ready", pid: process.pid, mode: "laws" });
  const selected = authorityContractCases(async name => {
    assert.equal(name, config.law);
    const adapter = await PostgresAuthority.acquire(config.connection, config.domain, emit);
    const publish = async (input: PublicationRequest): Promise<PublicationResult> => {
      let original: PublicationRequest;
      try { original = parseRequest(input); }
      catch { return { status: "refused", request: input, reason: "invalid-reference-request" }; }
      const admitted = await adapter.accept(original);
      if (admitted["status"] === "unknown") { return { status: "unknown" }; }
      if (admitted["status"] === "refused") {
        // Contention can clear later; it cannot promise a permanent refusal of
        // this exact publication. Stale basis/generation and changed replay are terminal.
        return admitted["reason"] === "pending-intent" ? { status: "unknown" }
          : { status: "refused", request: input, reason: String(admitted["reason"]) };
      }
      if (admitted["status"] === "accepted") { await adapter.prepare(original); }
      return await adapter.publish(original);
    };
    const authority: UpdateAuthority = { read: adapter.read, publish, lookup: adapter.lookup };
    return { authority, candidate: candidate("B"), successor: candidate("C"),
      observeHead: () => adapter.observeHead(), invalidateBasis: () => { adapter.invalidateBasis(); },
      holdPublication: () => { adapter.holdPublication(); }, loseAcknowledgement: () => { adapter.loseAcknowledgement(); },
      releasePublication: () => adapter.releasePublication(), dispose: async () => {
        const result = await adapter.close();
        if (!result.complete) { throw new Error("law teardown retains uncertain PostgreSQL work"); }
      } };
  }).find(law => law.name === config.law);
  assert.ok(selected, "one exact existing public law is required per owned domain");
  await selected.run(); emit({ type: "law", name: selected.name, outcome: "passed" });
  emit({ type: "laws-complete", count: 1 });
}
