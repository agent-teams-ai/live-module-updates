# ADR-0003: current ownership for a GM-owned LMU runtime

Status: selected after Programme C's native C2 discriminator, 2026-11-27.
Implementation and qualification follow C3; this decision alone is not support
evidence. The cooperative execution profile and ADR-0002 remain unchanged.

## Evidence and scope

A concrete application GM module owns one LMU runtime and provides only its
application invocation capability. Actual Resources/file-descriptor experiments
showed that detached generation scopes and an explicit Host shutdown cutoff
preserve already-admitted work. They also demonstrated two missing observations:

- A successful explicit native cleanup retry does not rewrite the original
  incomplete runtime close report. A parent cleanup callback consulting only
  that report cannot truthfully discharge its debt.
- A genuine publication receipt may resolve uncertainty while an overlapping
  original publish or lookup still uses borrowed Host infrastructure. Logical
  `pendingPublication` alone therefore cannot establish external completion.

The [review record](../reviews/composed-module-adoption-2026-11-27.md) links the
unaltered native observations and independent critique. This corrects the
existing coordinator; it does not introduce another execution profile.

## Decision

Add `RuntimeSnapshot.ownershipReleased`, one current observation computed by the
existing coordinator. It is true only after admission is closed, admitted work
has finished, preparation and publication uncertainty have ended, every actual
authority call has settled, and every captured owner has released its custody.
That includes unregistered preparation custody and invalid native report paths.
Zero registered generations or a terminal receipt alone is insufficient.

The observation relies on the existing captured cleanup reports. It does not
independently prove physical release. A native owner that cannot prove settlement
keeps custody; no timeout or observer cancellation fabricates success. The
original `close()` Promise and its complete/incomplete result remain immutable.
A later successful explicit retry may change the current observation only.

Track the original publication response with one per-attempt pending flag, set
before calling the external port and cleared only after the real synchronous
throw or Promise success/failure has been processed. Always refresh after
clearing it, including terminal-result, malformed-result and error paths.
Reuse the existing reconciliation flight for the actual lookup; refresh after
clearing it. Original runtime close waits for those actual flights, but still
returns an incomplete report when native debt has settled incompletely.

The current predicate is shared by `inspect()` and close-result construction.
The existing `UpdateHold` diagnostics gain `authority` for an actual publication
response or lookup still in flight; `publication` keeps its distinct meaning of
unresolved outcome. `UpdateHandle.completion` retains its existing logical
terminal meaning and may contain an `authority` hold; it does not wait for that
transport observation. Whole-runtime close and current ownership do wait.
No global counter, cleanup registry, replacement attempt,
automatic retry, public raw-Promise API or second retirement state machine.
Generation retirement remains driven by the genuine terminal outcome and work;
whole-Host completion separately preserves still-borrowed authority ports.

## Composition and initial transfer

Keep the concrete owner-defined GM module in the reference consumer. A small
native Resources setup cell owns initial preparation before evaluation. It
transfers responsibility only after runtime construction succeeds, and retains
the original owner across factory failure, cancellation and late completion.
Generation scopes and still-borrowed infrastructure are outside the parent tree
whose abort would invalidate them. The Host seals LMU before closing that parent.

The Resources cleanup callback awaits the original runtime close and consults
the current `ownershipReleased` fact. It throws if ownership remains, allowing
the existing Resources debt and explicit retry mechanism to retain responsibility.
This is a few lines of application composition. It does not justify a generic
public prepare/run wrapper, universal LMU descriptor or new adapter package.

## Required qualification

Promote both native overlap counterexamples into rejecting regressions: after
close begins, a real asynchronous native probe observes released generation
resources but retained authority ownership and an unsettled parent close. Resume
the same original authority call; its actual final native use must precede
successful parent completion. Preserve the pre-fix observations as history.

Also qualify current versus original close after explicit cleanup recovery,
unregistered custody, malformed reports, abandon-only native observations,
pending preparation, admitted descendants and unchanged refusal after cutoff.
Existing installed-root, optional Resources, Node/Chromium complete-operation
and signed-EF scenarios continue through their native routes. No upstream GM/EF
change, product admission or public release is authorized by this decision.

## Bounded impact preview in the existing Host

The owner-authorized 2026-11-28 continuation selects C.1's whole-domain
profile. Its private Host helper reads actual admitted GM plans, including
module-keyed roots and ordered provider bindings. A logical node is identified
by composition occurrence and module ID. Exact installed artifact/factory
revision, original state compatibility and the existing ownership unit remain
separate facts; equal plan digests do not establish equal executable behavior.

The Host retains the actual plan from preparation. Candidate description runs
the public immutable Assembly preparation without running a factory, acquiring
a scope, reserving a generation or issuing publication. Canonical document state
is borrowed from the Host. Delivery's actual descriptor/listener belongs to its
generation's Resources scope, even though the Host supplies its setup function.
Active and retained deliveries therefore have distinct physical owner units.
The source inventory measures the Host implementation identity separately from
the installed package archives. This selected Host has no borrowers outside its
admitted active and retained generation census; extending that scope requires
the actual external owner census before qualification.

The projection allows at most 16 occurrences, 128 selected nodes and 512
bindings/provider edges per old or proposed side; owner identifiers and revision
facts are bounded. It compares old/new facts and follows reverse binding edges
over their union. A second bounded worklist includes the actual unsplittable
ownership units. Each node, edge and unit membership is visited only a constant
number of times. The result retains exact plan/root/artifact facts and separates
dependency impact, whole-owner scope, retained holds and borrowed inputs.
Logical ownership-unit coordinates identify the unsplittable projected scope;
the Host's separate domain/generation owner identity stays stable when the
actual original generation moves from active to retained. Preview explicitly
reports the current retained census and the proposed predecessor retirement,
including that predecessor's current work and native owner observation. It
does not predict whether that work will still be pending at publication.
Reverse edges never become a cleanup instruction. Incomplete borrowers,
inconsistent owner facts and a promised atomic change across independent domains
refuse. A new unadmitted borrowed owner is outside this first profile.

Apply accepts only the original Host-issued preview object. In the same
synchronous turn as LMU reservation it compares the current authority head and
basis, selected candidate/contract, admitted plans, actual native owner census,
pending work, retirement reservations and current update/cleanup observations.
A changed grant, schema, head, late work admission or original settlement makes
the preview stale. It then starts one ordinary LMU update and constructs the
complete immutable assembly. It does not reserve unrelated domains or replace
retained owners. A preview is neither permission nor a durable operation receipt.
An unchanged implementation/artifact/owner projection refuses with
`no-material-change`; it cannot silently become a native-owner replacement.
Explicit same-head coordinator renewal remains the separate E.2 contract.

Required evidence uses the same installed Node and Chromium consumers: changed
bytes at equal GM digest; ordered-many reversal; removed provider; scoped duplicate
module names; incomplete selected facts/borrowers; cross-domain refusal;
held original A plus useful B and an independently useful sibling. An emitted
reverse-edge omission must pass ordinary construction first and fail the exact
dependent-closure oracle. Current execution evidence remains in the native
campaign; this decision itself does not claim a passing run.
