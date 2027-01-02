---
id: docs.reference.l1-l2-l4-cohort-qualification
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: Executed L1.1, L2.2 and L4.3 observations, limits and remaining owners on the merged GM and LMU cohort.
---

# L1, L2 and L4 cohort qualification

## Overview

This record holds the executed
[modular live adoption plan](../plans/modular-live-adoption.md) observations for
L1.1, L2.2 and L4.3 on one exact merged cohort. A TEST result is not production
adoption, a published package, a plugin admission or a second Host. The
[current cohort recheck](lmu-l1-l4-current-cohort-recheck.md) records L1.2,
L2.1, L3.1, L3.3, L4.1 and L4.2 on the same lineage.

The cohort is GM main `5303c6b73c4807de64451d2e27e0809cf8340121` (after #309,
#312, #314 and #311) and LMU main
`e07fe83ac310231e123aa21acdac8a568cb30ecf` (after #96). GM `packages/` is
identical between the earlier cohort `d3795123` and `5303c6b7` (`git diff`
over `packages/` is empty), so the four GM archives stay the exact bytes built
from merged source for GM #314. The LMU archive is the source build
`dbb47f08…`: rebuilding `dist` from `e07fe83` and extracting the archive give
the same 72 files byte for byte.

| Package | Version | Archive SHA-256 |
| --- | --- | --- |
| `@get-modular/core` | 0.9.0 | `799771dbb641c2172098819fa95e4fcdfb5d2216bd18d775eb7883e83dc1041a` |
| `@get-modular/assembly` | 0.9.0 | `85f2833cd2e21b23ab9211806b7a878e83d9d9ff2d7a422a8d74054e8b6047d4` |
| `@get-modular/resources` | 0.3.0 | `e53066c853502148f17f774389916eaeb1020a9300ad62b1410291c46cb2aab0` |
| `@get-modular/conformance` | 0.7.0 | `4939c7dbf8ad9c27f18ec97499291527e9bf33f5f4562cb6e54d45b1ad100200` |
| `live-module-updates` | 0.6.0 | `dbb47f08b0af1f7a21c74b65edbe6de864bd297833bd21862e1f34f581faa057` |

`@get-modular/effect` `0.4.0` (`edd92346…`) and Effect `4.2.2`
(`347b03a6…`) belong to the native profile named below.

Environments: Linux (Hetzner) with Node v26.12.1 and Chromium 159.0.8154.6
through Playwright 1.65.1 (revision 1255); macOS arm64 with Node v26.15.1.
TypeScript 7.0.2 in both.

## L1.1 — Archive imports and the strict profile

An empty TEST consumer holding only the five cohort archives (installed with
`npm install --ignore-scripts --engine-strict --strict-peer-deps` from a local
cache) compiles a program that imports `live-module-updates`,
`live-module-updates/resources`, `live-module-updates/testing`,
`@get-modular/core`, `@get-modular/assembly` and `@get-modular/resources` with
`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`verbatimModuleSyntax`, `erasableSyntaxOnly` and `skipLibCheck: false`. Both
`NodeNext` and `Bundler` module resolution compile with exit 0, and importing
the emitted JavaScript returns the public export lists of all six entries.

The nine-field profile stays declared in the
[composed reference's consumer profile](../../tests/qualification/composed-document/README.md#declared-test-consumer-profile)
and is not repeated here. The installed campaign on this cohort exercises its
facts: `preview-plan-facts`, `preview-same-plan`, `preview-current-census` and
the construction refusals `runtime-missing-input`, `runtime-contract-conflict`
and `unknown-original-factory` passed, so an inert preview, a missing
dependent, a changed artifact with an equal plan digest and an incomplete
borrowed census are still detected.

Remaining: the earlier "Host pending" note referred to the prior `f9b4a0e`
cohort and a Host that did not exist yet. The synthetic TEST Host now runs
installed on this cohort (below); a product Host or portal adoption stays a
separate owner decision.

## L2.2 — A, B and C with one borrowed store and a late revoke

The installed composed campaign (82 cases, the maintained `runNodeCases` and
`runBrowserCases` census) passed 82/82 in Node v26.12.1 and 82/82 in Chromium
on the cohort archives. The Promise/Resources profile is the selected one
(`createResourcesPreparation`), one physical owner per acquisition.

- `whole-closure-transitions`, `held-whole-closure` and
  `retained-nested-summary`: A serves, B publishes after readiness, a held A
  call finishes in A, a new call enters B, the borrowed store survives.
- `receiver-edit`, `receiver-grant`, `receiver-schema`: a late A write after a
  revoked grant is refused by the native receiver.
- `partial-native-preparation`, `parent-close-during-preparation`: a failed C
  after partial acquisition releases only C; the closed Host waits for B.
- `independent-domains`, `stable-parent-child-replacement`,
  `component-replacement-comparison`: a neighboring owner survives the
  replacement and closes on its own close.
- `bounded-work`, `bounded-candidates`, `bounded-retention`,
  `finite-session-history`: the stated budgets reject the next call.

The GM-owned installed replay at GM `5303c6b7` with the same archives
(`node --test tests/assembly/projects-history-live.test.ts`, macOS Node
v26.15.1) passed 127 installed tests and the strict TypeScript compilation.
It carries the memory and file store profiles and the Promise and native
Effect profiles: for example `Projects keeps useful history across A, B and a
partial C on one file store`, `an old admitted rename rechecks a revoked write
grant`, `late A history refuses revoked read permission`, `native Projects
live replacement shares the same client and retains A`, `native Projects
switches A to B while a held A call and its native owner survive` and
`reopened Projects preserve history in an Effect scope`.

Not verified here: the native Effect profile on Linux (observed on macOS Node
only); a PostgreSQL store profile for this scenario (the PostgreSQL authority
has its own separate qualification); any production Host profile.

## L4.3 — Stop and recovery contract candidate

The record of the actual state, not a promotion: L4 remains an experimental
hypothesis and LMU main does not expose a stop request. Public behavior is
limited to `close()` and `retryCleanup()`. The installed campaign on this
cohort passed the waiting-close baseline: `parent-close-during-preparation`,
`external-parent-held-shutdown`, `external-parent-cleanup-debt`,
`captured-original-native-owner`, `failed-root-retains-recovery` and
`stream-held-shutdown`.

The earlier private stop experiment numbers (a 58/58 baseline and a private
stop exercise) predate this cohort, have no code or record in main and are not
claimed here. Missing for an L4.3 decision:

- an owner decision on whether a missing preparation callback keeps waiting or
  refuses before acquisition;
- the candidate as a public export with portable ES declarations, minimum and
  pinned compiler checks and negative implementer probes;
- the same observation on a second operating system and on PostgreSQL, plus
  interruption of the actual native Effect fiber and its finalizer if that
  profile is selected.

## Limits

- TEST-only, synthetic fixtures; no npm release, product adoption or plugin
  admission is claimed.
- The LMU archive is a source build of the merged commit, not the npm 0.6.0
  bytes.
- The strict empty-TEST compilation ran on macOS; Linux ran the installed
  campaigns.
