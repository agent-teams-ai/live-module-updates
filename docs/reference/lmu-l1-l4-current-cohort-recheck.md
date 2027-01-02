---
id: docs.reference.lmu-l1-l4-current-cohort-recheck
type: reference
status: proposed
owner: live-module-updates/maintainers
summary: Executed L1.2, L2.1, L3.1, L3.3, L4.1 and L4.2 observations on the current merged Get Modular and LMU cohort.
---

# LMU L1, L2, L3 and L4 recheck on the current cohort

## Overview

This record re-executes the
[modular live adoption plan](../plans/modular-live-adoption.md) observations
for L1.2, L2.1, L3.1, L3.3, L4.1 and L4.2 on the current merged cohort. The
earlier [L1, L2 and L4 record](l1-l2-l4-cohort-qualification.md) keeps L1.1,
L2.2 and L4.3.

Cohort: Get Modular main
`f181eba30001234af5d662c9c72ce75e37b8be6a` (after #310) at the start of this
run, and LMU main `79aa84c3af1986b854a48eb3448deb9dfa414234` (after #100). GM
`packages/` differs from the archive source `5303c6b7` only in
`packages/effect/tests` (no shipped file), and later main commits `c4189fe0`
(#317) and `7ca0c9fd` (#319) keep that same diff. LMU `src/`, `package.json`
and `pnpm-lock.yaml` are identical between `58e03be4` and `79aa84c3`. The
canonical TEST archives of
`transfer-2027-01-01/evidence/gm/cohort-20270102-5303c6b7` therefore stay the
source build of both mains:

| Package | Version | Archive SHA-256 |
| --- | --- | --- |
| `@get-modular/core` | 0.9.0 | `799771dbb641c2172098819fa95e4fcdfb5d2216bd18d775eb7883e83dc1041a` |
| `@get-modular/assembly` | 0.9.0 | `85f2833cd2e21b23ab9211806b7a878e83d9d9ff2d7a422a8d74054e8b6047d4` |
| `@get-modular/resources` | 0.3.0 | `e53066c853502148f17f774389916eaeb1020a9300ad62b1410291c46cb2aab0` |
| `@get-modular/conformance` | 0.7.0 | `4939c7dbf8ad9c27f18ec97499291527e9bf33f5f4562cb6e54d45b1ad100200` |
| `live-module-updates` | 0.6.0 | `bb63ce51778e5db3ac91c0a2f2d62d59a5da9a4bb0eee2e4d5d1a6a5692da08b` |

The maintained campaigns install their dependencies from the test fixture
rather than from the lockfile. In this run each fixture consumer was given the
contents of those five archives directly (extracted, byte-identical package
directories) so that no registry copy stood in for the source build. The
fixture repacks them with `npm pack`, so its recorded container hashes are
`dbb47f08…` (LMU), `7de2880e…` (core), `534e8902…` (assembly), `51af3a2c…`
(resources) and `acf88bc7…` (conformance); the package contents equal the
archives above.

Observation: LMU's `pnpm-lock.yaml` resolves `@get-modular/assembly@0.9.0` to
the published registry bytes, whose `dist` differs from the source-built
cohort archive (`Object.hasOwn` descriptor checks and the captured Promise
intrinsics in `dist/features/construction/entry.js` and `run.js`). A campaign
run from a plain lockfile install therefore does not exercise the current GM
source; the isolated cohort consumer above avoids that substitution.

Environments: macOS arm64 with Node v26.12.1, TypeScript 7.0.2 and Playwright
1.65.1 Chromium 159.0.8154.6 (revision 1255); Linux (Hetzner, Ubuntu 24.04)
with Node v26.12.1, TypeScript 7.0.2 and PostgreSQL 19.0
(`19.0-2.pgdg24.04+1`).

## L1.2 — One live root and stable facade

The installed complete-operation campaign passed all 30 Host cases in Node and
in Chromium, plus six negative cases per target: four packed library defects
(`split-selection`, `early-release`, `lost-publication-rejected`,
`discard-original-debt`) and two faulty Host profiles (`receiver-guard-bypass`,
`stable-name-removal`). The installed composed campaign passed 82 cases in Node and 82 in
Chromium with eleven independent controls, and its coherent 259-entry document
graph passed eight rows on Node.

- One runtime root and one stable facade: `normal-update` observes useful
  adoption, one registration and one original-owner release; `reentrant-close`
  and `selection-race` keep a single close flight and a single selection.
- Awaited nested calls stay with their generation: `held-cohort` keeps an
  admitted A call and its native owner while B serves.
- Live replacement over the borrowed store: `whole-closure-transitions`,
  `held-whole-closure`, `retained-nested-summary`,
  `stable-parent-child-replacement` and `independent-domains`.
- The independent cohort oracle still refuses an incomplete graph: missing
  dependent (`runtime-missing-input`), changed artifact or reordered rows
  (`preview-plan-facts`, `preview-same-plan`, `preview-current-census`) and an
  incomplete borrowed census (`unknown-original-factory`,
  `runtime-contract-conflict`).

## L2.1 — Initial owner transfer and preparation

The update-operation unit suite passed 65/65 on macOS Node v26.12.1. It covers
the transfer boundary, the real borrowed state and the native owner: for
example `a failed constructor leaves the real initial owner with its caller`,
`a malformed prepared entry retains and closes its real acquired owner before
publication`, `partial preparation failure releases its native resources and
preserves borrowed state and foreign registration`, `the real native scope
retains late acquisition and preserves its actual close flight`,
`synchronous preparation reentry sees the already reserved original attempt`
and `initial cleanup debt is explicitly recoverable without an update handle`.

Installed: `failed-preparation`, `late-preparation`, `unsupported-contract`
(compatibility refused before evaluation), and `state-basis-change`,
`schema-basis-change`, `grant-basis-change` (conditional publication against
the final basis) passed in both targets. The four packed library defects and
two faulty Host profiles above were rejected by their exact oracles. In the composed
campaign `partial-native-preparation`, `parent-close-during-preparation`,
`captured-original-native-owner` and `failed-root-retains-recovery` passed in
both targets, with Node/Chromium probing the actual file descriptor or DOM
listener. The clean strict-peer installed consumer
(`packed-consumer.test.ts`) and the retained resources peer checks
(`packed-resources-peer.test.ts`, 2/2) also passed.

## L3.1 — Reconcile a lost acknowledgement on the original handle

The unit first-publication and recovery tests passed as part of the 65/65
suite. On the installed consumer, `lost-publication`, `late-publication` and
`unknown-superseded` passed in Node and Chromium: the unknown outcome keeps
both original owners, `reconcile()` resolves the original receipt without a
second authority publication (`publicationCalls() === 1`), the original
`firstPublication` value stays identical, and B serves useful work unchanged.
The packed `lost-publication-rejected` defect and the faulty lost-ack Host
profile are rejected by their exact oracles. In the composed campaign
`authority-lost-acknowledgement`, `authority-pending-original`,
`authority-immutable-receipt` and `lost-ack-through-successor` passed in both
targets.

## L3.3 — Recover the original publication after owner restart

Only the two claimed adapter scenarios are re-observed; no OS crash, browser
eviction, power-loss durability, multi-tab CAS or distributed exactly-once is
claimed.

- Browser (macOS arm64, Chromium 159.0.8154.6): the installed Browser Host
  suite passed its 25 native cases, including
  `persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes`,
  `realm-destruction-reconstructs-B-without-replaying-interrupted-C`,
  `successful-native-put-followed-by-abort-is-never-publication` and
  `missing-reopen-refuses-create-never-overwrites-immutable-domain`.
- PostgreSQL (Linux Hetzner, Node v26.12.1, PostgreSQL 19.0): the installed
  Host suite passed its 19 durable-authority cases and six real process cases,
  including `postgres-host-killed-owner-reconstructs-canonical-original`
  (SIGKILL of the owner), `postgres-host-stopped-owner-excludes-contender`,
  `postgres-host-explicit-cleanup-retry-releases-original-descriptor` and
  `postgres-host-failed-initial-attachment-retains-cleanup-custody`.
- Platform limit: the same PostgreSQL Host suite did not complete on macOS
  arm64. Its first authority case timed out inside the 15 s native-observation
  window, so the PostgreSQL recovery observation stays Linux-only. This is a
  test-harness difference, not a product failure; it was not changed in this
  record.

## L4.1 — Stop-of-preparation baseline

No public stop request exists at `79aa84c3`; only `close()` and
`retryCleanup()` are exported. The baseline behaviour was re-observed as
follows. The update-operation suite passed the shutdown, bootstrap-shutdown
and resources tests, including `shutdown retains a late preparation and
cleans its actual owner without publishing it`,
`reentrant shutdown during inert open still captures and closes the real empty
native owner` and `the real native scope retains late acquisition and
preserves its actual close flight`. Installed, `late-preparation` in the
complete-operation campaign and `parent-close-during-preparation`,
`external-parent-held-shutdown`, `external-parent-cleanup-debt`,
`captured-original-native-owner`, `failed-root-retains-recovery` and
`stream-held-shutdown` in the composed campaign passed in Node and Chromium, so
the borrowed store stays usable, no late publication occurs and the original
close waits for settlement.

## L4.2 — Private stop experiment

Not re-verifiable on this cohort. The repository at `79aa84c3` contains no
stop request in `src/`, and no branch in the repository history predating this
record contains one. The historical private numbers (a 84/84 and 12/12 private
stop exercise) came from an unmerged experimental branch with no code or
record in main and are not claimed here. The experimental status and the
contract decision stay with L4.3 and the owner.

## Limits

- TEST-only, synthetic fixtures; no npm release, product adoption or plugin
  admission is claimed.
- The LMU archive used in the fixture is built by the maintained fixture from
  `79aa84c3` source; its container differs from the pinned pnpm-pack archive
  `bb63ce51…` while `dist` is identical.
- L1.2, L2.1, L3.1 and L4.1 were observed on macOS Node v26.12.1 and Chromium
  159.0.8154.6; L3.3 PostgreSQL on Linux Node v26.12.1 with PostgreSQL 19.0.
  No Windows or desktop (Electron) observation is part of this record.
- L4.2 has no implementation in main and stays an unverified historical
  experiment.
