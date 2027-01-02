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

The cohort was first GM main `d3795123d463a28bc264f220b32aeda24dbb109a` (tree
`53096f38bc1b9e20efbbfb302e9eadeb487e8fdb`) and LMU main
`44ff77c30c918ab7fdf703230fbb209d921d0d1e`, extended by the Format-only
composed case in this record's PR. It is now GM main
`5303c6b73c4807de64451d2e27e0809cf8340121` and LMU main
`e07fe83ac310231e123aa21acdac8a568cb30ecf`; GM `packages/` is unchanged
between those commits and the LMU archive rebuilt from `e07fe83` matches
`dbb47f08…` byte for byte. The
[L1, L2 and L4 cohort qualification](l1-l2-l4-cohort-qualification.md) records
the installed campaign rerun on that cohort.

| Package | Version | Archive SHA-256 |
| --- | --- | --- |
| `@get-modular/core` | 0.9.0 | `799771dbb641c2172098819fa95e4fcdfb5d2216bd18d775eb7883e83dc1041a` |
| `@get-modular/assembly` | 0.9.0 | `85f2833cd2e21b23ab9211806b7a878e83d9d9ff2d7a422a8d74054e8b6047d4` |
| `@get-modular/resources` | 0.3.0 | `e53066c853502148f17f774389916eaeb1020a9300ad62b1410291c46cb2aab0` |
| `@get-modular/conformance` | 0.7.0 | `4939c7dbf8ad9c27f18ec97499291527e9bf33f5f4562cb6e54d45b1ad100200` |
| `live-module-updates` | 0.6.0 | `dbb47f08b0af1f7a21c74b65edbe6de864bd297833bd21862e1f34f581faa057` |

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

Closed by GM #314 (squash `38eb9371`): the fixture pins were moved to the
archives built from merged source and the three-mode observation ran on macOS
Node v26.15.1 (127 installed tests, strict TypeScript passed). The GM replay
was repeated at GM `5303c6b7` with the same archives and passed again.

## L5.3 — Minimal GM–LMU integration decision

Reuse `createResourcesPreparation` from `live-module-updates/resources` for the
generation scope and its close, as the composed reference already does. No
common narrow adapter is added: the Format and Projects routes repeat no
invariant that an adapter would remove without introducing a second owner for
the same acquisition. GM remains the graph owner, LMU retains one operation and
authority protocol, and the Host owns admission, data, policy and borrowed
dependencies. The Promise profile is selected explicitly for this TEST; one
physical owner per acquisition is retained (the LMU runtime owner after
`createUpdateRuntime`, the caller before it).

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

The receiver stale-effect, grant and schema cases were rerun on this cohort in
the complete installed campaign: `receiver-edit`, `receiver-grant` and
`receiver-schema` passed in Node and Chromium, 82/82 in each.

## L5.5 — Explaining failures without Host internals

The case reads only actual LMU result facts: `planning.status` refused and
`preparation.status` not-started for the incompatible candidate with zero
factory calls, acquisitions and publications; `firstPublication` committed;
`completion` settled with committed publication; `ownershipReleased` and the
settled original cleanup reported separately. No cloned enum or second state
machine is introduced.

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

Not claimed: an independent feature author adding the second Format
implementation, and the synthetic Projects client in static, off and live
modes (GM-owned, as in L5.2).

## Limits

- The LMU package is a source build of the merged commit, not an npm release.
- Private `@fixture/*` packages are qualification inputs built from the same
  source tree.
- The complete composed campaign (82 cases) passed in Node and Chromium on
  Linux; hosted CI and other platforms were not rerun.
- Platform, product adoption and plugin admission are separate decisions.
