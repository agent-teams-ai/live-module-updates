---
id: docs.reference.l5-replaceable-features-qualification
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: Executed L5.1-L5.6 observations, limits and remaining owners on the merged GM and LMU cohort.
---

# L5 replaceable features qualification

## Overview

This record holds the executed L5 observations from the
[synthetic adoption plan](../plans/modular-live-adoption.md#l5--replaceable-features-without-a-second-host)
on one exact cohort: a synthetic TEST project, one LMU runtime owner, one
borrowed store and a selected implementation changed while accepted work keeps
its original generation. A TEST result is not production adoption, a published
package, plugin admission or a second Host.

The cohort is GM main `d3795123d463a28bc264f220b32aeda24dbb109a` (tree
`53096f38bc1b9e20efbbfb302e9eadeb487e8fdb`) and LMU main
`44ff77c30c918ab7fdf703230fbb209d921d0d1e`, extended by the Format-only
composed case in this record's PR. Later merges did not change the qualified
bytes: GM main `5303c6b73c4807de64451d2e27e0809cf8340121` has no change under
`packages/` since `d3795123`, and LMU main
`e07fe83ac310231e123aa21acdac8a568cb30ecf` adds only this record, the
Format-only case and its test hooks after `44ff77c`.

| Package | Version | Archive SHA-256 |
| --- | --- | --- |
| `@get-modular/core` | 0.9.0 | `799771dbb641c2172098819fa95e4fcdfb5d2216bd18d775eb7883e83dc1041a` |
| `@get-modular/assembly` | 0.9.0 | `85f2833cd2e21b23ab9211806b7a878e83d9d9ff2d7a422a8d74054e8b6047d4` |
| `@get-modular/resources` | 0.3.0 | `e53066c853502148f17f774389916eaeb1020a9300ad62b1410291c46cb2aab0` |
| `@get-modular/conformance` | 0.7.0 | `4939c7dbf8ad9c27f18ec97499291527e9bf33f5f4562cb6e54d45b1ad100200` |
| `live-module-updates` | 0.6.0 | built from the merged source; the archive digest is recorded with the run receipt |

The LMU archive is built from the merged source (`pnpm run build`), because the
public 0.6.0 archive was released before the merged admission fix and is a
different byte set.

## L5.1 — Chosen feature boundary

Format is the replaceable unit. The client is the Format capability itself and
does not change between generations. The `format-only-replacement` case builds
the actual existing GM Format group through the declared binding, selects the
marked provider for generation B, refuses an incompatible candidate before any
factory call and keeps an independently declared neighboring feature, built
from its own declaration and group, borrowing its own delivered resource.

Implementation-local resources travel with the generation: each generation owns
a delivered native resource through the existing Resources preparation entry and
releases it exactly once. No registry, generic manager or per-method root is
added.

## L5.2 — One client contract in static, off and live modes

The Projects assembly belongs to GM. Its maintained fixture
`tests/qualification/consumer-fixtures/projects-history` carries the three-mode
matrix in `variants/live/tests/projects-modes.test.ts`, the static isolation in
`tests/assembly/projects-static-isolation.test.ts` and the installed replay in
`tests/assembly/projects-history-live.test.ts`.

Observed in the GM installed replay on this cohort (macOS arm64, Node
v26.15.1): the static graph works without LMU and the generated declarations
do not reference it, the off mode returns `disabled` with zero B selections,
admissions, loads, preparations, publication calls and business writes while A
still works, and the live mode admits B while a held A call completes in A.
The replay ran 127 installed tests, including 9 native Projects cases; its
fixture pins point at archives built from this cohort.

## L5.3 — Minimal GM–LMU integration decision

The two TESTs use different lifetime models on purpose. The Format-only case
selects the Promise profile: one generation borrows one delivered native
resource acquired through `createResourcesPreparation`, its preparation is a
single flight with no interruption requirement, a refusal is an ordinary check
and there is no typed failure channel. The GM Projects fixture selects the
native Effect profile: each generation owns a `Scope` and a dependent
`Layer` whose finalizer closes its native store or session, `Scope.close`
completes a preparation flight, and preparation refusal is a typed
`Effect.fail`.

Compared on this cohort, the two routes repeat only the LMU preparation
protocol (`open`/`prepare`/`close`), and `createResourcesPreparation`
from `live-module-updates/resources`, which already owns that invariant
including the single physical release on close, is reused by the Format route.
The remaining differences are the executors the owners already provide, so a
common GM–LMU narrow adapter would remove no repeated invariant and would add a
second owner of the same acquisition and a second executor abstraction. No
such wrapper is added: GM remains the graph owner, LMU retains one operation
and authority protocol, and the Host owns admission, data, policy and borrowed
dependencies.

The Promise profile is selected explicitly for the Format-only TEST; one
physical owner per acquisition is retained (the LMU runtime owner after
`createUpdateRuntime`, the caller before it). The conclusion covers only
these two tested profiles.

## Native Effect check

Evaluated separately from the L5 Format route. In the GM Projects fixture the
native Effect variant (`variants/live/native-live.ts`) is the alternative
executor kept where `Scope`/`Layer` lifetime, interruption and typed
failures are actually used. The GM installed replay on this cohort ran its
native Projects cases: disabled replacement preserves the shared client,
premature B admission is detected, live replacement shares the same client and
retains A, a disguised B is detected, a held A call survives with its native
owner, close awaits preparation and held cleanup, finalizer debt is preserved
and only an explicit retry may discharge it, installed LMU rejects an
unsettled or inconsistent cleanup report, and reopened Projects preserve
history in an Effect scope. All passed.

Earlier, at GM `73893a843918675a1295382827fb2bdba9a79a89`, a standalone
dual-parity TEST compared the Promise and native Effect Projects hosts against
the same unchanged client and parity oracle: both honoured the disabled
admission, matched the client parity and kept a held A call in its original
owner while B served new calls; a mutant swapping B for A was rejected. That
observation used archives built at that commit and is not a merged-cohort run.

Conclusion for L5: the native Effect executor is justified in the Projects
route because the loader needs Scope-owned acquisition, completion of a
prepared flight and typed failures; the Format-only route needs none of them
and keeps the Promise profile. EF owns the plugin-execution part of this
boundary; no second Host, registry or permission table is added here.

## L5.4 — State, rights and lifetime continuity

Observed in the Format-only case on the cohort above, in Node and in Chromium:
an A call held inside an admitted A invocation completes with its original A pair
(`Document r7` / `seed`) after B is published, while a new call enters B
(`[Document r7]` / `> seed`); a call split across publication returns the mixed
pair and is rejected by the handwritten oracle; the completion snapshot reports
the predecessor generation settled with zero pending work and its original
cleanup complete; each generation releases its own resource exactly once; the
borrowed neighbor survives both replacement and the runtime close, and releases
its own resource only on its own close.

The receiver stale-effect, grant and schema cases of the composed reference
were rerun on this cohort in Node (merged archives, one isolated environment
per case). In each case a summary call is held at the A receiver, the owner
condition changes while it waits, and the receiver re-checks before its native
effect: an owner edit to revision 1 makes the held call reject with
`conflict` and leaves the owner's `owner edit` document; `grant(false)`
makes it reject with `denied`; an owner schema change to `schema/2` makes it
reject with `conflict`. All three cases recorded zero native deliveries, so
the rejection is decided by the receiver's own authorization check inside the
same synchronous step as its effect, not by admission or cancellation alone.

## L5.5 — Explaining failures without Host internals

The case reads only actual LMU result facts: `planning.status` refused and
`preparation.status` not-started for the incompatible candidate with zero
factory calls, acquisitions and publications; `firstPublication` committed;
`completion` settled with committed publication; `ownershipReleased` and the
settled original cleanup reported separately. No cloned enum or second state
machine is introduced.

The tutorial's unknown-publication section adds the lost-reply case with the
same public facts: `firstPublication` stays `unknown`, `handle.reconcile()`
answers the original attempt through its authority and reports the committed
publication, `completion` then reports the original publication committed,
and new calls enter B without a second attempt.

## L5.6 — Independent author route

The installed tutorial carries the first-Host route. An independent first-Host
author received only the tutorial text and an empty directory, without
repository source, a solution or reviewer answers. On Node v26.15.1 with the
public `live-module-updates@0.6.0` package it observed
`{"A":42,"incompatible":"refused","B":63}` for the example and
`Passed 8 authority laws` for the kit, matching the guide.

The obstacles it reported, in the order encountered:

- the sibling architecture references linked from the tutorial are absent when
  only the tutorial is provided;
- the guide gives no route to add a new "C" implementation returning 84; it
  mentions `candidate('C')` only as the successor in the authority kit;
- the limit values are shown without explanation;
- the runtime API (`startUpdate`, `completion`, `inspect`, `close`) is shown
  but not documented;
- unknown-publication reconciliation and `lookup` have no worked example;
- the parameter alias in the compatibility check is the only protection against
  shadowing the exported `candidate` helper.

After those findings the tutorial gained two worked sections: adding the next
implementation C returning 84 through `open(context)` and a lost
acknowledgement resolved by `handle.reconcile()`. The maintained public-guide
gate (`tests/module/first-live-update-guide.ts`) executes both sections
against the published 0.6.0 archive and checks `{"C":84}` and
`{"first":"unknown","reconciled":"committed","B":63}`.

A second independent feature author (separate subagent, only the updated
tutorial text and an empty directory, without repository source, a solution or
reviewer answers) then ran the complete route on Node v26.15.1 with the public
`live-module-updates@0.6.0` package: the example printed
`{"A":42,"incompatible":"refused","B":63}`, the kit printed
`Passed 8 authority laws`, `next.ts` printed `{"C":84}` and
`unknown.ts` printed
`{"first":"unknown","reconciled":"committed","B":63}`; the strict typecheck
passed for all five files. Its one remark was that the text did not say whether
the two later files are typechecked together with the first three; that
sentence now says to add them to the same `tsc` command.

Not claimed: an independent feature author adding the second Format
implementation (the Format-only case is LMU-owned TEST code), and the
synthetic Projects client in static, off and live modes (GM-owned, as in
L5.2).

## Limits

- The LMU package is a source build of the merged commit, not an npm release.
- Private `@fixture/*` packages are qualification inputs built from the same
  source tree.
- The selected `format-only-replacement` case ran in Node and Chromium; the
  `receiver-edit`, `receiver-grant` and `receiver-schema` cases ran in Node
  only. The complete composed campaign, hosted CI and other platforms were not
  rerun.
- Platform, product adoption and plugin admission are separate decisions.
