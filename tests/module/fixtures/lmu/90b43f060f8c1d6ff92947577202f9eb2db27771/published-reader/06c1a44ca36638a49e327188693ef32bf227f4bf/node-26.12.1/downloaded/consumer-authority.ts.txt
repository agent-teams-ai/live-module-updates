import type {
  CandidateDescription, Head, PublicationReceipt, PublicationRequest, PublicationResult, UpdateAuthority,
} from "../../src/index.ts";

export function consumerCandidate(generationId: string, revision = "1"): CandidateDescription {
  return { generationId, closureId: "multiply/" + generationId,
    contract: { id: "multiply", revision }, profile: "cooperative-operation-v1" };
}

function copyRequest(value: PublicationRequest): PublicationRequest {
  return Object.freeze({ ...value, expectedHead: Object.freeze({ ...value.expectedHead }),
    candidate: Object.freeze({ ...value.candidate, contract: Object.freeze({ ...value.candidate.contract }) }) });
}

function key(value: PublicationRequest): string {
  return JSON.stringify([value.domainId, value.attemptId, value.expectedHead.generationId,
    value.expectedHead.revision, value.basis, value.candidate.generationId, value.candidate.closureId,
    value.candidate.contract.id, value.candidate.contract.revision, value.candidate.profile]);
}

/** One finite in-process TEST owner. This is neither durable storage nor a second LMU runtime. */
export function createConsumerAuthority(domainId: string, initialGeneration = "A", receiptLimit = 16) {
  let head: Head = Object.freeze({ generationId: initialGeneration, revision: "head/0" });
  let basis = 0;
  let serial = 0;
  let closed = false;
  let held = false;
  let loseReply = false;
  const history = new Map<string, PublicationReceipt>();
  const pending = new Map<string, PublicationRequest>();
  const generations = new Set([initialGeneration]);
  function assertOpen(): void { if (closed) { throw new Error("consumer authority is closed"); } }
  function commit(request: PublicationRequest): PublicationReceipt {
    const reason = request.domainId !== domainId ? "wrong-domain"
      : request.expectedHead.generationId !== head.generationId || request.expectedHead.revision !== head.revision ? "stale-head"
        : request.basis !== String(basis) ? "stale-basis"
          : generations.has(request.candidate.generationId) ? "generation-reused" : undefined;
    const previousHead = head;
    const next = Object.freeze({ generationId: request.candidate.generationId, revision: "head/" + String(serial + 1) });
    const receipt: PublicationReceipt = reason === undefined
      ? Object.freeze({ status: "committed", request, previousHead, head: next })
      : Object.freeze({ status: "rejected", request, previousHead, reason });
    // No await or candidate callback between validation, routing replacement and original receipt.
    if (receipt.status === "committed") { head = next; serial += 1; generations.add(next.generationId); }
    history.set(request.attemptId, receipt);
    pending.delete(request.attemptId);
    return receipt;
  }
  const authority: UpdateAuthority = {
    read: () => { assertOpen(); return { domainId, head: { ...head }, basis: String(basis) }; },
    publish: (input): PublicationResult => {
      assertOpen();
      const request = copyRequest(input);
      const previous = history.get(request.attemptId);
      if (previous !== undefined) {
        return key(previous.request) === key(request) ? previous
          : { status: "refused", request, reason: "attempt-payload-mismatch" };
      }
      const waiting = pending.get(request.attemptId);
      if (waiting !== undefined) {
        return key(waiting) === key(request) ? { status: "unknown" }
          : { status: "refused", request, reason: "attempt-payload-mismatch" };
      }
      if (history.size + pending.size >= receiptLimit) { return { status: "refused", request, reason: "receipt-capacity" }; }
      if (held) { pending.set(request.attemptId, request); return { status: "unknown" }; }
      const receipt = commit(request);
      if (loseReply) { loseReply = false; return { status: "unknown" }; }
      return receipt;
    },
    lookup: request => {
      assertOpen();
      const receipt = history.get(request.attemptId);
      return receipt !== undefined && key(receipt.request) === key(request)
        ? { status: "known", receipt } : { status: "unknown" };
    },
  };
  function releasePublication(): void {
    assertOpen(); held = false;
    for (const request of pending.values()) { commit(request); }
  }
  return {
    authority,
    observeHead: () => { assertOpen(); return { ...head }; },
    invalidateBasis: () => { assertOpen(); basis += 1; },
    holdPublication: () => { assertOpen(); held = true; },
    loseAcknowledgement: () => { assertOpen(); loseReply = true; },
    releasePublication,
    dispose: () => { if (!closed) { releasePublication(); closed = true; } },
  };
}
