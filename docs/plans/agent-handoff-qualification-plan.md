# Agent-initiated replacement and provider continuation — qualification plan

Status: retained cross-owner H1/H2 qualification plan; active LMU scope refreshed 2026-12-11.
Parent: [competitive extension implementation plan](competitive-extension-implementation-plan.md),
sections 7, 8 and 13.3–13.4 (the section 13 successor is in
[LMU #26](https://github.com/agent-teams-ai/live-module-updates/pull/26)).
Use the parent's [current completion ledger](competitive-extension-implementation-plan.md#implementation-continuation-and-completion-ledger)
for delivery state; the dated source inventories and successful candidate runs
do not establish main acceptance.
This document refines the next owner seams, not a second Run engine or public
provider contract. It incorporates the source inventory in
[#26's H1/H2 checkpoint](https://github.com/agent-teams-ai/live-module-updates/pull/26#issuecomment-7286573927).
The existing owner decisions and admission gates remain authoritative.

## Current assignment boundary — 2026-12-11

Use the parent's [LMU-only continuation](competitive-extension-implementation-plan.md#lmu-only-continuation--2026-12-11)
for current work. Runtime and Custody Keeper development, including qualification
expansion, are paused until the owner explicitly says **“ГО”**. Earlier H1a–H1c,
native-owner and C0–C3 continuation instructions below are retained historical
owner packets; this agent must not execute them or duplicate their implementation
inside LMU. Generic E2E continuation does not lift the pause.

LMU's H1.0 discriminator remains delivered within its bounded TEST profile.
H1/H2 product continuation, actual authority/Run/ResumeGate and production native
admission remain separate owner contracts and acceptance. The prior H1-first
recommendation is still a recommendation; it does not decide the deferred product
choice. Complete available LMU repository work and the real A.1 trial without
representing those results as production provider or isolation acceptance.

## 1. Separate the three useful guarantees

| Slice | Meaning | Explicitly excluded |
| --- | --- | --- |
| H1.0 | An admitted module can initiate a compatible update without waiting for its own retirement. Original A work and B's publication receipt remain distinct. | Provider tool execution, product management authority, semantic continuation. |
| H1 | Agent asks an authorized Host to update; the current technical turn reaches its actual supported terminal boundary; an authorized successor input continues the same logical conversation. | In-turn provider migration, retry of uncertain calls, implicit privilege expansion. |
| H2 | One product turn continues across explicit application-owned model/tool steps, with original tool offer and outcomes fixed until settlement. | Migration of opaque CLI/SDK stacks, arbitrary live server-side tool replacement, exactly-once provider billing. |

H1.0 was delivered in the existing packed operation cases and independent Node
FD/Chromium DOM Hosts, without production source or dependency changes; retain
the [completed acceptance contract](#3-h10--concrete-independent-native-discriminator).
For H1/H2,
reuse the actual Runtime/Orchestrator management and execution owners; do not
derive their business authority from the H1.0 proof.

## 2. Exact owner inventory

Runtime inspected at [be8a55df](https://github.com/agent-teams-ai/agent-runtime/tree/be8a55df3f5cf177a08fe7e2c5492c957872cbaf);
Orchestrator inspected at [88e3d608](https://github.com/agent-teams-ai/agent-teams-orchestrator/tree/88e3d6081055b3d16b0369197729adab2fa2867d).
Both main revisions were rechecked on 2026-12-02. The source inventory below
does not adopt those implementations as the greenfield Runtime baseline:
[Runtime's instructions](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/AGENTS.md)
classify current code as a behavioral oracle. ADR-0091 separately admits the
additive interactive feature; its synthetic acceptance does not qualify a
provider, Host or deployment. Use that actual admitted successor or the owning
S4/S5 route, preserving frozen contained-turn. The open route PRs below identify
their selected contracts; they are not automatic dependencies of every successor.
Current main already records `composition.embedded-runtime.interactive-host-feature`
as adopted in its [CMS profile](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/architecture/get-modular/consumer-profile.json).
Its [Host root](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/apps/embedded-runtime/src/composition/interactive-session-host.root.ts)
exists. An older pending CMS review note does not establish Host absence;
provider joining, native settlement and deployment still need their own evidence.

| Fact | Actual owner and evidence | Missing join |
| --- | --- | --- |
| Technical interactive session | Runtime [ADR-0091](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/docs/decisions/0091-interactive-agent-session-synthetic-vertical-slice.md), [public API](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/contracts/interactive-session.ts) | Existing open/read/submit/reply/interrupt/close/restore; not a product Run or plugin manager. |
| Scheduling and settlement | [Interactive feature factory](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/composition/interactive-session-factory.ts) and [owner](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/application/use-cases/interactive-session-owner.ts) | Trusted Host dispatch/pumpOutput/recover/checkpoint/cleanup, durable CAS and exact command/input/operation identities. Need actual plugin handoff and current admission, not a second scheduler. |
| Provider continuation | [Provider SPI](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/application/ports/outbound/interactive-provider-driver.ts), [Claude experiment](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/experiments/interactive-provider-contract/README.md), [#239](https://github.com/agent-teams-ai/agent-runtime/pull/239) | #239 remains open at `7805dbf49d298f21bbb489faa99fe79a1116c17a`; [prepared source `c8aa8e13`](https://github.com/agent-teams-ai/agent-runtime/commit/c8aa8e135c630f5f21cdfbf2269a6777e60745eb) passes both actual SDK barriers, including the public InteractiveSession Host, and retains the separately qualified packed provider artifact. Full tooling adoption, production receiver/Run and real credential qualification remain pending. Continue that owner delivery, not another driver in LMU. |
| Provider/native authority | Runtime [#180](https://github.com/agent-teams-ai/agent-runtime/pull/180), [#257](https://github.com/agent-teams-ai/agent-runtime/issues/257), [#259](https://github.com/agent-teams-ai/agent-runtime/pull/259), [#260](https://github.com/agent-teams-ai/agent-runtime/pull/260) | These remain open. #257 owns missing production broker-route bindings; #259 is a private PostgreSQL fixture and #260 remains the intentionally RED cross-boot admission oracle. The [readiness record](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/docs/architecture/readiness.md#execution-tools-and-child-agents) still refuses the Claude product route. Do not reproduce adapters or treat a route-registry row as an executable Host. |
| Product continuation | [OD-028](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/open-decisions/OD-028-agent-context-lifecycle.md), [OD-033](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/open-decisions/OD-033-ooda-convergence-and-context-activation.md), [ADR-0116](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/decisions/0116-native-temporal-for-fully-local-durable-workflows.md) | Run owns causal continuation, ResumeGate and stop, but `packages/contexts/run-orchestration` is not materialized at this main. Temporal selection and ADR-0103's narrower sandbox admission are not that implementation. Reconcile the owning scope before dependent product code. |
| Product installation and effect receiver | [Orchestrator #111's OD-043 handoff](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/853c4820af50fd5a1e4b12713abf6def8c9d5d1d/docs/open-decisions/OD-043-extension-lifecycle-catalog-and-hot-update.md#first-orchestrator-adoption-journey), O3/O4 | The read-only Agent Context summary is reserved, not an admitted contribution port. Host installation/head/attempt storage and its actual Access Control binding remain substantive owner work. LMU's signed PostgreSQL reference supplies qualification evidence, not those product primitives; do not count a missing store inside an adapter estimate. |
| Update publication and custody | LMU [public operation usage](../architecture/cooperative-operation-usage.md), [ADR-0005](../decisions/0005-postgresql-authority-reference.md), signed reference #21–23, G candidate [#24](https://github.com/agent-teams-ai/live-module-updates/pull/24) | Original update receipt, affected generation and cleanup; accepted EF #70 then #75 and reconciled #24 are the G delivery chain. H1.0 need not wait for G. |

### Live source checkpoint — 2026-12-07

The December 2 table above is retained as historical evidence. The following
current-main reads supersede its repository pointers, not its original test
results. They deliberately separate accepted source contracts from open
preparation and proposed product implementation.

| Owner | Current source and accepted fact | Missing join / LMU decision |
| --- | --- | --- |
| Runtime ordinary provider | [Main `f094a6f`](https://github.com/agent-teams-ai/agent-runtime/tree/f094a6fa1632fadc20c0ce421f6977d449968915) contains the accepted [ordinary-session runtime](https://github.com/agent-teams-ai/agent-runtime/blob/f094a6fa1632fadc20c0ce421f6977d449968915/packages/apps/embedded-runtime/src/features/ordinary-session-runtime/README.md) and [ADR-0090](https://github.com/agent-teams-ai/agent-runtime/blob/f094a6fa1632fadc20c0ce421f6977d449968915/docs/decisions/0090-ordinary-user-session-codex-execution-profile.md). The selected Codex profile admits one launch, one new thread and one `turn/start` per durable attempt; it explicitly does not resume or automatically retry. | This is not evidence of same-session successor turns or H1 terminal handoff. Do not relabel the ordinary Codex profile or implement a second provider session in LMU. |
| Runtime interactive Host | The same main contains the accepted [interactive-session-runtime](https://github.com/agent-teams-ai/agent-runtime/tree/f094a6fa1632fadc20c0ce421f6977d449968915/packages/apps/embedded-runtime/src/features/interactive-session-runtime), its [Host contract](https://github.com/agent-teams-ai/agent-runtime/blob/f094a6fa1632fadc20c0ce421f6977d449968915/packages/apps/embedded-runtime/src/features/interactive-session-runtime/contracts/interactive-session-host.ts), and [generation fence](https://github.com/agent-teams-ai/agent-runtime/blob/f094a6fa1632fadc20c0ce421f6977d449968915/packages/apps/embedded-runtime/src/features/interactive-session-runtime/adapters/outbound/provider-generation-fence.ts). The API shape includes open/read/submit/reply/interrupt/close/restore and Host dispatch/output/recovery/checkpoint operations. Its README explicitly limits evidence to synthetic qualification, not real provider authentication or hostile containment. | The contract shape is not an accepted live provider implementation or product receiver. Reuse only the actual owner-published interface after its provider, Host and native gates pass. |
| Runtime provider delivery | [Runtime #239](https://github.com/agent-teams-ai/agent-runtime/pull/239) remains open at head `7805dbf49d298f21bbb489faa99fe79a1116c17a` (base `8d89b28f07426846b3ded7c6bd933363d9dc468c`). The separately published [H1a preparation `c8aa8e13`](https://github.com/agent-teams-ai/agent-runtime/commit/c8aa8e135c630f5f21cdfbf2269a6777e60745eb) is not the PR head or an accepted merge. Its synthetic SDK/Host barriers are useful owner evidence; tooling adoption and full owner gates remain pending. | Do not build another Claude/Codex driver, treat the preparation branch as accepted, or claim a real authenticated provider. H1a must use the Runtime owner's final accepted provider and actual terminal/dispatch/stop/cleanup receipts. |
| Orchestrator Run | [Main `a151c6c`](https://github.com/agent-teams-ai/agent-teams-orchestrator/tree/a151c6c879777f2740d9f502328620c4a7d218b3) keeps the accepted Run Orchestration implementation scope to `team-activation`; its [context README](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/a151c6c879777f2740d9f502328620c4a7d218b3/docs/domain/contexts/run-orchestration/README.md) excludes actual WorkExecution dispatch, Runtime process custody and provider policy. [ADR-0119](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/a151c6c879777f2740d9f502328620c4a7d218b3/docs/decisions/0119-manual-after-turn-portable-continuation-design.md) accepts a manual after-turn design with a fresh technical target, but says implementation admission and role evidence remain pending. Its [RunAuthorityState executable spec](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/a151c6c879777f2740d9f502328620c4a7d218b3/architecture/executable-specs/run-authority-state.json) claims `PARTIAL_EVIDENCE_ONLY` and excludes lifecycle, target fan-out and predecessor-barrier readiness. | No accepted production Run/ResumeGate/continuation executor is available to LMU. ADR-0119 is not that implementation; it explicitly excludes LMU H2 and same-session/in-turn rebinding. Do not create a Run engine, scheduler, grant store or product state here. |
| Native execution / I | [Custody Keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1) remains Draft; Keeper main is `16cebfbb40983b2030e9a3ad5d88e135996cc03b`. Its 88-test candidate is valuable TEST evidence, not an accepted native owner or production Linux execution profile. | Wait for the native owner's accepted client/contract and Runtime's real `process.reserve/start` and release port. No Docker client, keeper, journal or privileged launch in LMU. |
| Foundation / artifact | EF main remains accepted producer `d1a711d8772c2c7498c1710d7837552ef3fc0975` (#75). [EF #76](https://github.com/agent-teams-ai/extension-foundation/pull/76) remains an open proposal, not an admitted public SPI. | Continue using the already-qualified signed artifact path for the private TEST profile. Do not infer stable public SPI or add a second verifier/registry. |
| LMU B/C/E/G and A.1 | LMU main `bf359e460e7b1c3ebf753b8e476389e8a36319b2` contains #24/#34/#36/#37/#38/#39. The original LMU operation, PostgreSQL management receipts, native generation custody and actual GM plan/artifact binding remain the owners. E.2 same-head renewal is exercised by `renewal-scenarios.ts` in the same native campaign: capacity refusal, held-work drain, actual ingress/SQL joins, epoch-2 reconstruction, receipts and user-byte preservation; exact result is 132/132 on resulting main (parent §13 E2). | H1 may reference the exact B receipt and generation; it must not duplicate those records or business permissions. #39 closes the agent-authored external reproduction only. The timed blind human author task remains open because the agent had prior example exposure. |

**Current implementation decision:** H1a is a Runtime-owner provider
discriminator; LMU must not implement that provider. H1b/H1c need both the
accepted Runtime provider/Host delivery and Orchestrator Run/ResumeGate
implementation before an LMU integration can be admitted. No LMU-only H1
state machine or scheduler is justified. H2 additionally
requires an actual application-owned model-step/context-application path; the
current Runtime interactive API and ADR-0119 design do not supply it. I requires
the accepted native Keeper and Runtime execution adapter. J1/J2 remain
conditional on an actual selected product UI/consumer and its real Browser and
Desktop receiver. Continue only independent LMU-owned evidence; do not replace
these owner prerequisites with fake adapters or synthetic product authority.

The actual Runtime owner refuses checkpoint while active/control-pending or not
ready. Restore requires closed state, no active/control-pending input, existing
checkpoint and the same configRevision; it opens a new technical generation.
Do not reuse an old configRevision to make a changed tool/SDK placement appear
compatible. Native resume after changed configuration requires a qualified
successor contract or explicit semantic continuity-loss handling. A completed
technical turn does not complete product Work.

### Native execution prerequisite

Historical native evidence retained; live owner status rechecked 2026-12-07 in §2 above.

For the parent plan's selected I profile, the native owner is concrete:
[custody-keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1).
Its original [run 46824688924/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/46824688924/attempts/1)
qualified source `d39225e22fff4f1acda48bfbe0d342083b408890`, tree
`674b4bf808488e6f4ed9af11b5e84c4c2f85b161`: four jobs, 32 steps and **69 tests**
passed without omissions. The census is 36 retained Guardian tests, two units,
eight actual original-child IO controls, eight Unix relay controls, six retained
Docker/Tini init cases and nine host keeper test functions. Those host functions
exercise **30 original attempts**: eight previous carrier scenarios plus the six
journal/recovery functions below. Recoverer processes, refusals and independent
harness witnesses are separate observations, not new original attempts.

The original native artifact `15575964867` has 824 files, 19,456,146 bytes and
SHA256 `b619d7ad8f27482e33cb361a800a160ae32efa9bc7576fef8f9c7a402911e613`.
Both original source manifests match all 76 frozen source files. The actual
native job log SHA256 is
`45f832590b64ef8f7511cd988dcd69c01760f1326867dec841dc70373cc17f6f`.
Independent review joined its raw outcomes to the original artifact, including
all 30 attempt configurations, thirteen relay-control receipts and four
real-Docker relay receipts. The exact merge checkout is `3f184af3`, with ordered
base/head parents `16cebfbb` / `d39225e2` and the same reviewed tree.

| Executed lifecycle boundary | Required result now observed |
| --- | --- |
| Intent before effect | Original spent allocation, stable lock inode, immutable preparation/Create/workload intent and separate deadlines; failures before replacement, lost/held ACK, changed lock, twelve corrupt-record forms and missing original state refuse forbidden effects. |
| Lost/late Create | Real reply loss and the ordered CLI death → direct HTTP 404 → empty recovery → same original bytes forwarded once → actual 201/full ID → exact-ID removal. Early absence remains unknown; a same-name/label wrong-profile candidate survives refusal. |
| Lost Start/input reply | Query on the original live carrier retains the same independently observed child birth and deadline. Actual 4096/16384 partial bytes leave the 12288-byte suffix unknown; it is not replayed. Changed bytes under the same input ID refuse. |
| Owner crash/recovery | Four actual SIGKILL windows, one exclusive recovery winner, zero-effect loser and repeated recovery without renewed authority. Recovery after the original preparation expiry is exercised. Failed identity-receipt persistence does not prevent admitted cleanup. |
| Docker access | Actual EACCES from an owned exact-byte CLI copy, then recovery after restoration of that same inode/path/hash; original wait/init uncertainty remains after exact removal. |
| Exact release/isolation | An actual read-only bind rejects writing an otherwise mode-0666 source. Original source, unrelated process/container and a later same-name foreign container survive owner cleanup. Retained original release performs no new Docker probes. |

All 39 logged recovery/refusal results contain zero new Create, init-start,
workload-start or input effects. Twenty-two real Docker-event windows each
include an independently owned create/start fence and fewer than 256 unfiltered
rows. This observation is not daemon quiescence. Exact removal, original CLI
wait, init settlement, output delivery and unknown external effect remain
separate facts; recovery cannot reconstruct missing receipts. Engine.ID and
socket peer PID1 do not establish daemon generation. The private journal is
same-boot, process-crash-only; no power-loss durability is qualified.

The earlier `e771e770` and `329e3588` original failures remain retained in the
owner PR. The parent-held Command/pipe EOF defect has a real-process regression,
now included in the eight main-thread IO controls. The later first-info timeout's
cause remains unknown. The separately identified Docker-info metadata-child path
was removed at `73b790ed`, whose original 49-test campaign remains historical
evidence. The current run retains its bounded Unix-socket curl identity reader
and selects actual Docker CLI 28.0.4/API 1.48. Short Docker and identity commands
retain their at-most-three-second capture bound; recovery has a separate
45-second cleanup-I/O budget.
These do not promise one aggregate startup or hard real-time cleanup deadline.

#### Next native increment and activation prerequisites

Continue the [implemented native contract](https://github.com/agent-teams-ai/custody-keeper/blob/d39225e22fff4f1acda48bfbe0d342083b408890/NATIVE-CONTRACT.md#keeper-test-continuation--original-journal-and-cleanup-only-recovery)
and Runtime's canonical
[NATIVE-INTEGRATION](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/docs/architecture/agent-runtime-architecture-program-plan.md#native-team-coordination-contract-native-integration).
The next useful result is a real consumer of this native owner:

1. **Native protocol owner + Runtime integration owner:** fix the small versioned
   consumer contract and executable dev-only fixture before their dependent
   codecs. Bind original attempt/purpose, preparation authority versus confirmed
   workload claim, custody acceptance, clocks/deadlines, bounded streams, typed
   failure/release facts and the selected launch/descriptor/mount envelope.
   Select authenticated transport and disconnect behavior explicitly. The current
   carrier permits query only through its original live owner; owner death has
   cleanup-only recovery, not production init reattachment. Keep the synthetic
   `Permit`, modes and `keeper-test-journal-v1` private to TEST.
2. **Native client/release owner:** supply the generic strict-TypeScript client,
   its exclusive live/recovery bootstrap and exact keeper/init/image artifacts.
   Qualify isolated TS consumer → supplied client → real keeper/init/Docker,
   retaining lost-ACK/no-duplicate, partial-input, crash and cleanup-debt cases.
   Publish the versioned fixture as dev-only support and reject it in production
   selection. Bind actual artifact/provenance/compatibility identities; Runtime
   must not grow another client, Docker engine or journal.
3. **Foundation/Central and Runtime profile owners, in parallel:** complete the
   reviewed Rust adapter, full Foundation/FMS native coverage and remote native
   check enforcement; separately accept the Linux execution profile, required
   receipts/limits, PA/RS mapping and credential/helper placement. The ordinary
   Darwin profile does not expand by substituting this implementation. These
   are activation prerequisites, not a reason to repeat completed TEST recovery.
4. **Runtime, then LMU I:** consume the client through the existing
   `process.reserve(...).start(dispatch_claim, signal)` and release facts, and
   qualify one complete public Host integration on the exact native tuple.
   Then qualify I's selected dedicated Linux worker, verified-byte payload,
   useful mediated capability and actual receiver allow/refuse/stop. Preserve
   original uncertainty in consumer receipts. H2 and product Run authority
   remain their own delivery boundaries.

Main `16cebfbb40983b2030e9a3ad5d88e135996cc03b` still contains the preparation
README. The candidate stays Draft and unmerged. The repository is public with
an active [main ruleset](https://github.com/agent-teams-ai/custody-keeper/rules/28503301),
but Rust remains `unsupported_stack_pending` under the existing
[admission policy](https://github.com/agent-teams-ai/.github/blob/5a6f97e4caac1bf16ef6360298ed0047be10ece5/docs/repository-admission.md#configuration-set).
The rule currently supplies no required native status checks. A passing fixture
and the maintainer review exception do not satisfy that bootstrap or establish
a production native tuple, hostile execution, H1/H2 or consumer adoption.

### Live source checkpoint — 2026-12-09

This checkpoint supersedes the December 7 live observations above where they conflict; historical test results and exact source identities remain unchanged.

| Owner lane | Current exact observation | LMU disposition |
| --- | --- | --- |
| Runtime provider baseline / H1 | [Runtime #239](https://github.com/agent-teams-ai/agent-runtime/pull/239) is merged as `fd4c9b7d16a9363303c6f32fe188970d61c8cd6a`. Its current-main reconciliation and provider-dependency build order passed the exact PR qualification and resulting-main [full CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48309547524), [Documentation Protocol](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48309547748) and [Node 24/26 compatibility](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48309546571). The earlier stale-base/quick-CI failures remain historical evidence. | Provider workspace adoption is complete; do not reopen #239. H1 still needs the management receiver, durable Run/ResumeGate, actual predecessor barrier, accepted target/current authority, and Runtime's separate no-turn context-application contract. The current interactive API and provider Session do not supply that contract. The bounded owner proposal remains [Orchestrator #168](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/168#issuecomment-7537147767). |
| Runtime receiver authority candidate | [`feat/h1-receiver-current-authority`](https://github.com/agent-teams-ai/agent-runtime/tree/feat/h1-receiver-current-authority) at `1490d08913e9be09e9fd161e033d705c8fd0652c` was 5 commits ahead and 45 behind the recorded provider baseline `fd4c9b7d` at inspection. That historical comparison is not against later Runtime main `20e3802e`; the inspected candidate had no PR and was not accepted. | Inspect/reconcile only at Runtime owner. It does not replace #239 or qualify H1 by branch existence. |
| Runtime steering candidate / H2 | [`feat/interactive-session-steering-20261208`](https://github.com/agent-teams-ai/agent-runtime/tree/feat/interactive-session-steering-20261208) at `5c9a7063106985fc3f0993116d19401db3fbb896` was 10 commits ahead and 3 behind the recorded provider baseline `fd4c9b7d` at inspection, with no PR. Those are historical counts, not a comparison against later Runtime main `20e3802e`. Exact branch review found `createInteractiveSessionFeature` binds `owner.steer`, but `InteractiveSessionOwner` has no `steer` method; the feature is incomplete and has no steering-specific test files in its diff. Runtime issue [#288](https://github.com/agent-teams-ai/agent-runtime/issues/288) records the compile-time defect and bounded completion requirements. | This branch is not H2 evidence. A steer/queued input/restart is not the selected safe model-step handover. H2 still needs the existing application-owned completed-response/next-request loop, immutable offered-tool identity/schema, all old call settlement, current Run authority and one useful successor request. No such accepted loop was found in the current owner inventory. More importantly, Orchestrator's accepted [ADR-0119](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/decisions/0119-manual-after-turn-portable-continuation-design.md) explicitly excludes live step switching and LMU H2; it accepts a manual after-turn fresh-target design, not H2. The LMU D7 H2 selection and this later product boundary therefore need an owner-approved successor decision before H2 production implementation. Orchestrator [issue #167](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/167) records the exact conflict and decision options. Do not infer that ADR-0119 or its #159/#163 work authorizes H2. |
| Orchestrator Run / FMS consumer | [#159](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/159) remains the merged lost-publication-reply TEST witness. [#169](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/169) qualified all nine OD-035 engine/platform jobs; superseded #163 stays closed. [#170](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/170) adopted published FMS 0.4.10 with Foundation 4.2.2. Its actual [1000-feature run](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48324460011) failed the unchanged 60-second source deadline before any completed FMS checkpoint; 8/100/500 remains separate. [#160](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/160) is now merged as `bf8b5f672dbf5723d411753d03d587039a962201`, qualifying the installed Observation drain against an actual active PostgreSQL read. [#173](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/173) adopts the verified public FMS 0.4.11 in six files (+10/-10), retaining Foundation 4.2.2. Its clean frozen install and all 84 installed package files were verified. Exact-head [Architecture 48433881407/1](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48433881407/attempts/1) passed both full Node checks, PostgreSQL preparation, Windows/macOS Host Control and actual selected 8/100/500; Documentation, Docs Protocol, all nine OD-035 jobs, dependency review and source identity passed. Original common artifact `16348763075`, SHA-256 `032a1d2542ea54d62370749ef5e5c7c31997b6e3ba767a341da0afeb891f2304`, independently qualifies all three complete stages, negative controls and process custody. #173 merged as `2526abd0080782a2ff9627cfbf0624ee7396af76`, with reviewed tree `de3c5270566cf13603ceedce363cd45d5e80c357`. | Neither the FMS adoption nor the drain witness implements H1/H2. Resulting-main [Architecture](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48436243538), [Documentation](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48436243367) and [Docs Protocol](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48436244189) passed on `2526abd0`: all 10 jobs/130 selected steps executed successfully. Its new common artifact `16350450889`, SHA-256 `297b8a8212ee7fd3962f86718817cbf847c309b726c708cd76b13455ffce1f79`, independently qualified all three rows at that clean source. The separate complete installed 1000-feature row subsequently passed through the existing local series command on clean `2526abd0`; the [sealed qualification record](../research/evidence/fms-installed-1000-20261210.json) binds its exact source, packages, original archive and nine executed stages. Source took 21,423.291 ms and the whole row 148,034.493 ms, within the unchanged 60/180/120/600-second source/compiler/runtime/whole limits. Independent original-artifact review verified all 8,019 input hashes, 24,057 final emitted files, runtime outcomes, source restoration and native custody. This is local private TEST evidence, without a hosted 1000 run or production-capacity claim. The previous failed 0.4.10 run and local compiler failures remain failed evidence. |
| FMS measured correction | [EF #523](https://github.com/agent-teams-ai/engineering-foundation/pull/523) is merged as `07b8c1427c7cdd099df289d298224b72289d1466`, with tree `087da3e6ccddaac3eaac272a388705392dc3c966` identical to reviewed final head `ff274f9f4bdde49705c14623646fc0c0e0b5cce8`. [Full CI 48348509556, attempt 3](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48348509556/attempts/3) passed all 35 jobs. The implementation preserves exact-segment feature/role ownership and resolves assembly owners once. Its packed source-only candidate completed the unchanged checker on 8,019 retained input hashes in 27,624 ms; 95 focused FMS cases and the unchanged 31-case cancellation contract passed. | Generated [#524](https://github.com/agent-teams-ai/engineering-foundation/pull/524) merged as `13a48361f7a24fd21bac9171d3f52aaf14ccfa58`, tree `41a04e68fa7afa2e2a92a3fc90777cf5919c035a`, after [all 35 CI jobs](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48388478613), [CodeQL](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48388484218) and [release attestation, attempt 3](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48365221763/attempts/3) passed. [Publication 48395981310](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48395981310) failed before publishing: the reused Docs Protocol 0.7.2 coordinate has a changed packaged README. All other 356 package members and all six other reused-package identities match. The integrity guard remains unchanged. Repair [#532](https://github.com/agent-teams-ai/engineering-foundation/pull/532) merged as `4e3299cd726fe772dce3b1600403127f3867c51c`; its [source CI](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48402997533) and [resulting-main CI, attempt 2](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48407481284/attempts/2) completed the full 35-job matrices. The actual Changesets plan selects Docs Protocol 0.7.3 and its organization/MCP adapters 0.11.2/0.2.16. Generated [#533](https://github.com/agent-teams-ai/engineering-foundation/pull/533), reviewed head `d65ca1eb53afc7ef89ba8474a35e84cff5c1bc95`, passed [35 CI jobs](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48411459655) and [ordinary PR CodeQL](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48418895561). Release attestation attempt 2 failed the exact dispatched-analysis timing check. [Attempt 3](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48407481353/attempts/3) passed with its exact bound [35-job CI matrix](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48420442345) and [CodeQL](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48420447159). #533 merged as `839ac1be3839717a6068de5cdda58fdad91ca0a9`, preserving the reviewed tree `e3a20c87e0df3f788d1ab65736eab3c51dd04610`. Resulting-main [CI 48425884148/1](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48425884148/attempts/1) passed all 35 jobs, and [publication 48425884095/1](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48425884095/attempts/1) completed successfully. The public FMS 0.4.11 archive, 60,183 bytes, has SHA-256 `8bdf27e72b1e54829b8aebda8e775972461fb5f89fc72c12b751712706e6cf10` and is byte-identical to the original ordered candidate. Official npm and Sigstore verification confirmed registry signatures, transparency and the signed source/run binding to `839ac1be` and that publication attempt. Its unchanged optional Foundation peer admits the retained 4.2.2 consumer pin. The exact public-package adoption is merged in Orchestrator #173 and all normal resulting-main checks passed. The separate installed 1000-feature source/compiler/runtime qualification subsequently passed locally on that exact resulting-main source, with independent review of the [original evidence manifest](../research/evidence/fms-installed-1000-20261210.json). The 60-second source limit and all other limits remained unchanged; historical failures remain retained. |
| Native execution / I | [Custody Keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1) remains intentionally Draft and unmerged. The normal [node-or-bun 0.3.0 release](https://github.com/agent-teams-ai/node-or-bun/actions/runs/48381545995) is complete. Exact seven-call Keeper adoption at `a06656066d27bded685a72c86262ca2d4d1f5d77` passed [96 native cases](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48385023076). Shared development support `dd0850a07c7d9c295b418f455049c63676c65258` exports the bounded typed original-close/report observer inside the existing `client.tgz`; its [original qualification](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48389802938) passed 100 cases and eleven actual packed-helper observations. Qualified two-case caller `7c590cb9ad42a887d0e430494ed7924c2739d37e`, tree `49a3457e1afe27c6833f49e453c38d817ada469a`, pins Runtime `df9be89b2d8c300035257e5a9c7f57f12fff6bfb`. [Joined run 48398297254/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48398297254/attempts/1) passed all six jobs/73 steps: 100 native cases, four repeated owner relocation cases and two real PostgreSQL/native fault cases, with no skipped cases. | [Runtime #292](https://github.com/agent-teams-ai/agent-runtime/pull/292) merged as `4207e99e8a61e3a590cbdbef7b234a6727f57c03`, tree `6c2e52dfaca238c3338f2262cecfe2deabb7955b`, after exact-head [CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48397989835), [Node compatibility](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48397989483) and [Docs Protocol](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48397989917) passed. Resulting-main [CI 48402771261](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48402771261), [Node 48402771436](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48402771436) and [Docs 48402771950](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48402771950) passed at the exact resulting-main source. The main CI completed all 24 selected jobs, with the unselected `foundation/pr` lane skipped. The bounded development TEST binds that exact source/current-image tuple; both fault outcomes retain `reconcile_required` and mint no product closure receipts. Preserve final/latest observations, incomplete-output facts, unknown write effects, the nine-member export and explicit Draft gate. [Runtime #293](https://github.com/agent-teams-ai/agent-runtime/pull/293) adds a third development fault case for all four retained PostgreSQL pool clients, original native close and an un-aborted Runtime budget. Its ordinary CI/Node/Docs passed, but both [joined attempts 48410782950](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48410782950) failed prerequisite owner relocation at the unchanged 3,000 ms create deadline; PostgreSQL cases did not run. Each unknown create retains separate cleanup debt. The native-owner diagnostic caller `9a73ce3` passed 104 distinct native cases, but its [callee 48422459322/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48422459322/attempts/1) again failed `t08`; PostgreSQL cases did not run and a third debt remains open. The reported elapsed time of 3,001 ms exposed an overly strict diagnostic selector, corrected and independently reviewed in `be596fc9d39ad992b05fadf18f412efc78e55a52` without changing the 3,000 ms budget or native payloads. Its [new original joined run](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48427318076/attempts/1) passed all six jobs/73 steps: 104 distinct native cases, four repeated owner cases and all three real PostgreSQL/native cases. Original native close completed while four real database clients remained held, before Runtime Stop and without aborting the same Runtime signal; the raw native deadline explains the exit. The durable result remains `reconcile_required` with zero provider/workspace/snapshot/publication effects. Independent reviews qualified the exact current source/image/artifact; the three older unknown-create debts remain open. Runtime #293 merged as `f231c4df4950e46bcd716cc65f9e8bf8b65a9fe3` with the exact reviewed tree. Resulting-main [CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48429119843), [Node](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48429119983) and [Docs](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48429120501) passed on their first attempts; all 24 selected CI jobs executed, with the unselected `foundation/pr` route skipped. Production-native profile, product join and admission remain unfinished. |
| Runtime capacity / C0–C3 | [Runtime #291](https://github.com/agent-teams-ai/agent-runtime/pull/291) merged the concrete C0 owner/charge/release inventory as `20e3802eac5432fae008d95c8adea16a86113038`. Its exact PR and resulting-main [full CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48356478509), [Documentation Protocol](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48356479915) and [Node 24/26 compatibility](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48356478447) passed. The [maintained plan](https://github.com/agent-teams-ai/agent-runtime/blob/20e3802eac5432fae008d95c8adea16a86113038/docs/architecture/capacity-admission-delivery-plan.md) distinguishes existing per-operation/session limits from absent production `ExecutionCapacityPort` and `CapacityLeaseMonitor`. | The inventory increment is complete; first-pool/resource-vector policy, quota and retention values, fair/control reserves, native worker joins and C1–C3 implementation remain unfinished. #177/#264 planning and #269 navigation do not qualify these mechanisms. #257 is closed, but its [owner direction](https://github.com/agent-teams-ai/agent-runtime/issues/257#issuecomment-7352045602) still defers broker-session operation/deduplication to v3 S2/S4. Preserve that direction and the separate applicable product §9 work; FMS scale evidence does not qualify runtime capacity. |
| A.1 author usability | The agent-authored reproduction in LMU #39 remains completed; the blind independent human timed author task is still unperformed. The exact trial protocol and evidence requirements are tracked in [LMU #46](https://github.com/agent-teams-ai/live-module-updates/issues/46). | Keep the one real human usability trial open. Machine build/test timings are not human author time. |
| J1/J2 Browser/Desktop | Existing J0 and fixed-content TEST evidence remain scoped to the Browser/Desktop fixture; [Frontend #8](https://github.com/agent-teams-ai/agent-teams-frontend/issues/8) has no qualified product management join. The bounded proposal is reviewable in [Orchestrator Draft #172](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/172), head `ce18512249c1fa6bc12ee015fed14574117ebe86`: it records missing trusted actor/subject/delegation, Target/authority, current read, presence/freshness and single O3/O4 receipt bindings without selecting unknown provider inputs. | Preserve ADR-0121's accepted six-field summary, one Linux Host and action-bound human activation. The proposal does not make ordinary reads human-only, add another store or grant implementation admission. Docs/changed/fast checks passed; the local full check reached the required Manifest PostgreSQL precondition and failed because that environment was absent. The exact-head [Architecture run 48366492554](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48366492554) passed all five jobs, and [Documentation Protocol](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48366493186) and [Documentation](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48366492232) passed. Real PostgreSQL package tests ran; the unchanged trusted selector omitted the installed Manifest, OD-043 native and eight-feature installed-growth suites as `complete-change-has-no-native-input`. This qualifies the proposed documentation change, not a new native campaign or actual Browser/Desktop receiver. The proposal stays Draft. |

Runtime [#288](https://github.com/agent-teams-ai/agent-runtime/issues/288) remains open; the missing `owner.steer` method was rechecked on the exact steering source above. The separate #239 dependency-build correction and current-main reconciliation are now merged and qualified; they do not implement steering or H1 context application. Orchestrator #168 tracks H1 Run/ResumeGate; #167 tracks the H2/ADR-0119 decision conflict. No LMU lifecycle, permission store, scheduler, active-head state or product pin was added. This is a source/owner inventory refresh, not a new production qualification.

The concrete J prerequisite is the product installation/publication/receipt
boundary. An existing React/Radix/Electron shell is available in
[Agent Teams Desktop `938a9cc1`](https://github.com/777genius/agent-teams-ai/blob/938a9cc18edaff7f156952748bb471ff59faaa97/src/renderer/components/extensions/plugins/PluginsPanel.tsx),
but its [installer](https://github.com/777genius/agent-teams-ai/blob/938a9cc18edaff7f156952748bb471ff59faaa97/src/main/services/extensions/install/PluginInstallService.ts)
delegates to Claude CLI. Its request contains plugin/scope/project identity and
its result has idle/pending/success/error states; it does not supply LMU candidate/
expected-head/basis review, original receipt lookup, unknown reconciliation or
active/retiring generation facts. This legacy shell is reference-only under the
repository's greenfield ownership rule, not a selected production consumer.
The new presentation owner must qualify its actual management contract and
renderer; the legacy CLI outcomes cannot be relabeled as that contract.

Orchestrator's actual [Agent Context API](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/bf8b5f672dbf5723d411753d03d587039a962201/packages/contexts/agent-context/src/features/sandbox-manifest/application/api.ts)
provides `getManifest`; the installation/publication source slots in OD-043 are
still proposals. [ADR-0121](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/bf8b5f672dbf5723d411753d03d587039a962201/docs/decisions/0121-first-server-manifest-summary-profile.md)
already accepts the six-field summary, one authoritative Linux Host and
action-bound human activation, while retaining the concrete implementation,
authority, presence, foundation and role qualification. Those three product
choices must not be requested again. Platform's
[managed installation policy](https://github.com/agent-teams-ai/agent-teams-platform/blob/a6895b02fc0bd1fbb0b9197dca914ec4cce7033d/architecture/managed-installation/managed-installation-policy.yaml)
is designed rather than an implemented extension Host; its project/deployment
receipts have a different owner and purpose. EF's
[verified-artifact boundary](https://github.com/agent-teams-ai/extension-foundation/blob/6acc7bb5c34b21e5fbf28dd95d37c65b0261ce71/packages/node-artifact/README.md)
provides inert verification/content capture and evaluation, not a product
installation/head/attempt store. Materialize and qualify the selected owner
boundary before attaching the native management journey; do not invent a
replacement grant authority or another product to stand in for that work.

The completed export remains development support, not an admitted Runtime
profile. The existing ordinary product profile remains the frozen macOS/Codex
path; `OrdinaryProcessReservation.close` still requires its own output-drain and
process-group facts. Keeper's root `BootstrapClose` reports the original
child/EOF/error facts only. The development-only
`@custody-fixture/client/development-support` subpath now exports bounded fixture
configuration and a typed observer of the retained original close/report,
including resource-removal, init-settlement and journal acknowledgements.
It stays inside the existing `client.tgz` and nine-member archive and performs
no stop, recovery or cleanup actions. Runtime consumes that typed projection
without parsing private reports or journals or inventing product closure facts.

The qualified [two-case PostgreSQL/native TEST](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48398297254/attempts/1)
passed both fault cases. Lost start acknowledgement follows an original correlated
`init_result`; the retained handle is stopped/joined once. Lost claim
acknowledgement follows a real PostgreSQL commit and acquires no native resource.
Both remain durably `reconcile_required`, without product closure receipts or
provider/workspace/snapshot/publication effects. Qualified SDK/native bytes are
pinned to support source `dd0850a07c7d9c295b418f455049c63676c65258`; the exact
current export source/run/attempt, image ID and image archive digest are frozen
before the original owner loads the image or Runtime acquires native resources.
A rebuilt image is not assumed equal to that earlier support image. The current
export and image identities are retained in the
[active native checkpoint](competitive-extension-implementation-plan.md#resulting-main-qualification-checkpoint--2026-12-09-verified-delivery-and-remaining-work).
Production-native profile, product closure mapping and admission remain separate
unfulfilled requirements.

The next development fault case is implemented and independently source-reviewed
in [Runtime #293](https://github.com/agent-teams-ai/agent-runtime/pull/293),
head `a2a4fbeee7c8f995a9cf0469308402738df76537`. Its ordinary
[CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48410066113),
[Node compatibility](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48410065991)
and [Docs Protocol](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48410066988)
passed. The case's assertions require retaining all four actual PostgreSQL pool
clients and observing the original native close before Runtime requests stop,
with the original Runtime abort signal still clear and positive remaining budget.
The first two qualification attempts, [caller run 48410782950 attempts 1 and 2](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48410782950),
failed the prerequisite owner relocation case `t08` at the unchanged 3,000 ms
Docker create deadline, before native preparation or any PostgreSQL case.
Each original CLI child was joined during cleanup, but each create outcome and
daemon generation remain unknown with separate retained cleanup debt. A third
failed diagnostic caller retained another such debt. Those attempts did not
execute or qualify the PostgreSQL cases. The subsequent independently reviewed
[original run 48427318076/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48427318076/attempts/1)
passed all six jobs/73 steps, including 104 distinct native cases, four repeated
owner cases and all three PostgreSQL/native cases. Runtime #293 then merged as
`f231c4df4950e46bcd716cc65f9e8bf8b65a9fe3` with the exact reviewed tree.
The [current native checkpoint](competitive-extension-implementation-plan.md#resulting-main-qualification-checkpoint--2026-12-09-verified-delivery-and-remaining-work)
retains its actual source/image/artifact identities and causal observations.
The three historical unknown-create debts stay open; this success does not
prove their cause or replace the original failed evidence.

The separate local 1000-feature compiler diagnostic retained the same source
hashes and unchanged limits but ended with `SIGKILL` after 34,676 ms, before
compiler output or runtime execution. Its cause is unproved; it is neither a
TypeScript diagnostic nor completed native acceptance. The original hosted
60-second source failure and this diagnostic remain failed evidence. A later
single controlled compiler diagnostic, using exact Node 26.12.1/TypeScript 7.0.2,
the same 8,019 retained inputs and four root configurations, also ended with
`SIGKILL` after 29,551 ms without compiler output or runtime execution. The host's
global OOM-kill counter rose by one; it does not identify that process as the
victim or establish the earlier failure's cause. No limit or check was relaxed.
After executor recovery materially improved observed available memory, one
complete subsequent local series on the actual published successor passed all
nine source/compiler/runtime stages with the same limits. The
[sealed record](../research/evidence/fms-installed-1000-20261210.json) binds clean
Orchestrator `2526abd0`, FMS 0.4.11, Foundation 4.2.2 and the original archive.
Independent review verified every retained input/output hash and native custody.
This local success neither creates a hosted workflow result nor establishes the
cause of either earlier compiler failure.

### Owner steering and recommended sequence — 2026-12-09

The owner has deferred the H1/H2 production choice and asked to continue the
already defined engineering work while recording a recommendation for later
selection. This leaves the existing implementation-admission and ADR-0119
boundaries in effect. No new H1/H2 production admission has been granted.

**Recommendation for that later decision:** deliver H1's manual after-turn,
fresh-target continuation first, preserving the logical Run/Participant/
Conversation identities and reusing the existing Operation, outbox and selected
Coordination/Temporal owner contracts. The durable Run/ResumeGate join remains
implementation work under [Orchestrator #168](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/168).
This follows the accepted terminal boundary and has a concrete original-command,
authority, predecessor-settlement and recovery contract to qualify.

Keep H2 as a separately proposed successor stage, after selecting and qualifying
the actual application-owned completed-response/next-request loop, immutable
offered-tool identity and settlement of every old call. The current opaque CLI
turn and steering paths do not establish that capability. [Orchestrator #167](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/167)
remains the explicit ADR-0119 successor decision. This recommendation is not an
accepted deferral or removal of H2 from the overall A–J acceptance.

Proceed independently with the bounded FMS release repair, registry verification
and installed 1000-feature source/compiler/runtime qualification. Retain the
qualified Runtime resulting-main checks and exact native/PostgreSQL TEST tuple
above. C0 policy completion, C1–C3 implementation and the applicable
product §9 seams remain separate owner work. Preserve production-native,
product-authority, UI and real-human acceptance requirements.

## 3. H1.0 — concrete independent native discriminator

Delivered through [#28](https://github.com/agent-teams-ai/live-module-updates/pull/28);
see the parent [completion ledger](competitive-extension-implementation-plan.md#implementation-continuation-and-completion-ledger)
for accepted source and resulting-main evidence. The sequence below is its
retained acceptance contract, not an instruction to add a duplicate case.
It extends the existing packed operation campaign without another Host,
fixture runner or public API. The independent Native Node and Chromium Hosts
already exercise real resource leases through public GM/LMU surfaces. Their
existing onNextUse hook runs inside an actual admitted generation invocation.

1. From within A's real resource use, start B with one immutable attempt ID;
   retain the returned handle in the detached test owner and return from the
   callback. Keep A's nested operation held at the existing barrier.
2. Lose the original publication acknowledgement after actual canonical B commit.
   Both generations remain charged. Exact replay returns the original handle,
   not another preparation/publication. Reconcile the same receipt.
3. Use B successfully while A remains held. Observe both the actual unresolved
   completion Promise and the work hold; compare the original reconciled receipt
   with the native authority record. A caller waiting on it from inside A would create
   a circular wait. Never simulate success by resolving completion early.
4. Release A; the nested result still uses A. Observe original completion,
   actual single A retirement, live B registration and unchanged unrelated
   resource. Require one publication call and one actual owner receipt.
   The existing native teardown joins every owner.

The named row is in the closed case census. Keep all six existing deliberate
defect controls. The added scenario discriminates reentrant replacement from
the existing external held-cohort and reentrant-close cases. The fixture
authority is native local state, not a deployed durable Run ledger or signed
self-management receiver. The actual runtime contract does not change. Current
#24 modifies only the unrelated multiple-delayed-attempts hunk of host-cases;
preserve it on integration. Reconcile the actual final base, not a historical
patch assumption. No new dependency or workflow. Estimate 0 production /
30–45 TEST LOC, reliability/confidence/complexity 9/9/3.

## 4. H1 — implementation packets and acceptance

### H1a: establish provider terminal semantics

Continue [Runtime #239](https://github.com/agent-teams-ai/agent-runtime/pull/239).
Its PR head remains `7805dbf49d298f21bbb489faa99fe79a1116c17a`; the current reviewed
preparation is
[`c8aa8e13`](https://github.com/agent-teams-ai/agent-runtime/commit/c8aa8e135c630f5f21cdfbf2269a6777e60745eb),
tree `978bb00c6a6b3b51f419b8c0b83380004bcac08a`, on
`prep/h1a-native-terminal-20261202`. Its parent
[`568db629`](https://github.com/agent-teams-ai/agent-runtime/commit/568db6297aba24fdf04bc59a326f01a246e79591)
already reconciles the original PR head with actual main `be8a55df`.
Use this published continuation instead of recreating the merge. It is not a
new qualified PR head, protected adoption or a production receiver/Run result.
The original [137-case provider job](https://github.com/agent-teams-ai/agent-runtime/actions/runs/39533879621/job/119005875583)
remains separate historical evidence.

Completed boundaries, with current and retained evidence separated:

| Boundary | Actual result and retained limit |
| --- | --- |
| Current-main reconciliation | Parent `568db629` preserves the single physical Darwin runner, serial 45-minute route, provider as ninth shard, current CMS pin/Host profile and main's InteractiveSession PostgreSQL case. Its focused CI contracts passed 33/33, including rejecting cases. The CI policy/workflow and asserted package-script fields are unchanged in `c8aa8e13`; 33/33 remains the parent's retained result, not a new run or the whole gate. |
| Cold dependency build | The original [TS2307 quick-job failure](https://github.com/agent-teams-ai/agent-runtime/actions/runs/39533879621/job/119005874970) is corrected by building the experiment's exact dependency closure before its own build/typecheck/test. At `c8aa8e13`, a new frozen 231-package installation, eight-package source build and strict TypeScript 7.0.2 check pass all 26 experiment cases. Every package's `dist` was absent before that build. The interrupted first install is retained; retry used the same frozen lock with one installation worker. |
| Actual SDK terminal barriers | The [existing SDK TEST](https://github.com/agent-teams-ai/agent-runtime/blob/c8aa8e135c630f5f21cdfbf2269a6777e60745eb/experiments/interactive-provider-contract/test/sdk-process.e2e.test.ts) passes 2/2 against actual native SDK 0.3.305. The original direct-session test holds the real final response after `tool_result`, then observes exactly one next model request and rejects late duplicate authority. The new test uses public `createInteractiveSessionHost` and `createClaudeDriverFactory`, without a production implementation change. |
| Public Host terminal/output barrier | The new native test observes A's actual SDK terminal before Host pumping, then holds the original terminal CAS at sequence 12. B remains admitted but undispatched and has not reached the model at both barriers. Releasing that CAS and issuing two concurrent public dispatches gives one accepted result and one unavailable result, one B model request in the same native session, correct original IDs and B terminal at sequence 21. The real read-only MCP call is observed once; the late permission reply is stale. All 19 existing Host cases also pass. |
| Original cleanup | The new Host case observes original native-child exit 0, stdout/stderr EOF and closure, and separate custody `outputDrained`/`resourcesStopped` facts. Both Host owners dispose; directory reacquisition succeeds; model/MCP endpoints and owned TEST roots close. No cleanup receipt is inferred merely from the terminal CAS. |
| Installed public artifact | Parent `568db629` passed the unchanged packed qualifier 24/24 using actual provider/C/custody archives and frozen donor `c9740b35`. Real PreToolUse binding produces `BOUND_A_ONE` and `BOUND_B_PERMISSION` at MCP with exact session/input/operation/native-tool identities. The retained provider archive SHA256 is `3bebdf744ea4793a6fbb23067e65a4e1cc9674ed8094076c83b1694686a46ace`; all 168 `dist` files also match the fresh `c8aa8e13` build. This is unchanged-artifact evidence, not a newly executed packed campaign. The incomplete auxiliary C-archive snapshot remains excluded. |

Both native SDK tests, the 19 Host cases and the 26 experiment cases ran against
the current published tree with Node 26.11.1, pnpm 11.18.0 and TypeScript 7.0.2;
failures, cancellations, skips and TODOs are zero. The receipt binds the actual
source/build closure and SDK binary. Its final receipt SHA256 is
`f22f55fe5ae576c7a029ba771cd5500dce98b8b1c845e7a19712ffbeb667072a`;
the retained original native log SHA256 is
`a74fbbf09c5d691666d1e22ee76da283a2211dee6668e3163b4edcd4710a5070`.
The four-file continuation changes only that TEST, its public Host development
dependency, the exact lock importer and its existing test source-boundary allowlist.

The previous direct-SDK/packed campaign ran on tree
`9d325eb472d03e7178705e2af125f428d61f7f27`; `568db629` added only two reviewed
documentation corrections. Its 113-document/five-history-control result remains
retained. The current prep-branch [Docs event](https://github.com/agent-teams-ai/agent-runtime/actions/runs/46801431226)
was skipped by the unchanged non-default-branch policy; it supplies no admission
result. Original failures and earlier attempts stay in the owner PR.

Here, per-input output drain means consuming and persisting the ordered provider
output prefix through A's original terminal. Physical stdout/stderr EOF occurs
when the entire native session closes. The Host TEST uses an in-memory CAS store
and a harmless MCP receiver; it does not qualify production management effects,
PostgreSQL durability, an external output sink or real provider credentials.

Remaining owner work, in order:

1. **Complete the existing tool-adoption route.** Foundation 1.7.2 statically
   initializes Extractor's TypeScript 5.9.3 through its CLI/node-test entrypoints,
   below the 7.0.2 floor. Do not execute that path or override its nested compiler.
   The existing `docs-2026-11-29-runtime-token-v3` tuple selects Foundation 4.2.0 /
   Docs 0.7.0 / adapter 0.9.0. Reconcile the retained
   [Runtime lifecycle run](https://github.com/agent-teams-ai/agent-runtime/actions/runs/46223400131/attempts/2)
   and [Central #486](https://github.com/agent-teams-ai/.github/pull/486), continued
   by [#501](https://github.com/agent-teams-ai/.github/pull/501), with the concrete
   quality-v5/Stack/runtime/lock steps recorded in #239. Retained lifecycle PASS
   does not qualify the full initialized graph. A newer release alone does not
   authorize another unqualified cohort.
2. **Qualify the reconciled owner source through the whole required route.**
   Keep actual Foundation/FMS, typed/native, Darwin and PostgreSQL coverage.
   The old green [PostgreSQL job](https://github.com/agent-teams-ai/agent-runtime/actions/runs/39533879621/job/119005874708)
   includes contained-turn cases only; main's InteractiveSession store case must
   be included before claiming its qualification. Publish the corrected PR head
   through that owner route, then complete accepted-source and resulting-main
   verification. The prep branch supplies source, not omitted-check evidence.
3. **Join the production management receiver and Run owner.** The public Host's
   native terminal → ordered terminal persistence → one next Host input boundary
   is now executed. Preserve that test and its original operation/input identities.
   H1b/H1c still need the real authorized management effect/reply, installed target,
   durable Run/ResumeGate and accepted current continuation authority. Qualify the
   actual PostgreSQL owner and applicable output sink at their boundary. Do not
   replace those missing product facts with the in-memory SDK fixture, a second
   scheduler or a new LMU Run engine.

Keep tool result, provider terminal, output drain, module retirement and product
Run authority separate. Runtime [#271](https://github.com/agent-teams-ai/agent-runtime/pull/271)
owns the design-only no-turn context proposal; it supplies no implementation or
automatic migration authority for this test.

Select the existing interactive Claude session route, conditional on accepted
provider/Host adoption. Use its same logical conversation, explicit operation
identity and an existing owner-bound tool receiver. Prove actual management
tool call/reply and technical terminal/output drain under the selected profile.
Use an admitted synthetic provider for deterministic recovery and the existing
official SDK/CLI localhost fixture for native transport; preserve their separate
claims. A real authenticated provider qualification uses an explicitly authorized
non-production account and a bounded budget. No user project credentials.
As the [existing C qualification route](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/docs/spikes/interactive-session-c-first-slice-qualification.md#promotion-rule)
specifies, missing credentials blocks only real authentication, not maximal
fixture E2E at the Runtime owner. Keep those results distinct from H1c's actual
product continuation; do not create a substitute Run engine to complete it.

Compare the ordinary Codex/ACP alternative only if the leading candidate cannot
supply this contract. Do not retrofit contained-turn or add parallel native
drivers to LMU. A stable management tool name/schema plus runtime-resolved
implementation can avoid replacing native provider configuration. The provider
must actually preserve that stable binding; a fresh tool call cannot inherit
authority solely because a tool name is unchanged.

### H1b: use existing owner facts, no new state machine

| Fact | Store or enforce at |
| --- | --- |
| Initiating Run, authority generation, turn, management command, current stop/revoke and budget | Run/actual management receiver; canonical identities allocated by owner |
| Exact artifact closure, expected canonical head/basis, authorized target, original accepted intent and outcome | Existing management/installation authority, LMU B/C; Run stores only immutable reference |
| Technical session/generation, input/operation, provider handoff/terminal/control/cleanup | Existing InteractiveSession owner and actual provider/Host, not copied into LMU |
| Continuation claim and activation validity | Existing Run durable workflow/ResumeGate; original semantic identity, latest authority and exact receipt |
| Successor input/operation and accepted/unknown provider dispatch | Existing technical session owner; no automatic retry under a new ID |

At tool admission, validate caller scope, exact authorized target and current
grants at the actual receiver. Persist the original management identity before
acknowledgement. Return a bounded pending/refused result, never wait for
retirement of the call that is waiting for the tool result. The separate
management executor waits for the original required terminal/settlement
conditions and rechecks current authority before actual replacement. A wake
is not a resume decision. Stop/revoke before dispatch prevents continuation;
after dispatch, preserve actual original cancel/reconcile obligations.

If stable technical configuration is supported, prefer a new admitted input
in the same ready technical session. If a real restart is necessary, require
an exact qualified checkpoint, same supported config and full old custody
closure; do not use restore to invent compatibility. A changed config with no
supported resume becomes explicit semantic continuation/hold rather than an
automatic new session or replay. Original tool grants do not survive merely
because the provider session ID does.

### H1c: required E2E matrix

| Case | Independent actual oracle |
| --- | --- |
| Authorized request A -> terminal -> update B -> successor input | Original intent once, old tool result under A, useful B, same supported conversation, new technical identity. |
| Lost intent/update acknowledgement; duplicate wake; conflicting payload | Read original outcome/claim; at most one admitted effect and no fresh-ID retry. |
| Stop/revoke after wake, before actual dispatch | Current receiver rejects; no new provider handoff. |
| Held old interaction/output/cleanup; late callback | Original owner stays charged; never dispatch action-capable successor on incomplete settlement. |
| Incompatible configRevision/checkpoint | Actual owner refuses native restore; no silent fresh fallback. |
| Provider/Host loss or unknown acceptance | Preserve original uncertainty and custody; no second send merely because a deadline expired. |
| Independent sibling | Useful sibling work progresses during update/cleanup debt. |

Re-use the existing real provider/Runtime and PostgreSQL/LMU tests; only add
the new cross-owner discrimination. Record exact immutable tool/contract
offer, effect IDs, old and successor technical correlation, native closure,
outcome and source/archive identity. A synthetic owner test is not native
authenticated H1. No H1 completion from H1.0, package conformance alone or
a CLI's exit code.

## 5. H2 — explicit model step, not opaque stack migration

Primary provider sources rechecked 2026-11-30 (external documentation, not
executed provider qualification):

| Alternative | Useful mechanism | Decision/limit |
| --- | --- | --- |
| [OpenAI Responses function calling](https://developers.openai.com/api/docs/guides/function-calling), [conversation state](https://developers.openai.com/api/docs/guides/conversation-state) and [reasoning context](https://developers.openai.com/api/docs/guides/reasoning?api-mode=responses&site_locale=en) | Application runs client tools, correlates outputs and makes next explicit request with preserved provider context. | Leading H2 candidate if an actual existing admitted loop/Provider Access path exists. Verify the selected model, storage policy, exact tool schema update and preserved reasoning at the actual next request. |
| [OpenAI mid-turn steering](https://developers.openai.com/api/docs/guides/steering) | Queued user input may continue after current output/tool work; pending required input can be satisfied by explicit request. | Not a universal safe point: automatic continuations inherit original settings; acceptance means queued input; disconnect does not guarantee queued input survived. Do not layer duplicate create/replay or infer a hot tool change. |
| [Claude Messages client tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls), [parallel tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use) | Application owns tool execution and returns correlated results for all calls in a completed batch. | Alternate candidate; normal documented flow retains tools, so actual changed-tool continuation needs a separate compatibility probe. Server-side loops and missing results are not safe points. |
| [MCP tool list change](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) and [OpenRouter server tools](https://openrouter.ai/docs/guides/features/server-tools/overview) | Discovery refresh and optional provider-hosted tool loops. | Notification is not admission, settlement or proof that old calls use B. Hosted loops are opaque unless actual provider contract proves a supported boundary. |

Initial selected H2 experiment: one application-owned completed response and
one explicit next request, client-executed harmless tool only. No streaming
partial argument execution, provider-hosted tools, automatic steering,
multi-provider fallback or live stack migration. Use existing actual admitted
model-step owner; inventory it before committing production code. If absent,
record that owner prerequisite and size a minimal provider-specific experiment,
not a second model loop in LMU.
The 2026-12-01 Runtime inventory above identified no admitted application-owned
model-step loop. `InteractiveSessionApi` and its driver submit/observe/checkpoint
methods do not establish that capability. Agent Execution and Provider Access
must name the actual owner/adapter and its supported completed-response/next-request
contract before the dependent H2 join; the missing-loop contingency remains at
that owner, outside the conditional H2 adapter estimate.

1. At each action-capable request, capture the immutable offered-tool name,
   contract/revision, exact schema/closure/generation and authority scope under
   current Run/Runtime identity. Store references with the existing owner.
2. Correlate every returned call to its original request and effect identity.
   Validate the original schema and current authority at actual acceptance;
   a reused tool name or provider call ID cannot authorize different bytes.
3. Hold old call A while compatible B is published; settle every old call and
   preserve original output/context/order. Unknown outcome cannot authorize
   an action-capable next request. A typed denied/failed outcome follows the
   selected provider's actual protocol, not a fabricated successful result.
4. Only then construct and claim one next request with B's exact current
   supported offer under current Run authority. Preserve the same product turn.
   Observe actual request, result correlation, and useful B response.
5. Required negative cases: late old call with same-name incompatible B,
   changed args on repeated identity, parallel old call incomplete, stale
   grant, stop before next admission, unknown provider acceptance and context
   incompatibility. Assert no duplicate actual effect or unauthorized dispatch,
   not only a returned status. Preserve original provider context per its
   supported contract and existing retention/budget owner. Do not invent a
   generic replay/compaction layer.

## 6. Critical review passes, cost and stop conditions

These ten self-review perspectives refine the packet; they are not ten
independent reviews or ten executed E2E campaigns.

| Pass | Counterexample and resulting boundary |
| --- | --- |
| 1 — duplicate ownership | Runtime interactive owner already exists; remove any proposed session engine or provider-loop code from LMU. |
| 2 — circular wait | A waits for update completion that waits for A. Test H1.0 on existing native Host; return pending intent in product flow. |
| 3 — result ambiguity | Client-consumed/interrupt acknowledgment does not prove terminal or cleanup. Preserve original typed settlement. |
| 4 — changed configuration | Checkpoint restore cannot ignore configRevision. Prefer stable binding; qualify actual successor before native-resume claim. |
| 5 — duplicate wake | Durable wake and provider request are separate. Check current Run authority and exact original intent at actual dispatch. |
| 6 — lost receipt | Read original identity and retain unknown; never repair uncertainty by issuing another effect ID. |
| 7 — parallel calls | A completed model step still has multiple unresolved calls. Settle all original accepted calls before successor offer. |
| 8 — steering and discovery | Input queued / tool list changed does not qualify changed execution contract. Explicit provider-supported request boundary first. |
| 9 — credentials/production | Synthetic, actual SDK transport, real authenticated provider and deployed product are distinct gates; no production secrets in fixtures. |
| 10 — economy | One selected provider and one useful operation, existing owners and tests; no new scheduler, universal tool schema, dependency, database or framework. |

| Slice and delivery state | Original incremental estimate | R/U/C |
| --- | --- | --- |
| H1.0 native packed discriminator — delivered in #28 | 0 P / 30–45 T | 9/9/3 |
| H1 actual owner joins beyond H1.0 | 600–1,300 P / 1,000–2,000 T | 8/7/6 |
| H2 beyond H1, if existing admitted loop supports it | 500–1,100 P / 900–1,700 T | 8/6/7 |

These are the parent plan's conditional budgets, not added scope or a mandate
to write that many lines. Re-estimate only from the actual owner inventory.
If the application-owned model loop or product ResumeGate is absent, name
the missing owner contract and continue independently available work. Do not
hide its implementation cost in LMU. Each actual source change follows the
existing normal review, exact-head native/packed checks, ordinary merge and
resulting-main evidence. This plan and H1.0 do not authorize a product release.
