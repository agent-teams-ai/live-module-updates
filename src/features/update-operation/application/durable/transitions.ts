import type { PublicationReceipt, PublicationRequest, PublicationResult } from "../models.ts";
import type { OriginalLookup } from "./contract.ts";
import {
  basis, charge, increment, intentRevision, interruptReservations, originalFor, reservedBytes, sameRequest, utf8ByteLength, type DomainState,
} from "./state.ts";

function assertOwner(state: DomainState, owner: string, epoch: string): void {
  if (state.owner !== owner || state.epoch !== epoch || state.released) { throw new Error("The durable authority owner is fenced"); }
}

function revision(state: DomainState): void { state.revision = increment(state.revision); }

export function lookupOriginal(state: DomainState, attemptId: string): OriginalLookup {
  const original = state.originals.find(value => value.request.attemptId === attemptId);
  return original === undefined ? { status: "unknown" } : {
    status: "known", request: original.request, disposition: original.disposition,
    ...(original.receipt === undefined ? {} : { receipt: original.receipt }),
  };
}

function compactForReservation(state: DomainState, request: PublicationRequest, allocation: number): void {
  if (state.schemaVersion !== 2) { return; }
  if (intentRevision(state, request) !== state.revision) { throw new Error("The original update intent is stale or invalid"); }
    if (state.originals.some(value => value.disposition === "reserved")) { throw new Error("Reconcile the previous original before admitting another update"); }
    // Keep the newest receipts within the same count/byte budget. Revision
    // equality still refuses an old token after its terminal row is reclaimed.
    if (allocation <= state.history.maxBytes) {
      while (state.originals.length > 0 && (state.originals.length >= state.history.maxAttempts
        || reservedBytes(state) + allocation > state.history.maxBytes)) { state.originals.shift(); }
    }
}

/** Apply only inside the native owner's atomic transaction, before any candidate preparation. */
export function reserveOriginal(state: DomainState, domain: string, owner: string, epoch: string, request: PublicationRequest): void {
  assertOwner(state, owner, epoch);
  const original = originalFor(state, request);
  if (original) {
    if (!sameRequest(original.request, request) || original.epoch !== epoch || original.disposition !== "reserved") {
      throw new Error("The original attempt cannot prepare again");
    }
    return;
  }
  if (!state.enabled || request.domainId !== domain || request.basis !== basis(state)
    || JSON.stringify(request.expectedHead) !== JSON.stringify(state.head)) { throw new Error("Preparation basis is no longer current"); }
  if (request.candidate.generationId === state.initial.generationId
    || state.originals.some(value => value.request.candidate.generationId === request.candidate.generationId)) {
    throw new Error("The candidate generation identity was already used");
  }
  const allocation = charge(request);
  compactForReservation(state, request, allocation);
  if (state.originals.length >= state.history.maxAttempts || reservedBytes(state) + allocation > state.history.maxBytes) {
    throw new Error(state.schemaVersion === 1 ? "The durable lifetime history capacity is exhausted" : "The durable recent history capacity is exhausted");
  }
  state.originals.push({ request, epoch, charge: allocation, disposition: "reserved" }); revision(state);
}

/** Head and immutable original receipt are changed together in the native transaction. */
export function publishOriginal(state: DomainState, owner: string, epoch: string, request: PublicationRequest): PublicationResult {
  const original = originalFor(state, request);
  if (original && !sameRequest(original.request, request)) { return { status: "refused", request, reason: "attempt-payload-mismatch" }; }
  if (original?.receipt) { return original.receipt; }
  if (state.owner !== owner || state.epoch !== epoch || state.released || original?.disposition === "interrupted") {
    return { status: "refused", request, reason: "owner-fenced" };
  }
  // A missing reservation is not proof that another in-flight reservation cannot appear.
  if (!original) { return { status: "unknown" }; }
  const reason = !state.enabled ? "disabled" : request.basis !== basis(state) ? "stale-basis"
    : request.expectedHead.generationId !== state.head.generationId || request.expectedHead.revision !== state.head.revision ? "stale-head" : undefined;
  const previousHead = { ...state.head };
  const next = { generationId: request.candidate.generationId, revision: increment(state.head.revision) };
  const receipt: PublicationReceipt = reason === undefined
    ? { status: "committed", request: original.request, previousHead, head: next }
    : { status: "rejected", request: original.request, previousHead, reason };
  original.receipt = receipt; original.disposition = "completed";
  if (receipt.status === "committed") { state.candidate = request.candidate; state.head = next; }
  if (utf8ByteLength(JSON.stringify(original)) > original.charge) { throw new Error("Reserved terminal receipt capacity was insufficient"); }
  revision(state); return receipt;
}

export function changeControl(state: DomainState, owner: string, epoch: string, enabled?: boolean): void {
  assertOwner(state, owner, epoch);
  if (enabled !== undefined) { state.enabled = enabled; }
  state.basisRevision = increment(state.basisRevision); revision(state);
}

export function fenceOwner(state: DomainState, owner: string, epoch: string): void {
  assertOwner(state, owner, epoch); interruptReservations(state);
  state.epoch = increment(state.epoch); revision(state);
}

export function releaseOwner(state: DomainState, owner: string, epoch: string): void {
  if (state.owner === owner && state.epoch === epoch && state.released) { return; }
  assertOwner(state, owner, epoch); interruptReservations(state); state.released = true; revision(state);
}
