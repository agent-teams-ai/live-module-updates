# ADR-0004: bounded streams inside an admitted document invocation

Status: selected for the D/E1 reference increment, 2026-11-28. The owner
authorized implementation after the seven-round review and selected D7-1–4
in the [coordination plan](../plans/competitive-extension-implementation-plan.md).
This is a bounded successor reference profile; ADR-0001 and its original
finite-operation evidence remain unchanged. Source, native qualification,
managed admission and product support remain separate claims.

## Scope and implementation plan

Extend the existing packed composed-document reference with one useful local
document stream. An actual async generator reads document data and uses its
generation's existing native owner. One admitted LMU Promise owns iteration,
acknowledged delivery and original finalization. It does not return an iterator
or change the public LMU API. Node retains an exact file descriptor; Chromium
retains an exact DOM listener through their independently implemented Hosts.

1. Add a narrow reference command/result and ES-only producer, sink and
   cancellation contracts. The Host encodes document text into Uint8Array;
   its actual byteLength bounds input without platform types in the application.
2. Implement sequential scoped consumption with one pull and one acknowledged
   delivery, bounded input and one original finalization path. Composition
   connects the actual document generation and its retained nested invocation.
3. Extend the current native campaign with held update, backpressure,
   cancellation, failure, finalizer, shutdown, capacity and sibling scenarios.
   Reuse the actual archive installer and Node/Chromium owners.
4. Add installed-byte early-release and oversized-delivery controls. Require
   useful setup and the exact first intended oracle, then review the source and
   run the unchanged native and architecture gates.

Estimated increment: 0 public LMU production/API lines; 250–450 reference and
Host integration lines; 350–650 scenario/control lines; 80–140 documentation
lines. Reliability/confidence/complexity: 9/8/5 within this selected cooperative
profile. These are estimates, not line targets or measured availability.

## Selected contract and invariants

- One consumer, one outstanding pull, one acknowledged delivery. The next pull
  starts only after the previous consumer callback settles. Consumer stop is a
  typed partial outcome, not a successful complete export.
- Capture the original generator methods, producer cancellation and sink before
  iteration. Cancellation latches before notifying the producer. Recheck at
  initial admission, after subscription/opening and before every pull/delivery.
  An already-cancelled request does not open or call the producer.
- The selected source is a real cooperative async generator. Cancellation uses
  its out-of-band producer channel; `return()` is called only after the original
  outstanding pull settles. Ignored cancellation keeps work and the exact
  generation charged. No timeout or queued `return()` claims forced stop.
- A stream borrows the generation's existing native holder and acquires no
  separate resource. Its original generator finalization completes inside the
  admitted Promise. Join the original producer-owned finalization Promise as
  well as iterator return; a nonterminal return is never successful evidence.
  A held finalizer retains that Promise. A finalizer failure
  is reported separately from a producer/sink failure; generation cleanup debt
  remains with the existing Resources owner and explicit retry mechanism.
- Close the cancellation callback before attempting listener removal. Failed
  removal retains its own diagnostic without allowing a late event to call the
  retired producer. Preserve original producer, sink, finalizer and removal
  failures; a later cleanup exception must not replace the original failure.
- Finite fixture bounds are 32 UTF-8 bytes per chunk, 64 delivered bytes and four
  delivered chunks. Check the actual encoded size before each delivery; stop
  on the first excess. The source produces document slices lazily. Deliberate
  failure sources exercise larger values without changing these limits.
- Streams share the existing domain work budget (16 in the normal reference).
  Bound nested calls use that budget and preserve their original generation.
  Cancellation remains callable outside data admission. No second registry,
  scheduler, resource counter or coordinator is introduced.
- A newly published B can serve fresh useful work while A retains its pull,
  callback or finalizer. Retained A does not gain current effect permission:
  existing final receivers still check the actual grant/revision/generation.
  Other domains and their physical owners remain independent.
- Host shutdown closes new LMU admission before the external parent aborts and
  waits for the admitted stream's original settlement. Cancellation is not
  physical cleanup. No stream waits for its own generation retirement.

## Evidence and limits

The existing packed Node and Chromium campaign remains the execution route.
Handwritten expected chunks, counts, bound results, work occupancy and native
FD/listener probes form the independent oracle. Controlled Promise barriers
observe actual generator pulls, consumer acknowledgement and native finalizer
use; no timer, sleep or bookkeeping-only release stands in for a native result.

The negative controls change installed reference bytes, preserve the useful
construction baseline and fail at the intended stream oracle. Existing finite
operation, authority, GM construction and cleanup laws are reused unchanged.

This increment does not promise durable/reconnecting streams, cross-process
callbacks, arbitrary detached work, forced interruption, runtime output replay,
Desktop support, isolation, physical process recycling or product adoption.
Actual H2/provider continuation and B/G/native-custody contracts retain their
owners. A pending/failing native target must remain reported as pending/failing.
LMU #12's GM/toolchain corrections remain in that existing delivery scope.
