# Competitive extension and live-evolution implementation plan

**Priority: IMPORTANT — owner-requested implementation TODO.**
Version 7, 2026-11-28. Completed substantive, owner-triggered planning
reviews: **7/7** (see section 12). **Owner review completed; bounded D7-1–4
implementation authorized on 2026-11-28.** The integrated proposal,
comparison, estimates and material decisions were presented before that
authorization. Continue the selected implementation and E2E through the
actual owning contracts; publishing the plan alone does not complete the goal.
This is the single coordination plan for the competitive extension journey.
It is not an accepted ADR, package admission, product rollout, stable SPI,
completed E2E or authorization to implement every optional profile.

Read the [existing foundation delivery plan](foundation-delivery-plan.md),
[operation usage](../architecture/cooperative-operation-usage.md) and
[owner choices Q1–Q7](../decisions/open-decisions.md). Keep their accepted
contracts, applicable qualification gates and source evidence authoritative.
This plan selects the recommended order and bounded implementation experiments,
not another lifecycle engine or a duplicate owner decision.

**Current assignment (2026-12-14):** the [contract-first six-lane
continuation](#14-contract-first-live-evolution-foundation--2026-12-14) extends
the completed LMU-only delivery. Use its current contract gates and owners;
the historical receipts below are unchanged. Runtime/Keeper remain paused.

## LMU-only continuation — 2026-12-11

The owner's current assignment is to complete **LMU-owned** work end to end.
It supersedes the older cross-repository execution instructions below for this
agent's scope. Runtime and Custody Keeper development, including new TEST or
integration work, are **paused until the owner explicitly says “ГО”**. A generic
instruction to continue E2E does not resume them. GM and EF/plugins keep their
own implementation owners. `Live-update-first` applies across these systems
without making them mandatory runtime dependencies of LMU’s portable core
or implementation responsibilities of LMU.

Successor, 2026-12-12: current private installation follows the
[tutorial](../tutorials/first-live-update.md); the [scale and continuity ledger](../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
owns the delivered 0.2 source/archive/reader evidence. The assigned
[DX and compatibility increment](../reference/lmu-dx-and-compatibility-implementation-plan.md)
has its own execution ledger. The table below preserves the earlier checkpoint,
including retained 0.1 delivery; its original results remain historical.

| LMU completion axis | Verified state and remaining acceptance |
| --- | --- |
| Selected cooperative operation and native fixtures | Main `e525b13352b2f17c3e04750797ec4fe899eacd5b` passed [Native 48583365598/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583365598): 138/138 separately on Node 24.22.3 and 26.12.1, zero failures/cancellations/skips/TODOs. [Packed 48583365474/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583365474) passed 49/49. The PostgreSQL/native report is complete, with eight authority laws and 64 rows: 53 positive and 11 expected refusals. Nested reports are not extra runner-test totals. No new independent missing LMU mechanism has been identified in this accepted profile. |
| Exact private delivery | #58 qualified producer source `31e19fb825d8652bd709a30ec292fe281bf1edb9`; #59 retained its original archive at merged commit `e525b13352b2f17c3e04750797ec4fe899eacd5b`. The [retention packet](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md) owns the 30,580-byte/41-member archive, its SHA-256/SRI and unchanged producer receipts. This selected private delivery does not require npm publication. |
| Repository readiness | [LMU #60](https://github.com/agent-teams-ai/live-module-updates/pull/60) delivered portable Docs at merged main `0716fed281fcffacd10e3dce9973a9aca903ed0e`; native/admission checks passed on that main. [Central #595](https://github.com/agent-teams-ai/.github/pull/595) merged the individual registration as pending. Strict identity ruleset `29291406` and native/admission ruleset `29291958` are installed; existing rule `28503084` is unchanged. The [readback](../research/evidence/lmu-required-checks-20261211/readback.json) is `configured_not_live_qualification`, while the source inspector remains `configured_not_qualified`. Full ordinary Central admission still needs its governance owner's source successor. [BOOTSTRAP](../../BOOTSTRAP.md) owns the exact delivery, permissions and check-source distinctions. |
| A.1 independent human acceptance | [#46](https://github.com/agent-teams-ai/live-module-updates/issues/46) remains open with no real human result at this checkpoint. Use its prepared protocol with one independent developer who has not seen the example, prior reproduction or walkthrough. Preserve `humanTrial=false` and `handsOnTimeMeasured=false` on the existing agent artifact. Record actual hands-on/wait time, useful signed contribution, refusal, disable/remove and friction; fix only demonstrated defects through normal review and qualification. |
| Downstream product and stronger profiles | [Orchestrator #174](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/174), observed at `2bbe160938b59530513cd345744c0741cd14476d`, is a private installed-archive TEST candidate and retains `productionAdmission:false`. Its owning delivery is separate. H1/H2, Runtime C0–C3, production I and actual J management/UI acceptance retain their original requirements; their missing owners are not implemented inside LMU. The Runtime/Keeper pause applies before any dependent continuation. |

The required-check installation is an actual owner Settings observation with
API readback of both new rulesets, not a new live merge-denial qualification.
Identity success belongs to PR #60 head `b9d337290240904c2933a914ead0a0e63437ed9a`;
the three native/admission contexts succeeded on main `0716fed281fcffacd10e3dce9973a9aca903ed0e`.
No four-context success is claimed on the squash main SHA. The original failed
Native and Packed attempts remain linked beside their successful later attempts
in [BOOTSTRAP](../../BOOTSTRAP.md). Its administrative API 403 is a capability
limit; the observed owner route completed installation and readback independently.

### Supported private delivery contract

[ADR-0001](../decisions/0001-cooperative-update-profile.md) and
[ADR-0007](../decisions/0007-dual-node-private-qualification.md) already select
the profile. Consumers install the retained archive through their ordinary
package manager/lock, pinning the full **merged retention commit**, archive path
and recorded SRI. The producer source alone is not the retention URL, and a
moving branch or expiring Actions artifact is not the durable package identity.
The archive and original receipts remain byte-for-byte unchanged.

The declared Node support is exactly **24.22.3 or 26.12.1**. Existing Chromium
and Linux Electron/native fixtures retain their separately recorded environments
and limits; the outer Node version does not qualify a different Electron runtime,
arbitrary Desktop OS or hostile UI. Use the archive's existing root and optional
exports without inventing a new stable public SPI or versioning promise.

The Host still owns canonical state/head, current authorization and original
attempt lookup. LMU coordinates the selected cooperative update operation;
composition and physical cleanup stay with their existing owners. An adopting
consumer qualifies its actual adapter, authority laws and useful native behavior
on the installed artifact. Producer qualification does not supply a product
permission provider, provider loop, native sandbox or production admission.

### Remaining execution order

Preserve delivered portable Docs, the installed strict required checks and the
already qualified private archive. Deliver each further authorized LMU change
through review, applicable exact-head checks, ordinary merge and resulting-main
checks. Full ordinary Central admission retains its separate governance owner;
pending individual registration and configured rules do not complete that gate.
Keep A.1 ready for the genuine independent participant and record a result only
after that trial occurs. Repair any demonstrated LMU defect through the same
delivery path. The wider A–J programme remains documented below with its original
owner requirements; it is not a mandate to resume paused repositories or build
their replacements here.

## Owner decision brief — round 7

**Recommended direction:** keep the existing GM/EF/LMU/Runtime architecture;
finish its actual delivery, then implement the bounded competitive profiles.
Do not build a rival plugin framework, supervisor, workflow engine, global
registry, or universal migration/renderer. Preserve the plain typed library
path. Make deployment and replacement independent by choosing coherent
ownership domains before composition, not by inserting runtime indirection
into every feature.

### What the final review changed

| Cross-cutting check | Disposition and concrete consequence |
| --- | --- |
| Ownership and reuse | Fixed-domain immutable replacement first; only compute dynamic impact across actual admitted owner facts. No partial mutable Assembly or distributed atomic cutover. C may shrink when the fixed domain already supplies the required evidence. |
| Reliability / recovery | Separate canonical committed receipt, serving availability and useful result. A revocation after commit cannot rewrite a historical receipt or keep an unknown operation falsely pending forever. B's adapter must pass actual authority laws and recovery, not invent a new local head. |
| Resource continuity | First overlap-safe profile only; exclusive resources need an explicit release/transfer or controlled restart. Current LMU close seals its whole domain; it is not an exclusive-resource handoff API. Finite coordinator renewal is not the same as recycling a plugin process. |
| Security / portability | The verified-code cross-realm transfer gap affects **G as well as I**. Count that EF change once in G and reuse it in I. I's initial dedicated Linux no-network profile is bounded, not a shared-host hostile-code guarantee. Actual Browser/Desktop and untrusted targets remain required strategic delivery concerns; Node/browser fixtures do not qualify Desktop. |
| Agent behavior | H1 ends the holding turn; H2 uses an actual supported step boundary inside a logical turn. No provider-internal stack migration; old tool offers and original receipts stay bound; stop cannot become wake. Missing model-loop/continuation ownership is a separate prerequisite, not hidden in adapter LOC. |
| DX/UX and maintenance | One external author task and one native management surface. Delete authoring wrappers without measured benefit; keep test ownership with existing boundaries. No new package, universal SDK or harness just to organize the plan. |
| Performance and deployment | Bound resource and management/control capacity along the actual path; no global fleet scan or per-agent graph recompile. Qualify local and bounded hosted profiles; measure bottlenecks before topology changes. |
| Delivery and estimates | Distinguish existing owner work, first-profile increments and prerequisites. Recalculate full combined ranges in §10; not a budget for building the entire greenfield system, native executor, or every OS/provider. Verify actual admission/publication, not only fixture CI. |

### Where the programme should win (not achieved benchmark scores)

The exact 2026-11-28 source recheck includes
[OpenClaw 2a800582](https://github.com/openclaw/openclaw/blob/2a800582b2e8c2f36bc02b610270cc6264b098b9/docs/plugins/manage-plugins.md)
and its [overlap/handover manifest](https://github.com/openclaw/openclaw/blob/2a800582b2e8c2f36bc02b610270cc6264b098b9/docs/plugins/manifest.md),
and [Paperclip c5747145](https://github.com/paperclipai/paperclip/blob/c57471459f81dd5c6ccd45b7ff9eab3beed3553c/doc/plugins/PLUGIN_SPEC.md).
The comparative evidence in §§3/11 is source/documentation or bounded
own-only evidence, not a matched executed competitor suite.

| Dimension / industry reference | Their existing strength | Our target and honest comparative assessment |
| --- | --- | --- |
| OpenClaw | Real external plugin installation, consent, selective reload with unrelated instances retained, opted-in overlapping generations, safe-step handover and reloadAndResume | Match these useful behaviors first. Differentiate only if our coherent dependency/owner scope, original effect/receipt recovery and observed process disposal reduce real disruption/debt. OpenClaw's selective modes must be included in any comparison; independent-work continuity is not uniquely ours. |
| Paperclip | Plugin worker RPC, typed capabilities, built-in and distributed plugins, UI surfaces and managed image packages | Aim for reusable headless behavior, scoped verified installation and independently testable native custody. Its inspected specification still cautions about same-origin UI trust and dynamic multi-node installation. We have not yet delivered multi-node install either. No superiority claim from either project's proposal alone. |
| OSGi / JetBrains | Mature affected wiring, retained revisions, unload eligibility, disposers and restart diagnostics | Apply the useful semantics to our TS/agent contracts. Target smaller explicit cohorts and safe update without forced whole application restarts when supported; parity on basic unload safety, no claim to beat JVM classloader semantics with ESM. |
| VS Code / Backstage / Grafana | Mature developer ecosystems, lazy activation, explicit Host placement, extension composition, native plugin authoring and operator tooling | Keep ordinary code independent of the plugin runtime, offer one easy external author path and truthful install/use/impact projection. We currently lag their ecosystem maturity and cannot claim easier authoring until measured. No universal frontend extension tree or SDK copy. |
| Temporal / Envoy / Kubernetes | Durable version-aware workflows, configuration acknowledgements, fair admission and resource isolation at their selected boundaries | Reuse the applicable principles and existing Temporal/Runtime owners. Our advantage should be joining useful agent work, actual receiver authority and compatible live replacement, not replacing these infrastructure products or claiming stronger general-purpose scale. |

Proposed first comparison gates, to validate and freeze on the selected
fixture before execution: no update-attributable interruption/refusal of
independent eligible work within the declared capacity; no duplicated or
unauthorized effect or false useful/cleanup receipt; measure latency
distribution, resource cost and authoring friction at equal trust/load.
As an illustrative scope calculation only, with ten genuinely independent
domains and one changed domain, nine of ten are outside its update boundary
(90% of domains unaffected versus a whole-Host pause). This is **not** a
90% improvement over OpenClaw or a measured performance result. Compare
actual unaffected completions/refusals and useful downtime against its
selective mode; if both preserve the same work, that dimension is parity.
Target no material independent-work latency regression against our
no-update baseline (initial proposed p95 ratio <= 1.10, confirm sample
size, hardware and thresholds first). Claim reduced authoring cost only
from repeated matched tasks; an optional wrapper must reduce actual
glue/time or failures without adding a required runtime layer. Memory
and retained histories must stay within declared budgets; report measured
peak overlap and native disposition. Do not publish an aggregate percent
or numerical competitor ranking without comparable observations.

### Material owner choices before implementation

Only these product promises need a decision now; routine algorithms stay
with their owners. R/U/C and P/T are the §10 conditional engineering
ratings and incremental handwritten production/test estimates, not
measured reliability. Options in a row are alternatives, not additions.

| Decision | Recommended option | Material alternative / cost and consequence |
| --- | --- | --- |
| D7-1 — continuity and update boundary (Q2/Q5) | One exclusively fenced coherent scope, compatible pin/drain; finite renewal, qualified restart for exclusivity. B/C 9/8/6 and 9/8/6; 1,850–3,700 P, 2,600–5,000 T, 16–30 days; E/G separately below. No forced interruption of arbitrary work. | Multi-serving-owner async authoritative admission instead of B: 8/5/9, 2,000–4,500 P, 3,000–6,000 T, initial 18–35 days conditional; new owner proof/API. If zero admission interruption during coordinator renewal or atomic exclusive-resource transfer is required, size/qualify the actual outer owner separately, not by weakening current LMU. |
| D7-2 — agent continuity | H1 one selected ordinary native adapter (Claude first investigation); H2 one existing admitted application-owned model-step loop, Responses or equivalent. H1 8/7/6, 600–1,300 P, 1,000–2,000 T, 6–12 days; H2 8/6/7, 500–1,100 P, 900–1,700 T, 5–10 days. | H2 actual native checkpoint if demonstrated: 8/4/7, 400–1,000 P, 800–1,800 T, initial 5–12 days. No native checkpoint proved by inspected opaque-agent profiles. If no reusable step loop, separately authorize one narrow loop contingency (§10) or select a real checkpoint; pin/drain alone does not finish H2. |
| D7-3 — untrusted deployment promise (Q1) | Dedicated isolated Linux worker, closed verified Node payload, no guest network, one mediated capability; I including its shared transfer 8/5/8, 900–2,000 P, 1,400–3,000 T, 10–20 days; G shares transfer. Explicit trusted-kernel boundary. | Shared-host stronger OCI isolation where native owner supports it, e.g. gVisor: 8/5/8, +300–800 P, +500–1,200 T and initial +4–10 days conditional; native platform/qualification prerequisite excluded. Constrained Wasm ABI alternative: 8/5/8, 700–1,600 P, 1,000–2,500 T, initial 8–18 days if runtime exists; not arbitrary Node compatibility. Do not run untrusted code in the control plane. |
| D7-4 — product and client scope (Q3/Q4/Q6/Q7) | Reference first, then one real selected product capability (leading candidate: Orchestrator's proposed read-only Agent Context inspection contribution, not a new product built inside LMU). J native management UI 8/7/4, 350–800 P, 500–1,000 T, 4–8 days. Select one actual Desktop receiver profile via E3, bounded supported client/asset horizon and compatible Host-owned state; older unsupported clients refuse/upgrade or reconcile. | CLI only 8/9/2, 100–250 P, 200–450 T, 2–5 days as initial fixture interface, not final J. Broader cross-OS, long-lived offline/old-client and incompatible state migration support depends on the actual product contracts; no responsible full estimate before selecting those semantics. Keep all confirmed strategic targets, do not promise universal profiles. |

**Selected implementation defaults (2026-11-28):** the owner's subsequent
instruction to continue the full goal authorizes proceeding with the
recommended bounded options D7-1 through D7-4 as the initial delivery
profile: one exclusively fenced coherent domain; compatible pin/drain with
quiescent restart for exclusive resources; H1 on one qualified ordinary
provider and H2 on an application-owned model-step boundary; isolated Linux
worker with no guest network and one mediated capability; one selected
native product/management surface. H2's missing-loop contingency and the
actual native executor/custody are prerequisites, not permission to
substitute weaker behavior. Browser/Desktop and untrusted extension targets
remain in the overall required programme, with each target separately
qualified. The first implementation tranche may not claim their general
support from the initial Linux/Node profile.

Record these defaults and any required changes in the existing owning ADRs
before their dependent public contracts or durable schema. If the actual
provider/native/Host prerequisites cannot satisfy the recommended profile,
continue independent work and bring back the specific scope-changing
alternative; never silently downgrade a security or continuity promise.
No new programming-pattern vote, generic framework or second lifecycle
engine is required. The full implementation ranges and excluded
prerequisites are in §10.

## Cross-owner competitive coherence review, 2026-12-01

**Status: proposed preimplementation refinement of the existing A–J plan.**
This owner-requested review does not reset the seven-round record, change
the selected D7 profiles, or authorize a new implementation programme.
Continue already authorized work at its owners. The paired
[EF contract and coherence review](https://github.com/agent-teams-ai/extension-foundation/blob/feff4891d91343463f5995fc39f7f3f3b875e2e8/docs/architecture/plugin-delivery-plan.md#cross-owner-coherence-and-authoring-acceptance-2026-12-01)
is proposed in [EF #76](https://github.com/agent-teams-ai/extension-foundation/pull/76).
It owns artifact/contract and authoring distinctions; this section owns the
joined journey and comparative evidence criteria. Neither creates a new
runtime framework, required CI context or duplicate status ledger.

### Updated competitive baseline and transferable design

Source/documentation recheck on 2026-12-01, not matched benchmark execution.
Preserve the earlier pinned comparisons and distinguish documented behavior
from a demonstrated local run. Current primary evidence:

| Reference and observed strength | Transfer and counterexample for our plan |
| --- | --- |
| [OpenClaw author commands](https://github.com/openclaw/openclaw/blob/ee3f04ff93244c73c0c599af236e97301e9a5b80/docs/cli/plugins/authoring.md) and [manifest](https://docs.openclaw.ai/plugins/manifest): scaffold, build, validate, package and cold metadata | Match the simple external-author journey and derived metadata. Do not require ordinary libraries to depend on a product SDK or copy several declarations. |
| [OpenClaw management](https://github.com/openclaw/openclaw/blob/ee3f04ff93244c73c0c599af236e97301e9a5b80/docs/plugins/manage-plugins.md) and [runtime handover](https://github.com/openclaw/openclaw/blob/ee3f04ff93244c73c0c599af236e97301e9a5b80/docs/plugins/sdk-runtime.md): selective replacement, generation receipts, explicit restart and cleanup limits, terminal conversation resume and opted-in model-step handover | Compare their applicable selective/handover mode, not a whole-Gateway restart. Require observable original work, receiver and physical retirement evidence; do not assume a more complicated cohort yields a better result. |
| [Paperclip local authoring](https://github.com/paperclipai/paperclip/blob/0abb7834f71ca09fbb6c3f5214c66315eea18310/doc/plugins/LOCAL_PLUGIN_DEVELOPMENT.md), [SDK](https://github.com/paperclipai/paperclip/blob/0abb7834f71ca09fbb6c3f5214c66315eea18310/packages/plugins/sdk/README.md): local install, watch/rebuild, test harness and bundling presets | Measure edit-to-use and diagnostic repair, not just initial packaging. Reuse existing fixtures/commands first; a thin optional helper is justified only by recurring measured friction. |
| [Paperclip specification](https://github.com/paperclipai/paperclip/blob/0abb7834f71ca09fbb6c3f5214c66315eea18310/doc/plugins/PLUGIN_SPEC.md): instance plugin workers, scoped capabilities, UI bridge and current single-host installation/same-origin trusted UI limits | Distinguish process fault separation, receiver authorization and actual containment. Match ordinary operator ergonomics without claiming broader isolated UI or multi-node support. |
| [Backstage extension inputs](https://backstage.io/docs/frontend-system/architecture/extensions/) and [overrides](https://backstage.io/docs/frontend-system/architecture/extension-overrides/): typed attachment points and app-selected customizations | Make Configure/Add and independent extensions easy. Prefer owner-published narrow inputs to overrides; no shared private implementation or universal extension tree. |
| [VS Code extension placement](https://code.visualstudio.com/api/advanced-topics/extension-host) and [activation](https://code.visualstudio.com/api/references/activation-events): runtime-specific local/web/remote hosts and demand-driven activation | Keep placement and lazy activation independent of distribution. No process or UI runtime required for a pure headless author. |

OpenClaw and Paperclip already address useful plugin behavior. The
competitive hypothesis is not feature count: deliver comparable convenience
with independent headless reuse, coherent selected-scope composition,
observable failure/recovery and less unnecessary integration work.
Do not rank proposals as shipped behavior or claim their unsupported cases
as measured failures.

### Author journey and development loop

Use the existing Document/Format/Export reference and A/B/C/D extension
fixture, not a fresh demo product. Maintain one copyable public-contract
example that works from a clean external project and through the selected
installed profile. The same business implementation is used with or without
dynamic replacement. Ordinary library use is not required to install
EF/GM/LMU, an authoring SDK, a catalog or product UI runtime.

Evaluate the full path: obtain a supported contract; create and invoke useful
behavior; add a required and an optional integration; package/validate;
install/inspect; change and retire. Record actual user commands and useful
outcomes. Derive repeated views from existing declarations where safe.
Do not duplicate independently owned grants, artifacts, provider choices,
state identities or compatibility policy. A contract package must not
install implementation-only dependencies. Separate authored semantic code,
integration glue, generated code and independent qualification code.

A trusted local edit path should keep the last useful selected generation
when build/validation fails. Compare coalescing watch events and cancellation
of obsolete preparations through the existing owner operation; a late build
must not replace a newer selected revision. Dev and production admission are
distinct profiles. Do not turn a local watch path, disposable signing
credential or source checkout into production authorization.

Reuse the measurements underway in [#26](https://github.com/agent-teams-ai/live-module-updates/pull/26).
Machine install, compile and native test times are not hands-on author time
or the latency of the first useful action. Extend the same evidence only
where the existing test or external author journey cannot answer a question.
Retain the existing A.1 deletion rule: remove a convenience layer that does
not reduce real effort; do not mandate a generator, manifest DSL, global
SDK or new test runner.

### Selected-scope coherence and continuity

The product Host joins the existing EF artifact/compatibility facts, GM
selected composition, product extension-point selection and current owner
policy/state basis. Build dependencies are not runtime bindings. Do not add a
second dependency compiler, global transaction, active-head store or
permission cache. Bind this basis to the existing preview/attempt and
publication contract, with current owner revalidation before admission.
No extension code runs inside a database transaction.

| Situation | Acceptance and rejecting observation |
| --- | --- |
| Two independently authored extensions target one slot | Explicit compatible selection/order gives the same result regardless of install order; an actual conflict refuses before new candidate evaluation. Optional absence is distinguishable from denied access or a broken provider. |
| Preview followed by a changed dependency, grant or state basis | Stale candidate refuses or requires a new visible preview; no silent artifact/provider selection. Unknown outcome reconciles the original attempt instead of creating a fresh operation. |
| Compatible replacement with held work | New eligible work is admitted under the selected successor according to the qualified profile; original work/receipts remain bound; unrelated D stays useful and physical old-generation retirement remains observable. |
| Exclusive or incompatible state/resource | Choose the declared supported handoff or restart; do not offer overlap or automatic data rollback without its owner evidence. No code rollback rewrites an already committed external effect or restores revoked grants. |
| User/agent initiates its own replacement | Reuse H1 terminal handoff or H2 actual model-step owner; no circular wait for its own retirement, no stale offered-tool rebinding, and stop/revocation wins at the real receiver. |
| Receiver, transport or native owner is unavailable | Preserve unknown versus known refusal, original state/effect/cleanup receipts and debt. Do not infer physical stop from a timeout or fall back to weaker trust. |

Use the existing B/C/D/G and owner-specific tests; do not reproduce every
failure at each adapter or UI. The H1/H2 labels in this plan denote agent
continuation, not the separate Foundation managed Docs qualification stages.
A successful fixture in one does not satisfy the other.

### One practical operator surface

Project the owning facts into the existing native management journey in J:
saved intent, verified artifact, actual active/useful status, affected scope,
changed permissions, held work, restart requirement and cleanup debt.
Provide a concise explanation and one relevant next action when safe; retain
detailed evidence for diagnosis. Do not hide partial publication or failure
behind a successful installation label. Preview and apply are separate;
the receiver rechecks actual authority and basis. A reconnect or duplicate
submit resolves the original operation. Disable, uninstall and removal of
owner data are distinct; preserve user-owned data by default.

Use a local and a remote/bounded-hosted profile as applicable, with the same
semantic contract. A local-only user should not need organization-specific
services for ordinary development or an admitted Fully Local profile.
Authority unavailability is not a successful offline installation or
authorization; report the actual permitted local behavior. Keep trusted
native management, optional headless presentation and isolated custom UI
separate. Reuse current J2 qualification in
[#27](https://github.com/agent-teams-ai/live-module-updates/pull/27)
and actual agent-continuation owner work in
[#28](https://github.com/agent-teams-ai/live-module-updates/pull/28).
Those are separate candidate TEST increments, not general product adoption.

### Evidence protocol and competitive decision rule

Use the existing §11 comparative route. Freeze task, supported features,
trust/placement, versions, hardware, load, initial caches and stop criteria
before a measured run. Record unsuccessful attempts and unsupported cases;
do not equate missing data with zero. Use matched cold and warm tasks and
repeat where practical; preliminary repeated measurements are not population
statistics. Measure hands-on human time separately from build/queue times
and from fixed-model agent-assisted tasks. Use the same public documentation
and available starter/test tools for each platform. Retain original receipts
and versioned inputs rather than adding a new benchmark framework.

| Shared task | Measure | Design decision |
| --- | --- | --- |
| First useful external tool and local compatible edit | Author steps/time, handwritten glue/files, diagnostic correction and edit-to-use time | Seek parity with the best comparable author path before adding advanced author tooling. |
| Independent extension without fork and contract-only reuse | Changes to A/core, public dependency closure, useful result and deterministic conflict | Aim for no changes to A's private code and no implementation-only dependency in the contract consumer. Compare Backstage for attachment semantics as well as agent platforms. |
| Install, update and remove under equivalent trust | User steps, consent, affected scope, held work, actual cleanup and preserved data | Prefer the smallest truthful mechanism; unsupported trust/continuity is not comparable. |
| Compatible update during active work | Unrelated completions/refusals, useful downtime, p50/p95 latency, peak overlap and debt | Compare OpenClaw selective and handover modes where supported; use our no-update baseline and the existing proposed p95 ratio after calibration. |
| Interrupted update and recovery | Original attempt/effect counts, unresolved debt, time and operator actions to reach a safe known result | A correctness violation is a failed result, not a speed trade-off. |

Before claiming a win, require all advertised correctness invariants in the
matched task; show measured improvement in at least one relevant dimension
without material regression in others at the same supported profile.
Agree what counts as material from the baseline and intended user journey
before collecting the comparison. A faster weaker trust profile does not
win. Report parity or inconclusive evidence honestly. These are evaluation
criteria, not new mandatory CI thresholds or a promise of industry
superiority.

### Scale, governance and delivery economy

Keep catalog entries, installed scope, active generation and concurrent
workload as different dimensions. EF's existing 10k/100k catalog and
10/100/1,000 installed-graph proposals test metadata/plan cost, not live fleet
capacity. Measure selected closure, cold/warm metadata reads, invalidation
cost, diagnostics, memory and activation under declared limits. Reject
unsupported constraints or exhausted budgets without partial activation;
compare incremental results to full recomputation before optimizing.
Reserve actual execution and control-plane capacity at existing Runtime/
Host owners. Do not add a scheduler, global cache or consensus service just
to match the design envelope.

Separately route the shared qualification-dependency risk to Engineering
Foundation/Central: investigate compatible policy/cohort evolution and
bounded independent repository adoption. Measure affected-repository count,
delay to eligible independent releases, transition recovery and retained
evidence. The current Central incident motivates the study, not changing
rules or bypassing a mandatory gate. No governance implementation is part of
this planning PR.

Priorities remain inside existing A–J and E0–E6 budgets:

| Priority | Refinement and owner | Target reliability/confidence/complexity |
| --- | --- | --- |
| P0 | Contract-only use, explicit profile and coherent selected basis before new public SPI: EF, product/GM owners | 9/8/7 |
| P0 | Independent useful author and rejecting extension/install cases: A/F, #26 and EF | 9/8/4 |
| P0 | Current B–G custody, exact producer and ordinary acceptance chain: #70/#75/#24 | 9/8/7 |
| P1 | Actual H1/H2 provider/owner join and J presentation, I isolated profile: existing owners, #27/#28 | 8/6/8 |
| P1 | Matched author/operation comparison and bounded diagnostics: A/J/§11 | 8/7/5 |
| P2 | Scale optimization, stronger profiles and qualification evolution: applicable existing owners after measurement | 8/6/7 |

These are planning assessments, not observed reliability. Preserve §10
conditional estimates; do not add duplicate LOC for these refinements.
Re-estimate only a demonstrated missing owner seam. Keep the accepted
EF70 → EF75 → LMU24 sequence, and do independently authorized A/J/H
preparation without modifying that chain or counting candidate tests as
accepted releases. The existing A–J completion ledger and future exact
source-bound updates own delivery status.

Two critical review rounds informed this supplement: first checked
competitor parity, independent owner and profile boundaries; second checked
contradictory outcomes, author friction, overlapping work, state/authority
and recovery. The correction is to bind existing outputs and measure useful
behavior rather than introduce a fifth framework or an additional roadmap.
This is an author review, not independent approval, executed native evidence
or adoption of an unresolved decision.

## 1. Outcome, scope and stop rule

Deliver a developer- and agent-authored plugin that can be installed, used,
updated and retired with observable outcomes, without making ordinary module
development expensive or stopping unrelated useful work. Prove the same
artifact/contract in independent test Hosts where the claimed portability
requires it; product integration and public SPI qualification remain separate.

The improvement over existing industry solutions must be demonstrated through
narrower disruption, clear authoring, safe recovery, proportionate authority
and measured resource cost. Do not infer superiority from modular diagrams,
plugin counts, different trust models or projected fleet size.

**In scope:** the remaining first trusted installed journey A–F; five bounded
follow-ups G, H1, H2, I and J; early Runtime/Orchestrator/Platform contracts
that prevent expensive redesign; evidence and sequential delivery decisions.
All stronger profiles are selected at their actual dependent seam. Deliver one
qualified instance of each agreed required mechanism; selection of a simpler
fallback for another product is not completion of G/H2/I or any other stronger
promise. Do not turn the confirmed Browser/Desktop/untrusted targets into
optional omissions, or imply universal support from one selected tuple.

**Out of scope:** reimplementing GM/EF/LMU, replacing Temporal, NATS or
PostgreSQL, generic lifecycle/DI/scheduler/permission managers, arbitrary
JavaScript stack or provider-session migration, a universal UI renderer or
DSL, mandatory Wasm, a marketplace, a full multi-cell controller, a universal
state store, and unrelated legacy refactors. No product pins, dependencies,
release protections or accepted standards change by publishing this plan.

Stop a proposed extension when existing public mechanisms establish the
required behavior with smaller code. Keep ordinary statically composed
modules and the Fully Local deployment independent of the optional profiles.
Prefer a selected coherent vertical slice with native evidence to a large
platform project. Do not let an unresolved future guarantee block a smaller
already supported profile.

## 2. Critical early architecture TODOs

Resolve each row **before implementing its affected public contract, durable
schema, authority boundary or promised profile**, not before every feature.
Use the existing owner ADR/open-decision route; record a selected choice and
its actual rejecting witness there. None of these TODOs creates a new universal
gate or authorizes a silent change to an accepted owner contract.

| Critical decision | Required invariant | Owning implementation route |
| --- | --- | --- |
| P0-1. Module versus plugin versus activation domain | Ordinary helpers remain imports. Replacement uses the smallest coherent old/new affected dependency cohort, not every file. Shared mutable/resource ownership may require one larger group. | GM public composition; LMU C and G below; EF distribution |
| P0-2. Identity and authority | Distinguish semantic contract/revision, artifact digest, installation ID, module generation, deployment/realm incarnation, provider execution generation, update attempt, Run and effect/receipt ID. Never reuse an old authority epoch to roll back content. | EF admission; Host durable authority B/C; Runtime execution model |
| P0-3. Durable publication and recovery | One canonical owner commits the expected revision and original receipt. A synchronous in-memory read is not an atomic cross-process database admission operation. Close affected admission when the owner cannot establish the authoritative revision; rebuild exact bindings before reopening. | B/C and G; existing LMU E2 proposal and owner store |
| P0-4. In-flight work and compatibility | Hold exact admitted bindings and companion assets for their actual lifetime. Separate overlap, safe checkpoint, exclusive-resource transfer and restart-only modes. Retain unresolved effects and compatible readers until their obligations finish. | D/E/G/H1/H2 |
| P0-5. Agent tool and continuation contracts | Bind the exact offered tool contract and implementation to each accepted invocation. Never reinterpret pending arguments under a new same-name tool, repeat an unknown effect, or resume a stale/unauthorized turn. | Run/Agent Context and Runtime H1/H2 |
| P0-6. Trust and physical custody | A signature, manifest, separate process, Worker or UI consent is not a hostile-code sandbox or an effect grant. Name the actual enforcement and physical-release owner; receiver checks current authority. | EF plus existing executor/security owners I; Desktop/native receiver as applicable |
| P0-7. User-facing status | Distinguish verified/installed/enabled/admitted/active/useful/retiring and uncertain or failed outcomes. A read-only impact preview cannot grant or publish. | Host B/C and J |
| P0-8. Load and deployment independence | Bound work, bytes, retries, retained generations, streams, output and cleanup debt. Stable logical identities and one effect owner survive placement; real control capacity remains at saturation. No fleet dependency for one local agent. | Runtime C0–C3 and Orchestrator/Platform §9 |

Before selecting a stronger profile, resolve applicable Q1–Q7 and record the
denied guarantees. Keep the existing selected cooperative finite profile
unchanged while independent experiments proceed.

## 3. Exact baseline and industry evidence

Source inspections are not release, security or benchmark claims. Refresh
the exact package/source and owner evidence before dependent implementation.

| Baseline | What to reuse | Remaining work |
| --- | --- | --- |
| [GM e5bed69b](https://github.com/agent-teams-ai/get-modular/tree/e5bed69b096949346b9c2ffeed24850f86abd406) | Core/Assembly public composition facts, Resources, Observation, optional Effect and Conformance | No second compiler. Change public GM only after a concrete missing fact or contract is demonstrated. Do not import its private lifecycle candidate. |
| [LMU da34ba61](https://github.com/agent-teams-ai/live-module-updates/tree/da34ba61c0998acf526465ba047b4f5eab44d85b/src) | 1,529 physical TS lines in 15 production/export files at the inspected revision: finite invocation, generation ownership, prepare, publish/lookup, adoption and original cleanup | Additional profile semantics and integration; preserve ordinary package exports and guarantees. |
| [EF candidate de323977](https://github.com/agent-teams-ai/extension-foundation/tree/de323977f1320280496d2d7f4d894b4a7beaef20/packages) | 787 physical TS lines in 13 package files: contribution matching and actual artifact verification/evaluation | [#70](https://github.com/agent-teams-ai/extension-foundation/pull/70) admission and tooling are not finished; E4–E6 remain separately scoped. |
| [LMU #12](https://github.com/agent-teams-ai/live-module-updates/pull/12) | Existing tooling/reuse work and [next-profile packet at inspected head](https://github.com/agent-teams-ai/live-module-updates/blob/b7750aa3ded56dff8aa62d1f1bbd2cc71e2dcaa1/docs/plans/first-operation-implementation-plan.md#11-next-profile-implementation-readiness-2026-11-27) | E0–E5 first-discriminator details remain a proposal. Do not fold G–J implementation into #12 or bypass [Central #447](https://github.com/agent-teams-ai/.github/pull/447). |
| [Research #33](https://github.com/agent-teams-ai/engineering-research/blob/44be6dd27bd4fd26e0184365d6275aca988845b1/docs/lessons/preimplementation-decisions.md#implementation-decision-and-sizing-packet-2026-11-28) | Source inventories, alternative estimates and prior reviews | This coordination plan expands the execution and exit sequence; do not add the earlier estimates again. |

### Transfer the useful principles, not the competitor implementation

| Reference and evidence | Transferable principle | Our proposed improvement or comparison test |
| --- | --- | --- |
| [OpenClaw opt-in generation overlap](https://github.com/openclaw/openclaw/blob/de4d1cc8c1d9361da01eae3f29ef347e3631fe4c/docs/plugins/manifest.md#generation-overlap), [tool handoff](https://github.com/openclaw/openclaw/blob/de4d1cc8c1d9361da01eae3f29ef347e3631fe4c/src/agents/tools/session-tool-handoff.ts) — inspected source | Admit explicit overlap only for eligible plugins; detach self-reload; hand off at a safe model step when supported | Compare independent-work continuity, denied authority, crash recovery and exact tool identity in G/H1/H2. Do not assert all OpenClaw reloads stop all work. |
| [Paperclip plugin specification](https://github.com/paperclipai/paperclip/blob/c72c4687083db82348baa03a7d57cb6963245f44/doc/plugins/PLUGIN_SPEC.md) — specification, not independently run | Worker/plugin boundary, capability-based host calls and optional UI contributions | Keep ordinary libraries free of runtime-worker overhead. Qualify an installed lifecycle with retained old work when safe; compare only the same trust and deployment profile. |
| [OSGi R8 wiring §7](https://docs.osgi.org/specification/osgi.core/8.0.0/framework.wiring.html) — specification | In-use old revisions and reverse dependent closure survive until safe refresh | Use actual GM binding facts and resource owners; don't stop unrelated roots or assume classloader GC is Node ESM unloading. |
| [IntelliJ dynamic plugins](https://plugins.jetbrains.com/docs/intellij/dynamic-plugins.html) — SDK documentation | Explicit unload eligibility, disposers and restart fallback | Surface actionable incompatibility and held-resource causes; retain original cleanup evidence instead of fabricating unload. |
| [VS Code extension hosts](https://code.visualstudio.com/api/advanced-topics/extension-host) — SDK documentation | Execution placement and lazy activation for responsiveness | Keep cold discovery inert; compare startup cost and first useful invocation. Use existing native UI controls instead of an obligatory renderer. |
| [HashiCorp go-plugin](https://github.com/hashicorp/go-plugin/blob/main/README.md) and [Grafana backend plugins](https://grafana.com/developers/plugin-tools/key-concepts/backend-plugins) — documented RPC/subprocess models | Narrow interfaces and process failure boundaries | Qualify one replaceable compatible cohort and actual native stop. RPC/process separation is not hostile containment or proof of remote effect settlement. |
| [Grafana plugin lifecycle](https://grafana.com/developers/plugin-tools/key-concepts/plugin-lifecycle) — documented discovery/registration/init | User-facing stages and understandable activation failures | Observe real useful calls, durable installation/restart, current grants and original operation receipts, not merely installed or registered status. |
| [Temporal worker versioning](https://docs.temporal.io/best-practices/worker) and [Envoy xDS](https://www.envoyproxy.io/docs/envoy/latest/api-docs/xds_protocol) — design references | Retained workflow versions; separate delivered/accepted/observed configuration | Keep exact old behavior and recovery identities, treat ACK as distinct from useful adoption. Do not install another workflow engine or control plane. |
| [Kubernetes API priority and fairness](https://kubernetes.io/docs/concepts/cluster-administration/flow-control/) and [Agent Sandbox pool source](https://github.com/kubernetes-sigs/agent-sandbox/blob/6242490fac541912665243d67c42405be0cb692d/extensions/controllers/sandboxwarmpool_controller.go#L58-L165) | Bounded fair scheduling, delayed-cache accounting and paced replenishment | Runtime C0–C3 retains real downstream cancellation/reclaim capacity; warm pools only if measured and selected. |

Use the [existing industry register](../research/industry-patterns.md) and
[research technology comparison](https://github.com/agent-teams-ai/engineering-research/blob/842acc3452ff0cc3b873ff9ead4d8ab2e03d3fe2/docs/technologies/modularity-and-extension-contracts.md)
for deeper source history. Compare reported upstream behavior, our source,
executed fixtures and actual product behavior in separate evidence classes.
No competitor suite or common product benchmark was executed for this draft.

### Owner review supplement — 2026-11-29

This is a proposed decision supplement to the existing plan, not another
foundation, mandatory gate, or authorization for all alternatives. D7-1–4
remain the approved initial scope. Use the source-linked evidence table above
and the matched comparisons in §11; do not claim that an unmeasured mechanism
outperforms an installed competitor.

| Pattern and evidence | Useful trade-off | Failure mode to avoid / owner |
| --- | --- | --- |
| [OpenClaw manifest](https://docs.openclaw.ai/plugins/manifest): eligible old/new generation overlap and turn handover | Useful work can continue; an explicit opt-in keeps unsafe instances out | Shared mutable state, exclusive listeners, and retained generations can block replacement; do not infer safe overlap for arbitrary code. LMU G/H1/H2. |
| [Paperclip worker protocol and SDK](https://github.com/paperclipai/paperclip/blob/master/doc/plugins/PLUGIN_SPEC.md), [authoring guide](https://github.com/paperclipai/paperclip/blob/master/doc/plugins/PLUGIN_AUTHORING_GUIDE.md) | Worker RPC, namespaced contributions and host UI slots reduce accidental coupling | A Node child is not hostile-code containment; same-origin UI is not permission isolation. Do not expose ambient host authority. EF I and native J. |
| [OSGi wiring](https://docs.osgi.org/specification/osgi.core/8.0.0/framework.wiring.html), [Temporal Worker Versioning](https://docs.temporal.io/production-deployment/worker-deployments/worker-versioning) | Preserve the exact dependencies/version for admitted work | Old revisions may retain resources indefinitely unless ownership and retirement are explicit; no arbitrary live migration of opaque work. LMU C/D/E and Runtime. |
| [Backstage extension points](https://backstage.io/docs/backend-system/architecture/extension-points/), [VS Code extension hosts](https://code.visualstudio.com/api/advanced-topics/extension-host) | Typed extension points, lazy activation, placement as an explicit host decision | Avoid central DI/service locators, eager executable discovery, and coupling every extension to one renderer or runtime. GM/EF, existing host adapters. |
| [Extism](https://extism.org/docs/concepts/configuration/) and [Wasmtime](https://docs.wasmtime.dev/security.html) | Restricted capability-oriented execution and portable pure-compute profiles | Restricted ABI is not general Node compatibility; a host function still needs authority and limits. Keep Wasm optional, not a universal runtime. EF I. |
| [Kubernetes API concurrency](https://kubernetes.io/docs/reference/using-api/api-concepts/#resource-versions) and Central [#496](https://github.com/agent-teams-ai/.github/pull/496) | Conditional writes and scoped reconciliation allow independent work | Do not impose fleet-wide locks or a distributed coordinator for independent targets. Preserve actual shared-resource ownership, stale-base rejection and evidence. Central changes remain separate from LMU. |

The architectural default is one portable typed module and capability contract,
with static composition, trusted local execution, trusted recyclable process,
and explicitly qualified untrusted execution as distinct profiles. Do not
create a second graph, loader, lifecycle engine, persistence authority or universal
UI renderer. Cold discovery uses inert metadata; activation follows demand.
Admission checks current authority on each effect, not just at installation.
Retirement waits for the real acquired owner and distinguishes logical closure
from physical release. Recover an unknown effect by its original receipt, not
by retrying it blindly. No mandatory Central dependency for Fully Local.

#### Material choices for owner review (not new mandatory scope)

R/U/C = achievable reliability, confidence in the estimate, and engineering
complexity, each /10, within the stated profile. P/T are incremental handwritten
production/test LOC for one representative existing host integration, **not
additive to §10** where A–J already cover the work. Estimate after reusing the
current owner implementation; zero additional code if already satisfied.

| Decision / option | R/U/C | P / T LOC | Trade-off |
| --- | --- | --- | --- |
| Authoring A: explicit inert manifest + small typed helper and existing CLI/doctor (recommended) | 9/9/3 | 100–250 / 150–400 | Easy to audit and explain; a small amount of explicit metadata. |
| Authoring B: optional build-time static manifest generation | 8/7/5 | 250–650 / 350–900 | Less duplication if measured; build logic can drift. Only add if a real authoring comparison justifies it. |
| Authoring C: runtime executable discovery | 4/8/4 | 150–400 / 200–500 | Less initial metadata, but side effects and trust ambiguity; reject. |
| UI A: typed host-rendered contributions for common screens, trusted native custom UI via existing slots (recommended) | 9/8/4 | 150–350 / 250–600 | Native consistency and headless portability; less expressive than arbitrary UI. |
| UI B: untrusted custom UI in separately isolated origin/iframe with narrow validated RPC | 8/6/7 | 300–800 / 400–1,000 | Flexible without ambient board/session authority; extra lifecycle, messaging, focus and accessibility work. Confirmed architectural target by owner on 2026-11-29; qualify one representative isolated surface before offering arbitrary custom UI, without making it mandatory for ordinary plugins. |
| UI C: universal custom UI DSL/renderer | 6/4/9 | 1,200–3,000 / 1,000–2,500 | Theoretical portability, high framework maintenance; reject for current scope. |
| State A: refuse incompatible live updates, require explicit controlled restart and compatible recovery (recommended default) | 9/8/4 | 150–400 / 300–700 | Clear safe failure; some updates need downtime. |
| State B: owner-specific expand/contract for a demonstrated concurrent old/new state requirement | 9/7/6 | 300–900 / 500–1,200 | More updates can overlap; temporary schema/reader compatibility and migrations are not free. |
| State C: general automatic state-migration engine | 5/4/9 | 1,500–4,000 / 2,000–5,000 | Attractive abstraction, arbitrary side effects and unrecoverable schema changes; reject. |
| Retention A: bounded per-cohort overlap, defer or reject new update at budget, drain admitted work (approved direction) | 9/8/4 | 100–300 / 200–500 | No unbounded generations or silent forced stops; one update can wait locally. |
| Retention B: explicit operator-authorized cancellation for a supported cancellable effect (conditional) | 7/6/6 | 250–600 / 400–1,000 | Bounded retirement for urgent updates, but cancellation/reconciliation must be proved. Not automatic or a replacement for drain. |

Owner follow-up (2026-11-29): agreed to the recommended authoring, state
compatibility and bounded-retention directions, and confirmed that custom
third-party UI should be considered from the start. Headless business logic,
optional framework-neutral presentation logic, and Host-owned typed UI
composition are explicit priorities. The existing
[headless architecture](../architecture/headless-plugins-and-ui.md#owner-confirmed-headless-and-custom-ui-direction-2026-11-29)
owns the detailed split, source trade-offs, simple native escape hatch,
arbitrary isolated custom UI target and representative qualification. UI A
remains the simple default, UI B is a required architectural target with its
own supported profile, and UI C remains rejected. Keep code and tests in the
existing J/I and presentation owners, no duplicate runtime or second
composition resolver; revise estimates only after inventorying reused work.

Only open a new implementation decision if it changes the promised UI,
compatibility window or trust boundary. Existing trusted/isolated profile and
safe-step decisions are not reopened. No arbitrary numeric retention limit
or time window is imposed before measuring actual resource pressure.

Prioritize matched, same-host, same-trust tests: an ordinary static module has
no mandatory plugin runtime; cold discovery executes no plugin code; independent
work remains available during an update; a held invocation retains its contract
and original effect; failed updates keep old service when safe; memory and
native resources remain bounded and are actually reclaimed. Measure authoring
effort, startup/activation and useful p95/p99 latency, RSS, cleanup and failure
recovery against a named competitor version and equal workload. A simple target
is no material regression in independent work latency against our own baseline
(e.g. p95 ratio <=1.10 as a proposed initial threshold, not a measured result).
Preserve the existing §11 evidence classification and report unsupported
competitor scenarios explicitly. No new benchmark framework, broad coverage
mandate, or waiting on unrelated repository checks.

## 4. Delivery graph and owners

One semantic implementation owner per mechanism. Use existing FMS/CMS
composition at actual seams, not one graph node per function. Domain and
application code consume narrow owned ports; EF, GM, LMU and native transport
are wired by their actual owner. Private helpers stay private and pure where
appropriate. No new package is justified by a heading in this plan.

| Owner | Implements or provides | Does not own |
| --- | --- | --- |
| Get Modular | Public immutable composition facts, construction, resource mechanisms | Plugin trust, update coordination, grant store, process custody |
| Extension Foundation | Verified artifact, contribution compatibility, admission and installation contracts | Product grant decisions, canonical business data, duplicate LMU coordinator |
| LMU | One logical replacement operation, affected-cohort orchestration and qualified lifetime extensions | Database, conversation, global scheduler, process supervisor, generic catalog authority |
| Host / product | Canonical installation, expected revision, current grants, active routing and useful behavior | Another graph compiler or private copy of LMU |
| Runtime / existing executor | Actual native execution, receiver authorization, resource disposition and provider continuation capabilities | Orchestrator's Run/Task model, plugin catalog policy |
| Orchestrator / Agent Context | Run/turn identity, approved management intent, continuation, offered-tool selection and effect coordination | Runtime-native custody, plugin artifact verifier |
| Product presentation | Native views, accessible commands, actual owner diagnostics | Authority decisions, direct OCI tooling, universal UI renderer |
| Engineering Foundation | Existing development-only tests, conformance and qualification tooling | Production runtime dependency or duplicate test engine |

Execution dependencies (claims, not a serial all-or-nothing release):
A ordinary authoring can start independently; B durable Host and C affected
replacement can proceed after applicable owner contracts are selected.
D stream lifetime can qualify in a fixed trusted cohort independently of
multi-domain C. E realm budget starts with the finite loader.
F joins A–E where the claimed installed journey requires them.
G extends C/D/E through an actual native executor. H1 depends on a qualified
management/update and real continuation owner; H2 is additional to H1's
identity/receipt contracts and requires provider checkpoint evidence.
I can investigate the actual containment boundary independently; combine it
with G/F only for a claimed untrusted live-update journey.
J can prototype against truthful Host read projections, but full end-to-end
management depends on B/C and selected lifecycle operations.
C0–C3 fleet delivery is a separate owner lane (§9).

## 5. Foundation baseline: complete the trusted installed journey (A–F)

Reuse delivered LMU #12 tooling and continue the existing EF #70 → EF #75 →
LMU #24 owner chain for its remaining scopes. Reuse each actual qualified public
surface after its applicable admission. Work on design/independent fixtures may proceed
without inventing a consumer release or weakening a dependency.

### A — authoring and cold discovery

Use the actual independently authored headless capability and inert metadata
in A.1. Reject unsupported required contributions before evaluation; omit
optional ones only as negotiated. Share the semantic implementation between
ordinary package and installed artifact. Verify packed public-root imports,
not a new mandatory authoring runtime.

#### A.1 — external author journey with a measured deletion rule (round 6)

Source evidence: the existing [portable-document author reference](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/tests/qualification/portable-document/README.md)
already demonstrates independent authored dependencies, public contracts,
packed consumers and native Node/browser resource ownership.
[GM Assembly](https://github.com/agent-teams-ai/get-modular/blob/e5bed69b096949346b9c2ffeed24850f86abd406/packages/assembly/README.md)
derives exact capability types/tokens and provides preparation diagnostics.
[EF artifact candidate](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/packages/node-artifact/README.md)
documents the exact Linux x64 self-contained ESM artifact grammar;
its [registry fixture](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/tests/qualification/artifact/registry-fixture.ts)
exercises disposable signing and publication, not a supported developer CLI.

Preserve the [historical EF authoring measurement NO-GO](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/docs/qualification/module-system-v1-productization/module-authoring-measurement-proof.md):
48 synthetic scenarios passed, but 23 non-empty baseline wiring lines
became 165 product-shaped candidate lines plus 752 generic proof lines
(917 combined); it did not establish a real product authoring need.
Those are historical synthetic, non-production measurements, not current
GM cost or a reason to reverse accepted GM adoption. The lesson is to
reject additional authoring layers unless the actual task becomes simpler.

Executed ordinary-path supplement, 2026-12-02: a fresh-context agent authored
WordStatistics from the README and public-package surfaces at `75a59d33`,
without reading the maintained author implementation or earlier reproduction.
Its [retained source and observations](../research/evidence/a1-cold-agent-author-20261202.json)
cover useful read-only output, exact missing-state preparation refusal, denied
write/publication and complete Resources cleanup. The application has 28
nonblank lines plus 8 entry/composition lines; the separate probe has 78.
The [copyable route](../../tests/qualification/portable-document/README.md#add-an-ordinary-read-only-function)
now includes archive paths, public input records and the pinned compiler/type
inputs. This is an ordinary function connected by its Host to an existing
Document root, not a newly admitted GM sole-root module, human usability result
or completion of the selected signed-artifact task below.

The corresponding ordinary-author navigation is now accepted in
[GM #261](https://github.com/agent-teams-ai/get-modular/pull/261), main
[`9a715222`](https://github.com/agent-teams-ai/get-modular/commit/9a71522292d69d7af7221355412ed50ec55f8176).
Use its maintained [consumer quickstart](https://github.com/agent-teams-ai/get-modular/blob/9a71522292d69d7af7221355412ed50ec55f8176/docs/guides/consumer-quickstart.md)
alongside the LMU example. The original [resulting-main run](https://github.com/agent-teams-ai/get-modular/actions/runs/46781107044)
completed all 67 jobs, 54 native lanes and nine OS/runtime aggregates.
Existing platform-specific conditional skips and the C0 comparison without
operator input remain explicit; this is no C0 operator campaign or package release.

Choose one author task: extend the existing Document/Format/Export
reference with an independently authored headless useful formatting or
export capability, with one required narrow Host port and one optional
contribution. Author A and a compatible B; later exercise a deliberately
incompatible revision. Reuse its actual semantic implementation in an
ordinary package and the closed signed plugin envelope. Do not publish a
new domain example, general-purpose plugin SDK or production product
solely to qualify this task.

| Author step | Reuse and output |
| --- | --- |
| Obtain supported contract and example | Published GM surface and selected EF artifact/Host contract; one minimal maintained copyable example, exact supported versions and commands. No source-checkout/private imports required. |
| Implement and compose | Ordinary typed factory with explicit dependencies; GM only at the chosen composition seam. Headless behavior imports neither Host UI nor lifecycle/registry. |
| Describe/install | One admitted inert declaration for each semantic fact; derive package views/metadata where safe at build time. Do not evaluate arbitrary author code during discovery. Preserve independently owned contract, permission and artifact identities rather than collapsing them into one ID. |
| Check and build | Existing strict compiler, GM plan/conformance, EF compatibility and existing bundler/tooling for the selected closed ESM profile. Actionable errors identify owner contract, field/revision and concrete remediation; no new checker or mandatory generator. |
| Package, verify, invoke | Existing ORAS/Cosign path or a documented thin author command over it; disposable keys/registry for local qualification, production provenance remains separately authorized. Install exact closed artifact and get actual useful result in independent Host. |
| Change and retire | Apply one compatible change, reject an incompatible or newly unauthorized one, update and uninstall under B–F. Author need not manually rewire unrelated modules or ship UI. |

Measure actual elapsed hands-on author time and steps (excluding CI/registry
queue separately), authored semantic lines, additional integration glue,
required files/dependencies, repeated declarations, useful first result,
diagnostic correction effort and cold discovery/evaluation count. Include
failed first attempts; report absolute counts and environment. Human and
agent authoring use the same public contracts, instructions and verifier;
agent-generated code receives no special trust. For an agent-assisted
comparison pin the model/provider and budgets and distinguish model effort
from tool/build latency; do not assert agent superiority from one completion.

Start with a maintained example and existing commands (8/9/3; 100–250 P,
200–450 T within A). Add one thin reproducible pack/validate convenience
command only if a real repetitive error or authoring cost survives the
example (8/8/4; total A 200–450 P / 350–700 T). A new declaration DSL,
code generator, template engine or universal scaffold is not selected:
6/4/7, no credible scope estimate until a real gap is shown. Do not add
these alternatives together. The first useful author path must not require
starting a fleet, production credentials or a UI renderer. If the wrapper
adds no useful reduction in friction, remove it. The existing ordinary
module path remains zero additional dynamic runtime dependency.

##### Bounded Configure authoring continuation — 2026-12-04

The owner authorized a narrow authoring increment after the Loom/Dictator
research review: [Configure authoring in the existing composed reference](configure-authoring-reference-plan-2026-12-04.md).
Edited data-only draft → exact check → existing impact preview/apply → useful
configured behavior → manual repair runs in the private Node/Chromium TEST
Hosts. Reuse delivered external authoring and LMU authority/lifetime mechanisms;
this is not another signed-plugin path, SDK, renderer or public API. The packet
owns its concrete files, finite limits, review corrections and acceptance.
It leaves #24's producer/cohort work and production adoption gates intact.

### B — durable installation and Host authority

Select one disposable owner-backed PostgreSQL Host and actual signed artifact
verification. Reuse EF E4/E5/ADR-0011 and existing owner contracts; no duplicate
grant database. Installation records verified immutable content; enablement
requires actual compatible admission and current grants. Disable closes new
work and applies the selected drain/revocation policy; uninstall retires
references only after the actual owners allow disposal, preserving user data.
A declined grant expansion or failed preparation retains the previous
authorized behavior where policy permits. Use B.1 for every durable transition.

#### B.1 — durable operation contract and linearization (round 2)

The first durable Host is a selected **single serving owner per coherent
domain** with an actual exclusion/fencing boundary, using PostgreSQL as the
owner's existing canonical transactional store. Do not assume a process
mutex, TTL, cached head, or one elected controller establishes this property.
The supported finite cooperative LMU profile stays independent and unchanged.
The stricter durable/multiple-host guarantees need their own real native proof.

Source-checked constraints:

- [LMU startUpdate/prepare/publish/reconcile at da34ba61](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/update-operation.ts):
  the synchronous part of startUpdate registers an in-memory attempt, and
  preparation can start before the caller receives its handle. Its local
  replay table is not a durable journal. Persist accepted durable intent
  **before** calling startUpdate, and bind the actual baseline to that intent.
- [Actual LMU authority port](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/ports/authority.ts):
  read is synchronous, inert and detached; publish conditionally mutates the
  same head and binds the original receipt; lookup resolves the original
  request. There is no callback for a distributed read transaction or a
  second independently mutable local head. A definite refusal means that
  exact request cannot subsequently commit.
- [Existing authority laws](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/testing/authority-laws.ts)
  already check stale head/basis, exact replay, changed-payload conflict,
  lost acknowledgement and immutable historical receipt. Run the existing
  laws against the new actual Host adapter; add only the process-loss and
  native visibility joins those tests do not establish.
- [EF accepted ADR-0011](https://github.com/agent-teams-ai/extension-foundation/blob/65233d072c7010938b1d641ff70b1341769d76fb/docs/decisions/0011-extension-admission-custody-and-retirement-closure.md#publication-and-lifecycle-fence-hierarchy)
  requires scope, affected artifact and source fences in canonical order;
  closure, pin promotion, head, route eligibility, fence and grant
  activation commit in one owner scope. Remote revocation and router
  convergence have distinct enforcement semantics; no lock is held across
  provider work or drain. Do not introduce another fence hierarchy.
- [Orchestrator accepted ADR-0095](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/5eab6575ff11e981c63ea5061f1a82306c4cffbd/docs/decisions/0095-extension-safety-and-ownership-invariants.md#decision)
  requires pre-effect intent, no extension code in a Unit of Work and no
  blind retry. [Runtime S2](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/architecture/agent-runtime-architecture-program-s2-operations-storage.md)
  separately owns native-attempt correlation, storage and recovery.
  Reuse those owner capabilities when applicable; do not mirror native
  inventory or introduce a new product operation journal in LMU.

##### Durable records: extend existing owner contracts only

The following are logical facts to map onto existing owner tables/ports,
not a proposed mandatory physical schema, shared package or duplicate store.

| Durable fact and owner | Minimum binding and rule |
| --- | --- |
| Installation/source and graph publication (EF/actual product) | Stable scope/source/installation identity, exact artifact and contract, immutable closure, canonical head and revision, staged/active reference pins, applicable grants/fences. Use the accepted EF source/parent-artifact/graph hierarchy. |
| Management intent (Host or existing durable product operation owner) | Unique scoped attempt ID, closed request fingerprint, actor/scope, expected head/basis, candidate generation/closure, immutable affected-set/evidence references, selected profile. Store before first candidate preparation/evaluation. Do not copy grants or credentials into a generic intent payload. |
| Publication result (canonical publication owner) | Exact original request binding, committed/rejected result, previous head and resulting head where committed. Same identity/different payload is a conflict; later revisions must not overwrite a prior receipt. Use the same transaction as actual head mutation. |
| Native acquisition, effect and cleanup (actual receiver/executor/custodian) | Original operation/correlation ID allocated before dispatch; exact target/generation and incarnation; effect-specific accepted-pending, confirmed, failed, uncertain or reconciled outcome. Existing accepted native journals remain authoritative. |
| Local serving projection and observation (Host) | Exact reconstructed routing generation, local owner incarnation, authority freshness/fence and whether admission is usable. Not a second persistent active-head writer. Useful adoption, pending cleanup and degraded/unknown visibility are separate from durable publication. |

Keep identity namespaces distinct: a user's request, management attempt,
durable effect, module generation, and realm/native incarnation are not
interchangeable. Reuse the current closed request fields and canonical
owner fingerprint rules rather than a global object serializer. Where a
logical generation is reconstructed after restart, only the new admitted
physical incarnation may serve it. Reconstructing that same canonical head
does not recycle an old attempt or retired generation ID, and it cannot
silently resurrect an old grant. A newly published rollback has fresh
authority/generation, even when returning to identical artifact bytes.

##### Ordered durable Host operation

1. **Accept or replay before effects.** Authorize the real management
   request and derive its scope. Persist its immutable intent/basis under
   the owner transaction. Resolve same-ID replay from the original
   durable outcome or pending record before allowing any new preparation.
   Changed-payload reuse refuses. If acceptance commit is unknown, do not
   call startUpdate. Reconcile the original ID. For the first profile,
   allow at most one unresolved management publication per domain; other
   domains and reserved control/revocation remain independent.
2. **Capture the actual preparation owner.** With the exact admitted
   request available, compare the current synchronous authority snapshot
   to its recorded baseline immediately before startUpdate. If the basis
   changed, refuse that execution under the durable owner; re-plan only as
   a new authorized operation. Do not fabricate an LMU receipt for a call
   that never reached publication. In the selected PreparationPort, create
   the inert attempt owner synchronously; persist the actual native
   acquisition/effect identity and staged retention before any external
   preparation, process creation or evaluation it can trigger. No plugin
   code, network, provider call or wait for cleanup inside a transaction.
3. **Close affected new admission before durable switch.** The Host's
   serving-owner/exclusion contract must establish that only this current
   owner may admit for this domain. In the selected adapter, close the
   bounded local admission path synchronously before the publication
   transaction can change the head. While closed, read must not return a
   stale head as authoritative; use the current authority-unavailable
   refusal behavior rather than invent an empty or new head. Retained
   already admitted work follows its actual generation and receiver policy.
   Do not disable unrelated domains, or obstruct cancellation/revocation.
4. **Commit one canonical transaction.** Check the exact durable intent,
   expected head, all relevant basis/evidence, serving-owner fence and
   actual affected-member census. Acquire only the existing applicable
   scope/artifact/source fences in canonical order for this bounded
   transaction; revalidate affected closure and staged holds. Atomically
   commit the head, route/fence/grant/pin changes and immutable original
   publication receipt. A definite rejected/absent outcome requires proof
   that this exact original attempt cannot later commit. Never derive it
   from a client timeout or a changed current head alone. Release
   transactional locks before native work or reconciliation.
5. **Converge native visibility; preserve the original receipt.** A durable
   commit is not local invocation readiness. Establish the current
   authoritative routing state and matching registered generation under the
   valid serving-owner fence, or retain fail-closed admission when visibility
   cannot be proved. The live protocol must pass the existing same-head
   authority laws in its applicable normal publication/lookup cases.
   Historical committed receipts are immutable even after a newer head
   or revocation. A later revoke, missing artifact or degraded serving
   state cannot convert a known commit into a rejection, rewind the head,
   restore obsolete grants, or permanently suppress the known durable
   outcome. Report canonical outcome and serving/useful status separately.
   The existing coordinator's adoption probe can return failed/superseded
   or not-requested; never reopen solely to make it pass. Before using
   this adapter qualify the actual combined commit/revoke/visibility
   interleaving, including an authoritative known receipt with disabled
   admission. If the current port cannot represent that state without
   violating its law, keep the domain closed and qualify a reviewed
   successor rather than change semantics by a cast.
6. **Drain and reconcile outside the transaction.** On committed
   publication, the existing LMU operation coordinates original native
   predecessor retirement; on proven rejected publication, it retires
   the candidate. On unknown publication retain both relevant obligations.
   Call the exact original effect/cleanup owner; independently observe
   success, authoritative absence where applicable, pending or debt. The
   owner persists the actual disposition. Never use timeout, local
   generation removal, process exit or receipt existence as proof that
   an external effect settled. Do not delete companion bytes while
   retained work, staged pins or actual state attachments still hold them.
7. **Recover after process loss.** Boot with ingress closed. Reconcile the
   actual prior native incarnation and outstanding intent/effects using
   their stable keys and existing native custody contract. Read the
   canonical current head and reconstruct its exact verified closure;
   only rerun preparation/evaluation under a supported idempotent or
   explicitly restart-safe construction contract. Do not deserialize a
   vanished JavaScript promise or automatically rerun startUpdate for
   a previously accepted unknown attempt. If custody/exclusion or
   compatible reconstruction is unproved, preserve debt and refuse
   activation for that domain. Only authoritative reconciliation can
   permit a fresh attempt. The existing process cannot reacquire live
   authority through a late reply.

Use finite applicable decision/membership leases, freshness and receiver
fences exactly as ADR-0011 requires; a local barrier by itself does not
provide remote revocation or multi-serving-owner safety. Emergency
revocation retains a bounded control path even while management publication
is pending. A permanently held SQL/advisory lock across evaluation or drain,
an eventually consistent cache treated as canonical, and a second
distributed coordinator are rejected.

##### Recovery cases and alternatives

| Injected failure at actual owner boundary | Required durable and native observation |
| --- | --- |
| Intent commit response lost, before candidate preparation | Original intent lookup; no extra acquisition, no fresh attempt to escape uncertainty. |
| Candidate acquired or preparation fails, before head commit | Previous valid head remains; original staged custody survives until actual cleanup/reconciliation. |
| Canonical commit succeeds, process/reply lost before local projection | Durable new head and original receipt remain; no stale old admission; successor reconstructs exact authorized generation or stays unavailable. |
| Projection installed before original receipt reaches caller | Original immutable receipt available through lookup. No new publication, no predecessor/candidate disposed solely due to missing acknowledgement. |
| Effect accepted before acknowledgement or cleanup fails | Original effect-specific state and actual held owner retained; no blind repeat or premature asset disposal. |
| Competing publish, stale basis, retire/attach or revoke | One canonical winner; rejected stale facts and late former owner; current revoke enforcement, no resurrection of unrelated or retired source. |

Reuse one native PostgreSQL/process fixture with independent DB/receiver
observations and actual crash barriers, not six separate full-stack systems.
Existing authority conformance covers ordinary replay/conflict and equality
laws; add a small distinct transaction/process-loss matrix and a real
interleaving of publication/visibility/admission. Verify that a pending
transaction can still commit before treating a missing receipt as absence.
For receipts and assets, declare the actual retry/restore/replay horizon and
terminal non-resurrection rule before pruning. Unknown obligations are not
evictable; use bounded admission or explicit reconciliation at capacity.

| First durable profile option | R/U/C | Incremental P/T | Decision |
| --- | --- | --- | --- |
| Single exclusively fenced serving owner per domain, existing owner transaction and fail-closed visibility barrier | 9/8/6 | 1,200–2,400 / 1,700–3,200 (B; includes visibility/recovery join) | Recommended investigation and first bounded target. Requires actual exclusion/fence proof. |
| Multi-serving-owner authoritative asynchronous selection/reservation | 8/5/9 | 2,000–4,500 / 3,000–6,000 for a narrowly selected alternative, not added to B | Defer until an actual concurrent-host need; requires explicit successor API, real admission and receiver proof. |
| In-memory mirror with eventual refresh and DB CAS only | 4/9/3 | 150–400 / 200–500 for plumbing, not a valid durable profile | Reject. Cannot satisfy current authoritative read/admission or revocation contract. |
| Lock held during remote effects or drain | 4/8/7 | No responsible implementation estimate for the rejected guarantee | Reject, conflicts with accepted ownership/transaction floor and creates resource/availability risk. |

Round 2 executed a small **abstract** single-domain interleaving model (no
actual database, process, lease, external revocation or implementation).
With commit, local installation, reply, call and lookup, 28/40 valid
unguarded event orders violated stale-admission or receipt-visibility
conditions. With admission closed before commit, guarded lookup and
installation/open ordered before reply, 0/42 modeled orders violated those
conditions. This is a design discriminator for the selected barrier, not
native E2E, correctness of a PostgreSQL adapter, or a proof of crash/fence
behavior. An illustrative lost-ACK replay with a fresh ID duplicated the
effect; atomic owner receipt observation did not. Unknown external effects
still require their actual receiver evidence. Do not add this toy model as
another production test harness.

B budget remains the earlier range. Allocate approximately 250–500 P to
closed owner facts/mapping, 350–700 P to atomic intent/publication/receipt
adapter, 350–700 P to native visibility/cold recovery and 250–500 P to
installation/grant/retirement joins. These partition one B estimate; reduce
where existing owner code suffices. C keeps its affected-set/preflight work;
F owns only the uncovered joined native journey, not duplicate B tests.
SQL/config remain the §10 separate allowance. If actual native exclusion,
durable management owner or restart-safe acquisition is missing, identify
that owning prerequisite and re-estimate; do not implement an imitation
inside LMU. R/U/C and LOC are conditional estimates, not achieved guarantees.

#### B.2 — PostgreSQL authority reference implementation, 2026-11-28

[ADR-0005](../decisions/0005-postgresql-authority-reference.md) records the
bounded B.1 profile implemented in
[PR #18](https://github.com/agent-teams-ai/live-module-updates/pull/18):
one disposable PostgreSQL authority and one
cooperating Node serving process per domain on one Linux host. Kernel
`flock --no-fork` ownership of a stable inode excludes another live or paused
serving process; a PostgreSQL owner epoch and conditional transaction fence
late database work. The actual Node process owns the lock, and its database
children must not inherit it. This is a reference Host, not a reusable native
custodian or a distributed failover protocol.

The unchanged installed LMU operation keeps invocation and generation custody.
The Host persists intent before preparation, closes admission before every
canonical mutation, preserves unknown outcomes and original immutable
receipts, and reconstructs only the committed current generation after
process loss. The selected pure document behavior and process-owned file
descriptors make that reconstruction explicitly restart-safe. A known
historical commit remains observable while current admission is disabled.

Run the existing eight authority laws against actual PostgreSQL and add the
distinct process/visibility failures: live and paused owner contention, lost
intent acknowledgement, commit before local visibility, both late-backend
orderings around epoch acquisition, and disable during visibility convergence.
An independent database/invocation witness must reject a deliberately bypassed
admission gate. Native execution, exact artifact/tool identities and independent
review are required before claiming this discriminator qualified.

This increment does not supply EF signed installation, source/artifact/grant
fence hierarchy, arbitrary native effect reconciliation or product adoption.
Those joins remain in B and F with their actual existing owners; no second
grant database, product journal or LMU public contract is introduced here.

### C — affected cohort, preflight and publication

Start with an already coherent immutable domain. Read-only preview compares
admitted old/new composition, actual artifact/owner facts, affected/retained
scope and grant/compatibility changes. Revalidate on apply through B;
refuse stale or unprovable scope rather than broaden silently. C.1 owns
the minimal bounded algorithm. Useful adoption and fresh authorized
recovery/fix-forward remain distinct from publication.

#### C.1 — source-checked affected-set implementation, not a second compiler

Round 1 source review: the actual public [GM wire model](https://github.com/agent-teams-ai/get-modular/blob/e5bed69b096949346b9c2ffeed24850f86abd406/packages/core/src/features/authoring/wire-types.ts#L32-L72)
contains roots, selections keyed by module ID, implementation IDs, slot bindings
with **ordered** provider implementation IDs, exact compatibility and dependency
order. The [plan emitter](https://github.com/agent-teams-ai/get-modular/blob/e5bed69b096949346b9c2ffeed24850f86abd406/packages/core/src/features/plan-output/factory.ts)
hashes this inert plan, not executable bytes, mutable state or runtime owners.
The [Assembly run](https://github.com/agent-teams-ai/get-modular/blob/e5bed69b096949346b9c2ffeed24850f86abd406/packages/assembly/src/features/construction/run.ts)
constructs its selected entries for the run and treats declared inputs as
borrowed. It is not a partially mutable live container. The actual
[LMU model](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/models.ts#L4-L34)
and [invocation boundary](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/invocation.ts)
own a **single Host-authoritative domain/head** and reserve the selected
generation without suspending. They do not provide multi-domain atomic
publication. Do not extend either library on the strength of its name alone.

**Recommended first implementation:** replace a complete, already coherent
update domain, with explicit stable borrowed inputs, then qualify selective
replacement across independently composed domains. Do not construct an
incremental factory executor that assembles arbitrary subgraphs of a prepared
GM run. Ordinary immutable assembly remains the only construction authority.
Move an independently reusable capability into an explicit Host-owned
borrowed-input boundary only when a real lifetime or update need warrants it.
Changing or removing that shared provider still requires considering every
affected consumer. The code path must not dispose the borrowed provider.

Use a small inert Host-local projection derived from existing owner records
and admitted plan facts, not another persisted service registry:

| Input to the affected-set calculation | Authoritative source / matching rule |
| --- | --- |
| Old and candidate admitted plan, exact digest and selected roots | GM compiler output; identify a node within its actual composition occurrence, resolve implementation IDs through its selected module map. |
| Actual executable/implementation revision and applicable state compatibility | EF/Host artifact and product contract owner; compare exact selected facts, not display names or equal GM digest. |
| Actual instance/custody and ownership boundary | Host's existing constructed owner and declared borrowed-input map; bind the physical owner/instance to its real scope. Identical module IDs in two independent installations are not one instance. |
| Active and retained consumer census | Host's admitted routing/retirement owners, including other affected active roots/domains and old still-held generations; no discovery scan of arbitrary process objects. |
| Expected revision and relevant condition basis | Existing authority owner's opaque head/basis (not a new global version or permission token). Retain the exact admitted impact inputs; compare them at apply. |

For the first bounded selected profile:

1. Capture complete old and proposed admitted input facts under the existing
   owner revision. Resolve roots and selected implementations to **scoped
   logical occurrences** before matching old/new graphs. Reject incomplete,
   ambiguous or stale facts; a plugin ID alone does not locate one live owner.
   Use the Host's already admitted set, not a fleet-wide census.
2. Index the old and new bindings by scoped consumer occurrence and slot,
   resolve ordered provider occurrences and compare compatibility tokens.
   Seed added/removed/rebound/changed implementations, artifact revisions and
   affected state/resource ownership units. A changed ordered-many binding
   is meaningful even if the provider set is equal. A new artifact at the
   same implementation ID and plan digest is still a changed candidate.
3. Follow provider-to-consumer edges of the union of old/new resolved graphs
   and include unsplittable ownership units. Use bounded visited sets and
   worklists for a fixed point; each indexed occurrence, edge and ownership
   membership is processed at most a constant number of times. This is
   linear in the admitted input facts, not a proof of global fleet cost.
   Reverse edges identify **affected consumers**, not resources to dispose.
   Retained old generations contribute holds; they are not new routes.
4. Map affected occurrences to existing update domains. If one domain covers
   them, reuse one LMU operation and the actual complete assembly. If
   several already independent domains are affected, **do not** pretend
   multiple LMU calls form an atomic commit or merge their active heads.
   Refuse a promised atomic selective change across those domains unless an
   existing qualified common ownership boundary actually supports it. A
   compatible, separately selected ordered migration may be designed by
   the product owner; no distributed coordinator in this slice.
5. Return an inert proposed scope and bounded refusal reason; keep disposal
   and actual execution with their original owners. At apply, revalidate
   authoritative head/basis, selected artifact/contract and all relevant
   sharing/custody inputs, including new admissions that change the
   retirement budget. If stale, recompute/reconfirm. Do not lock unrelated
   domains or reserve a physical resource merely to show a preview.
6. Reuse the existing compatibility/preparation/publication ports to install
   the new **whole selected domain**. Keep unaffected domains on their
   existing owner and invocation facade. Retain exact old held work and
   resources; do not call another root's cleanup. Measure actual original
   settlement and useful successor behavior independently.

Design stop conditions: no source change in GM for these existing public
facts; no mandatory GM dependency in LMU's ordinary root; no deep/private
imports, arbitrary object graph traversal, runtime-global lookup table,
per-module live registry, cross-domain transaction engine or automatic
split of a live shared mutable owner. If a required scope/owner fact is
missing, first supply it via the current Host contract. Ask the relevant
owner to review a public successor only if a concrete negative case cannot
be expressed with existing APIs. No automatic re-partitioning of active
domains; select boundaries before construction.

C budget remains **650–1,300 P / 900–1,800 T** within §10, not additional
code: approximately 150–300 P for projection/index/diff, 200–400 P for the
selected Host/domain integration and shared-custody checks, 150–300 P for
preflight and exact revalidation, 150–300 P for the remaining narrowly
necessary adapters/refusals. These are overlapping implementation risks
to verify against actual code; the row partitions estimates, not mandatory
new packages or file sizes. If the chosen initial profile uses one fixed
domain with no dynamic impact surface, reduce C to the needed subset.

**Selected bounded implementation, 2026-11-28 continuation:** use the existing
composed-document Host, installed GM plans and ordinary LMU operation. The
[ownership decision](../decisions/0003-composed-runtime-ownership.md#bounded-impact-preview-in-the-existing-host)
selects 16 occurrences / 128 nodes / 512 binding edges per side, exact measured
package and Host-source identities, whole-generation owner expansion, complete
active/retained borrowed census and synchronous current-state revalidation.
No public LMU API, GM modification or product dependency pin changes. Estimated
increment is 300–450 Host LOC and 180–300 native scenario/control LOC, R/U/C
9/8/4. These are selected scope/size estimates; actual installed Node and
Chromium campaigns, the omitted-dependent control and independent review must
pass before the implementation is promoted as qualified.

**Minimal distinct tests (extend the existing composed reference):**
- A compact deterministic plan-fact table: changed artifact with equal GM
  digest, changed ordered-many binding, removed provider and scope separation
  for identical module IDs. Reject an omitted dependent and incomplete
  borrowed-owner census with independent expected affected roots.
- One joined native scenario: roots C and D depend transitively/directly on
  A, another root has an unrelated owner, and an unchanged borrowed owner
  is held by retained work. Update A, prove both affected roots are covered,
  unrelated useful work continues and held borrowed resource remains
  available. Fail if any original owner's disposal is misattributed.
- Reuse B/F's actual stale-basis race and add the distinct late affected
  membership/ownership change or multiple-domain refusal to that same
  scenario. No duplicate CRUD, graph or cleanup suite per consumer.
  If a cross-domain compatible migration is later selected, it needs its
  own partial-apply and recovery evidence, not this single-domain proof.

### D — explicit stream lifetime: reuse the existing admitted invocation

**IMPORTANT before promising streaming continuity.** The first selected
profile is a trusted, bounded, transient response stream with one consumer,
one outstanding pull and acknowledged delivery. It is not Runtime's
canonical output feed, a durable event log, reconnect/replay, arbitrary
detached work or an infinitely open provider session. Those keep their
actual owner contracts. Qualify the smallest useful streaming semantics
in the existing composed-document or execution-session reference.

#### D.1 — source-checked minimum extension (round 3)

At [LMU da34ba61, GenerationOwner](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/generation.ts),
start() reserves the selected generation before invoking the provider.
The work record remains active until the returned Promise and registered
descendant calls settle; #finish closes new child admission and waits for
existing children. The [current public invocation contract](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/ports/invocation.ts)
does not lease an escaped iterator, resource or returned function. Closing a
generation seals new roots and waits for its work before native release.
Its continuation is generation affinity, not an effect permission.

**Prefer a scoped consumption adapter first:** keep producer iteration,
acknowledged consumption and native finalization inside one existing
admitted Promise invocation. For trusted in-process use, a product-owned
typed operation accepts a narrow consumer/sink callback and cancellation
input, not an arbitrary service context; the provider and Host own their
actual semantics. The callback/signal is local invocation input, never an
inert plugin manifest, cross-process serialized function or durable state.
For G, the Host-owned transport maps the same long-lived operation to
bounded message/credit and cancellation frames. Do not change the ordinary
LMU invoke() or introduce a public generic lease registry to wrap a Promise.

| Proposed internal phase | Ownership rule |
| --- | --- |
| Admitted/opening | Reserve exact generation/work slot before creating producer or exposing any continuation. Inert request creation acquires nothing. Register actual native stream/resource custody before work. |
| Pulling/delivering | One outstanding pull; wait for actual next result and acknowledged consumer delivery before issuing another pull. Nested invocation uses the same bound generation and existing shared work budget; current receiver authority still applies. |
| Cancel requested | Set a one-way admission latch before signaling; no new pull or delivery after cancellation except explicitly permitted owner settlement. Signal the actual producer/sink once; preserve in-flight work and exact ownership. |
| Settling/finalizing | Observe the original in-flight pull, sink and native close/finalizer. Issue iterator return/close according to that producer contract; join one original finalization flight. Never start duplicate disposal in a competing callback. |
| Settled or retained debt | Resolve the admitted Promise only after its work settles, or transfer a specifically identified unresolved physical-cleanup obligation to an existing native owner that retains it and prevents unsafe forgetting/reclaim. No owner gap, fabricated successful close or implicit retry. |

Implementation details:

1. Reuse current root/child accounting, rather than independently counting
   each next() as a fresh invocation against the latest generation. One
   admitted root owns the producer/sink sequence. If the child-work limit
   is exhausted, propagate the existing typed refusal; don't wait for a
   permit the holding root itself prevents from becoming available.
   Define finite maximum open streams and native work per selected domain.
2. Check cancellation at admission, before issuing a pull, before
   delivery and after awaited operations. Capture original producer,
   cancellation and finalizer callables under their actual owner; do not
   expose raw escaped access. Normal exhaustion, producer failure,
   consumer failure and cancellation share the same exact finalization
   path with their distinct outcomes. An observer abandoning its wait
   does not end the invocation.
3. A pending next() may prevent AsyncGenerator.return() from executing.
   Cancellation therefore must use the actual supported out-of-band
   producer cancellation/interrupt channel, not enqueue return behind a
   blocked pull and claim progress. No universal forced interruption of
   trusted JS. If the producer ignores cancellation, retain the generation
   and charged work; report pending/debt and refuse excess admission.
   A separate qualified native stop (G/I) may reconcile physical custody.
   Do not try concurrent iterator operations unless that provider
   explicitly supports them.
4. Finalize the invocation's own resource scope before releasing its
   admitted work, not by waiting inside it for generation.close(), which
   waits for that very work to drain. A sink/finalizer cannot synchronously
   await its own turn or retirement; use the existing detached management
   owner for such actions. Do not await a child while holding the only
   control resource it needs to settle. Keep cancel/stop available outside
   exhausted data admission.
5. Enforce size/count limits at actual producer and transport admission,
   including chunk encoding and pending delivery. One outstanding pull is
   not a memory bound if arbitrary code can allocate an oversized chunk.
   Measure supported cooperative producer limits; reject oversized
   payloads before accepting more or buffering on the receiving side.
   Account for any upstream producer queue. Cancellation may end this
   transient stream with a typed partial outcome; never silently discard
   required canonical provider output or replay it as a new effect.
6. Use [GM Resources actual public scope types](https://github.com/agent-teams-ai/get-modular/blob/e5bed69b096949346b9c2ffeed24850f86abd406/packages/resources/src/features/scope/types.ts)
   and [native implementation](https://github.com/agent-teams-ai/get-modular/blob/e5bed69b096949346b9c2ffeed24850f86abd406/packages/resources/src/features/scope/scope.ts)
   where the selected owner uses Resources. Escalate asks for faster
   release; abandon ends only the caller's observation and may return
   settled:false. Neither releases a resource. The [LMU Resources adapter](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/adapters/resources.ts)
   already returns the actual scope close flight. The [cleanup capture](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/cleanup-report.ts)
   rejects unsettled/malformed observations. Do not map abandon-only
   results to successful LMU cleanup or new retry authority. If cleanup
   physically failed, retain the original obligation and retry only
   through the existing owner after actual settlement permits it.
   An ordinary throw must not be used to disguise a still-live native
   flight as a safely retryable cleanup. Use native Effect lifetime only
   where its actual carrier and finalization semantics are selected.

Alternatives for the actual consumer (R/U/C, incremental P/T LOC):

| Option | R/U/C | P / T | Disposition |
| --- | --- | --- | --- |
| Materialized bounded finite result | 9/9/2 | 0–100 / 100–250 | Reuse ordinary invocation if streaming is unnecessary; not live-stream parity. |
| Scoped consumption inside the admitted Promise, one consumer | 9/8/5 | 350–750 / 600–1,200 | Recommended first D; uses the current generation owner without changing its public API. |
| Independently returned pullable handle with explicit transferable custody | 8/6/7 | 650–1,300 / 1,000–2,000 | Alternative if a real API requires escaped open/next/close. Prove transfer before root settlement, exact lease ownership, abandoned-open recovery and native finalizer. Review a narrow successor only then; not additive to the selected D estimate. |
| Bare returned iterator, implicit lifetime or timeout-based release | 3/9/2 | 0–100 / 100–200 for plumbing, not a correct stronger profile | Reject. Returning an object does not extend its generation. |

#### D.2 — distinct evidence, not redundant tests

Extend the existing composed reference with one useful scenario: consume A
across a delayed pull and a nested call, publish B, serve useful fresh B
and independent sibling work, then settle A and observe the original
resource release. In the same fixture, vary the terminal condition for
early consumer break, ignored cancellation while a pull is blocked,
producer/sink failure and original finalizer debt; observe actual pull and
delivery counts, original close flight, work occupancy and physical holder.
Add the intentional early-release/oversize negative control to that
scenario. Exercise capacity and control progress without copying the
existing finite invocation/replay/cleanup suites. Independently wired
Node and Chromium targets qualify the same selected contract, not a claim
that every native provider supports interruption.

Exploratory local probe on Node 22.16.0: one async generator's next() was
held on a controlled unresolved Promise, return() was issued, and neither
settled nor entered finally before releasing the barrier; after release
finally executed once. This is actual language/runtime behavior in that
local probe, not LMU native E2E or a supported Node 24/26 qualification.
Do not add a separate test harness for this probe; use it to design the
actual discriminating blocked-pull scenario.

D's 350–750 P estimate remains conditional: 120–250 scoped consumption
and close sequencing, 100–220 cancellation/bounded delivery adapter,
80–180 native custody/error join, 50–100 selected Host wiring. No new
generation/lease manager budget; reduce if existing consumer-owned code
already implements the contract. If a public escaped-handle requirement
is demonstrated, replace/re-estimate this row rather than counting both.

#### D.3 — selected implementation increment, 2026-11-28

[ADR-0004](../decisions/0004-scoped-document-stream-reference.md) records the
bounded reference successor before its dependent code. It keeps the existing
public LMU invocation and generation owners unchanged. The composed-document
application owns one local stream command, a private sequential consumer and
its cancellation/terminal-result contract. The independently wired Node and
Chromium Hosts retain their actual generation file descriptor/listener.

The selected limits are 32 encoded bytes per chunk, 64 delivered bytes and
four delivered chunks. Streams use the existing domain work budget. Useful
old-generation output, fresh-generation output, backpressure, cancellation,
failure/finalization, physical cleanup and unrelated-domain continuity have
separate observations in the existing packed campaign. Installed-byte
early-settlement and oversized-delivery defects must fail their named first
oracle after a useful setup. No new dependency, workflow, generic lease
registry or public LMU surface is required.

The initial source review estimated 0 public LMU production/API LOC,
250–450 reference/Host integration LOC and 350–650 scenario/control LOC,
with reliability/confidence/complexity 9/8/5 for this declared cooperative
profile. The independently approved change in
[PR #17](https://github.com/agent-teams-ai/live-module-updates/pull/17) contains
20 files, 833 additions and 29 deletions, with zero production LMU/API changes.
It merged as `5774304009728f65cb84bd16e38fbb0cd9245215`. Both installed Node
and pinned Chromium passed 49 positive scenarios and nine intended defect
controls per Host. Resulting-main
[native checks](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46176652394),
[packed headless checks](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46176652533)
and [admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46176652747)
passed. The maintained reference README owns execution commands and scope.

This increment progresses D independently of EF #70 and LMU #12 admission.
It does not implement B's PostgreSQL installation authority, E's EF loader
budget, G's native custody, H1/H2 continuation, I isolation or J product UI.
Those remain with their existing owners and the overall completion ledger.

### E — finite loader, artifact retention and coordinator renewal

#### E.1 — distinguish four independent budgets and lifetimes

[EF candidate evaluate() at de323977](https://github.com/agent-teams-ai/extension-foundation/blob/de323977f1320280496d2d7f4d894b4a7beaef20/packages/node-artifact/src/features/verified-artifact/evaluate.ts)
authorizes the captured exact verified bytes, creates a fresh evaluation
identity and imports a data URL with that identity; export validation runs
**after** import. Even a validation failure may leave executed code and
native obligations. readAsset returns a copied Uint8Array, not a durable
custody reference. This first candidate does not supply general Node
dependency loading or unloading.

| Resource/history | Actual owner and required bound |
| --- | --- |
| Cumulative evaluation and code residency | EF loader/actual realm owner. Reserve cumulative evaluation and encoded source/asset budget before import, after admission. Charge attempted evaluation conservatively when execution/loader retention is possible, including import or export validation failure. Rejected pre-evaluation input is not a successful evaluation. |
| Artifact and companion asset custody | Existing installation/retirement owner. Track exact staged/active/retained/cleanup holds from actual admitted records; copy size and retained bytes separately when relevant. No deletion solely because logical routing or a local map entry disappeared. |
| Live work, native owners and retained predecessors | LMU current finite budgets, Resources/actual custodian. Bound active work, candidates, retained predecessors, native handles and outstanding debt. Refuse at capacity; don't free a slot due to cancellation request or timeout. |
| Update attempts, generation identities and recovery receipts | LMU finite runtime history and actual durable Host. Existing maxAttempts and maxGenerationIdentities refuse reuse/exhaustion, including after a candidate is forgotten. Durable original receipts, tombstones and unresolved effects remain with the canonical owner. |

At [LMU invocation.ts](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/invocation.ts)
usedIdentities grows across accepted generation reservations; forgetting
an entry does not permit identity reuse. [update-operation.ts](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/src/features/update-operation/application/update-operation.ts)
retains accepted attempts and refuses at maxAttempts. Recycling only a plugin
process does **not** reset the long-lived Host coordinator's finite attempt
ledger. Do not erase receipts, clear identity sets or silently increase limits
to simulate endless operation.

#### E.2 — bounded renewal protocol and measurements

- Start with finite budgets and explicit exhaustion/refusal. Select a
  supported renewal boundary for each domain: close fresh admissions, resolve
  in-flight authority/publication and actual cleanup, retain durable operation
  identities and reconstruct the exact admitted canonical head and current
  owner. A cold restart or replacement of the coordinator is a Host-owned
  transition under B, not an LMU internal garbage-collection trick.
- The current LMU close() seals the entire invocation boundary and retires
  its native owners. Do not reuse a closed facade, transfer an active resource
  owner by copying its pointer or promise, or create a second independently
  authoritative coordinator. First qualify quiescent whole-domain renewal
  after original settlement; retain unrelated domains. If the selected
  product requires fresh admission during coordinator renewal, an explicit
  qualified successor/outer Host routing boundary and retained custody proof
  are required. G alone does not qualify that guarantee.
- For durable history, keep the real supported retry/replay/restore horizon
  and a terminal non-resurrection mechanism in B. Unknown obligations or
  unexpired holds cannot be compacted by age. Define finite storage and
  admission refusal/recovery at exhaustion; do not introduce a universal
  journal or retain arbitrary full error graphs indefinitely.
- Set budget values from the selected fixture and workload. Evaluation/source
  bytes are proxy bounds, not proof of heap size. Observe process RSS, heap,
  external/ArrayBuffers, native handles/listeners, live owners and exact exit
  or recovery. Separate process baseline/measurement variance and retained
  business data from code/asset growth. Do not rely on forced GC, heap
  snapshots or a logical cleanup count as an unloading guarantee.
- Compare the existing in-process finite profile and G using the same verified
  useful code and repeated successful/refused/failed-evaluation updates,
  matched work and bounded retention. Record actual code execution and
  predecessor/asset holds; reject excess evaluation before the import.
  No arbitrary numeric production memory/availability promise before
  measurements. Choose G only when the product needs a recyclable realm.

Exploratory local Node 22.16.0 probe: 16 unique fragment identities for one
identical data-URL source caused 16 top-level evaluations and 16 subsequent
deliberately failed export checks; repeating the identical first specifier
added zero evaluations. This distinguishes digest/validation and loader
identity. It neither measures heap retention nor certifies EF, LMU or the
supported Node 24/26 loader. The actual E/G test must exercise verified
artifacts and real native disposal in the supported runtimes.

E remains 180–400 P / 300–650 T for **finite** loader budget, exact hold
integration and supported controlled-restart/exhaustion evidence, with
durable identity/receipt reconstruction already assigned to B. Do not
count G's process adapter here. Continuous no-interruption coordinator
renewal is not included or selected; if required, size it only after
actual owner inventory and a failing native discriminator.

**Selected E.1 implementation, 2026-11-28 continuation:** the actual Node realm
owner wraps the retained EF archive's public `evaluate()` call. Its existing
pre-import authorization callback rechecks current authority and reserves one
evaluation, verified UTF-8 source bytes, the measured base64 payload and companion
asset bytes. Fixed URI/UUID overhead is bounded separately by evaluation count.
One request-local latch handles a
possible repeated callback without a second debit or a false capacity refusal;
it still rechecks authority. The retained producer invokes its callback only
before import, so the Host itself performs the additional current-authority
check after the await. No claim is made that the retained EF producer already
implements that second check. Asset reads have separate cumulative copy-count
and copied-byte limits. Import/export-validation failure retains the debit;
logical retirement and deleting a route do not refund it. The supported reset
boundary is actual termination of that evaluation realm. These counters do
not measure RSS or bound verifier allocation. Required signed native cases
exercise each independent limit and a top-level execution witness; bypass and
late-debit controls must fail their original semantic oracle after useful setup.
This is a private Host policy over public EF, not a new evaluator or SDK.

**Selected E.2 implementation:** extend the existing PostgreSQL Host with a
fixed, exclusive Unix document ingress and quiescent same-head process renewal.
After two local LMU update attempts, refuse before preparation, close fresh
admission, preserve held original work, and await native LMU/authority cleanup.
Only after actual ingress close and normal original Node exit may a fresh owner
reconstruct the exact canonical head. Preserve all durable intents/receipts and
the separate cap of 32; do not reset history or reuse generation identities.
Incomplete or unknown closure retains the closed original owner. Recovery joins
remain available during draining; finalizing seals new recovery calls before
the final joins. No force-kill renewal fallback, socket-path deletion, alternate
port, copied coordinator or SQL/schema/API change. One sibling domain and
canonical user document bytes survive. See
[ADR-0005](../decisions/0005-postgresql-authority-reference.md#quiescent-same-head-renewal)
for actual resource ownership and the required native counterexamples.
The selected incremental E.2 estimate is 180–300 Host / 250–400 test LOC,
R/U/C 9/9/4. This is whole-domain quiescent renewal; continuous admission and
exclusive-resource A-to-B generation transfer remain different contracts.

### F — one integrated reference and adoption handoff

Install A through the actual EF verifier, invoke useful A, inspect candidate B
and changed grants, update B through LMU with independent sibling work,
observe useful B, finish permitted A, disable, uninstall and restart. Inspect
the actual owner records, effect log, resource disposition and artifact holds.
Exercise denial, failed prepare, stale preview, lost publication ACK, crash
after commit before local visibility, and original cleanup failure. Reuse
existing B7/C fixtures, conformance and test runner. An independently wired
second Host must use the actual packed public surface; two callers of one
Host builder are not independent SPI implementations.

Exit: qualified first **trusted** profile and useful external author path,
exact source/archive/environment, bounded lifecycle and explicit unsupported
guarantees. No production Host admission, stable SPI, npm publication or
untrusted containment follows from fixture success alone.

## 6. G — replace a coherent group in a recyclable process

**IMPORTANT implementation TODO — required before claiming recyclable
plugin execution without whole-Host restart within a declared renewal and
retention horizon.** Owner: LMU plus the actual
native executor/Host. Reuse G's F4/F5/E2b owner contracts; do not create a
second supervisor. First discriminator: one trusted compatible Node cohort
behind a narrow typed local transport, with independently owned sibling work.

### Contract and sequence

Use B/C/D/E to prepare, publish, retain work and retire an eligible coherent
group. The first G contract is overlap-safe; shared/exclusive resources
that cannot coexist require the actual owner-approved transfer or bounded
restart, not a second live writer. A verified artifact handoff is required
before evaluating in the successor realm. G.1 owns the transport, overlap
capacity and native-disposition increment.

### G.1 — bounded transport, overlap capacity and actual native disposition

Use the existing executor's real owner and ports where applicable. The
[Runtime execution-generation model](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/architecture/execution-generation-model.md)
separates provider-host incarnation from logical execution, custody and
effect fences. [S2 storage/native ownership](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/architecture/agent-runtime-architecture-program-s2-operations-storage.md)
requires an acknowledged native correlation identity before launch and
keeps native inventory with its actual owner. These are source-backed
ownership constraints, not evidence that a suitable plugin executor is
already published. The test Host may use the existing narrow native
process owner; product reuse follows actual admitted contracts.

- **Placement:** first one compatible trusted cohort per process with a
  small bounded native local transport. No generic remote RPC library,
  process per agent, new universal supervisor or automatic reattach.
  A new realm has a fresh physical incarnation even for identical code.
  Preserve stable logical operation/effect identities and current
  module-generation/owner binding. PID, channel ID or a claimed message
  field alone is not native identity.
- **Verified transfer:** use the narrow EF content transfer in I.2, also
  for G. Do not evaluate untrusted bytes on the Host or rely on a mutable
  path in the successor; pin exact verified content and actual realm owner.
  G is the first budget owner for this shared gap if delivered before I.
- **Prepare and budget:** reserve candidate count, overlap memory/process
  allocation, retained predecessor and transport/custody resources before
  launching B; charge actual A and B concurrently until settlement.
  For exclusive resources, prepare only inert metadata while A owns the
  resource; actual B acquisition follows A's authoritative release or
  supported atomic transfer. If B then fails, report unavailable/degraded
  and recover with fresh authorization; don't resurrect stale A or
  pretend both owners could safely have overlapped. The existing LMU
  prepare/install/publish/retire operation has no prepublication exclusive
  release/transfer hook; close() seals the whole domain. For exclusivity,
  begin with the existing controlled quiescent restart/actual resource-owner
  route (E). If genuine no-gap transfer is required, qualify its explicit
  owner contract and a separate reviewed mode; do not add an invisible
  lifecycle state machine or bypass preparation custody to simulate it.
- **Transport:** reuse existing bounded framing and typed capability
  boundaries. Bind request/reply to the admitted connection/incarnation,
  generation, original correlation ID and actual receiver. A finite
  allowlisted operation vocabulary and limits on encoded bytes, pending
  frames, buffered chunks and outstanding requests are enough. No
  arbitrary host-service lookup or transport-invented permission. Map D
  demand/acknowledgement and cancellation to the same operation identity;
  reserve actual control/stop capacity separately from data. A disconnected
  channel is an observation, not effect rejection, process exit or
  terminal cleanup. Late old replies cannot settle B's request.
- **Stop/recovery:** join the exact original native stop/disposition
  operation and observe actual process/descendant/resource state within
  the supported native profile. Do not equate requested signal, exit of
  one PID, pipe EOF or clean JS close with all descendants, remote effects
  or exclusive custody released. B's durable owner holds unresolved
  cleanup/effect records after Host loss; preserve stable native lookup
  keys and do not duplicate launch/stop to bypass a missing acknowledgement.
  If actual ownership or disposition is unproved, quarantine/retain and
  do not reuse the charged slot. Cleanup may continue under its actual
  private authority without regranting plugin effects.
- **Renewal:** repeat exact trusted-cohort A/B updates within declared
  budget. E's finite coordinator ledger remains finite after process
  replacement. Qualify quiescent coordinator renewal separately where
  selected; do not silently extend the claim to forever-running
  coordinators, cross-host leases, hostile-code containment or provider
  migration.

Compare alternatives (incremental relative to the chosen first profile):

| Realm strategy | R/U/C | P / T LOC | Decision |
| --- | --- | --- | --- |
| Finite in-process evaluation plus controlled renewal/restart | 8/9/3 | 180–400 / 300–650 (already E) | Baseline when allowed downtime/retention suffices. |
| Trusted Worker with typed narrow transport and observed termination | 8/7/6 | 450–1,000 / 700–1,500 | Consider for a consumer whose native resources and libraries actually support this placement. Shared process failure/RSS and host capabilities differ; not hostile isolation. |
| Trusted recyclable Node subprocess cohort | 8/7/7 | 850–1,850 / 1,250–2,500 | Recommended first G if existing executor/transport can be reused; actual process boundary and native disposition. Includes the shared EF verified transfer once. |
| Every private helper gets a process | 5/8/8 | Not responsibly sized without a real distinct owner boundary | Reject as default; increases IPC, memory and lifecycle overhead without a useful guarantee. |

G's adapter remains 700–1,500 P / 1,000–2,000 T (7–15 days):
150–300 P actual owner/launch/handshake, 250–550 P transport/stream/cancel,
150–350 P disposition/recovery, 150–300 P Host cohort/limits. Round 7
moves the common EF verified-transfer allowance from I into G: +150–350 P,
+250–500 T, +2–4 days, conditional on reuse of the existing verifier.
G total with this common prerequisite is 850–1,850 P / 1,250–2,500 T,
9–19 days. If I implements the transfer first, charge it there once instead.
No estimate for a missing native supervisor is hidden here; re-size with
that owner. I's security enforcement is separate from shared transport,
verified transfer and lifetime.

Extend one joined native scenario from F/D: A has an admitted held stream
and a real native resource, B becomes useful in a second realm, another
cohort continues useful work, late A response is rejected for B, original
A disposition is observed after actual settlement. Inject failed
preparation, lost stop acknowledgement, a still-live holder and bounded
control under data saturation at the relevant native owner. Use existing
authority/effect recovery cases for lost publication ACK; add only the
physical process/transport join. Demonstrate that exhausting the cumulative
loader or LMU attempt budget gives the defined refusal/renewal result, not
an implicit restart or double allocation. No arbitrary soak or duplicated
contract suite for every plugin/agent/provider.

## 7. H1 — agent requests its own plugin update and resumes the conversation

**IMPORTANT implementation TODO — before exposing self-update to an agent.**
Owner: Run Orchestration and the actual management/Host owner; Agent Context
provides semantic input/validity, Runtime owns technical provider execution,
and LMU supplies replacement. A management intent is not an effect grant
or a generic agent self-modification API. Start with one authorized installed
trusted plugin and one real selected agent integration.

### H1.1 — provider evidence and first supported target (round 4)

The existing Runtime evidence must determine the supported guarantee, not a
provider's marketing term "resume". At the inspected Runtime source
`e8c12c5b3d659f6530d6e17c9242c180f3410ffe`:

| Exact evidence and limitation | Consequence for the implementation |
| --- | --- |
| [Claude Agent SDK 0.3.220 native conformance](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/spikes/macos-claude-agent-sdk-conformance-results.md): actual persisted session resume succeeded at the same logical cwd; a different cwd failed. Interrupting the active turn did not cancel the queued next message. Abort cleaned up a scoped local sample, not remote/billing obligations. | **Leading H1 candidate for a real native integration.** The owner can use tested tool/turn/session primitives, but must separately qualify their combination with management intent, actual settlement and successor tool binding. Explicitly distinguish stop-current, cancel-queued, stop-all and internal management yield. |
| [Claude SDK tool/hook observations](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/spikes/macos-claude-tools-hooks-conformance-results.md) and [MCP ambiguity results](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/spikes/macos-claude-mcp-failure-conformance-results.md): auto-approval can bypass canUseTool, an in-process MCP handler could access outside the subprocess sandbox, and a retry had another provider tool-use ID. | The actual receiver and separately authorized tool owner enforce scope and current grants, not allowedTools, a permission prompt or hook order alone. Map accepted semantic effect IDs before dispatch; a new provider tool-use ID is not a new permission or proof the prior effect did not happen. |
| [Codex App Server 0.145.0 conformance](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/spikes/macos-codex-app-server-conformance-results.md), [effect and replay results](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/spikes/macos-codex-app-server-effects-results.md): repeated clientUserMessageId produced another effect; a crash could leave an effect missing from the provider transcript; same-thread overlap is not a reliable admission protocol. | Alternative H1 after native terminal/output drain, one admitted lane, original-operation reconciliation and qualified same-session continuation. Never rely on clientUserMessageId, turn/start response, transcript or process exit for business idempotency. |
| [Current ordinary Codex adapter](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/packages/contexts/agent-execution/src/features/contained-agent-turn/adapters/outbound/ordinary-codex/ordinary-codex-provider.ts) validates an ephemeral thread and makes one turn/start write; [Claude contained turn execution](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/packages/contexts/agent-execution/src/features/contained-agent-turn/adapters/outbound/claude-agent-sdk/claude-agent-sdk-turn-execution.ts) drains its query and distinguishes cancellation and native settlement. | These exact sources do not supply a product durable plugin handoff or an in-turn tool-catalog checkpoint. Do not retrofit the permanently frozen contained profile to force a new promise. Adopt the actual qualified ordinary/selected successor adapter through Runtime's existing S4/S5 owners. |
| [OpenCode ACP integration](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/architecture/opencode-integration.md) and [exact ACP characterization](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/spikes/opencode-acp-1-18-25-contract-validation.md): prompt/cancel/update and conditional session loading; live updates are not durable replay and ambiguous dispatch needs reconciliation. | Alternative H1 for a compatible negotiated profile, after actual MCP readiness, turn termination and provider continuity proof. Neither a notification nor session/load is an H2 safe step. |

The historical tested versions/OSes are evidence pins, not instructions to
downgrade the current packages. H1 first investigates one admitted Claude
Agent SDK ordinary/native integration with a narrow trusted management tool,
real terminal drain and supported transcript placement. A disposable
qualification Host can prove the missing join; it must not be relabelled
production adoption. If the actual adapter cannot preserve this contract,
compare the Codex and ACP candidates at the same useful workload rather than
invent three parallel provider implementations. Do not require every provider
to support H1 before offering H1 on one qualified profile.

### H1.2 — durable handoff through existing product owners

Reuse [OD-033 resume and causal continuation](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/5eab6575ff11e981c63ea5061f1a82306c4cffbd/docs/open-decisions/OD-033-ooda-convergence-and-context-activation.md#wake-after-orient-and-resume-gate),
[OD-028 checkpoint/activation boundaries](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/5eab6575ff11e981c63ea5061f1a82306c4cffbd/docs/open-decisions/OD-028-agent-context-lifecycle.md#checkpoint-and-provider-switch-draft)
and [Runtime generation authority](https://github.com/agent-teams-ai/agent-runtime/blob/e8c12c5b3d659f6530d6e17c9242c180f3410ffe/docs/architecture/execution-generation-model.md).
Those open product contracts still need the owning selected successor;
they are not completed implementation. [ADR-0116](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/5eab6575ff11e981c63ea5061f1a82306c4cffbd/docs/decisions/0116-native-temporal-for-fully-local-durable-workflows.md)
already selects Temporal behind owned workflow ports. Use the existing
Run continuation process and admitted engine, not LMU as a workflow engine.

Map the following minimal facts to existing owner records (not a mandatory
new table per fact):

| Owner fact | Binding and purpose |
| --- | --- |
| Run continuation | Original Run, conversation, Run authority generation, initiating turn/operation, causal reason, current wait predicate, remaining continuation/retry/fanout/usage budget, deadline, stop/revocation state and original accepted request identity. |
| Management intent | Exact installed capability and target, scope/principal, expected head/basis, candidate digest and profile, fingerprint, approval reference where applicable, original durable attempt/receipt. B owns publication; Run references it rather than copying the journal. |
| Provider settlement | RuntimeSession, provider binding and actual native incarnation/execution generation, turn/operation and typed terminal/output-drain, queued-work/custody and uncertain effect references. Private Runtime fences remain inside Runtime. |
| Resume claim | Same semantic continuation identity under current Run authority, exact management outcome/receipt reference, current accepted activation/context validity and technical dispatch reference. A second delivery cannot create a second logical continuation. |

Recommended sequence:

1. The management tool accepts only an exact already authorized installation
   target and proposed verified update, not arbitrary file write, package
   download, grant expansion or execution. Receiver derives tenant/principal
   and scope from actual authenticated context. Use existing approval policy
   for newly required capability. An awaiting-approval response is not
   authority to apply the change. A model cannot supply its own grant, fence
   or semantic operation key.
2. Durably accept the management intent before returning its acceptance or
   ending the originating invocation. Bind the accepted request, original
   tool occurrence, Run and expected head to B's immutable attempt; recover
   the same identity after a lost reply. Do not equate duplicate provider
   call IDs with a new semantic management request, and do not deduplicate
   unrelated legitimate operations solely by identical tool name/arguments.
   If the intent commit is unknown, do not start an update or new turn.
3. Return bounded accepted/pending/refused status, not a Promise that waits
   for the holding invocation's own retirement. The existing detached
   management/Run owner drives the rest. Record a typed internal
   management-yield reason (not a fabricated user Stop or completed
   successful work). Close affected new action admission under the selected
   Run/Runtime contract before requesting turn completion. An in-flight
   parallel or queued action needs its original settlement/cancellation
   policy; a model may issue more calls even after the tool's response.
   Do not silently discard later independent user input, conflate
   interrupt with CancelQueued, or auto-resume a provider queue.
4. Await the actual supported terminal/output-drain and dependent custody
   disposition, not just a provider result flag or LMU root promise.
   Reconcile pending tool/approval/effect obligations through their actual
   owners. The selected first H1 does not transfer a still-active provider
   turn. If safe completion is unprovable, hold/refuse the handoff; an
   observer deadline does not grant permission to force or replay it.
5. The separate management executor rechecks current management authority,
   expected head, required approval and the selected causal/stop policy.
   Invoke B/C/LMU under the original accepted intent once by its durable
   identity, reconciling uncertain dispatch/publication through its
   original receipt. A user stop or revoke before this admission closes the
   affected pending management path by default; after actual dispatch it
   triggers owner-defined cancellation/reconciliation, not imaginary
   rollback. An independently authorized management action that must
   continue after user stop is a distinct explicit policy/operation, not
   an implicit privilege of H1.
6. Record the actual committed/rejected/uncertain result. Publication and
   useful successor activation remain separate. Wake is only a delivery
   hint; Run's durable continuation claim checks the actual old-turn
   disposition, original receipt, current stop/authority, causal progress
   witness and budget. Refresh Agent Context through the existing
   activation/ResumeGate proposal before action-capable continuation.
   Claim one semantic resume; check current authorization again at the
   actual technical dispatch receiver. If receipt or effect remains
   unknown, hold or report uncertainty through an explicitly non-action
   path; do not dispatch a new action-capable turn on an assumed B.
7. Start a new turn in the same logical conversation using the supported
   native provider session binding. Do not promise native resume across
   a changed cwd, credentials, binary or provider placement without
   qualification. A deliberately new native session uses the existing
   semantic checkpoint/continuity-loss route; it is not native continuation.
   Reconcile unknown provider acceptance by the original technical identity.
   One durable resume claim is not proof of exactly-once external turn
   execution. If provider acceptance cannot be reconciled, do not resend
   under a fresh ID; keep the actual uncertainty.
8. At fresh tool offer, resolve current compatible contracts normally.
   The offered-tool binding rule in H2.1 also applies to pending old
   calls here. Never give an old callback new Run or provider authority.
   Late completion/approval, duplicate wake and historical workflow replay
   do not reopen a stopped Run.

Use the existing engine for durable wait/wake rather than polling or creating
a scheduler inside LMU. Temporal's [message semantics](https://docs.temporal.io/encyclopedia/workflow-message-passing)
and [Activity idempotency](https://docs.temporal.io/activity-definition)
support this separation: an asynchronous wake or acknowledged workflow
message is not an actual provider/effect receipt, and Activity retries
still require owner idempotency or reconciliation. Keep engine-specific
history/IDs behind the existing ports. Do not introduce new Temporal Nexus
features, new workflow engine, universal continuation state machine or
separate agent scheduler just for this slice.

### H1.3 — minimum useful E2E and cost

Use one actual admitted provider tool, one durable accepted intent and
one real signed plugin replacement. Observe old turn and output drain,
native tool host effects/custody, useful B, exact durable result and one
successor turn in the same conversation. Independent agent work continues.
At owner boundaries inject lost intent reply, lost update/dispatch reply,
duplicate delivery, actual process loss and user stop/revoke after wake
but before dispatch. Reuse B/F's existing publication and receipt tests;
the new distinct oracle is no re-executed management/effect or
unauthorized/duplicate resume, including old queued work. Test the
qualified provider's actual terminal, placement and cancellation behavior,
not a stub that calls a continuation callback. A newly approved provider
tuple and production adoption have their own gates. Synthetic and
disposable fixtures use no user project or production plugin.

Round 4 executed an abstract scheduling discriminator with seven events:
old turn settled, original result observed, user stop, and two wake/dispatch
pairs of the same continuation. Enumerate all 1,260 orders preserving each
wake-before-its-dispatch. Both variants check readiness at wake. A variant
that trusts that cached decision and allows each delivery to dispatch has
88 unsafe schedules (32 duplicate-dispatch, 76 dispatch-after-stop;
categories overlap). Rechecking current stop/readiness and reserving one
semantic claim at dispatch has 0 violations in this model. A real
counterexample is settled -> receipt -> wake1 -> stop -> wake2 ->
dispatch1 -> dispatch2: a cached claim still starts after Stop. The
guarded model is only a design discriminator; it assumes one atomic owner
claim/current authorization and contains no actual DB, provider,
dispatch acknowledgement or progress/fairness proof. It is not native
E2E, an achieved exactly-once guarantee or a reason to build a toy test
framework. Test the actual stop/claim/receiver interleaving above.

Alternatives (incremental estimates; R/U/C, P/T LOC):

| Option | R/U/C | P / T | Disposition |
| --- | --- | --- | --- |
| External operator update between completed turns | 8/9/2 | 0 additional H1; existing C/J | Useful fallback, not agent self-update/resume. |
| Detached terminal management intent, one selected ordinary native adapter | 8/7/6 | 600–1,300 / 1,000–2,000 | Recommended H1. Claude first candidate; Codex/ACP alternatives need their own actual adapter review, not a full duplicate implementation. |
| Synchronous self-wait or automatic blind turn replay | 3/9/5 | 100–300 / 200–500 for inadequate plumbing | Reject for liveness and unknown-effect safety. |

H1 allocation stays within 600–1,300 P: 150–300 for narrow management
tool/intent mapping, 200–450 for actual owner continuation and
settlement join, 150–350 for one native provider's admission/receipt
adapter, 100–200 for recovery/status integration. Reuse existing owner
implementations first. The 6–12 engineer-day estimate assumes the
ordinary provider, Run/activation and durable operation ports actually
exist and can support the chosen scope. Any missing general-purpose
product/Runtime foundation is separately owned; do not hide its
implementation inside this small adapter or call a test Host production.

## 8. H2 — safe handover of a continuing turn, and I/J

### H2 — transfer only at a provider-supported safe boundary

**IMPORTANT implementation TODO — before promising live continuation of the
same turn.** H1 deliberately finishes a turn; H2 preserves the same logical
product turn while progressing through an explicitly supported step
boundary. It need not, and must not claim to, migrate a provider's internal
execution stack. Runtime owns native provider and execution facts; Run owns
continuation; Agent Context owns semantic fit; LMU owns module replacement.

#### H2.1 — offered-tool contract and actual admission boundary

A new plugin can expose the same display name with a different schema,
semantics or permissions. A model may already hold the old tool declaration
or an outstanding tool call. A registry lookup by name at dispatch is
therefore insufficient even when the candidate passed compatibility.
Before sending an action-capable request, bind a closed offered-tool
snapshot in the existing Runtime/Agent Context materialization contract:

- Actual product Run/authority generation and technical runtime binding;
  logical step/operation identity and exact provider request correlation.
- For each offered name/alias: unambiguous semantic capability/contract
  revision, exact argument/result schema or immutable schema reference,
  selected implementation/closure and generation, relevant artifact and
  current owner scope. Retain immutable offer facts while any old call can
  arrive or settle; use existing state/asset retention.
- For each actual returned tool occurrence: provider call correlation
  **scoped to that request**, original owner-issued command/operation ID,
  accepted payload fingerprint, exact offered binding and receipt
  reference. Provider IDs and model arguments are not global idempotency
  keys or authority. Bind approved effect payload and scope to its actual
  receiver; prevent old-call replay or same-ID changed meaning.

At receiver admission, resolve the exact offer (not the newest catalog),
validate the original schema and current grants/fences, and reserve the
selected generation atomically through its actual owner. If the binding
or evidence is absent/stale, refuse or follow the existing explicit
compatibility protocol. Do not silently reinterpret an old payload, route
it to B under a reused name, or treat a schema digest as permission.
A newly offered compatible B can use the same display name only in a new
properly bound request. Keep the snapshot narrow and bounded: no duplicate
global capability catalog, manifest engine or durable store of arbitrary
provider internals. Use the actual owner references/digests, not a second
business data aggregate. Retain old offer facts, not blanket executable
authority, over the selected replay horizon.

#### H2.2 — concrete first candidate, not generic live migration

The inspected Codex, Claude and OpenCode sources/qualification reports in
H1.1 do not establish a safe in-turn replacement checkpoint. Provider
terminal/restart, output notifications, hooks, MCP discovery, interrupt
or dynamic tool listing alone do not establish that the provider has no
pending tool calls or can continue with a different exact offer.
Do not silently interpret H1 as H2.

**Recommend a first native experiment using an application-controlled
request/response step loop through one existing qualified model-provider
adapter.** The documented [OpenAI Responses function-calling flow](https://developers.openai.com/api/docs/guides/function-calling)
is a concrete candidate: the application offers function definitions,
receives correlated calls, executes its own tools, and submits their
results in a subsequent model request. The step boundary is owned by the
Host, not an unsupported suspension inside Codex CLI/Claude Code. This is
a documented mechanism, not evidence that our Runtime already implements
that loop or that a chosen model/credential/provider profile has passed.
Inventory the existing owner adapter first. Select a real compatible
Responses tuple or equivalent explicit function-call provider boundary
through the existing Provider Access/Agent Execution selection. Do not
add direct API usage, new credentials/cost, provider SDK or a new agent
harness as an incidental dependency of H2; if the selected product lacks
an admitted step-loop capability, present the separate prerequisite and
its cost for owner decision before dependent production work.

For the first bounded H2 select external/authorized management between
completed steps, one logical continuing product turn and at most one
outstanding model request and app-executed tool call. Request a single
tool-call mode where supported and validate the actual complete response;
unexpected multiple calls or unsupported built-in/background actions
must not reach an unqualified path. Do not rely on model compliance with
a prompt to establish quiescence. No general parallel-tool checkpoint,
open provider stream handoff, native session conversion, arbitrary
cross-provider migration or captured stack continuation in this slice.

1. Offer A's exact tool snapshot using H2.1. The real model request returns
   a completed, correlated tool call (not partial streamed arguments).
   Execute one useful A capability through the actual effect owner.
   Observe its exact terminal result and original effect receipt. Retain
   any necessary provider continuation items through the existing native
   binding contract and a bounded artifact/history policy.
2. Stop admission of the next step at the **Host-controlled** boundary:
   model request and output accounting resolved, all offered/accepted
   tool calls in that step terminal or authoritatively reconciled,
   required approvals/side effects settled, and no already-dispatched
   next provider request. Capture a versioned checkpoint reference with
   the same logical turn/operation identity, completed step and original
   result/receipt correlation, current context basis and remaining causal
   and usage budgets. Preserve exact required provider continuation data;
   do not invent a public checkpoint schema or serialize private provider
   reasoning, credentials, fences or JS closures into a portable format.
   An idle-looking transport or returned Promise cannot witness this
   boundary by itself.
3. Apply B/C replacement through the actual authorized management owner
   with the expected head/basis and valid current Run/Runtime authority.
   Before resuming, validate the exact checkpoint, compatible new offer,
   current grants and activation/ResumeGate. If an actual provider/native
   successor is required, use Runtime's accepted generation/fencing
   contract; plugin generation changes alone do not restart a provider.
   Never have two action-capable runtime generations for the same Run
   authority generation. Preserve permitted unrelated work without minting
   extra quota.
4. Issue the next model request with the exact prior required tool result
   correlation and newly admitted B offer. The same logical product turn
   progresses without resubmitting the original user input or executing
   A again. The native API response/request IDs may change; this does not
   mean the same opaque provider-internal turn was migrated. The owner
   records actual next-step acceptance/receipt and reconciles ambiguity
   before any retry. Duplicate wake, stale tool result, incompatible
   checkpoint, user stop or lost ACK cannot create a second action step.
5. If original tool/provider acceptance is unknown or a required
   continuation cannot be represented at the actual boundary, retain A or
   the explicitly held operation under existing authority; do not offer
   a false successful H2. A separately authorized H1/new-turn or
   interruption fallback has a different continuity guarantee and is
   reported as such. No automatic provider migration to make a demo pass.

**Smallest useful H2 E2E:** use one real selected model/API and actual
application-owned tool loop with disposable data and explicit spend
authorization/budget for live calls. Force or constrain the selected
function call in the qualification to make the tool path reproducible,
but independently observe actual output and receipts. First model step
requests A's useful capability; its effect/result settles; update to B
at the proven Host boundary; second model step receives A's original
result and B's newly offered contract, obtains a distinct useful B
result and completes the same logical turn. No repeated user input or
duplicate effect. Inject a same-name changed argument schema while an
old call is pending (refuse reinterpretation), unknown prior effect,
late old response/stop, and duplicate resume. Observe actual receiver
effects, native model/request/step correlations and independent sibling
continuity. Reuse H1/B/C's durable race/original-receipt tests; add only
the missing offer-binding and actual completed-step/next-request joins.
A fake provider loop can test the rejecting contract but cannot qualify
the real API. No requirement to run the entire model-provider matrix or
duplicate every provider's ordinary turn tests.

| H2 path | R/U/C | Incremental P / T | Decision |
| --- | --- | --- | --- |
| Pin already admitted turn to A, use B for new turns | 9/8/5 | D already counted; no additional H2 implementation | Baseline/fallback, not H2 completion. |
| Existing admitted application-owned model-step loop and explicit function-call boundary | 8/6/7 | 500–1,100 / 900–1,700 beyond H1 | Preferred first H2; Responses or equivalent actual selected provider. |
| Native opaque-agent safe-point API | 8/4/7 | 400–1,000 / 800–1,800 **if** actual checkpoint exists | Alternative, not presently proved by inspected Codex/Claude/OpenCode reports. No implementation estimate for inventing unsupported provider behavior. |
| Replay/interrupt and new provider turn as if continuing | 5/8/4 | 200–450 / 400–800 | Only separately authorized safe restart; not H2. |

H2's conditional 500–1,100 P allocation: 150–300 offer identity/receiver
binding (reuse H1's intent/receipt contracts), 150–350 selected
checkpoint/step barrier, 100–250 existing model-loop adaptation,
100–200 continuation/status join. Keep its original 5–10 engineer-day
range if an admitted step loop exists. The source inspection has **not**
established such a production loop in Runtime; if absent, a minimal
separate one-provider application-controlled function-call loop and
actual Provider Access/operation integration is a prerequisite to
estimate independently (initial contingency 900–1,800 P,
1,200–2,400 T, 10–18 engineer-days; R/U/C 7/5/7, very conditional).
Do not include this contingency in H2's base estimate, the interactive
A–F+G+H1+J total or any implementation commitment without actual
owner inventory and profile selection. Reuse an existing admitted
implementation whenever possible; if none exists, the owner chooses
the minimal actual target versus alternative native checkpoint. No
full agent-loop rewrite merely to claim competitive parity.

### I — actual isolation for untrusted code

**IMPORTANT implementation TODO — before any untrusted executable support
claim.** EF owns artifact admission; Runtime Security and the actual product
receiver own authorization/enforcement; the admitted native executor owns
physical containment, stop and custody. G's trusted recyclable process
is not the security boundary for I. Keep ordinary trusted libraries and
static composition unchanged.

#### I.1 — source-checked gap and selected threat boundary (round 5)

| Evidence inspected | Constraint for the next implementation |
| --- | --- |
| [EF candidate #70 at 5c35e84c: public artifact contract](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/packages/node-artifact/src/features/verified-artifact/contracts.ts), [verification](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/packages/node-artifact/src/features/verified-artifact/verify.ts), [evaluation](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/packages/node-artifact/src/features/verified-artifact/evaluate.ts) | The Linux x64 self-contained ESM verifier checks immutable manifest/blob digests, direct-key signature, target/scope/contract and bounded files. The public evaluator imports captured source **in the calling process** and validates exports afterward. readAsset supplies inert companion bytes, not executable source. No public verified executable transfer to another realm is established. Never use this trusted evaluator in the control plane for hostile bytes, even just to discover exports or validate a candidate. No-import parsing is not a sandbox. |
| [EF closed manifest](https://github.com/agent-teams-ai/extension-foundation/blob/5c35e84c687696a3ea4bfdaec61807350c7cb9c9/packages/node-artifact/src/features/verified-artifact/manifest.ts) and [accepted ADR-0011](https://github.com/agent-teams-ai/extension-foundation/blob/65233d072c7010938b1d641ff70b1341769d76fb/docs/decisions/0011-extension-admission-custody-and-retirement-closure.md#revision-bound-admission-and-publication) | Reuse its one module/inert asset grammar and existing verification limits (16 files, 4 MiB/file, 8 MiB total, 256 KiB manifest and bundle in this candidate). A valid direct-key signature is provenance under the selected trust route, not transparency-log evidence, containment, entitlement or a grant. Scope, freshness, staged pins and actual effect authority remain separate. Do not generalize the old profile to arbitrary npm code, archives, native addons or all platforms. |
| [Runtime Linux containment results at 9655a4d](https://github.com/agent-teams-ai/agent-runtime/blob/9655a4d5ccd97f1dee823fe7bc1660f72a58648c/docs/spikes/linux-nonroot-containment-egress-results.md) and [gateway results](https://github.com/agent-teams-ai/agent-runtime/blob/9655a4d5ccd97f1dee823fe7bc1660f72a58648c/docs/spikes/opencode-container-tls-gateway-results.md) | Existing scoped non-root/container/cgroup limits and actual descendant stop are valuable. The tested internal network also allowed an unintended attached peer; a bridge is not a capability policy. The later gateway qualified a specific synthetic TLS/application route, not arbitrary network access or production hostile multitenancy. Preserve these limitations. |
| [Runtime native ownership contract](https://github.com/agent-teams-ai/agent-runtime/blob/9655a4d5ccd97f1dee823fe7bc1660f72a58648c/docs/architecture/agent-runtime-architecture-program-plan.md#native-team-coordination-contract-native-integration) and [S2 storage/native integration](https://github.com/agent-teams-ai/agent-runtime/blob/9655a4d5ccd97f1dee823fe7bc1660f72a58648c/docs/architecture/agent-runtime-architecture-program-s2-operations-storage.md) | Runtime already selects a native-owned keeper/init/client lane and existing consumer-owned execution ports. It forbids another TS Docker wrapper, custody journal and local spawn/lock fallback. Actual working repository names custody-keeper/custody-init were not accessible by the GitHub reads in this round; this does not prove nonexistence. The admitted native artifact, contract fixture, supported launch/enforcement/stop profile and release identity must be obtained from their owner before implementing the native-dependent join. |

The repository-availability observation above is historical. The
[current native-owner inventory](agent-handoff-qualification-plan.md#native-execution-prerequisite)
identifies custody-keeper #1 and its executed init/keeper journal-recovery TEST,
then orders the versioned consumer contract, generic client, production tuple,
native bootstrap and Runtime joins. It does not qualify
the selected I isolation profile or replace the existing native owner.

Select the **first bounded I experiment**: one self-contained verified
Linux x64 Node plugin, in the existing native isolation/containment lane
on a dedicated disposable worker with no customer data or control-plane
credentials. Direct guest network is disabled; the sole useful capability
crosses a narrowly validated Host-mediated request/result channel. No
arbitrary filesystem access, package install, dynamic dependencies,
provider credentials, custom native libraries, guest-selected mounts or
untrusted UI are part of the first contract. The useful operation must
actually succeed under the restricted profile. A trusted process on the
same privileged Host is not an acceptable fallback.

Assume hostile guest bytes and hostile messages, including code executed
during evaluation, malformed results, exhaustion and unauthorized effects.
Protect the control plane, other tenant/installation data, signing and
provider credentials, native management interfaces and sibling work.
The first experiment trusts the pinned native supervisor/runtime/kernel
and explicitly states that boundary. Ordinary Docker namespaces/cgroups
are not by themselves a claim against shared-kernel compromise or hardware
side channels. Do not offer shared-host arbitrary hostile multi-tenant
execution from this fixture. Before accepting that stronger product
promise, select an actual stronger isolation runtime or dedicated
deployment boundary with the relevant owner and qualify it. If the
required boundary is missing, refuse the unsupported execution profile;
do not weaken its security guarantee for convenience.

Industry comparison: [Node permissions](https://nodejs.org/api/permissions.html)
explicitly do not protect against malicious code; use only as optional
defense-in-depth for trusted code. [Docker security](https://docs.docker.com/engine/security/)
documents kernel and daemon/configuration attack surfaces. [gVisor's
security model](https://gvisor.dev/docs/architecture_guide/security/)
offers an additional userspace-kernel boundary through an OCI runtime,
but retains OS/hardware/resource-policy and compatibility limitations.
[Extism manifest](https://extism.org/docs/concepts/manifest/) and
[Wasmtime ResourceLimiter](https://docs.wasmtime.dev/api/wasmtime/runtime/limits/trait.ResourceLimiter.html)
are useful alternatives for a genuinely constrained guest ABI. Resource
limits and capability imports still require explicit Host policy;
a Wasm memory limit alone does not bound all embedder allocations or
settle host effects. Transfer these principles rather than creating a
custom sandbox, new universal runtime or mandatory Wasm conversion.

#### I.2 — minimal verified-byte handoff and enforcement sequence

1. **Inert intake and approval (EF/Host).** Choose the exact supported
   artifact/loader/target and current trust route from owner-approved
   inputs, not plugin-supplied registry credentials, config paths or
   arbitrary network destinations. Reuse verified manifest/source/asset
   validation and size limits; do not run lifecycle scripts, imports,
   guest factories or dynamic export discovery on the trusted Host.
   Installation or signer consent alone gives no execution/effect grant.
   A changed digest, publisher, requested capability or trust evidence
   requires the corresponding current owner admission before use.
2. **Close the real EF transfer gap.** Current verify/evaluate retains
   verified bytes inside its local capability, and readAsset cannot
   export the executable. EF owns a narrow reviewed successor for
   transferring the exact captured executable and closed companion
   content into an admitted realm (or an existing equivalent immutable
   content-owner capability if found). Prefer one verified content
   reference or detached bounded payload plus its immutable facts,
   acquired/staged by the real custodian. Preserve original verified
   bytes/digests; do not trust a caller-supplied string, reconstruct
   bytes from a mutable path, use private imports, or refetch a mutable
   tag. Independently compare exact target bytes/closure against the
   trusted admitted identity at the actual loading boundary before guest
   evaluation. Any failed handoff retains the original staging/custody
   obligations. Keep ordinary trusted evaluate() and its selected ABI
   unchanged. Do not expose a broad raw-code execution API or recreate
   signature validation in LMU. If no supported transfer exists, add
   only this owner-local EF capability after #70's actual qualification.
3. **Acquire native custody before loading.** Persist B's original
   admitted intent and stable native correlation before native
   acquisition. Use the existing keeper/client/actual execution owner
   through a closed product profile, not a guest-selected command,
   arbitrary Docker arguments or new supervisor. A trusted immutable
   bootstrap and pinned Node/image/loader run in the selected realm.
   Configure the exact allowed read-only content, non-root identity,
   capability/privilege restrictions, bounded scratch storage, native
   CPU/memory/PID/output/elapsed-time limits and isolated transport
   **before evaluating any guest bytes**. No host secret mounts, daemon
   socket, writable source directory or inherited ambient credentials.
   Attest the actual launch profile using trusted owner observations;
   guest "ready" does not establish containment. Verify containment
   failure/refusal before any guest evaluation, not afterward.
4. **Narrow authority crossing (Runtime Security/product receiver).**
   Host owns the selected capability schema and resolves the exact
   installed generation/realm, authenticated channel identity, tenant,
   scope, principal, current grant/fence and operation key. Validate
   bounded request/result bytes at the receiving boundary; no raw
   Assembly/Resources objects, function/handle serialization, privileged
   service locator, generic database/HTTP proxy or caller-supplied grant
   token. A guest cannot acquire Host authority by naming a tool or
   reporting a successful effect. Define only the first useful effect
   and its typed input/result; use current owner APIs and durable effect
   IDs. Reuse G's actual bounded transport/control lane. H1/H2's exact
   offered-tool identity still applies where the capability is exposed
   to an agent. Additional outbound networking, provider access and
   custom UI are separate profiles; if selected later, reuse the
   existing authorized gateway/receiver rather than grant guest egress.
5. **Enforce current permission at actual acceptance.** Implement
   ADR-0011's revision-bound evidence and finite authenticated leases
   for independently owned remote revocable decisions, including its
   scope/audience, monotonic fence, expiry and clock requirements.
   Recheck at each actual invocation/receiver effect acceptance; a
   cached successful prepare/verify/check is not permanent authority.
   For an owner-local mutation, serialize acceptance with the relevant
   current authorization/fence using the actual owner transaction/CAS.
   For an external effect, use its qualified receiver admission/lease
   contract; a check followed by an arbitrarily delayed unguarded
   dispatch is insufficient. Do not hold a DB lock across guest or
   remote work. If the actual receiver cannot enforce the promised
   scope/current authority, omit that capability from I.
6. **Revoke, drain and reclaim separately.** Ordinary compatible update
   may retain explicitly permitted old work under current policy.
   Emergency revocation closes affected new admission and advances the
   real receiver/host fence; an old generation cannot keep obsolete
   permission merely because LMU retains it. A remote revoke remains
   pending-enforcement until the actual host advances its projection;
   across a host set apply ADR-0011's member/freshness/expiry rules,
   without an unreachable-member fallback. An already accepted external
   effect follows its actual cancel/reconciliation contract; revocation
   cannot undo it or prove no effect. Stop through the actual native
   owner, separately observe process/descendant/handle disposition and
   original effect outcome. Keep unresolved debt/asset pins/quota with
   the owning boundary. Reuse B's durable recovery and G's native stop
   protocol; no second retirement engine. Rollback to prior bytes
   obtains fresh current admission/authority, not old grants.

#### I.3 — cost, real acceptance and stop conditions

| Alternative for a named capability and trust profile | R/U/C | Incremental P / T LOC | Disposition |
| --- | --- | --- | --- |
| Existing native Linux containment lane on dedicated isolated worker; closed verified Node payload, no guest network and one actual mediated capability | 8/5/8 | 900–2,000 / 1,400–3,000 | First recommended experiment/limited profile, conditional on actual native artifacts and enforcement. No general shared-kernel/multi-tenant hostile assurance. |
| Stronger OCI isolation (for example gVisor/runsc), actual existing native owner and qualified compatibility | 8/5/8 | 300–800 / 500–1,200 conditional increment **only if** the existing owner supports the selected runtime and policy; native prerequisite excluded | Investigate for a shared-host hostile-code requirement. Not an adopted dependency or proved compatibility; choose dedicated boundary or refuse if unavailable. |
| Wasm/WIT/Extism-style constrained host imports, existing maintained runtime | 8/5/8 | 700–1,600 / 1,000–2,500 as an alternative I adapter, not added to Node I | Useful for a real narrow ABI without arbitrary Node APIs. Requires actual import, memory/CPU/time, host-call and termination enforcement. No blanket Wasm conversion. |
| Node permissions, same-process vm/Worker, or ordinary subprocess as sole hostile-code boundary | 3/9/3 | 150–400 / 300–700 for trusted plumbing only | Reject for I; not an equivalent security guarantee. |

Standalone I remains 900–2,000 P, 1,400–3,000 T, 10–20 engineer-days.
The common verified content handoff (150–350 P, 250–500 T, 2–4 days)
is now charged to G if G is first. The remaining I increment is
750–1,650 P, 1,150–2,500 T, 8–16 days: 250–500 P closed native launch/
adapter, 300–650 P receiver/revocation, 200–500 P custody/recovery/profile
wiring. Count G/B's shared implementation once.
The allocation assumes usable existing native enforcement and actual
owner authorization ports, not building keeper/init, a new OCI runtime,
credential gateway or product-wide security subsystem. Their actual
missing artifacts/contracts are explicit prerequisites; re-estimate
before committing to native-dependent code. Until then inert intake,
closed DTO/owner contract and fixture design can progress independently.
The fixture must never become a production fallback.

Use one real signed harmless plugin, one permitted useful capability and
synthetic disposable data on the exact admitted Linux tuple. Reuse EF's
existing tamper/closed-manifest and B/G's original custody tests. Add only
the native enforcement joins that were not already established:

- Exact verified transfer and execution placement: altered executable or
  companion content is rejected before evaluation; a harmless guest
  evaluation marker can occur only in the admitted realm. A refused
  launch/authority does not execute guest code on either side.
- Actual isolation and receiver: permitted effect succeeds; forbidden
  filesystem/network/privileged receiver access, wrong tenant, stale
  incarnation, unauthorized capability and malformed/oversize requests
  cannot affect synthetic protected data. Observe independent
  Host/receiver/native evidence, not the guest's error text. Preserve
  the qualified immutable no-network profile; don't run unnecessary
  live provider calls or use real secrets.
- Revoke race and native exhaustion: admit one bounded old operation,
  advance actual receiver authority, refuse newly attempted stale
  effects, preserve any already accepted unresolved outcome, and
  demonstrate bounded native resource/stop behavior and unrelated
  useful work. A timed-out/non-cooperative guest cannot create a false
  release or reuse its charged slot. Use harmless disposable limits
  and actual exact-owner process/descendant observations.
- Reuse F/B's lost receipt and restart case with real isolated custody:
  unknown outcome is reconciled by its original ID; retirement/uninstall
  preserves actual retained bytes and user state until the owner allows
  disposal. No duplicate effect, new authority or cross-tenant access
  after restart.

Round 5 executed a finite abstract receiver/custody discriminator with
six events: precheck, revoke, actual acceptance, stop observed, effect
settled and release. Among 40 orders satisfying precheck-before-accept,
revoke-before-stop/release and accept-before-settlement, the variant
trusting a cached check and reclaiming on revocation alone had 33 unsafe
orders (12 stale acceptances and 30 premature releases; overlap).
Serializing current receiver acceptance with the revoke and retaining
custody until stop and settlement yielded 0 in this abstract model.
It assumes one owner, no real storage, process, remote lease, clock,
provider or liveness proof. The result is a design counterexample to
cached checks and revoke-as-release, not a security certification or
native E2E. Use the actual receiver/native interleaving above, not a
new model harness.

No claim of untrusted support until the selected real boundary, exact
native tuple and receiver denial/stop evidence pass. Record remaining
shared-host/kernel, hardware, platform and remote-effect limitations.
If the existing native lane cannot supply the chosen mechanism, report
the specific owner prerequisite and alternatives; do not imitate it
with ordinary trusted G, an in-process EF import or a second supervisor.

### J — usable native plugin management surface

**IMPORTANT before freezing management UX.** Product presentation owns the
native view; Host/Orchestrator own actual management commands and evidence.
Choose an existing application shell and shared controls. A disposable UI
fixture is not production Desktop/browser qualification. J.1 defines the
smallest useful native interaction and evidence.

#### J.1 — truthful small management UX (round 6)

Do not introduce a universal lifecycle enum or a client-side mirror of the
owner state machine. Project the existing owner facts independently into
one compact installed-plugin row and detail view. A saved installation can
be active-but-degraded; a new revision can be useful while the old revision
still holds work; an unknown apply outcome can coexist with a known active
revision. None implies successful physical retirement.

| Surface | Minimum useful information / action |
| --- | --- |
| Installed list | Logical installation identity and scope, selected immutable revision, installed/enabled and actual useful status, update availability where known; bounded search/page. Included/built-in, installed and available artifacts are distinct. |
| Detail and impact | Active and retiring generations, affected capabilities/owners, changed grants and consent, compatibility/restart mode, observed held work or uncertainty. Include stale/evidence freshness and unsupported guarantees. Explain what user can safely do now; do not require users to inspect native logs. |
| Review and apply | One preview with expected revision, immutable candidate and relevant basis; explicit approval for changed permissions; fresh receiver check on apply. Never silently expand affected scope. Duplicate click or reconnect resolves original operation; disable and remove have distinct meaning. |
| Operation status | Requested, committed/rejected/unknown publication, useful observation, pending retirement and exact reason/action for debt. Reconnect retrieves current authorized snapshot and original receipt; later updates must not overwrite historical outcomes. Do not infer success from elapsed time or acknowledge-only UI. |
| Recovery / settings | Only existing authorized retry, reconcile, stop, restart or remove operations. Preserve canonical user data and unrelated draft/view state. Confirm destructive actions; revoked/stale client cannot submit them. |

Use product-native presentation and the owner projections already required
by B/C. If a projection uses a cursor/subscription, read a consistent initial
snapshot and reject stale/out-of-order observations or recover a gap using
the existing owner protocol. A disconnected client is stale/unknown,
not an implicitly offline management authority. Keep command identity
with the owning caller/receipt across ordinary reconnect. Do not implement
a second durable event bus or arbitrary optimistic updates for plugin
authority. Never expose secret material, private fences or unbounded
native error graphs in diagnostics. Scope read queries as well as writes.
Reserve safety actions through existing owner control paths, not a UI timer.

Use one Host-native view first, with existing design-system controls and
semantic accessible names, keyboard/focus, progress/error announcement and
non-color status information. Ordinary CLI/test Host can exercise the same
narrow management operations independently. Custom UI contribution and
declarative headless presentation remain in [OD-042](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-042-frontend-extension-contribution-model.md)
and the existing headless/UI guide. They are not prerequisites for authoring
or the first management screen. Untrusted same-origin UI is not a sandbox.

**Smallest acceptance:** one real native management journey, actual preview
and consent/refusal, useful B, independent sibling continuity, visible
unknown/cleanup debt after failure, reconnect and retained user data on
uninstall. Verify accessible controls and stale preview/unauthorized API
refusal at the real receiver. Keep existing headless consumer tests; don't
retest all owner transition combinations through the UI. Extend one
existing product UI E2E with this journey when the product route is ready.
A focused projection test is justified only for independent stale/gap/order
or contradictory-status behavior not exercised by the real owner journey.
Use existing actual product runners, not a new UI testing platform.

Before a Desktop support claim, qualify the existing [E3 Desktop discriminator at the inspected #12 head](https://github.com/agent-teams-ai/live-module-updates/blob/b7750aa3ded56dff8aa62d1f1bbd2cc71e2dcaa1/docs/plans/first-operation-implementation-plan.md#e3--actual-desktop-and-cross-tier-continuity).
One actual Electron main/renderer Host on one selected OS must preserve
permitted dirty-view state, validate sender/current revision and grants at
the privileged receiver, reject stale/malformed IPC, recover window/main
loss and observe native listener cleanup. Use the same J journey, B/C/D
owner assertions and G transport where applicable, not a separate renderer
runtime. The E3 first-discriminator estimate of 300–850 P / 900–1,800 T
is a possible nonoverlapping native-placement increment only after actual
G/J reuse is inventoried; §10 discloses it separately. Existing Node and
Chromium proof cannot substitute for real Desktop, and one shell/OS cannot
qualify all cross-platform or offline-client promises.

J's conditional 350–800 P allocation: 100–250 for one native list/detail
and action surface, 100–200 for preview/consent and receipt action
integration, 100–250 for status/reconnect/accessibility, 50–100 for existing
Host wiring. T remains 500–1,000; reuse B/C's projection facts rather than
duplicating a backend state machine or counting it twice. If the product has
no actual management contract or UI shell yet, qualify the small fixture
and separately inventory that prerequisite before claiming production UX.

Alternatives: CLI only (8/9/2; 100–250 P, 200–450 T for narrow additional
management commands; acceptable first independent Host); native minimal
management UI (8/7/4; 350–800 P, 500–1,000 T; recommended product surface);
universal renderer/marketplace (reject as unnecessary scope, no estimate
without actual product contracts).

## 9. Scale without future architectural lock-in

The competitive plugin programme does not implement another fleet scheduler.
Keep [Runtime C0–C3](https://github.com/agent-teams-ai/agent-runtime/blob/main/docs/architecture/capacity-admission-delivery-plan.md),
[Orchestrator OD-033](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-033-ooda-convergence-and-context-activation.md),
[OD-043](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/main/docs/open-decisions/OD-043-extension-lifecycle-catalog-and-hot-update.md)
and [Platform integration](https://github.com/agent-teams-ai/agent-teams-platform/blob/main/docs/architecture/shared-research-integration-plan.md)
as the implementation authorities.

Before the dependent schemas fix the stable operation/effect and placement
identities, authority and compatibility horizons, bounded data/control paths,
resource vectors and actual release receipts. Admission is not execution,
queue delivery is not authority, and expiry is not physical stop. Reuse
accepted Stage K scoped PostgreSQL evidence for a model, not fleet proof.
Start owner-local, with indexed bounded claims, receipt-based CAS, fair
allocation and real reserved cancel/renew/reclaim capacity. Use existing
NATS delivery and Temporal workflow owners; neither replaces admission.

Measure one local and one bounded hosted profile before selecting extraction
or multiple cells. If two independently admitted pools share a hard cap,
start with one authoritative transaction; compare conserved finite shares
only after measured contention. Warm pools are conditional: account for
desired, in-flight, observed and truly claimable members; prevent double
allocation under delayed cache and sustained arrivals. No automatic active
Run migration, no global lock per call, no central sync dependency in Fully
Local. A declared 100/500/1,000-active-work test envelope is not evidence
of a 300k simultaneous-agent deployment.

## 10. Sizing, scheduling and implementation gates

P = incremental handwritten production/integration TypeScript lines;
T = incremental handwritten tests/fixtures. R/U/C = achievable reliability
within the stated profile, confidence from present evidence and engineering
complexity (1–10; C=10 highest). They are estimates, not measured rates.
Review/fix and native qualification effort is included in engineer-days;
calendar/CI waiting, upstream prerequisite completion, package publication,
broad product work and infrastructure spending are excluded. Re-estimate
after actual owner inventory; reduce a row to zero when reuse establishes it.
Do not count alternative choices, #12's first discriminators or research #33
again. No line-count, coverage-percentage or test-count targets.

| Work | P | T | Engineer-days | R/U/C |
| --- | ---: | ---: | ---: | --- |
| A authoring | 200–450 | 350–700 | 3–6 | 8/8/3 |
| B durable Host | 1,200–2,400 | 1,700–3,200 | 10–18 | 9/7/6 |
| C affected cohort and preview | 650–1,300 | 900–1,800 | 6–12 | 9/8/6 |
| D stream custody | 350–750 | 600–1,200 | 4–8 | 9/8/5 |
| E retention/restart | 180–400 | 300–650 | 2–5 | 8/9/3 |
| F joint proof, only uncovered joins | 120–300 | 700–1,400 | 4–7 | 9/8/5 |
| **A–F subtotal** | **2,700–5,600** | **4,550–8,950** | **29–56** | 8/6/6 |
| G recyclable cohort, including shared EF verified transfer once | 850–1,850 | 1,250–2,500 | 9–19 | 8/7/7 |
| H1 self-update and resume | 600–1,300 | 1,000–2,000 | 6–12 | 8/7/6 |
| H2 safe-step handover | 500–1,100 | 900–1,700 | 5–10 | 8/6/7 |
| I selected Linux isolation increment after G's transfer | 750–1,650 | 1,150–2,500 | 8–16 | 8/5/8 |
| J native management UI | 350–800 | 500–1,000 | 4–8 | 8/7/4 |
| **A–F + G + H1 + J** | **4,500–9,550** | **7,300–14,450** | **48–95** | conditional trusted interactive target |
| **All A–F + G/H1/H2/I/J** | **5,750–12,300** | **9,350–18,650** | **61–121** | conditional selected extension profiles; not all product/platform work |

Allow an additional 150–400 SQL and 150–300 config/docs lines for the first
fixture where needed; their effort is already included in B/F. The common
verified transfer was moved from I to G, not added to the whole programme.
Count other reusable native adapter/fixture code once. H1/H2 assume actual
qualified Run/activation and provider ports; G/I assume supported native
custody/containment. If assumptions fail, inventory the missing owner
primitive and re-size; the small integration estimate cannot buy a missing
complete provider loop, sandbox, product or native supervisor.

Separate fleet estimates from Research #33: C0 (no production TS, 2–4 days);
C1 (1,000–2,000 P, 1,500–3,000 T, 8–15 days); C2 (1,500–3,000 P,
2,000–4,000 T, 12–22 days); C3 (600–1,300 P, 900–1,800 T, 5–8 days).
Total 3,100–6,300 P, 4,400–8,800 T, 27–49 days, estimate confidence 4/10
until C0 inventories the real adapters. Optional warm pools/cross-cell
profiles remain separate. These are not code added to LMU.

### Combined budget and execution order (round 7)

| Selected scope / nonoverlap assumption | P LOC | T LOC | Engineer-days |
| --- | ---: | ---: | ---: |
| First useful A–F installed trusted journey | 2,700–5,600 | 4,550–8,950 | 29–56 |
| Interactive extension target (A–F/G/H1/J) | 4,500–9,550 | 7,300–14,450 | 48–95 |
| All five follow-ups and A–F | 5,750–12,300 | 9,350–18,650 | 61–121 |
| Add separate C0–C3 Runtime capacity lane | 8,850–18,600 | 13,750–27,450 | 88–170 |
| If the selected E3 Desktop discriminator needs its full distinct allowance | +300–850 | +900–1,800 | +4–10 (provisional) |
| If H2 lacks the existing admitted model-step loop | +900–1,800 | +1,200–2,400 | +10–18 (conditional) |

E3 and the loop are explicit contingencies for missing work, not automatic
additions if existing native/product code satisfies the contracts. If both
need the entire distinct allowance, the illustrative combined range becomes
10,050–21,250 P, 15,850–31,650 T, 102–198 engineer-days. This still
excludes missing upstream native/Run/Host foundations, real provider cost,
publication/admission changes, additional OS/provider cohorts and full
product adoption. Sizing confidence is moderate for the narrow reusable
reference (6/10) and low for the combined programme (4/10 until native,
Run and store inventories). Re-estimate owner gaps before implementation;
tests are ceilings for planning effort, not a required quantity of lines.

Recommended sequencing after owner approval:

| Delivery lane | Concrete smallest next result and dependency |
| --- | --- |
| Existing delivery | Reuse delivered LMU #12 tooling and the qualified installed reference. Continue the EF #70 → EF #75 → LMU #24 acceptance chain at its existing owners; the current handoff below separates accepted main from open candidates. Research #33 is already merged; planning approval is not a package release. |
| Parallel foundation start | A/E plus D's finite streaming fixture independently; B/C select real owner state, serving exclusion, affected scope and actual admission. Use existing accepted profile decisions, not a new repo or universal contract. |
| First integrated milestone | F joins A–E: real signed installed artifact, useful A/B, held A, unaffected sibling, permission denial, disable/uninstall/restart and actual receipt/custody. Independently wired test Hosts; verify promised Chromium/Node behavior with its true native profile. |
| Operator + physical replacement | G's verified transfer/native cohort and J's owner-backed management projection. UI prototype can begin earlier; final J uses B/F and real effects. Add E3 actual Desktop receiver/window/IPC proof at the selected shell boundary. |
| Agent and trust lanes | H1 after actual durable Run/management/native settlement; H2 only after offered-tool binding and an admitted step boundary, I after actual native containment and transfer. I investigation and H2 source/owner inventory can run in parallel without changing unrelated PR scopes. |
| Capacity lane | C0–C3 with actual Runtime existing owners, then selected product adoption and measured overload. C0 and contracts may start independently, real native C3 needs actual ordinary execution/custody. No full-fleet promise or new global service. |

The existing owner route for the first stronger discriminators is the
[#12 E0–E5 proposal](https://github.com/agent-teams-ai/live-module-updates/blob/b7750aa3ded56dff8aa62d1f1bbd2cc71e2dcaa1/docs/plans/first-operation-implementation-plan.md#11-next-profile-implementation-readiness-2026-11-27)
(E0→C; E1→D; E2→B; E2b→G/H2 as applicable; E3→J's selected native
boundary; E4→I; E4b→F; E5→E and release). These are implementation-owner
details of the same work, not new extra waves or estimates to add.
Reuse the current exact source and archived evidence. C0–C3 remains the
Runtime-owned lane. Keep existing code/owner changes in the smallest
coherent PRs; one planning PR, no parallel competing implementations.

Implementation handoff for each selected slice: read the owning contracts and
exact accepted pins; specify the smallest public change and unsupported
guarantees; use existing code where possible; open one coherent draft PR per
owner slice (not per helper); run existing native and contract evidence;
review actual source, fix material findings, verify final head and normal
merge/main checks. Publication/adoption uses existing gates. Stop or defer
only the specific unsupported profile, with evidence.

## 11. Risk-based evidence and comparative acceptance

Choose tests because they reject a distinct realistic failure at the actual
owner boundary. Prefer existing public conformance, real native process/
store/receiver observations and one useful vertical journey. Pure deterministic
graph/metadata helpers can use a compact table-driven unit/property test if
it catches a real invariant; do not mock the entire world to increase branch
coverage. Avoid redundant end-to-end runs of the same law at every layer,
snapshots of incidental formatting, per-file coverage quotas, large fixtures
with no independent oracle or another test harness. Integration regressions
belong to the owner where the fault manifests. Use targeted mutants only
when an otherwise plausible false-pass oracle needs discrimination.

| Evidence group | Smallest positive and discriminating rejection | Existing route |
| --- | --- | --- |
| Artifact/admission | Useful verified A; incompatible/tampered B or declined expansion never obtains authority | EF actual artifact and receiver qualification |
| Cohort impact and durability | New B useful, A retained, sibling useful; omitted dependent, stale basis, commit-before-reply/process loss and duplicate identity detected by actual store/effect log | GM facts, LMU E0/E2 and B7/C reference |
| Lifetime and retention | Old stream and asset remain held through finalizer; ignored cancellation/failed cleanup cannot fabricate release or reuse | LMU E1/E5, actual Resources/loader |
| Recyclable realm | Useful B in new realm, real old disposition; stale response/failed stop cannot affect successor or free held custody | G actual executor and receiver |
| Agent continuation | H1 exact receipt/new turn, H2 actual supported checkpoint; self-wait, stale tool, duplicate resume/unknown effect rejected | Real selected Runtime/Orchestrator owner, not generic LMU conversation fixture |
| Security | Allowed narrow capability and denied file/network/privileged receiver, revocation and physical stop | I native executor/security owner |
| UX | Useful management flow and refusal/reconnect, exact status/permissions and retained user data | J one real Host journey |
| Scale | Useful throughput and control progress at saturation; stale receipts, last-slot race, slow output/failed reclaim | Existing Runtime C0–C3 and owner-specific real integration |

Existing LMU public proof includes the [authority laws](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/tests/module/authority-contract.test.ts),
[composed native journey](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/tests/module/composed-e2e.test.ts),
[actual EF artifact join](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/tests/module/ef-e2e.test.ts),
and [packed consumer](https://github.com/agent-teams-ai/live-module-updates/blob/da34ba61c0998acf526465ba047b4f5eab44d85b/tests/module/packed-consumer.test.ts).
Extend these only for the new profile/owner facts; do not duplicate their
existing finite-operation laws or borrow their evidence for a stronger scope.

For a profile, record supported workload, exact inputs/artifact/source,
environment, declared finite budgets, oracle and raw outcome. Qualify Node/
Chromium and other native profiles only where promised. Shared evidence is
reused across slices when its source, scope and boundary still match; one
changed behavior does not mandate repeating unrelated suites. Existing
required CI remains authoritative.

### Competitive measurement protocol

Round 6 rechecked direct and adjacent industry references. Preserve the
[source and evidence classification in §3](#3-exact-baseline-and-industry-evidence).
OpenClaw already has substantive management and authoring mechanisms:
[building plugins at de4d1cc8](https://github.com/openclaw/openclaw/blob/de4d1cc8c1d9361da01eae3f29ef347e3631fe4c/docs/plugins/building-plugins.md)
documents external packages, scoped SDKs and actual npm-pack installs;
[management at the same revision](https://github.com/openclaw/openclaw/blob/de4d1cc8c1d9361da01eae3f29ef347e3631fe4c/docs/plugins/manage-plugins.md)
documents installed-but-failed state, effective access, capability review,
reload, source restrictions and agent conversation controls. Those are
baselines to match, not novel differentiators. The pinned
[Paperclip specification](https://github.com/paperclipai/paperclip/blob/c72c4687083db82348baa03a7d57cb6963245f44/doc/plugins/PLUGIN_SPEC.md)
explicitly separates worker RPC and trusted same-origin UI and notes
runtime install distribution constraints; its managed image-package route
is not proof of coordinated dynamic multi-node rollout. These are precise
inspected-source claims, not assertions about every current competitor
release or independently executed behavior.

| Comparison area | Established reference | Target for our selected profile | Evidence required for a win |
| --- | --- | --- | --- |
| Authoring / cold discovery | [VS Code activation](https://code.visualstudio.com/api/references/activation-events), [Grafana tools](https://grafana.com/developers/plugin-tools/), [Backstage frontend plugin authoring](https://backstage.io/docs/frontend-system/building-plugins/index/), OpenClaw packaged quickstart | Ordinary external library + inert plugin metadata; no global loader/runtime overhead for static helpers; simple actual install/first invocation | Matched author task, useful result, measured authored glue/steps/time, cold metadata scan without evaluation. Separate first-party monorepo and external author experience. |
| Compatibility / clear recovery | [JetBrains Plugin Verifier](https://plugins.jetbrains.com/docs/intellij/verifying-plugin-compatibility.html) and [dynamic-plugin eligibility](https://plugins.jetbrains.com/docs/intellij/dynamic-plugins.html), OpenClaw reload/consent | Exact binding/closure and current grant checks, actionable refusal, retained compatible prior work when possible | Same deliberately incompatible or denied update; no guest evaluation/effect for refused path, correct existing head, measured explanation/correction effort. |
| Continuity / blast radius | OpenClaw overlap and handover; OSGi old-revision wiring; process-oriented plugins | Smallest coherent update domain, independent sibling work and truthful physical custody, H1/H2 selected boundaries | Actual held A, useful B and independent C; compare interruption, completion and refusal counts and p95/p99, equivalent compatibility/trust. Do not compare a global restart with a competitor's supported selective mode. |
| Trust and remote recovery | Paperclip worker capabilities, industry native isolation/OCI/Wasm; actual supported trust profile | Admission before execution, current receiver authority and no false release; no raw privileged Host handles | Same supported attacker/trust assumptions, real allowed/denied effects and stop/reclaim; restricted ABI cannot win arbitrary Node compatibility by omission. |
| Operations / scale | Temporal durable execution, Kubernetes admission/fairness and agent sandbox pools | Bounded actual useful work, separate control/reclaim capacity, independent local deployment, durable recovery | Existing C0–C3 and measured matching deployment envelope; no extrapolation from fixture or library to fleet capacity. |
| User management | OpenClaw control UI and CLI; Grafana lifecycle; IntelliJ restart eligibility | Exact live impact, stale refusal, permission diff, true active/useful/retirement status, reconnection/recovery | Same end-to-end management task, measured user steps and successful useful result; compare current supported options and note unavailable cases. |

Do not assign a percentage of overall superiority now. First record a
per-dimension evidence label: **executed matched comparison**, **executed
own-only**, **source/documented**, or **unproved/not comparable**. A planned
contract is a target, not an achieved result. The final owner brief before
implementation must explicitly report existing advantages competitors
already deliver, where we merely reach parity, plausible differentiation
and gaps/risks in our own plan. Include conditional engineering ratings,
not fabricated comparative benchmark scores.

Use three compact matched campaigns instead of separate benchmark projects:

1. Author/install/change: cold discovery, first useful call, authoring
   steps/glue, exact incompatibility and consent failure. Same useful
   headless task and supported package profile; record installation,
   verification and developer-environment cost separately.
2. Live operation/update: held useful A, admitted B, independent C,
   failed/stale/denied update, stop, restart/reconcile. Reuse B–J real
   fixtures and actual owner oracles. Report successful/refused independent
   operations, time without useful service, p50/p95/p99 when sample size
   permits, duplicated/unknown effects, cleanup/retention debt, RSS/heap,
   native handles and process overhead. Record repetitions, warm/cold
   conditions, workload and uncertainty; don't average away failure.
3. Capacity/control: existing Runtime C0–C3 campaign, matched offered
   workload, actual useful throughput and independent cancel/renew/reclaim
   lag under saturation; pending bytes, fairness, provider/DB pressure.
   Do not add another scheduler benchmark harness or imply 300k agents
   from 1k logical objects.

Before native qualification define concrete finite budgets and thresholds
from the actual selected scenario and baseline; mark absolute correctness
invariants separately (no duplicate or unauthorized effects, no false
activation/cleanup success, no stale authority). Use comparable trust,
hardware, OS, versions, workload, supported features and resource limits.
If a competitor cannot support the exact scenario, mark unsupported with
evidence, not a fabricated zero latency or failure percentage. Execute
safe disposable competitor baselines only when they answer a material
decision; official docs/source are sufficient to identify design gaps,
not prove relative performance. Prefer measured improvement on a named
dimension without material regression in cost, reliability or local
simplicity. If a mechanism adds cost and no useful guarantee, keep the
simpler profile and remove unnecessary glue.

### Test ownership and reuse rule

The test matrix above is a list of distinct failure boundaries, not a
requirement to create new test files for each row. When implementation
starts, identify existing test names, native fixture and exact assertion
that already rejects the proposed failure; if it applies, reuse it and
add zero new tests. B/F own the joined install/update/crash journey; D/G
extend the actual held-work/physical-resource case; H1/H2 add provider
continuation and offered-contract evidence; I adds actual hostile-profile
enforcement; J adds the real UX join. The shared invariants are not
duplicated at each layer. Add deterministic unit/property checks only
when a meaningful pure invariant cannot be observed reliably or cheaply
in the existing E2E. Preserve existing required quality/admission gates
and native target coverage; proportional tests are not permission to
skip required verification. Record why each added test can fail on a
real incorrect implementation, and delete new redundant tests before
review. The exploratory schedule models are design notes, not mandatory
production harnesses or substitutes for independent native assertions.

## 12. Open decisions and seven-round improvement record

The owner requested seven **subsequent substantive revisions, each triggered
by a new owner message**. This initial version establishes the proposal;
it does not count as any of those seven. Keep one plan, push meaningful
deltas in the same planning stream, record the finding, correction, affected
owner, evidence, estimate/scope delta and remaining uncertainty. A repeated
status check or cosmetic edit does not count. If a choice requires product
policy, present alternatives with R/U/C, P/T, effort and rejecting evidence;
continue independent plan improvements. Do not silently select untrusted
support, downtime or old-client windows. After the seven actual owner-triggered
revisions, perform the integrated review and present the consolidated plan
and decision brief to the owner before new implementation. Publish the
agreed planning result through its normal gates. **The goal then continues
into actual implementation and E2E delivery after owner review/authorization.**
Do not mark the overall goal complete at the end of the seven planning rounds.

Proposed review lenses (not completed work and not a fixed artificial checklist):
1. Source/owner reuse and precise dependency/placement (completed in v1).
2. Durable state, authority, crash boundaries and idempotency (completed in v2).
3. Lifetime, streams, recycling, concurrent ownership and old/new bindings (completed in v3).
4. Agent handoff, offered-tool contracts and real provider limitations (completed in v4).
5. Trust, artifact/receiver boundaries, native containment and revocation (completed in v5).
6. Authoring/UX, proportional tests and comparative benchmarks (completed in v6).
7. Integrated scope/estimate/schedule, counterexamples, owner routes and
   release readiness (completed in v7; subsequent owner authorization recorded).

| Revision | Status | Meaningful evidence and change |
| --- | --- | --- |
| v0 | Initial proposal, 0/7 | Existing owner sources, five follow-up slices, early architecture TODOs, estimates and scope-limited acceptance. No runtime code or new test execution claimed. |
| v1 | Completed, 1/7 | First new owner continuation. Reviewed exact GM public plan/emitter/Assembly run and LMU single-domain invocation/authority source. Fixed false assumptions about equal graph digests, partial live assembly, unscoped identities, borrowed owner disposal and cross-domain atomic update; added bounded implementation sequence, refusal/stop criteria, C estimate breakdown and three nonduplicated test groups. No new production code or owner API adopted. |
| v2 | Completed, 2/7 | Reviewed actual LMU synchronous admission, preparation and original authority receipt laws, EF ADR-0011, Orchestrator ADR-0095 and Runtime S2. Fixed intent ordering before startUpdate, specified owner-scoped durable facts, visibility barrier, recovery/revocation and exact attempt/physical custody, compared durable alternatives and executed the bounded abstract visibility discriminator. B estimate retained; no native E2E or new public contract claimed. Owner extended the overall goal to actual end-to-end implementation after round 7. |
| v3 | Completed, 3/7 | Reviewed actual LMU GenerationOwner, invocation/cleanup contracts, GM Resources, EF data-URL evaluation and Runtime native-custody boundaries. Selected scoped stream consumption reusing the admitted Promise before any escaped-handle API; specified blocked-pull cancellation, exact finalization/debt, separate evaluation/asset/work/history budgets, bounded coordinator renewal, realm overlap and transport/stop ownership. Executed two exploratory Node 22 language/loader probes. D/E/G estimates retained; no supported-target runtime/production qualification or API adoption claimed. |
| v4 | Completed, 4/7 | Audited exact native Codex/Claude/OpenCode evidence and current Runtime provider source, Run/Context OD-033/028 and ADR-0116; compared documented explicit Responses model-step tool calls and Temporal message/activity semantics. Separated management yield from user Stop, durable claim from actual provider acceptance, exact offered-tool binding from latest-name lookup, and same logical turn from opaque native-session migration. Recommended a concrete H1 candidate and a qualified Host-controlled H2 experiment, exposed missing-loop contingency instead of hiding it in adapter LOC, and ran an abstract 1,260-order stop/duplicate-wake discriminator. No new provider or production runtime qualification claimed. |
| v5 | Completed, 5/7 | Audited current EF #70 verified artifact/evaluate source, accepted ADR-0011, Runtime's scoped Linux/container/gateway and native keeper ownership, and official Node/Docker/gVisor/Wasmtime/Extism references. Found the actual cross-realm verified-byte handoff gap and distinguished trusted G from I, closed initial no-network capability scope, current receiver enforcement and physical/effect reclaim, stronger shared-host alternatives and native prerequisite. Executed a 40-order abstract revoke/accept/reclaim discriminator. I estimate retained conditionally; no new native release, security certification, public API or production E2E claimed. |
| v6 | Completed, 6/7 | Rechecked GM/EF and portable-document authoring, historical 23-versus-917 LOC rejected experiment, OpenClaw/Paperclip source and mature VS Code/Grafana/Backstage/JetBrains references. Selected a bounded external author journey, evidence-based deletion rule, truthful native management projection, comparable campaigns and nonduplicated test ownership. Added the owner's explicit preimplementation presentation/review checkpoint after v7. A/J estimates retained; no new runtime code or matched competitor benchmark claimed. |
| v7 | Completed, 7/7 | Rechecked live owner PRs and exact competitor source (OpenClaw 2a800582, Paperclip c5747145), consolidated duplicated A/B/C/G/J introductory rules, fixed historical receipt versus serving visibility, explicit exclusivity/refusal versus overlap, common EF transfer cost moved from I into G, disclosed Desktop E3 and step-loop contingencies, mapped existing E0–E5 and test reuse and recomputed combined budget. Presented the integrated owner decision brief with evidence-classified competitive targets and material choices. No production implementation, native/competitor benchmark or independent engineering signoff claimed. |

### Node26 private-consumer continuation, 2026-12-10

The remaining C6b manifest-summary join needs the existing LMU facade under
Orchestrator's qualified Node26 toolchain. [ADR-0007](../decisions/0007-dual-node-private-qualification.md)
selects this bounded upstream extension. [PR #58](https://github.com/agent-teams-ai/live-module-updates/pull/58)
delivered it to resulting main
[`31e19fb825d8652bd709a30ec292fe281bf1edb9`](https://github.com/agent-teams-ai/live-module-updates/tree/31e19fb825d8652bd709a30ec292fe281bf1edb9).
The package declares exactly Node 24.22.3 and 26.12.1, preserves the full native
route, and makes the maintained PostgreSQL/desktop fixture install the current
built package. Its historical retained archive, accepted authority obligations
and sealed results remain unchanged.

The new Node26 classifier uses the trusted base, complete PR file observations
and explicit ownership; uncertain input selects the full campaign. Node24 is
always selected; a failed setup prerequisite fails the aggregate and supplies
no native qualification. The initial candidate's [compiler failure](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48573689361)
and [admission failure](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48573690639)
remain recorded against that earlier source.
The corrected reviewed head `a079756faaeaa33cf55e64e29043ea458d2eb499` passed
both complete campaigns and all applicable PR checks before the authorized
squash. No separate approval is claimed under the documented maintainer review
exception.

Resulting-main [run 48577072780, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780)
passed both exact native runtimes and the final aggregate. Each runtime passed
**138/138**, with zero failures, cancellations, skips or TODOs. All
resulting-main checks passed, including the packed reference and repository
admission. The reviewed and resulting-main source trees are identical.

The [successor retention packet](../../tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md)
preserves the original main-run archive and both runtimes' unchanged receipts.
Their TGZ bytes are identical, SHA-256
`031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8`;
all 41 packed members match both producer-build/installed inventories. Consumers
must pin the later **merged retention commit** and recorded integrity, not
infer the archive URL from producer source `31e19fb8`.

The downstream installed manifest-summary join remains pending until its
owning consumer executes it. This source delivery and TEST retention do not
claim a public SPI release, product authority provider or production Host.

Continue with the same complete campaign and current package owner; do not add
a nested Node24 environment, relax engine checks or make Orchestrator import
LMU checkout source in place of the qualified archive.

### Implementation continuation and completion ledger

**Current assignment:** read the [December 11 LMU-only continuation](#lmu-only-continuation--2026-12-11)
first. The following ledger and dated checkpoints preserve the wider programme's
historical instructions and evidence. Their cross-owner execution order does
not override the current Runtime/Keeper pause or this agent's LMU-only scope.

The integrated [owner decision brief](#owner-decision-brief--round-7)
was presented before implementation. The owner's subsequent instruction
on 2026-11-28 to continue the full goal authorizes the recommended bounded
D7-1–4 defaults recorded above. Convert each applicable choice into its
existing owner ADR/profile and actual delivery work before changing public
contracts. The planning merge or passing CI does not qualify product/native
profiles or replace their admission, review and release gates.

After owner review/authorization, continue actual authorized work rather
than stop at a merged document. Re-read selected owner decisions and live
source/PR state.
Coordinate with the EF #70 → EF #75 → LMU #24 chain and required admission/toolchain
owners; reuse delivered LMU #12 work without expanding unrelated scope or
starting parallel competing implementations. Deliver A–F and each of the
five required follow-ups G/H1/H2/I/J through the selected bounded profile,
plus C0–C3 and applicable product seams of §9, in the established owners.
Choose a real supported provider for H2 and a real enforcement target for I;
conditional alternatives and out-of-scope profiles are not requirements to
implement every incompatible option. If a choice still changes a product
promise or no supported mechanism exists, present concrete alternatives
with R/U/C, LOC and evidence, then continue independent work.

For each slice maintain one actual owner implementation PR (combine related
changes when suitable), code commits, selected dependency/adoption receipts,
native positive/negative E2E, actual review dispositions, final-head checks,
ordinary merge and applicable resulting-main/release/consumer verification.
The plan is not a release gate or permission to weaken existing protections.

Navigation checked **2026-12-08** against resulting main
[`2c166ff8`](https://github.com/agent-teams-ai/live-module-updates/commit/2c166ff84140daf5c729bd27cafb60664ad6b1a3).
[PR #41](https://github.com/agent-teams-ai/live-module-updates/pull/41) merged as
[`bfb1d370`](https://github.com/agent-teams-ai/live-module-updates/commit/bfb1d3704b42c41a3f14cf27e0e424b135f43225);
[PR #43](https://github.com/agent-teams-ai/live-module-updates/pull/43) merged as
[`2c166ff8`](https://github.com/agent-teams-ai/live-module-updates/commit/2c166ff84140daf5c729bd27cafb60664ad6b1a3).
The resulting-main Native Library run [48159611587](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48159611587)
passed, Packed Headless [48159611720](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48159611720)
passed, Repository Admission [48159612878](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48159612878)
passed, and CodeQL passed. The resulting-main native evidence artifact
[16217170170](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48159611587/artifacts/16217170170)
has SHA-256 `9a431dbd8ebead0c3f980d6648188ce1ce5377f82255553058647fe020786da1`;
its PostgreSQL report is `complete=true`, eight public authority laws, 62 rows
(51 passed, 11 expected rejecting controls), including both E3 recovery and
foreign-endpoint preservation witnesses. The transitive `minimatch@10.2.6` Dependabot failure was corrected in
[PR #44](https://github.com/agent-teams-ai/live-module-updates/pull/44), merged
at `01870cfa`: the workspace now pins all minimatch copies to patched 11.0.11.
Exact PR-head Native 132/132, Packed 49/49, Admission, CodeQL and Identity
passed. Resulting-main Native, Packed and Admission also passed; the resulting
main native artifact [16218123029](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48164035416/artifacts/16218123029)
has SHA-256 `1a22d6c18d64624297fc2fba1ffcf65af707970ed295a9056043099fde3298e2`
and contains `complete=true`, eight authority laws, 62 rows (51 positive,
11 expected rejects).
This table routes current work; it does not rename historical runs, turn a
proposed refinement into a selected decision or replace an owner receipt.
Source delivery, exact-profile qualification, public release and product
adoption remain separate. No public npm release or product adoption is
established here.

| Completion phase / task | Source and qualification state | Next bounded result / existing route |
| --- | --- | --- |
| Planning review v1–v7 | 7/7; the documentation refinement in [#30](https://github.com/agent-teams-ai/live-module-updates/pull/30) is in main | Use the selected D7 profiles and their owning decisions. The December 1 supplement remains a proposed refinement, not new implementation authority. |
| Owner preimplementation review | Completed; bounded D7-1–4 defaults authorized on 2026-11-28 | Record each applicable selected profile in its owning decision before dependent implementation; escalate only a material change to the accepted promise |
| Shared foundation A–F and external authoring | D delivered in #17; B.1 in #18; actual-plan impact, finite loader accounting and quiescent renewal in #19; original EF Core archive retained in #20. The signed installed-document reference under ADR-0005 is in main through [#21](https://github.com/agent-teams-ai/live-module-updates/pull/21); its original [native run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46191934735) passed 119/119. [#26](https://github.com/agent-teams-ai/live-module-updates/pull/26) merged the author-source/machine timings, detailed §13 continuation and bounded external-agent reproduction into main at [`a2aa8ec`](https://github.com/agent-teams-ai/live-module-updates/commit/a2aa8ecdb5bce0cd58ff3e6ce5ee8015cbcf7ea4). Its original actual-main [native qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46761827532) passed 129/129 and [packed qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46761827331) passed 46/46. | Follow [A.1](#a1--external-author-journey-with-a-measured-deletion-rule-round-6) and [F](#f--one-integrated-reference-and-adoption-handoff). Reuse the ordinary/signed author and full installed journey. The [December 2 ordinary-function check](../research/evidence/a1-cold-agent-author-20261202.json) adds a fresh-context agent and a verified README route. The two differently scoped agent checks and machine timings do not prove human usability or complete product delivery. |
| G — trusted recyclable cohort | The initial scoped G profile in [#24](https://github.com/agent-teams-ai/live-module-updates/pull/24) retains its historical native 131/131, packed 49/49 and configuration-admission receipts. The stronger F/G join is delivered in [#38](https://github.com/agent-teams-ai/live-module-updates/pull/38), merged as [`6debd177`](https://github.com/agent-teams-ai/live-module-updates/commit/6debd177c4289b5a98f05480f021e4f3df66515a), consuming accepted EF #70/#75 source. Its exact-head [Native 132/132](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47704040706), [Packed 49/49](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47704040731), admission, identity and analysis checks passed. | Resulting protected main [Native 132/132](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47704725176), [Packed 49/49](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47704725193) and [Repository Admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47704725458) passed. The retained PostgreSQL report is complete with 48 positive and 10 rejecting rows. The joined TEST exercises signed EF artifact → GM composition, exact artifact/plan identity, useful B, held A, incompatible-install refusal preserving A, original receipts, removal/tombstones and a fresh physical owner after crash; native owner shutdown was observed. This qualifies the selected trusted TEST cohort, not a production Product Host, hostile-code containment, arbitrary Node ESM unloading or a universal OS process-group service. Keep those claims separate. |
| H1.0 / H1 / H2 — agent continuation | [#28](https://github.com/agent-teams-ai/live-module-updates/pull/28) merged the H1.0 TEST discriminator, procfs regression and [owner handoff plan](agent-handoff-qualification-plan.md) into main at [`3b9201a`](https://github.com/agent-teams-ai/live-module-updates/commit/3b9201a34af2083d032f59281a2ccab9e75e5d02). Its original actual-main [native qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46759312161) passed 129/129 and [packed qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46759312210) passed 46/46. [Runtime preparation `c8aa8e13`](https://github.com/agent-teams-ai/agent-runtime/commit/c8aa8e135c630f5f21cdfbf2269a6777e60745eb) passes two actual SDK tests, including the public Host's terminal-persistence/concurrent-dispatch barrier, 19 Host cases and 26 cold-built experiment cases. Parent `568db629` retains the separately executed packed 24-case result. Full H1/H2 product continuation remains unfinished. | Follow the plan's updated H1a–H1c and H2 packets. Preserve the executed public Host boundary and its original native/cleanup observations; qualify production receiver, PostgreSQL, Run/ResumeGate and complete accepted tooling/source delivery at their actual owners. An in-memory Host TEST does not supply missing product authority. These H labels are unrelated to managed Docs enrollment. |
| I — isolated execution | A separate selected execution profile. [custody-keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1) source `d39225e2` passed its [original 69-test campaign](https://github.com/agent-teams-ai/custody-keeper/actions/runs/46824688924/attempts/1), including 30 original host attempts across carrier and all six journal/recovery functions, eight real process/IO controls, eight relay controls and the six retained Docker/Tini init cases. Both 76-file source manifests, original artifacts, actual late Create/partial input/crash/EACCES/read-only outcomes and separate removal/wait/init facts were independently checked. This closes the declared native TEST continuation. | Use the [current owner checkpoint](agent-handoff-qualification-plan.md#live-source-checkpoint--2026-12-09): node-or-bun 0.3.0 release, exact seven-control adoption, packed development observer and the Runtime #292 native/PostgreSQL TEST join are complete. The exact nine-member native export and fresh consumer remain qualified. The accepted Linux production profile, product closure mapping, native admission and actual public Host/LMU useful-capability join remain unfinished. Reuse the verified-byte and receiver allow/refuse/stop evidence; preserve unknown receipts and cleanup-only recovery. Keep the explicit Draft gate. Production I is still unfinished. |
| J — native management and custom UI | J0/E3 TEST and finite-history corrections are in main through [#22](https://github.com/agent-teams-ai/live-module-updates/pull/22) and [#23](https://github.com/agent-teams-ai/live-module-updates/pull/23). The bounded fixed-content Browser/Desktop J2 source was merged through [#27](https://github.com/agent-teams-ai/live-module-updates/pull/27) at [`8026557`](https://github.com/agent-teams-ai/live-module-updates/commit/8026557c135105115a8381fd50ed11f1d5b2f63f). Its original actual-main [native qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46765144741) passed 129/129 and [packed qualification](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46765144786) passed 49/49. | Start with the [maintained native reference](../../tests/qualification/desktop-document/README.md) and [headless/UI guide](../architecture/headless-plugins-and-ui.md). Preserve the J0 receiver; qualify the selected J2 boundary separately. The fixed-content TEST profile does not qualify the full J2 threat model, arbitrary third-party UI or all-OS product support. |
| Runtime C0–C3 and applicable product adoption | Runtime #291 delivered the concrete C0 inventory and passed resulting-main CI; production policy and C1–C3 remain unfinished | Follow the [current owner checkpoint](agent-handoff-qualification-plan.md#live-source-checkpoint--2026-12-09) for actual scoped capacity, control, recovery and relevant integration proof; no automatic larger fleet claim |
| Overall goal | In progress | All selected implementation scopes complete with actual evidence and existing delivery gates; planning completion alone is insufficient |

**December 6 continuation (accepted sources, no new owner contract):** #34 merged the
signed EF → GM → LMU Configure fixture at `ff06a530`; #36 merged the actual
Electron close/reopen ordering repair at `00c01664`. The [#37](https://github.com/agent-teams-ai/live-module-updates/pull/37)
installed-document rejection/continuity increment is merged at
[`41cea3ca`](https://github.com/agent-teams-ai/live-module-updates/commit/41cea3ca3f0043c557a8e3e429d3a9879245f740), with exact resulting-main
[native 132/132](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47696320959)
and [packed 49/49](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47696320967),
zero failures/skips. Its original PostgreSQL result retains 48 positive rows and
10 rejecting controls. The F/G continuation in [#38](https://github.com/agent-teams-ai/live-module-updates/pull/38)
is merged at `6debd177c4289b5a98f05480f021e4f3df66515a`. It binds the verified
signed factory through actual GM assembly to the existing PostgreSQL in-process
and recyclable-process TEST owners. The original acquisition, immutable
installation source and canonical publication remain authoritative; GM plan
identity is qualified by the exact verified artifact digest, not a second
active-head store. Exact-head Native 132/132 and Packed 49/49 passed; resulting
main Native 132/132, Packed 49/49 and Repository Admission also passed. The
retained PostgreSQL report is complete (48 positive / 10 rejecting rows).
The campaign observes useful B, held A, original receipts, incompatible install
refusal preserving A, removal/tombstones, a fresh physical owner after crash and
actual native owner shutdown. This closes the selected trusted recyclable
cohort TEST join only; it does not create a production Product Host, hostile-code
containment or an all-OS process-group service.

Historical LMU ownership snapshot on December 9, before Runtime #239 merged:
H1.0, the cooperative stream and the selected trusted recyclable-process paths
remain separate delivered TEST profiles. The [current source/owner inventory](agent-handoff-qualification-plan.md#live-source-checkpoint--2026-12-09)
supersedes this historical paragraph and binds the latest external main revisions
and accepted boundaries. Runtime main
is `7960ced3`. Runtime [PR #239](https://github.com/agent-teams-ai/agent-runtime/pull/239)
remains open on updated head `60d50ddd` against stale base `8d89b28f`; it is
still not mergeable. Its prior quick CI failure was traced to the isolated
experiment compiling before the workspace provider/agent-execution dependency
closure was built. The branch now explicitly builds that closure before the
consumer, but the new exact head has not been qualified and the old base
conflicts remain. The earlier `c8aa8e13` public Host/SDK TEST remains useful
source-bound evidence, not an accepted H1 port. A separate H1 receiver branch
remains five commits ahead and 44 behind current main; it is not an accepted PR.
The Runtime steering branch is incomplete: its factory binds `owner.steer`
while the owner has no such method. Runtime issue
[#288](https://github.com/agent-teams-ai/agent-runtime/issues/288) records the
compile-time defect and bounded completion work. Neither branch qualifies H1/H2.
Orchestrator [PR #159](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/159)
merged as `ccfb93e0`, adding a real PostgreSQL TEST witness for a committed
publication whose publisher dies before returning its receipt; current resulting-main
Documentation Protocol and Architecture workflows pass. This is useful lost-reply
evidence, not full H1 continuation or production Host acceptance. Orchestrator
[PR #163](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/163)
was the initial FMS 0.4.10 adoption candidate; its original OD-035 matrix had
eight of nine jobs pass and macOS Temporal fail the 80-wait control scenario.
Diagnostic [PR #169](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/169)
is now merged at `94620257`. Its exact-head OD-035 matrix passed all nine
engine/platform jobs (Temporal, DBOS and OpenWorkflow on macOS, Windows and
Ubuntu). The inspected macOS arm64 Temporal evidence records business cancel
1 ms, Temporal cancel 13 ms, cancel total 14 ms, control start 14 ms, approval
18 ms, result 336 ms and control total 382 ms, inside unchanged 3s/5s limits;
all scenarios passed and PostgreSQL stopped. The six-file FMS 0.4.10 adoption
has been reapplied on current main as [PR #170](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/170),
which independently reruns the full OD-035 matrix on the diagnostic source.
The latest LMU documentation/status refresh [#48](https://github.com/agent-teams-ai/live-module-updates/pull/48)
merged as `6256ddb023e4e27e70352d19953cf76f3661f57d`; its exact-head Native
Library and Repository Admission passed, and the resulting-main Native Library,
Repository Admission and Push on main all passed. The merge tree was identical
to the reviewed PR tree. At the post-#48 checkpoint, no LMU PR remained open. The only LMU-local acceptance
that still needs a person is [A.1 issue #46](https://github.com/agent-teams-ai/live-module-updates/issues/46):
one independent author must complete the blind signed-author journey and provide
real hands-on timing and friction evidence. Agent reproduction and machine
timings are explicitly insufficient.
The required 1000-feature source/compiler/runtime qualification remains
outstanding. #170 is an FMS dependency adoption, not H1/H2 implementation.
Orchestrator [issue #168](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/168)
tracks the missing durable Run/ResumeGate H1 owner implementation; [#167](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/167)
tracks the H2/ADR-0119 decision conflict. The selected I lane still depends on
[custody-keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1),
which remains Draft with bounded native TEST evidence but no production/bootstrap
qualification, plus an accepted Runtime execution port. EF public-contract
[PR #76](https://github.com/agent-teams-ai/extension-foundation/pull/76) has
merged at `83cdb3f4`; the public SPI contract is accepted, but this alone does
not qualify a hostile executor or product adoption. Therefore do not implement
a second provider, Run engine, scheduler, native keeper, permission store or
product lifecycle in LMU. H1/H2/I and conditional J joins continue only when
their actual owners supply the selected ports and product profile. #39 closes
the agent-authored A.1 reproduction; the independent blind human author task
remains open. Continue only independent LMU-owned evidence and the existing
A.1 author reproduction below.

The shared procfs/H1.0 **#28**, author **#26** and bounded UI **#27** increments
are in main with their original actual-main native/packed qualification
recorded above.
Final **#24** delivery follows accepted **EF #70 → EF #75**, then the exact
accepted-source consumer rebind and qualification. EF #70 is accepted at
`e9f8871fe0505f2312a8c4e18a48e2035f0c700f`; #75 is accepted at
`d1a711d8772c2c7498c1710d7837552ef3fc0975` with all four resulting-main
qualification workflows successful. Its original producer run `47558416170/1`,
job `145793862349` and collector `145794992684` bind the retained Node archive
`sha256:4731b6cdff8c33b2d133c9ffdb1b1f25d2ecb690a7daf11eecbc90416cb4e537`.
LMU's fresh consumer results remain scoped to its owning PR. EF's ordinary portable Docs 0.7.1
qualification uses its accepted caller contract, including the
[Source22 binding](https://github.com/agent-teams-ai/.github/blob/7bcfb8a94cf3ff0f35cb962c3a26bbc856a4cc13/scripts/docs-portable-consumer.ts#L653-L704).
The separate Central managed-cohort and reader transition does not gate this
ordinary route. LMU's own repository bootstrap result retains its scoped meaning;
this producer join does not install a managed Docs projection into LMU.
Preserve current-head evidence and resulting-main verification after each
ordinary merge. The earlier #26/#27/#28 heads
`d8eb5a71`, `1094febe` and `868f4bb5` passed native 128/128;
packed results were 46/46, 49/49 and 46/46 respectively, with no skips. Later
source requires its own result; #28 retains the [actual procfs failure and
correction](../research/evidence/procfs-disappearance-regression-20261201.json)
rather than treating that prior pass as current. The [live main rule](https://github.com/agent-teams-ai/live-module-updates/rules/28503084)
requires designated-team approval for actors without its existing maintainer
exception. The owner's December 2 clarification authorizes the authenticated
maintainer route described in [AGENTS](../../AGENTS.md#maintainer-review-exception):
verify the active account and effective live permission, then retain every
non-review gate. An additional `APPROVED` is not required for that verified
route; COMMENTED reviews remain comments. Do not assign a reviewer without the
owner's instruction. A queued native job is still running work, not a failed
prerequisite. Re-read the PR for the next exact source/run.

The external owner chain below preserves the **2026-12-02 historical
observations** and their original refusals. Its managed-cohort dependency is
superseded for the current EF ordinary portable Docs route by the G row above;
it must not be carried forward as a new prerequisite for the accepted-producer
join. Runtime's separately owned requirements retain their own current evidence:

| Existing owner route | Observed blocking evidence on December 2 | Disposition recorded at that checkpoint |
| --- | --- | --- |
| [Central #501](https://github.com/agent-teams-ai/.github/pull/501), head `77bdf8a3`, main `5a6f97e4` | Original [V4 run 46766987732/1](https://github.com/agent-teams-ai/.github/actions/runs/46766987732/job/143070228459) first refuses `Required main scope drift`; the historical toolchain-file refusal is not this run's current cause. [Authority evolution 46766987624/1](https://github.com/agent-teams-ai/.github/actions/runs/46766987624/job/143070228816) refuses the nonmatching reviewed forward/rollback blob. V16 prep `3fd009bc` passes its [two original lanes](https://github.com/agent-teams-ai/.github/actions/runs/46773316944/attempts/1) and binds the current base/head, but its defining ref is absent and its immutable source rule is not installed. | Continue the existing V16 owner installation and defining-source qualification, ordered real canaries and proof that the accepted gate is required and blocking; then accept the reviewed Central transition. Preparation PASS is not protected authority. |
| [EF #70](https://github.com/agent-teams-ai/extension-foundation/pull/70) `8e267427` → [#75](https://github.com/agent-teams-ai/extension-foundation/pull/75) `04f44f82` | Native/package gates pass; original Docs [46678588332/1](https://github.com/agent-teams-ai/extension-foundation/actions/runs/46678588332/attempts/1) and [46745689882/1](https://github.com/agent-teams-ai/extension-foundation/actions/runs/46745689882/attempts/1) refuse the cohort-generation mismatch before consumer execution. The [accepted Central policy](https://github.com/agent-teams-ai/.github/blob/5a6f97e4caac1bf16ef6360298ed0047be10ece5/governance/docs-protocol-policy-v2.json) still binds EF/Runtime to stable31 generation 2. EF75's identity refusal is its intentional stacked base, not an author mismatch. | After protected generation acceptance, qualify EF's actual compatible cohort, fresh immutable preflight/H1 and H2/H3. Adapter `0.10.1` has no registered cohort in the inspected registry; stable37 contains `0.8.0`. Accept EF70, then reconcile/qualify EF75 on that real main and only then rebind LMU's producer. |
| [Runtime #239](https://github.com/agent-teams-ai/agent-runtime/pull/239), PR `7805dbf4`, reviewed prep `c8aa8e13`, live main `be8a55df` | The old PR still conflicts with live main and its original quick gate fails public-import build ordering. The prep fixes that local source/build boundary and adds the executed Host tests recorded above; its push Docs event is skipped, with no complete hosted qualification. Existing runtime-token-v3 is QUALIFIED, not yet CANARY/RECOMMENDED or accepted consumer generation. | Continue the selected tooling/compiler/source-coverage migration on that prep, reconcile the existing PR, obtain protected generation acceptance, then run its actual full Foundation/native/PostgreSQL/Darwin/Docs gates. Preserve the native terminal and packed-artifact evidence; do not replace it with old-head CI. |

For a handoff, name the assigned row, accepted ADR/profile, actual source and
candidate head, one missing owner seam, existing acceptance command/oracle and
the exact evidence needed to finish. Keep that record in the owning PR; do not
copy this table into another ledger. A stale snapshot is refreshed from its
owner, while immutable failure/qualification reports stay unchanged. An unknown
outcome or missing owner contract is recorded explicitly; independently assigned
work can continue without inferring a wider authorization.

The goal is a useful, smaller, safer implementation with proven behavior,
not seven rounds of adding text. Delete unnecessary layers or tests when
the review proves they provide no distinct useful guarantee. Keep decisions
in their existing owners; this document remains the one cross-owner
implementation coordination plan.

## 13. Source-bound execution continuation — 2026-11-30

This is the next execution packet for the existing A–J plan, not another programme,
new mandatory gate, or a change to D7-1–4. Prefer useful completed code and native
proof to more planning. The order below distinguishes implementation-ready work
from choices that depend on actual owner capabilities. Estimates are incremental
within §10; shared work is counted once. R/U/C = reliability/confidence/complexity
(/10). Production and TEST LOC estimates are approximate, not targets.

### 13.1 Actual baseline and delivery order

The following November 30 source observations retain their original scope.
Use the maintained [completion ledger](#implementation-continuation-and-completion-ledger)
and owning PRs above for current heads, checks and delivery order.

| Existing owner | Exact source / observation | Disposition |
| --- | --- | --- |
| LMU main | [cd73875d](https://github.com/agent-teams-ai/live-module-updates/tree/cd73875d970c1e7ecfbe9fd6f89aa2b69420e84d), #25 merged; [native actual-main run 46459993508](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46459993508) 128/128, zero skips/failures; admission and actions analysis succeeded | A/F's bounded signed reference, J0/native Linux TEST, finite-history corrections are delivered. Package remains private; admission is configured_not_qualified. |
| LMU G | [#24](https://github.com/agent-teams-ai/live-module-updates/pull/24) head 44a864b84ad00d2b95a57c7118ae3955d1be0fee; [native 46306954486](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46306954486) 129/129 and [headless 46306954481](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46306954481) 46/46, zero skips/failures | Exact-head candidate TEST proof complete; upstream acceptance remains. Do not replay a passing run solely to show progress. |
| EF | [#70](https://github.com/agent-teams-ai/extension-foundation/pull/70) head c74e66d806850b09eed58d10fa6c2a83abf31567; [#75](https://github.com/agent-teams-ai/extension-foundation/pull/75) head 9ae84346952d66ef60070f94598828530a2d005f | #70 managed/docs failures remain; #75 is dependent preparation, package conformance passed but identity explicitly requires the live default branch. Do not retarget before #70's accepted merge or relax identity/docs protection. |
| Runtime | [be8a55df](https://github.com/agent-teams-ai/agent-runtime/tree/be8a55df3f5cf177a08fe7e2c5492c957872cbaf) and open #180, #239, #242, #258–260, #269 | Inspect the exact accepted provider/security/owner interfaces, not candidate or retired algorithms. #242 points to standalone old-provider-implementations #1 (legacy Desktop Stage 1); not an accepted new-product H1 adapter. |
| Orchestrator | [88e3d608](https://github.com/agent-teams-ai/agent-teams-orchestrator/tree/88e3d6081055b3d16b0369197729adab2fa2867d), [OD-028](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/open-decisions/OD-028-agent-context-lifecycle.md), [OD-033](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/open-decisions/OD-033-ooda-convergence-and-context-activation.md) | Semantic continuation/activation decisions remain owner-local. The inspected Agent Context source exposes sandbox-manifest; this inventory does not establish the complete Run continuation/step-loop implementation. |
| GM | [e5bed69b](https://github.com/agent-teams-ai/get-modular/tree/e5bed69b096949346b9c2ffeed24850f86abd406) | Use public composition and Resources; no new graph compiler, resolver, package manager or lifecycle engine. |

G acceptance sequence (one existing PR per owner, no duplicate implementation):
1. Complete EF #70 through its accepted ordinary Docs and package contracts,
   ordinary merge and resulting-main receipts. That producer foundation is now
   accepted at `e9f8871`; preserve its earlier failed managed-cohort attempts.
2. Reconcile EF #75 onto accepted EF main. Compare the actual closed public
   contract, exact captured source/companion bytes, producer proof coordinates,
   archive identities and unchanged rejection controls. Run the existing
   package/full owner gates; obtain the review required by the delivery policy;
   merge normally and record actual main producer proof.
3. Reconcile LMU #24 with the accepted producer archive and current LMU main;
   retain historical input/proof and archive-retention ancestry, never rewrite
   an old receipt. Run the actual native/packed/admission routes on the resulting
   source and inspect original process/receipt/cleanup evidence, not just a
   workflow conclusion. Review the exact delta, then normal merge and actual-main
   verification. A trusted cohort result does not qualify I.
4. While upstream work proceeds, carry out A.1 evidence and other independently
   implementable work without touching #24's cohort/authority files or launching
   duplicate EF campaigns. Re-evaluate at a material new producer/owner receipt.

### 13.2 A/F — close the author journey without a new SDK

The accepted [installed reference #21](https://github.com/agent-teams-ai/live-module-updates/pull/21)
already consumes the same authored semantic source through a packed ordinary
package and signed installation. Its [existing lifecycle cases](../../tests/qualification/postgres-authority/installed-lifecycle-cases.ts)
exercise cold verification without evaluation, required/optional/revision/grant
refusals, useful A/B, sibling work and original removal. Its
[author source](../../tests/qualification/portable-document/consumer/author-document.ts)
has two ordinary factories, one read port, and no dependency on EF, GM or UI.
Do not rebuild that capability in a new example.

The [December 1 agent reproduction](../research/evidence/a1-agent-author-reproduction-20261201.json)
executed a new external LineCount feature through installed public packages at
main `1cec6a1b`: useful publication, denied effect, package-boundary controls and
complete resource cleanup passed. It retained exact source, package, authored
input and command evidence: 22 application plus 48 entry/composition lines,
with the reused 101-line probe separate. Prior example exposure and a warm cache
make this agent-path evidence, not a blind human trial. It found and corrected
the maintained README's stale lock hash and missing targeted Node command;
no new SDK, runner or production abstraction was added.

The M5 source-size and machine-timing increment in
[installed-feature-cases.ts](../../tests/qualification/portable-document/installed-feature-cases.ts)
was delivered through #26; its accepted-source and resulting-main evidence is in
the [completion ledger](#implementation-continuation-and-completion-ledger).
It preserves source/lock/package identities, strict TS7, public-root parity,
transitive conflicts, deep-import rejection and zero remaining leases. Its
application, entry/composition and probe sizes and install/compile/native timings
are machine evidence, without timing thresholds or claims of human effort.
Do not repeat that completed increment as new implementation work.

The remaining A.1 work is the external signed author journey and measured author
usability. Continue in this order:

- Reuse the existing signed author pack/publisher and full installed journey
  after G's accepted producer is available. Document one actual external
  reproduction: ordinary public root, required read port, optional inert
  contribution, compatible B, invalid required/contract/grant variant, verified
  install/update/disable/remove. Record actual commands, tool identities, package
  inputs, useful outcomes, author-created files vs generated/fixture files and
  failed first attempts. A hands-on timed author task needs an actual author;
  machine execution time does not substitute for it.
- The external author reproduction was delivered in [#39](https://github.com/agent-teams-ai/live-module-updates/pull/39),
  merged to main as `bf359e460e7b1c3ebf753b8e476389e8a36319b2` from reviewed
  head `4a43c06a111d89c230e92ca36140aefcb069fd0a`. It uses a separate
  17-nonblank-line authored source, a separately packed/installed ordinary
  consumer and the same exact compiled bytes as the signed artifact prefix.
  The authored package has no runtime dependencies. The ordinary probe actually
  executes the installed package; the signed Host runs the same A/B, refusal,
  disable/remove and restart oracles. The exact source/implementation hashes,
  archive SRI, Node 24.22.3, TypeScript 7.0.2, npm 11.19.1 and machine timings
  are retained in the native evidence artifact.
  - PR-head [native 47705438749](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47705438749) 132/132 and [packed 47705438769](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47705438769) 49/49; [admission 47705438956](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47705438956) succeeded as configured-only.
  - Resulting-main [native 47712691858](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712691858) 132/132 and [packed 47712691876](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712691876) 49/49; [admission 47712692273](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712692273) succeeded as configured-only. Native report is complete (8 authority laws, 50 positive rows, 10 rejecting controls). [Native artifact 16014158439](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712691858/artifacts/16014158439) SHA-256 `3e60853db54afb359f2f652a2ac568e62cd11c0ca753ec1c5f3b18ad47d4d3e9`; [packed artifact 16014341238](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712691876/artifacts/16014341238) SHA-256 `cb6c2630ef90673c8976b17492c6b5f93644b28d96ad8748a8e284835ac02161`. Both downloaded, digest-matched and ZIP-CRC verified. Admission remains `configured_not_qualified`, not product admission.
  This closes the machine/agent reproduction only. The agent had prior example
  exposure; a blind timed human author task remains open and is not inferred
  from machine timings. No public SPI, npm release or product adoption is claimed.
- Only if a measured repeated packaging/diagnostic problem remains, add one
  thin command over the existing native producer route in EF's owner. Delete
  it if it offers no material simplification. No template DSL, generic SDK,
  npm resolver, second package manager or new product.

Delivered M5 increment (original estimate): 0 production / 15–35 TEST lines,
R/U/C 9/9/2.
Remaining author workflow measurement and documentation: 0–100 P / 50–200 T,
8/8/3, within the existing A budget. Do not declare all of A/F complete from
this metric change; actual native signed and external author outcomes own that
claim. A failed qualification is a real defect to investigate, not a reason to
silently lower existing oracles.

### 13.3 H1 — a provider-supported terminal handoff, not an in-turn hot swap

Keep H1's agreed terminal-drain sequence in §7. Before implementation make a
one-page source/owner inventory: Runtime public ordinary provider session,
technical dispatch/stop/current-generation and original outcome contracts;
Orchestrator accepted Run/ResumeGate/activation and durable engine adapter;
B's immutable management attempt/receipt. Use only actual existing public
ports. The accepted Runtime tree includes an ordinary Codex adapter and
contained Claude SDK implementation; it does not establish that an ordinary
Claude adapter already provides all H1 semantics. Do not modify frozen
contained-turn profiles or legacy Stage 1 to fill the gap.

Execution increments:
1. H1a (provider discriminator): select the current official Claude Agent SDK
   ordinary/native adapter only if its owning release supports same logical
   placement/session, actual tool callback, terminal output drain and queued
   work disposition. Exercise a real bounded synthetic management request
   and successor turn; use the original session and distinct technical
   request IDs. Record unsupported and unknown outcomes. If unavailable, compare
   one already admitted ordinary Codex/ACP route; do not build three adapters.
2. H1b (owner join): bind Run/turn, authenticated scope, installed target,
   expected basis, verified candidate and original B receipt before the
   tool acknowledges. Return bounded pending/refused, never await retirement
   from its own retained invocation. Close affected new action admission;
   preserve independent user work. Use existing durable engine wait/wake, not
   a second scheduler in LMU.
3. H1c (continuation): current Run authority, stop/revocation, old physical
   disposition, exact receipt and activation/causal budget are checked at the
   owner claim and real dispatch receiver. Late or duplicate wake is a hint
   only. Unknown provider acceptance is not retried with a new identity.
4. H1d (E2E): real selected provider, verified A→B and useful successor in
   same conversation; original effect count one, independent sibling continues.
   Required negative schedules: lost intent reply, duplicate wake, stop after
   wake before dispatch, revoked grant, held old tool, provider/Host loss and
   unknown dispatch. Verify actual outcomes and original native cleanup.
   Use synthetic inputs and authorized non-production credentials only. A
   fake adapter is contract preparation, not native H1 success.

Reuse §7 budget (600–1,300 P / 1,000–2,000 T, R/U/C 8/7/6), conditional
on real owner ports. Stop dependent implementation if the semantic continuation
or ordinary adapter is missing; record the owning prerequisite and progress
on independent LMU work instead. No separate Run state machine in this repo.

### 13.4 H2 — application-owned model step, not provider stack migration

Current official [OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)
documents application-executed function calls and correlated function_call_output
items, including preserving relevant reasoning items. A completed model response
is a promising explicit application boundary, but does not prove that our
existing Runtime implements or admits that loop. Claude's
[Managed Agents session operations](https://platform.claude.com/docs/en/managed-agents/session-operations)
requires idle sessions for tool/MCP configuration updates and disallows changes
with open workflow runs; this is a different product from Agent SDK and is not
evidence of an in-turn native checkpoint.

- Inventory the actual Provider Access and selected model-step implementation.
  If absent, record the narrow contingency from §8 for its owner; do not
  implement a new SDK/model loop inside LMU or label pin/drain as H2.
- Persist immutable offered tool name/contract/schema/closure/generation
  for each actual request. A returned call is scoped to the original request,
  with an owner-issued effect identity and accepted payload digest. Receiver
  validates current authority and original schema, not latest tool name.
- Only after every old step call has a terminal/qualified reconciled outcome,
  retain its original results and construct the next request with B's current
  compatible offer. Preserve the same logical product turn. Do not split or
  rewrite opaque provider state.
- Prove a real first model request with A, update while holding old call,
  original result correlated to A, next actual model request using B and
  useful B result. Negative cases: late old call, incompatible same-name B,
  replay with altered arguments, stale grant, unknown effect, stop before
  next admission. The logical completion and actual external effect counts
  must be independent oracles.

Reuse 500–1,100 P / 900–1,700 T, 8/6/7 if the admitted loop exists; otherwise
the separately estimated contingency in §8 requires owner selection. No
provider-matrix mandate, automatic provider migration or new generalized loop.

### 13.5 I — qualify one genuinely isolated execution lane

[EF #75](https://github.com/agent-teams-ai/extension-foundation/pull/75)
materializes the trusted captured-content transfer candidate; after actual
acceptance reuse it instead of reimplementing verification. At Runtime's
current source the Docker host-custody engine/init/journal implementation and
native-custody source tests are present; this is not evidence of a general
plugin launch interface or approved hostile guest profile. Read the actual
[owner source test](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/tests/features/contained-agent-turn/native-custody-consumer-source.test.ts)
and [S2 ownership plan](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/docs/architecture/agent-runtime-architecture-program-s2-operations-storage.md).
Obtain an admitted native launch/enforcement/stop tuple from its actual owner
before guest execution. No copied Docker client, keeper, journal or ad hoc
privileged launch in LMU.

| Candidate | Decision / remaining discriminator |
| --- | --- |
| Existing native isolated Linux lane on dedicated disposable worker | Selected bounded first experiment; verify exact immutable bootstrap, no guest network/ambient credentials, actual native limits, current receiver authority and descendant release. |
| Stronger OCI isolation | Conditional shared-host option, not an adopted dependency; [gVisor security model](https://gvisor.dev/docs/architecture_guide/security/) still relies on host resource policy and has limitations. Compare only if that product promise is required. |
| Wasm/Extism | Optional constrained ABI alternative; not a drop-in replacement for arbitrary Node code. |
| Node permissions, vm, Worker, normal child process | Reject as the sole hostile-code boundary; [Node permission documentation](https://nodejs.org/api/permissions.html) explicitly limits its guarantees to trusted code. |

First independent preparation is closed inert intake/receiver contract design
over accepted EF facts and the existing G protocol, not another runtime package.
Use one permitted read-only synthetic document effect and one current authority
check at actual acceptance. Only the native owner launches the fixed confined
bootstrap; verify exact bytes before guest evaluation. Use harmless tests with
disposable synthetic protected data, no production secrets. Required native
oracles: useful mediated effect, rejected wrong scope/stale incarnation/invalid
message, no unauthorized observable effect or guest evaluation before admission,
current revocation while old work is retained, original unknown receipt, actual
bounded stop and descendant/asset custody. Keep application authority outside
the guest; neither signatures nor guest success logs establish isolation.

Shared transfer already charged to G. Remaining I 750–1,650 P / 1,150–2,500 T,
8/5/8 **conditional on native owner support**. If absent, record exact prerequisite
and compare dedicated deployment vs an admitted stronger isolation option.
Do not claim I from the trusted #24 process or an in-process EF import.

### 13.6 J — existing trusted management plus headless/custom UI

J's Linux Electron trusted TEST was delivered by #22 and finite-history
correction #23, not a general product UI. Reuse that management receiver and
[headless architecture](../architecture/headless-plugins-and-ui.md).
Two independent increments:
1. J1: reuse one ordinary document capability with a simple native view and
   one independent non-React presentation when a real framework consumer is
   selected. Keep core framework-free. Optional shared presentation controller
   only if actual duplicated interaction state warrants it. Measure author glue,
   emitted bytes and whole useful interaction; no compulsory framework matrix.
2. J2: separate isolated custom-view profile. Prefer a dedicated unprivileged
   web origin with no ambient credentials and a minimal sandboxed frame;
   evaluate opaque origins only with an instance-bound bootstrap/channel that
   sends no privileged data on an unrestricted handshake. Apply restrictive
   CSP, navigation, popup, permissions, resource and transport policy; verify
   actual enforcement on Browser and Desktop separately. The trusted parent
   owns a fixed bounded message schema and current generation/grant check;
   never accept a guest-provided authority, raw Host IPC, generic command
   dispatcher or spoofed confirmation. Retire the view-owned subscription and
   channel, not borrowed business providers or unresolved commands.
   Test one real useful custom interaction, draft/receipt across replacement,
   forged sibling messages, navigation/old view invalidation, revocation,
   unsupported controls and actual teardown. Browser acceptance does not qualify
   Desktop's native receiver. Reuse existing Electron security configuration
   and sender checks rather than constructing another preload/IPC framework.

Rechecked [MDN iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe),
[postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage),
and [Electron security guidance](https://www.electronjs.org/docs/latest/tutorial/security).
The security boundary is not CSS scoping, a React adapter or a message nonce.
Same-origin script + same-origin sandbox permissions are not an untrusted
boundary. Exact source/origin, instance and current receiver grants all matter;
closing a view is not effect settlement.

J1 conditional 150–350 P / 250–600 T, 9/8/4; J2 conditional 300–800 P /
400–1,000 T, 8/6/7, within #25's UI options and existing J/I owners. Re-estimate
only after inventorying reused product code. No universal UI renderer/DSL,
extra product or release dependency on a second framework.

### 13.7 Eight critical review passes for this continuation

These are explicit self-review perspectives of this packet, not eight
independent reviewer approvals, executed benchmarks or new native tests.

| Pass | Finding and incorporated correction |
| --- | --- |
| 1 — chronology | Old ledger omitted #22/#23 and #24's newer proof. Anchor main and both candidate states, retain original historical results. |
| 2 — dependency acceptance | EF #70 alone does not deliver copyContent; EF #75 is separately owned and fails dependent-base identity. Require producer acceptance first, no protection bypass. |
| 3 — author friction | Existing signed reference already proves cold discovery and update journey. Measure existing external consumer, separate probe and machine timing from actual author effort; no new SDK. |
| 4 — boundaries | Ordinary legacy adapter, contained profile and new-product Run are not interchangeable. Select actual admitted H1 provider/owner ports before coding; do not build new scheduler. |
| 5 — concurrency | H1 terminal drain and H2 safe step are different promises; duplicate wake, unknown external effects and stale offered-tool binding need distinct owner evidence. |
| 6 — threat model | Verified source and trusted process transfer are not hostile isolation. Require actual native receiver/enforcement/physical owner, dedicated limited profile first. |
| 7 — UI composition | Keep plain native view simple; isolate arbitrary custom UI and qualify Browser/Desktop separately. Avoid universal renderer or exposing raw IPC. |
| 8 — economy and exit | One existing owner per mechanism, one useful profile first, no duplicate tests or arbitrary latency thresholds. Retain failure/cleanup evidence, exact review, normal merge and resulting-main qualification. |

Prioritize the executable A measurement and EF/G chain. Keep H1, H2, I and J
in their actual owners with the selected bounded contracts; work on independently
available implementation rather than wait on unrelated CI. An unsupported
provider/containment/product contract is an explicit owner prerequisite, not
permission to invent another platform. Publication and product adoption remain
separate acceptance decisions; no overall readiness percentage or new release
gate is introduced by this continuation.

### E1 scoped stream reference — 2026-12-04

The selected E1 discriminator from accepted [ADR-0004](../decisions/0004-scoped-document-stream-reference.md)
is now implemented in the private composed-document qualification reference,
not in the public LMU package API.

- One admitted LMU Promise owns stream iteration, delivery acknowledgement,
  cancellation and the original finalizer. The iterator does not escape the
  admitted operation; no new public stream/session API or second lifecycle
  owner was introduced.
- The exact native test source is
  `tests/module/composed-e2e.test.ts` plus the
  `tests/qualification/composed-document` reference. Its independent census
  includes 15 stream cases: ordinary and Unicode documents, backpressure during
  update, cancellation before producer/pull/delivery, ignored cancellation,
  held finalizer/shutdown, capacity and bounded delivery, producer/consumer
  failure, native cleanup debt, child-capacity refusal and unsubscribe cleanup.
- Exact PR-head [Native library checks 47395985175](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47395985175)
  on `15bb7b48fe0b2eb4a1707cba984c885d38404d53` passed **131/131** with zero
  failures, cancellations, skips or TODOs. The original log confirms both
  `native Node qualifies the whole closure and all eleven independent controls`
  and `native Chromium loads the same archives and rejects all eleven controls`.
  Both execute the exact composed-document case census, including the 15
  stream cases. The full original native job also passed the actual Electron,
  PostgreSQL, signed EF fixture, authority and cleanup suites.
- The separate [Packed headless fixture qualification 47395985165](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47395985165)
  passed **49/49** on the same exact head. Repository admission
  [47395985698](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47395985698)
  reported `configured_not_qualified` with `issues: []`. Its original bounded
  configuration output does not authenticate an EF producer or issue runtime
  qualification; it contains no `acceptedProducer`, `missing_accepted_producer`
  or `runtimeQualified` fields.

This closes the **bounded E1 reference discriminator only**. It does not
qualify cross-process streams, reconnect/replay, an arbitrary async iterator,
a public LMU stream API, production Host adoption, EF admission or a product
plugin lifecycle. Keep the existing finite Promise API and its ownership
contract unchanged until a separate accepted product requirement demonstrates
that a public stream surface is necessary.

### E2 scoped same-head renewal — 2026-12-07

The selected E.2 protocol in [ADR-0005](../decisions/0005-postgresql-authority-reference.md#quiescent-same-head-renewal)
is exercised by the existing private PostgreSQL Host campaign, not by a new
public LMU API or a second coordinator. The exact test path is
`tests/qualification/postgres-authority/renewal-scenarios.ts`, included by
`tests/qualification/postgres-authority/scenarios.ts::runCampaign` and invoked
from `tests/module/postgres-authority-e2e.test.ts`.

The resulting-main [Native library run 47712691858](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712691858)
on `bf359e460e7b1c3ebf753b8e476389e8a36319b2` passed **132/132** with zero
failures, cancellations, skips or TODOs. Its complete PostgreSQL report
(`complete=true`, eight public authority laws, 50 positive rows and ten
expected rejecting controls) includes these E2 witnesses:

- `quiescent-renewal-preserves-canonical-head-and-history`: after two accepted
  attempts, a third refuses at capacity before preparation; the original
  in-flight request and ingress are joined; the successor opens at epoch 2
  with the exact canonical C/head/2, both original update receipts and all four
durable intents, independent sibling progress and byte-identical user document.
- `quiescent-renewal-joins-original-pending-publication`: an actual PostgreSQL
  advisory-lock wait holds the original publication while close drains; after
  that same original SQL operation settles and the old Node process exits
  normally, the successor reconstructs B/head/1 and reads the original receipt.
- `incomplete-close-retains-ingress-until-bounded-recovery`: incomplete native
  close retains the original ingress; finalizing seals new recovery admission
  before the final joins, then the successor acquires the original path only
  after current ownership is released.
- `foreign-exclusive-endpoint-is-preserved-on-bind-failure` and
  `disabled-restart-preserves-user-data-without-ingress` prove foreign socket
  preservation and disabled restart without resurrecting ingress.
- `premature-exclusive-ingress-release-rejected` is the real early-release
  defect control; the original work is still held when the exclusive-endpoint
  oracle rejects it.

The original [native evidence artifact 16014158439](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47712691858/artifacts/16014158439)
was downloaded and SHA-256 verified as
`3e60853db54afb359f2f652a2ac568e62cd11c0ca753ec1c5f3b18ad47d4d3e9`.
This closes the selected **quiescent whole-domain same-head renewal TEST
profile** only. It does not qualify continuous admission during renewal,
stale-socket recovery after a crashed process, exclusive-resource A→B transfer,
unbounded history, production Host adoption or product lifecycle. Preserve the
existing close/receipt/owner boundaries; do not add a force-kill fallback,
second coordinator or another active-head store.


### E3 — owned stale document-ingress recovery after serving-Host crash, 2026-12-08

E3 extends only the private PostgreSQL/Linux Host reference from E2. It does
not add a public LMU API, another coordinator, a second lifecycle owner or a
new durable store. The implementation remains in the existing
`tests/qualification/postgres-authority` fixture and reuses the stable
`owner.lock` inode already held by the serving Host.

Before binding, the Host records a bounded `binding` marker in that existing
lock file; after the socket is actually listening, it records the exact socket
device/inode and only then emits ready. The marker binds the exact socket path,
owner epoch, PID/nonce and lock device/inode. On successor startup, recovery
requires the same stable lock inode, an older owner epoch, a `bound` marker
and an exact socket identity match. The successor probes the path and requires
`ECONNREFUSED`, then rechecks the marker and socket inode before unlinking
only that proven stale socket. Live, unknown, malformed, binding-phase,
mismatched or foreign endpoints fail closed and remain untouched. Normal close
clears the marker only after the original server has closed.

The exact tests are
`staleIngressRecovery` and `staleIngressForeignReplacement` in
`tests/qualification/postgres-authority/renewal-scenarios.ts`, registered in
`scenarios.ts::runCampaign` and exercised by
`tests/module/postgres-authority-e2e.test.ts`.

- `crashed-host-recovers-owned-stale-document-ingress`: the test commits B,
  holds real B ingress work, SIGKILLs the serving Host, observes the old socket
  pathname and rejected old invocation, then starts a successor on the same
  path. The successor reconstructs the exact B/head/1 and original receipt,
  successfully publishes C and preserves user document bytes.
- `stale-ingress-foreign-replacement-preserved`: a live foreign listener is
  installed with a distinct native inode while the old marker remains. The
  successor refuses without unlinking the foreign endpoint or clearing the
  old owner record. After the foreign listener closes and the path disappears,
  a later successor safely binds and reconstructs the unchanged head.

The implementation source is
[`92868a046d966e8ff8b45c1e03748be669607b59`](https://github.com/agent-teams-ai/live-module-updates/commit/92868a046d966e8ff8b45c1e03748be669607b59);
the documentation-only verification checkpoint is
[`d5dcf2bfe8d47fe9da45099f90a9241095421c2f`](https://github.com/agent-teams-ai/live-module-updates/commit/d5dcf2bfe8d47fe9da45099f90a9241095421c2f).
At that checkpoint, [Native library run 48113374748 / job 147644142134](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113374748/job/147644142134)
passed **132/132** with zero failures, cancellations, skips or TODOs. The
complete PostgreSQL report has `complete=true`, eight public authority laws,
62 rows: 51 positive and 11 expected rejecting controls. The
[packed headless qualification 48113374756 / job 147644142379](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113374756/job/147644142379)
passed **49/49**. Repository admission
[48113375018 / job 147644143729](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113375018/job/147644143729)
reported `configured_not_qualified` with `issues: []`; that is not product
admission. The exact-head `commit-author-identity` status passed. The retained
[native evidence artifact 16193501081](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48113374748/artifacts/16193501081)
has ZIP SHA-256 `cda4d463c50445213c62e9da2f98ac398708e3947a8ba03adf409bfb221c0bf8`.
The observed tool cohort is Node 24.22.3, TypeScript 7.0.2, PostgreSQL 19.0,
util-linux flock 2.39.3, Electron 45.5.0 and Chromium 156.0.8078.109.

This qualifies only the selected **post-ready serving-Host process-crash
recovery** on one Linux host. The binding-phase crash window intentionally
remains fail-closed; this is not power-loss durability, hostile same-UID
containment, native-owner restart, distributed/multi-host failover, public
Host adoption, npm release or production product adoption. The existing E2
quiescent-renewal limits and all original receipts remain unchanged.

### Central producer compatibility checkpoint — 2026-12-04

This dated managed-cohort observation is retained as historical counterevidence
for that proposal. Use the maintained G row above for the accepted ordinary
portable Docs route and the current EF → LMU producer join. The stable38/V15
reader transition is not an ordinary Docs 0.7.1 prerequisite.

At this checkpoint, the central EF stable38 candidate was source-bound to protected-main
base `0a6fe97888879398f227dc92bff5938b86c62342` on
[Central #508](https://github.com/agent-teams-ai/.github/pull/508), current PR
head `ea10715083ae099c7c2b7f58a986a10d0741c939`. Its append-only registry
merge preserves the prior 54 cohort / 216 event prefix and appends the
stable38 candidate as cohort 55 with events 217–219. Current exact-head
Trusted Docs Admission Authority Evolution V1, Trusted Docs Admission Evidence,
Qualified Docs Cohort Trusted Validation, CI and Node 24 compatibility pass.
The candidate is qualified **on that Draft PR branch**, not present on
protected main and not a consumer admission.

Do not merge or select stable38 yet. Central #510 documents a concrete
backward-compatibility defect: the observed Runtime/Token B304 reader
`1abb3d62e359b93920360b664bbcc43975954ca1` rejects registry policy 3.2,
which stable38 introduces. The strict reader-compatibility preflight remains
Draft, and the current V22 source-successor run is still executing after an
earlier provider GET returned HTTP 502. Qualify and observe a compatible reader
before publishing policy 3.2 to shared consumers; do not bypass the reader
guard or treat the stable38 cohort validation as fleet compatibility.

The observed EF #70 head `e3b66fe0bfc07a037c5912f1670ca1e87f8dcdd7` had passing
package conformance and ordinary CI, while its Docs Protocol gate rejected
the producer invocation/eligibility tuple because it did not match one
complete reviewed central contract. EF #75 was then Draft and stacked.
LMU #24 retained its source-bound native 131/131 and packed 49/49 TEST results;
its repository configuration result was `configured_not_qualified`.
Those original observations remain historical. The former instruction to wait
for Central reader compatibility is superseded for the ordinary EF Docs route:
current delivery requires the accepted EF #70/#75 source, authentic resulting-main
producer artifacts and fresh LMU consumer qualification, as recorded above.


### Cross-owner continuation checkpoint — 2026-12-09

This checkpoint refreshes the live owner state after LMU #49 and the Engineering
Foundation release-workflow repair. It records evidence and dependencies; it
does not expand LMU's implementation authority or turn external TEST profiles
into production acceptance.

- **LMU own main:** [#49](https://github.com/agent-teams-ai/live-module-updates/pull/49)
  is merged at `905c68c8d337d5e827771bc4f4cdef8e5c4668a9`. Resulting-main
  Native Library [48198430160](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48198430160),
  Repository Admission [48198430580](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48198430580)
  and Push on main [48198430565](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48198430565)
  succeeded. The retained native artifact is complete: eight public authority
  laws, 62 rows (51 passed, 11 expected rejecting controls), zero other outcomes.
  This closes the LMU-local G/ledger refresh only; the TEST profile limits remain.
- **Engineering Foundation release repair:** [EF #531](https://github.com/agent-teams-ai/engineering-foundation/pull/531)
  merged as `89a71d547d4e11f3f06f37ae44e3503b0906991e`, removing the empty invalid
  Changesets placeholder without introducing a package release. On resulting
  main, CodeQL and Performance signals passed; Release was still in progress and
  the main CI push run was queued at this checkpoint. Neither is counted as PASS.
- **FMS consumer adoption:** Orchestrator [#170](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/170)
  merged as `e53033ba354cb7d312a15e2d409695b46f641e01` after all five exact-head
  workflows passed: Documentation, Documentation Protocol, Dependency Review,
  Architecture and OD-035 native research. The repository's `main-maintainer`
  team is owner-controlled and has only the repository owner as its member; the
  authorized maintainer merge route was used without changing branch protection.
  Resulting-main Architecture, Documentation and Documentation Protocol checks
  were queued immediately after merge and are not counted as PASS here. The
  common nested-growth receipt covers 8/100/500 only; the separate 1000-feature
  workflow-dispatch receipt remains outstanding and must not be inferred from
  the common series.
- **H1 Runtime prerequisite:** Runtime [#239](https://github.com/agent-teams-ai/agent-runtime/pull/239)
  remains open and not mergeable. Its current head `60d50ddd` is three commits
  ahead of its old base, while current Runtime main `7960ced3` is 64 commits
  ahead of that base; a comparison identifies 13 overlapping paths, including
  CI, CMS and consumer-governance files. The public Host/SDK preparation is
  TEST evidence, not accepted production adoption. Do not blindly rebase or
  transplant this 183-file change; reconcile the overlaps against current main
  before running the complete owner gate.

  For this LMU ledger PR itself, exact-head Repository Admission completed
  successfully and Native Library remained in progress at the last observation;
  no merge or resulting-main claim is made until Native Library succeeds.
- **H1 Run authority:** Orchestrator [#168](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/168)
  remains an implementation-admission request. The accepted Run dossier admits
  only `team-activation`; ADR-0119 continuation implementation is not admitted,
  and the five broad implementation-readiness gates remain In review. Contract
  inventory, deterministic conformance fixtures and a bounded admission proposal
  may proceed; production Run/ResumeGate code may not silently widen scope.
- **H2:** Orchestrator [#167](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/167)
  remains an unresolved product decision. ADR-0119 excludes live step switching
  and H2. No H2 implementation or same-turn acceptance is claimed until the
  product decision is reconciled by its owner.
- **I:** [Custody Keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1)
  remains Draft. Its native client/keeper/init evidence is a bounded development
  TEST fixture, not production bootstrap, isolation or Runtime adoption.
- **J:** Frontend [#8](https://github.com/agent-teams-ai/agent-teams-frontend/issues/8)
  now tracks selection of the first real UI consumer and renderer profile. The
  Frontend README still states that no production frontend, chosen renderer,
  published package or supported native profile is qualified. J1/J2 Browser and
  Desktop receiver evidence therefore remains open.
- **A.1:** LMU [#46](https://github.com/agent-teams-ai/live-module-updates/issues/46)
  still requires one independent developer who has not seen the example or agent
  reproduction. The existing author artifact remains explicitly
  `humanTrial=false` and `handsOnTimeMeasured=false`; machine timings are not a
  substitute.

The independently executable work continues within each owner's accepted
scope. A missing approval, product choice, participant or implementation
admission is not converted into a fabricated PASS; nor does it stop unrelated
review, documentation, diagnostics and already-running qualification.


### Cross-owner continuation checkpoint — 2026-12-09 (follow-up)

This checkpoint supersedes only the current-state statements in the earlier
December 9 checkpoint; the earlier observations remain historical evidence.

- **LMU #50:** merged to LMU main as `33f25436df447fd3b492a339ee13eea14cc8ee88`.
  Exact-head Repository Admission and Native Library both passed, and all
  resulting-main Repository Admission and Native Library checks passed on this
  merge. No open LMU PR remains. The change is documentation-only.
- **Orchestrator #170:** merged as `e53033ba354cb7d312a15e2d409695b46f641e01`.
  Its resulting-main Architecture, Documentation and Documentation Protocol
  checks are now all complete and successful. The separate 1000-feature
  qualification is still outstanding; the common 8/100/500 receipt does not
  satisfy it.
- **Runtime H1 prerequisite / PR #239:** reconciled against current Runtime main
  `7960ced3c4bd3d7d367ea42e311045c677c01ba4` using a normal two-parent merge
  commit, not a force-push. Current PR head is
  `cd0f179ac25db6f0c36c060a92e54b2c17b61775`; the PR base is now that current
  main and the diff is 183 files. The 13 overlapping paths were reconciled
  individually. Current main's serial macOS Darwin package route was preserved
  and extended with the provider-implementations ninth shard and exact artifact
  retention; its platform-contract digest was recalculated. Main's ADR-0104 and
  PR ADR-0092 are both retained. An initial exact-head run exposed a real
  product-root refusal because the CI policy still expected the pre-provider
  experiment build command. The policy now checks the provider dependency build
  order and packed-consumer command on the new head. New exact-head CI
  [48206214942](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48206214942)
  was pending at this checkpoint; Documentation Protocol authorization and
  structural checks passed while qualification was queued, and Node 24/26
  compatibility checks were queued. None of these queued/in-progress checks is
  counted as PASS. This source integration is not production H1 acceptance.
  A subsequent Docs Protocol run exposed a qualification failure. A concrete
  reachability omission was found: the accepted ADR-0092 was not linked from
  the required manual fixed index `docs/decisions/README.md`. That index entry
  is now added on the Runtime PR head; it has not yet been established that
  this is the only cause or that the retry passes. New exact-head CI
  [48206214942](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48206214942)
  remained pending; Documentation Protocol [48206215254](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48206215254)
  had authorization and structural checks PASS with qualification queued; Node
  26 in [48206215006](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48206215006)
  was in progress and Node 24 queued. None is counted as overall PASS.
- **EF #531 resulting main:** resulting-main CI run
  [48200510551](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48200510551)
  is now fully successful across all jobs. Release job in
  [48200510327](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48200510327)
  completed successfully; its separate release-attestation job remains in
  progress. Do not infer attestation completion from the successful release job.
- **H1 Run authority:** A bounded implementation-admission proposal has been
  added to Orchestrator [#168](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/168).
  It preserves ADR-0119's manual after-turn/fresh-target profile, ADR-0101
  occupancy and ADR-0079 cutoff, uses the existing Run Operation/process,
  Coordination worker, owner-local transactions and selected Temporal adapter,
  and explicitly requires broad readiness gates and first-materialization role
  evidence. This is a proposal only; no production Run/ResumeGate code is
  admitted or claimed.
- **H2:** Orchestrator [#167](https://github.com/agent-teams-ai/agent-teams-orchestrator/issues/167)
  remains a product decision conflict: the recorded LMU D7 same-turn profile
  conflicts with accepted ADR-0119, which excludes live-step switching/H2.
  No implementation is permitted until the owner resolves the disposition.
- **I:** Custody Keeper [#1](https://github.com/agent-teams-ai/custody-keeper/pull/1)
  remains Draft and qualifies only the bounded native development TEST fixture,
  not production bootstrap or Runtime adoption.
- **J:** Frontend [#8](https://github.com/agent-teams-ai/agent-teams-frontend/issues/8)
  remains open. Management README describes Agent Teams Frontend as the intended
  Web/Desktop/Mobile product consumer, but Frontend main still declares no
  production frontend, chosen renderer, published package or supported native
  profile. No product consumer or renderer is selected by this checkpoint.
- **A.1:** LMU [#46](https://github.com/agent-teams-ai/live-module-updates/issues/46)
  remains the only LMU-local acceptance needing an independent human. The current
  main `905c68c8d337d5e827771bc4f4cdef8e5c4668a9` trial baseline is unchanged in
  author source and entrypoint; the retained artifact remains
  `humanTrial=false` and `handsOnTimeMeasured=false`. An independent developer
  who has not seen the example or implementation must perform the blind journey.

The code, owner review and qualification work continues within admitted scope.
The A.1 participant, H2 disposition, H1 implementation admission, and J
consumer/renderer selection are real external owner actions; they do not
invalidate completed work or stop unrelated engineering and queued checks.


### Cross-owner continuation checkpoint — 2026-12-09 (Runtime provider adoption)

This checkpoint supersedes only the Runtime #239 current-state statements above;
the earlier source-bound CI failures remain historical observations.

- **Runtime provider implementation adoption:** Runtime [#239](https://github.com/agent-teams-ai/agent-runtime/pull/239)
  merged to Runtime main as `fd4c9b7d16a9363303c6f32fe188970d61c8cd6a`
  (squash). It reconciles ADR-0092's private `@agent-teams/provider-implementations`
  workspace package with current main, keeps Agent Execution's canonical
  interactive SPI type-only, preserves the accepted ADR-0092 bytes/digest and
  adds the ninth provider-implementations shard to the serial macOS qualification.
  Exact PR head `c116e5e574804175442d7e706bc672504cc6eeb3` passed full CI, including
  PostgreSQL durability, quick and product root, all nine Linux package shards,
  Product aggregate, Architecture, Foundation PR regressions and aggregate,
  Docs lane, Documentation Protocol, Node 24 and 26, all nine serial macOS
  product shards and the resulting same-run `runtime-macos` evidence consumer.
  No review threads remained. The authorized main-maintainer merge route was
  used after a COMMENTED maintainer review; no self-approval was represented.
  Runtime resulting-main CI for `fd4c9b7d` was queued immediately after merge
  and is not counted as PASS until it completes.
- **H1 boundary:** Runtime provider workspace adoption is only a prerequisite;
  it does not implement Run/ResumeGate or satisfy H1. Orchestrator #168 still
  requires the scoped successor admission and broad readiness/role gates.
  The H1 bounded implementation-admission proposal remains submitted, not
  accepted; no production continuation code is claimed.
- **FMS 1000:** Orchestrator #170 remains merged and its exact/resulting-main
  Architecture, Documentation and Documentation Protocol checks passed. The
  separately required `workflow_dispatch` input `nested_growth_target=1000`
  still has no retained run/receipt; 8/100/500 common-series evidence does not
  substitute. Do not claim the 1000 row until the exact main workflow dispatch
  produces and retains its native artifact.
- **LMU own main:** LMU #51 is merged as `fe13d54fd121ea8419965670045e187557c657ff`;
  exact-head Native/Admission and resulting-main Native/Admission all passed.
  At this checkpoint the only remaining LMU-local implementation acceptance is
  the independent blind A.1 author trial (#46); this PR #52 is a docs-only ledger
  refresh and does not change that implementation state.
- **H2:** Orchestrator #167 remains unresolved. Accepted ADR-0119 excludes
  same-turn/live-step H2; the recorded LMU D7 profile conflicts with it. No
  H2 implementation or acceptance is claimed pending an explicit owner decision.
- **I:** Custody Keeper #1 remains intentionally Draft and unmerged per the
  owner instruction. Its 88-case packed TS-to-native fixture is development
  TEST evidence only; production keeper bootstrap/isolation and Runtime
  adoption remain unqualified.
- **J:** Frontend #8 remains a product decision/consumer gap. The Frontend repo
  is the intended Web/Desktop/Mobile Workspace consumer, but neither Frontend
  nor UI Foundation has a production renderer or supported profile selected.
  Cross-owner evidence was added to #8; no renderer or product screen is
  selected by this checkpoint.
- **A.1:** LMU #46 remains open. The author artifact still records
  `humanTrial=false` and `handsOnTimeMeasured=false`; an independent developer
  who has not seen the example must perform the blind author journey. Agent
  simulation and machine timings remain invalid substitutes.

LMU-local library and admission work is complete. The cross-owner Runtime
provider package has merged and passed exact PR CI; resulting-main Runtime CI
must still be observed. The remaining H1/H2/I/J/A.1 and FMS-1000 rows retain
their precise owner and evidence boundaries above.

### Resulting-main qualification checkpoint — 2026-12-09 (verified delivery and remaining work)

This checkpoint supersedes the stale delivery and owner-state statements in
the preceding December 9 entries. Historical runs retain their original
outcomes. Qualified TEST profiles, product implementation and human acceptance
remain separate.

- **LMU main:** the current checkpoint `086a8a06a3722a320544d046e493972821959599`
  passed [Native Library](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48368455548)
  and [Repository Admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48368456891).
  The preceding `d5c65541ab1363d1740772a089e6e07964c56ad0` checkpoint retained
  [native artifact](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48346676763)
  `16305489642`, SHA-256
  `58a94f270b9ad731739e694054cd987a456c3e8509f0c6c014673ca78998d93a`.
  Its eight authority laws and 62 rows comprise 51 positive and 11 expected
  refusals. All 11 actual Electron sessions exited normally, joined custody and
  left no unresolved launch; the installed LMU archive remains bound to its own
  source `25679d10ddc6d24f5ba31aefc93fe61875f72060`. The report does not claim
  production Host acceptance or an independent human author trial.
- **Runtime main:** provider adoption [#239](https://github.com/agent-teams-ai/agent-runtime/pull/239)
  remains delivered at `fd4c9b7d16a9363303c6f32fe188970d61c8cd6a`. The subsequent
  C0 inventory [#291](https://github.com/agent-teams-ai/agent-runtime/pull/291)
  is merged as `20e3802eac5432fae008d95c8adea16a86113038`, tree
  `3b01111245ae361d962e9cf5914f08aecb8e1f44`. Its exact PR checks and
  resulting-main [full CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48356478509),
  [Documentation Protocol](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48356479915)
  and [Node 24/26 compatibility](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48356478447)
  passed. This includes the actual PostgreSQL 18.4 ordinary durability/Embedded
  authority cases and all nine original macOS shards with their same-run
  evidence consumer. The separate optional HTTP case was not selected; no
  qualification of the deferred #257 broker work or global zero-skip census is
  claimed. The concrete charge/release inventory is complete, while first-pool,
  quota/retention/control policy and production C1–C3 remain unfinished.
  The later development integration [#292](https://github.com/agent-teams-ai/agent-runtime/pull/292)
  merged as `4207e99e8a61e3a590cbdbef7b234a6727f57c03`, tree
  `6c2e52dfaca238c3338f2262cecfe2deabb7955b`, identical to reviewed source
  `df9be89b2d8c300035257e5a9c7f57f12fff6bfb`. Its exact-head
  [CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48397989835),
  [Node 24/26](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48397989483)
  and [Documentation Protocol](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48397989917)
  passed. The CI route completed all 20 selected jobs, with the planned
  unselected `foundation/full` lane skipped. Resulting-main
  [CI 48402771261](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48402771261),
  [Node 48402771436](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48402771436)
  and [Docs 48402771950](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48402771950)
  passed at the exact resulting-main source. That main CI completed all 24
  selected jobs, with the unselected `foundation/pr` lane skipped. The
  native/PostgreSQL TEST described under I does not implement capacity admission
  or qualify H1/H2 or a production profile.
- **Runtime #239 historical auxiliary checks (not product CI gates):** the separate ReviewRouter
  workflow failed with upstream Account Gateway HTTP 503 / `relay_saturated`,
  ending `required_work_exhausted`; no independent AI review was produced.
  This is an external review-provider outage, not a product test failure. The
  PR had a COMMENTED maintainer review and used the authorized main-maintainer
  merge route; no self-approval was claimed. Separate Dependabot security-update
  workflows could not resolve fixed versions for nine existing advisories:
  body-parser 2.4.0 (resolver max 2.3.0), fast-uri 3.1.9 (max 3.1.5),
  qs 6.16.1 (max 6.15.3), js-yaml 4.3.2 (max 4.3.1), brace-expansion 5.0.12
  (max 5.0.9), proxy-addr 2.0.8 (max 2.0.7), cross-spawn 7.1.1 (max 7.0.6),
  ip-address 10.7.4 (max 10.5.0), minimatch 11.0.10 (max 10.2.3). These are
  separate dependency-update work items, not required CI failures. They remain
  visible and are not represented as resolved.
- **Engineering Foundation #531:** resulting-main CI, all Linux/Windows/macOS
  and Node compatibility jobs, CodeQL, Performance, Release and release
  attestation all completed successfully on `89a71d547d4e11f3f06f37ae44e3503b0906991e`.
- **FMS correction #523:** merged as
  `07b8c1427c7cdd099df289d298224b72289d1466`. Its tree
  `087da3e6ccddaac3eaac272a388705392dc3c966` is identical to reviewed final head
  `ff274f9f4bdde49705c14623646fc0c0e0b5cce8`.
  [Full CI 48348509556, attempt 3](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48348509556/attempts/3)
  passed all 35 jobs. Earlier pre-execution macOS cancellations and their failed
  aggregates remain failed attempts. The measured source-only result was
  27,624 ms with all 8,019 retained inputs unchanged. Generated Changesets
  [#524](https://github.com/agent-teams-ai/engineering-foundation/pull/524)
  merged as `13a48361f7a24fd21bac9171d3f52aaf14ccfa58`, tree
  `41a04e68fa7afa2e2a92a3fc90777cf5919c035a`, after all 35 jobs in
  [CI 48388478613](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48388478613),
  [CodeQL 48388484218](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48388484218)
  and [release attestation 48365221763/3](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48365221763/attempts/3)
  passed. Actual [publication 48395981310](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48395981310)
  failed at the prepublish integrity guard: Docs Protocol 0.7.2's packaged
  README changed without a new version. Independent archive comparison found
  that sole changed member; the other 356 members and all six other reused
  package identities match. The existing guard stays fail-closed.
  The minimal fix [#532](https://github.com/agent-teams-ai/engineering-foundation/pull/532),
  reviewed head `0784f976b44db2f404561e718f123dedb2af0b37`, merged as
  `4e3299cd726fe772dce3b1600403127f3867c51c`, with the same reviewed tree
  `cf27109991bfd4d2adcf64dc040fe1dafa0851c9` and one patch Changeset.
  The actual plan selects Docs Protocol 0.7.3, its organization adapter 0.11.2
  and MCP adapter 0.2.16; Foundation 4.2.4, FMS 0.4.11 and Stack 0.6.0 remain
  unchanged in that plan. Its [full CI 48402997533](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48402997533)
  passed all 35 jobs. The external merge occurred while that CI was still
  running; its later success is retained without relabeling the merge-time state.
  Resulting-main [CI 48407481284/2](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48407481284/attempts/2)
  passed the complete 35-job union: one actual macOS native retry and two
  dependent aggregates, with the other 32 successful executions retained from
  attempt 1. The original native job was cancelled before receiving a runner;
  that cancellation and failed aggregates remain failed evidence.
  Resulting-main [CodeQL 48407481247](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48407481247)
  passed. Generated [#533](https://github.com/agent-teams-ai/engineering-foundation/pull/533)
  has independently reviewed head `d65ca1eb53afc7ef89ba8474a35e84cff5c1bc95`, tree
  `e3a20c87e0df3f788d1ab65736eab3c51dd04610`. Its first
  [full CI 48411459655](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48411459655)
  passed all 35 jobs, and the ordinary PR
  [CodeQL 48418895561](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48418895561)
  and GitHub Security check passed. Release attestation attempt 2 failed at its
  exact dispatched-analysis timing check; the source tests did not fail. The
  subsequent externally initiated attestation attempt 3 passed after its own
  [35-job matrix 48420442345](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48420442345)
  and [bound CodeQL 48420447159](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48420447159).
  The existing GitHub Security receipt satisfied the unchanged preexisting
  timing rule. A separately appended bot summary was moved intact before
  `# Releases`, preserving the exact canonical package sections. The original
  failed attempt remains retained. #533 merged as
  `839ac1be3839717a6068de5cdda58fdad91ca0a9`, with the same reviewed tree
  `e3a20c87e0df3f788d1ab65736eab3c51dd04610` and parent
  `4e3299cd726fe772dce3b1600403127f3867c51c`. Actual resulting-main
  [CI 48425884148/1](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48425884148/attempts/1)
  passed all 35 executed jobs; resulting-main CodeQL and performance checks also
  passed. [Publication 48425884095/1](https://github.com/agent-teams-ai/engineering-foundation/actions/runs/48425884095/attempts/1)
  completed successfully. Its actual release job passed 18 executed steps; the
  conditional release-PR binding step and new-PR attestation job were unselected,
  not additional attestation successes. Public FMS 0.4.11 has 84 members,
  60,183 archive bytes and SHA-256
  `8bdf27e72b1e54829b8aebda8e775972461fb5f89fc72c12b751712706e6cf10`.
  The public bytes match the original ordered candidate exactly. Official npm
  11.21.3 signature/attestation verification and Sigstore verification confirmed
  both registry signatures, both attestations, transparency, the explicit
  GitHub OIDC workflow signer and the signed source/run binding to `839ac1be`
  and that release attempt. The optional Foundation peer, runtime dependencies,
  exports and engines remain unchanged from 0.4.10 and admit the retained
  Foundation 4.2.2 consumer. Orchestrator #173 adopts that exact public package
  as recorded below; installed 1000-feature qualification remains separate.
- **Orchestrator #170:** merged as `e53033ba354cb7d312a15e2d409695b46f641e01`;
  resulting-main Architecture and Documentation passed, and Documentation
  Protocol passed on the exact merged main. Its actual separate
  [1000-feature dispatch](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48324460011)
  failed at the unchanged 60-second source deadline with installed FMS 0.4.10,
  Foundation 4.2.2 and Node 26.12.1. Artifact `16297342186`, SHA-256
  `8e0df7a3f4cb2b9e8f814c0dcb54e27f8723d0bfcf65f87a2cafddb1cf78f795`,
  has no completed FMS checkpoint or source result; compiler/runtime completion
  is not claimed. This is an observed failure, not an absent-dispatch or
  connector-capability blocker. The measured FMS correction is owned by
  [EF #523](https://github.com/agent-teams-ai/engineering-foundation/pull/523),
  followed by the existing release path and actual pinned consumer requalification.
  A separate local compiler diagnostic on the unchanged retained source ended
  with `SIGKILL` after 34,676 ms, before emitted compiler output or runtime
  execution. The cause is unproved; that failed diagnostic is not full native
  evidence. One later controlled attempt with exact Node 26.12.1 and TypeScript
  7.0.2, the same 8,019 inputs and four root configurations, ended with `SIGKILL`
  after 29,551 ms and no compiler output. A concurrent increment of the global
  OOM-kill counter does not identify the victim or explain the older failure.
  Runtime remained unexecuted. The actual published successor must pass the full
  owning source/compiler/runtime contract with all original limits unchanged.
- **Orchestrator #173:** the independently generated six-file adoption
  (+10/-10) exactly matches head `54c5349b8086199a3e787990f8049a272983bdc5`
  on base `bf8b5f672dbf5723d411753d03d587039a962201`. Its reviewed tree is
  `de3c5270566cf13603ceedce363cd45d5e80c357`; Foundation 4.2.2, other pins,
  catalog settings, workflows and all qualification limits remain unchanged.
  Exact pnpm 11.28.10 generated the lock through ordinary `install --lockfile-only`;
  the actual strict frozen install passed in 50.103 seconds without changing
  that lock. All 84 installed regular package files match the signed public
  archive byte-for-byte. Root and the independent custody reviewer found no
  actionable issue in the complete patch or package/provenance/peer binding.
  This is engineering review, not a separate GitHub `APPROVED` submission.
  [Architecture 48433881407/1](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48433881407/attempts/1)
  passed all five selected jobs: full Node 26/24 checks with real PostgreSQL
  preparation, Windows/macOS Host Control and actual nested growth 8/100/500.
  Documentation, Docs Protocol, all nine OD-035 engine/platform jobs,
  dependency review and current source identity also passed.
  Original common artifact `16348763075`, 23,185,253 bytes, SHA-256
  `032a1d2542ea54d62370749ef5e5c7c31997b6e3ba767a341da0afeb891f2304`,
  has 20,000 members with valid CRC. Its clean test merge
  `055dd24dfd1413c2b68696b2968d03c8d884b9b0` binds the exact base/head pair and
  the reviewed tree. Independent original-artifact review verified all three
  complete source/compiler/runtime rows, input/result/stream hashes, seven
  rejected source controls, three rejected compiler controls, wrong-provider
  rejection, mutation/restoration, output/build-info equality and qualified
  native custody and worker exit code 0. Whole-row times were
  7,346.714 / 11,079.590 / 37,445.054 ms under the unchanged 60/180/120/600-second
  limits. Cold compiler output/build info is distinct from tool/store caches.
  The artifact expressly records that 1000 did not execute.
  Local `check:changed` selected the correct six paths and `fast-full`, but its
  actual Foundation child was killed with exit 137; Docs was not reached and
  local full was not run. The cause is unproved. The actual hosted full checks
  above passed; the local failed attempt is retained without relabeling it.
  The authorized ordinary expected-SHA squash merged #173 as
  `2526abd0080782a2ff9627cfbf0624ee7396af76`, preserving the exact reviewed tree
  with parent `bf8b5f6`. Resulting-main [Architecture 48436243538](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48436243538),
  [Documentation 48436243367](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48436243367)
  and [Docs Protocol 48436244189](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48436244189)
  all passed on their first attempts: 10 executed jobs and 130 selected steps
  succeeded. The two PR-only documentation-impact steps and two failure-only
  Docs Protocol guards were unselected on this successful push route, not
  additional successes. Original resulting-main common artifact `16350450889`,
  23,185,306 bytes, SHA-256
  `297b8a8212ee7fd3962f86718817cbf847c309b726c708cd76b13455ffce1f79`,
  independently passed the same complete 8/100/500 contract with a clean
  `2526abd0` checkout, exact input/result bindings and qualified custody.
  Whole-row times were 8,039.869 / 11,751.843 / 40,825.806 ms. F7 common
  acceptance requires 8/100/500 and keeps 1000 separate; the merge and these
  resulting-main results do not claim that distinct growth row.
- **Installed 1000-feature qualification — 2026-12-10 UTC:** after executor
  recovery, observed available memory before launch was 8,929,648 KiB, materially
  above the retained failed-attempt observations. One complete attempt used the
  existing command
  `pnpm qualification:nested-growth:series /var/tmp/fms-1000-2526-20261210/campaign 1000`
  on clean actual Orchestrator main `2526abd0080782a2ff9627cfbf0624ee7396af76`,
  tree `de3c5270566cf13603ceedce363cd45d5e80c357`. Source, helper, profile, heap
  flags and all budgets were unchanged. Exact installed inputs were FMS 0.4.11,
  Foundation 4.2.2, TypeScript 7.0.2, Node 26.12.1 and pnpm 11.28.10.
  The [sealed local qualification record](../research/evidence/fms-installed-1000-20261210.json),
  17,648 bytes, SHA-256
  `132ee67535692ddc1a3face9b26fe6990deb5891536bc8c5366d86cac8d19d3d`,
  retains original inputs, selection, generated compiler configuration,
  stage results and archive/member identities. It records inherited root
  `noEmit: true` separately from the actual generated `tsconfig.growth.json`
  override `noEmit: false`; that exact configuration was passed to `tsc -p`.
  The complete row passed in 148,034.493 ms against the original 600,000 ms cap.

  | Executed stage | Supervised wall time, ms | Unchanged cap, ms |
  | --- | ---: | ---: |
  | Source enforcement | 21,423.291 | 60,000 |
  | Cold compile | 37,077.814 | 180,000 |
  | Baseline runtime | 13,675.272 | 120,000 |
  | Unchanged incremental compile | 2,027.282 | 180,000 |
  | Leaf-edit compile | 2,397.391 | 180,000 |
  | Leaf runtime | 2,191.284 | 120,000 |
  | Baseline rewarm | 2,040.750 | 180,000 |
  | Shared-contract compile | 40,516.834 | 180,000 |
  | Shared-contract runtime | 2,324.962 | 120,000 |

  All nine stages completed, the worker exited 0 and native custody qualified.
  The guard's `SIGKILL` was its recorded self-process-group cleanup after worker
  completion. Original archive `original-fms-1000-main-2526.zip`, 35,397,713 bytes,
  SHA-256 `33827f6e31571b33ad6dc4ecfacb931fe9f1da1602dee82fd5d79841bc1d56e2`,
  contains 32,186 files with valid CRC and hashes matching the original full
  archive index. Independent review verified all 8,019 source/test hashes and
  24,057 final emitted files against original bytes, plus cold/unchanged/rewarm
  source, output and build-info equality. Leaf and shared-contract variants
  produced the expected results for both runtime seeds. Source was restored;
  the final retained emitted variant is `shared-contract`, not baseline.
  Actual baseline runtime smoke recorded 2,001 outcomes: one success, 1,000
  intended failures and 1,000 cancellations, all with original close complete
  and settled. The common eight-entry source/compiler/wrong-provider controls
  and standalone worker-death witness were not rerun at 1000.
  The independent original-evidence review receipt has SHA-256
  `b892ca9a0ad4582f39c624654da95d7af019a7ee4e8f2fbd7d50fc93b291590c`.
  All 84 public FMS archive member hashes match the original runtime report;
  two observed pnpm peer executable shims are recorded separately. The private
  fixture retains GM Core/Assembly 0.8.0 and its exact artifact identities;
  this does not change accepted production pins or ADR-0118 admission.
  This closes the separate original installed 1000 scale acceptance through its
  existing local route. No hosted 1000 workflow, H1/H2, production capacity or
  isolation is claimed. Prior source-deadline, compiler `SIGKILL` and local
  Foundation exit-137 failures remain retained; their causes are unproved.
- **Orchestrator #160:** merged as
  `bf8b5f672dbf5723d411753d03d587039a962201` after independent review and exact
  [native qualification](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48325949801).
  The installed Manifest witness observes a real PostgreSQL read after the
  observer abandons its close wait, then the original drain and both pools
  closing after release.
  It does not claim server query cancellation or production H1. Resulting-main
  [Architecture](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48328669462)
  passed all five jobs on that exact merge SHA. Attempt 1's macOS job was
  cancelled without an assigned runner or any executed step; one targeted retry
  completed it in attempt 2, retaining the four earlier successful jobs without
  rerunning them. Resulting-main Documentation and Documentation Protocol passed.
- **H1:** Runtime provider package adoption is now merged and resulting-main
  qualified, but this does not implement the Run/ResumeGate. Orchestrator #168
  remains open. The bounded implementation-admission proposal is submitted but
  not accepted; ADR-0103 still admits only `team-activation`, ADR-0119 selects
  design only, and the five broader readiness gates plus first-materialization
  role/placement evidence remain in review. Production H1 cannot be implemented
  or claimed without the owning admission and gate evidence.
- **H2:** Orchestrator #167 remains open. The recorded LMU D7 same-turn H2
  selection conflicts with accepted ADR-0119, which excludes live-step switching
  and H2. An explicit owner decision is still required; no H2 implementation
  or acceptance is claimed.
- **I:** [Custody Keeper #1](https://github.com/agent-teams-ai/custody-keeper/pull/1)
  remains intentionally Draft and unmerged. The earlier export source
  `5a4ca56f0dd2c546288313ab50933ad81f6e1488`, tree
  `bdb0ef17714d18c22d80be82ca5266e85d4c18cb`, retains its
  [five-job, 96-case qualification](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48352506921).
  Its nine-member export `16309686560` has ZIP SHA-256
  `5d59cdb97a35e9d24292f97f91d8e63bd59b8511d1e380ec3d4a70a0f50d8a13`;
  fresh-consumer artifact `16309326143` has SHA-256
  `f1aeadd1f99d19ce23e06a93e934060f657a78f2c7069ab9d7cad57863dcbd52`.
  That native census had zero skipped cases; the earlier export ABI refusal and
  failed gate in run 48348060588 remain failed evidence.

  The original [node-or-bun 0.3.0 release](https://github.com/agent-teams-ai/node-or-bun/actions/runs/48381545995)
  completed publication, verification that registry bytes match the original
  archive, and promotion.
  Keeper's root development adoption at `a06656066d27bded685a72c86262ca2d4d1f5d77`
  passed [96 cases and all seven changed finite controls](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48385023076),
  retaining explicit limits, strict UTF-8 and expected exits. Shared support
  `dd0850a07c7d9c295b418f455049c63676c65258`, tree
  `a346b33138809f4c703399d4d7ae8ada20309e4c`, passed
  [100 cases](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48389802938)
  and eleven actual packed-helper observations. Its private development subpath
  now exports bounded configuration and typed observation of the original
  close/report inside the existing `client.tgz`; it performs no stop, recovery
  or cleanup. Root SDK entrypoint, its contract-only runtime dependency and nine
  outer archive members remain unchanged.

  The qualified two-case caller `7c590cb9ad42a887d0e430494ed7924c2739d37e`, tree
  `49a3457e1afe27c6833f49e453c38d817ada469a`, pins immutable Runtime
  `df9be89b2d8c300035257e5a9c7f57f12fff6bfb`. The original
  [joined run 48398297254/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48398297254/attempts/1)
  passed all six jobs and 73 steps: 100 native cases (36 Guardian, 37 Rust,
  eleven TypeScript boundary, one contract, eleven packed producer and four
  fresh packed-consumer), four repeated owner relocation cases on the Runtime
  host, and two real PostgreSQL/native fault cases. These are 106 executions,
  not 106 distinct cases; separate bootstrap refusals are not TAP tests.
  The retained census has zero failures, skips, ignored, filtered, cancelled or
  todo cases. Producer/Guardian source censuses each match 118 current files;
  producer/fresh client censuses each match 37. All seven actual finite controls
  and eleven original typed observations pass. The fresh consumer retains three
  original attempts, zero recovery, exact removal/init/journal settlement and
  original staging removal.

  Its export artifact `16330977708` is 247,645,930 bytes, ZIP SHA-256
  `ccce263a35346be5a157001c234c03903b595d0ea11415c274b1a5fb75031cce`.
  Original `manifest.json` SHA-256 is
  `c570724ecd9f6b8b59faf92450c911bce071c4f233b489686f9b57446d04a465`;
  actual checkout is `11700f278fdd7294da941dd6a078b9e3eb0eb93c` at the current
  caller tree. The exact current image ID is
  `sha256:04ebe1680f708794193581ea14b86e48382732494e2ca7d0cf659f0baa68e173`;
  its 241,443,840-byte `node-image.tar` has SHA-256
  `066a305a4a4a1d705cbdf944e4433b4c6d2a2dfd29e997fb22bfff207bd51a21`.
  Combined Runtime evidence artifact `16332778229` is 1,229,824 bytes, SHA-256
  `6955b10a948eb51eb3ef2c71719a6c185ed8ffb3541ae17a6ac6c1fa6d699bd7`.
  External artifact/ZIP identity, current source/run/attempt and unchanged
  owner-extractor checkout bind the export before extraction or acquisition.
  Stable SDK/native/payload/bootstrap bytes match the qualified support export;
  the current image and archive tuple are frozen before original owner load and
  Runtime acquisition. No equality with an earlier rebuilt image is asserted.

  Lost start acknowledgement follows an actual correlated original `init_result`
  and stops/joins one original acquired handle. Lost claim acknowledgement
  follows a real PostgreSQL commit and acquires no native resource. Both remain
  durably `reconcile_required`, with zero provider calls, workspace closes,
  snapshots and publications. Successful physical cleanup does not mint Runtime
  product output-drain/process-group closure receipts. Final and latest init
  observations remain distinct; incomplete output and unknown write effects
  remain explicit. Runtime consumes the typed development projection without
  parsing private journals or reports. The preceding
  [joined run 48393535095](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48393535095)
  remains successful; its Runtime source's two governance assertion failures
  remain retained and were corrected in the reviewed current successor.
  Runtime #292 source delivery and its successful resulting-main checks are
  recorded above. The accepted ordinary product profile remains macOS/Codex;
  the selected dedicated Linux/no-network target still needs its production
  profile, native admission and actual product join. This TEST does not admit
  Keeper merge or production I.

  The next development fault case in [Runtime #293](https://github.com/agent-teams-ai/agent-runtime/pull/293),
  head `a2a4fbeee7c8f995a9cf0469308402738df76537`, requires the original native
  close while all four actual PostgreSQL clients remain retained, before Runtime
  stop or abort and with positive remaining Runtime budget. Its ordinary
  [CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48410066113),
  [Node](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48410065991)
  and [Docs](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48410066988)
  passed. Caller `f3f521228f5614f3c345f4ab0aa41c784096da63` pins that exact
  Runtime source. Both [joined attempts 48410782950/1 and /2](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48410782950)
  failed repeated owner relocation case `t08` at the original 3,000 ms Docker
  create deadline, before prepared/init or any PostgreSQL case. Three other
  repeated owner cases passed; PostgreSQL cases were not executed.
  Each original CLI child was joined during cleanup, while its create outcome
  and daemon generation remained unknown with a separate retained cleanup debt.
  Attempt 2's native producer union combines the 36 original Guardian executions
  retained from attempt 1 and 64 actually rerun cases. It does not qualify the
  failed callee. Combined failed evidence artifacts `16337073438` and
  `16340330493` retain SHA-256
  `8146870eedde43f1719bef309de65dbaae5bcbef229f50fe8a7b747cbf551683`
  and `37bc94ac6f6449e90513280bad0fdeb2bd7803c40243890713a893a14cf813a9`.
  These failures do not erase the qualified two-case baseline or qualify #293
  for merge on their own. Their cause remains unproved: PostgreSQL and Runtime build steps had
  not started, and the original SDK/native Docker launch clears inherited
  Docker context/API variables. Further diagnosis remains in the native owner;
  Runtime does not acquire a Docker wrapper or parse private reports.
  Keeper's diagnostic successor `9a73ce37217e67de8f9db7aea0a4e873e31ffe52`, tree
  `281accf432f4cfb20f396877daf718c939199cea`, adds only native-owner TEST
  observation after the existing cleanup attempt. Four strict TypeScript
  projects and all 15 boundary tests passed locally; its
  [joined run 48422459322/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48422459322/attempts/1)
  passed all five original native jobs and 104 distinct native cases, but its
  Runtime callee again failed owner relocation `t08`; the three PostgreSQL cases
  did not run. The original create capture observed 3,001 ms, joined its original
  CLI child, and retained a third separate unknown-create cleanup debt. The
  diagnostic's equality check rejected that valid elapsed-time overshoot before
  requesting any Docker events; `candidate_unavailable` is not an empty-events
  observation. Combined artifact `16343738562` has SHA-256
  `4f2ef6fbe498788361fb87ca3c3a5f533818b6bd788b5d240137c6ff835e6022`.
  The two-file correction `be596fc9d39ad992b05fadf18f412efc78e55a52`, tree
  `af9f7041eda0363aebf3b96afde137bfe1e80572`, accepts a safe-integer elapsed time
  at or beyond the unchanged 3,000 ms deadline and reports one of eight fixed
  selector stages. Its exact source passed independent review, strict TS7 and
  all four diagnostic boundary tests. Its one new original
  [joined run 48427318076/1](https://github.com/agent-teams-ai/custody-keeper/actions/runs/48427318076/attempts/1)
  passed all six jobs and 73 actual steps: 104 distinct native cases, four
  repeated owner relocation cases and all three real PostgreSQL/native cases,
  with zero skipped fault cases. Combined artifact `16347025267` has 119 verified
  members and SHA-256 `808ebf3ceddf55663c86d526f65fb9ab4d1969f454a331d09a5aa24f6ee2b5da`.
  The exact current image `sha256:505c824964524f44872d8e16d0b75735db26a6a00a98ea45e205bbbca7b49c3a`
  and archive SHA-256 `e30486d3f42b244370083de3b18ef352722a57546d6d6ad35c881f6f499ceeb1`
  were frozen before native load and Runtime acquisition. In the third case,
  all four actual PostgreSQL clients remained held through original native close
  at 5,691.59 ms, with zero Runtime Stop requests and an unaborted Runtime signal
  retaining 39.31 seconds. The native report records the original five-second
  deadline as the cause; the later Stop precedes pool release and does not cause
  the earlier exit. The three durable outcomes remain `reconcile_required`,
  with zero provider/workspace/snapshot/publication effects and no product
  closure receipt. Independent Runtime, native-owner and integration reviews
  verified the original source, image, physical cleanup and causal evidence.
  This success does not clear any of the three old unknown-create debts or prove
  their original cause. The bounded read-only diagnostic still changes no
  create/stop operation, budget, SDK or native payload. Runtime #293 merged as
  `f231c4df4950e46bcd716cc65f9e8bf8b65a9fe3`, preserving the reviewed tree
  `71941bf6e1573d2ec20c9597bd7bfdafad73a178` and parent
  `4207e99e8a61e3a590cbdbef7b234a6727f57c03`. Resulting-main
  [CI](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48429119843),
  [Node](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48429119983)
  and [Docs](https://github.com/agent-teams-ai/agent-runtime/actions/runs/48429120501)
  passed at that exact main source on their first attempts. CI executed all 24
  selected jobs successfully, including the full Foundation route, real
  PostgreSQL and macOS; the unselected `foundation/pr` route was skipped.
  Keeper stays Draft/unmerged, with production profile/admission and product
  joining open.
- **J:** the concrete missing receiver/receipt bindings and joined acceptance
  are now recorded in [Orchestrator Draft #172](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/172),
  head `ce18512249c1fa6bc12ee015fed14574117ebe86`, tree
  `be251b3c344cfb50dd2b74627ca5ca6a61413cc4`. The independently reviewed OD-043
  proposal preserves ADR-0121's six-field summary, one Linux Host and action-bound
  human activation. It retains the authenticated actor/subject relationship or
  delegation for reads and leaves provider/Target/presence/freshness inputs
  explicitly unfilled. It proposes one existing O3/O4 receipt owner with local
  MikroORM persistence, without another grant or lifecycle store. Final
  Docs/changed/fast checks passed; local full check failed at the explicit native
  PostgreSQL precondition after earlier mandatory/package/type checks passed.
  The exact-head [Architecture run 48366492554](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48366492554)
  passed all five jobs; [Documentation Protocol](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48366493186)
  and [Documentation](https://github.com/agent-teams-ai/agent-teams-orchestrator/actions/runs/48366492232)
  also passed. Actual package PostgreSQL tests ran. The unchanged trusted selector
  omitted installed Manifest, OD-043 native and eight-feature installed-growth
  suites as `complete-change-has-no-native-input`, bound to the exact one-file
  documentation change. This is qualified proposed documentation, not a new
  native campaign, implementation admission or actual product UI acceptance.
  The proposal remains Draft. Frontend #8 still
  needs the real management join and separate Browser/Desktop receiver evidence;
  the legacy shell and fixed-content TEST are reference evidence only.
- **A.1:** LMU #46 remains open. The current blind author trial still requires
  an independent developer who has not seen the example, agent reproduction or
  implementation plan. The retained artifact remains `humanTrial=false` and
  `handsOnTimeMeasured=false`; machine timings cannot satisfy the trial.

**Completed engineering/code path:** LMU #49/#51/#52 and factual owner-state
checkpoints passed resulting-main Native/Admission; Orchestrator #170 and #160
passed their exact/current-main qualification; EF #531 completed its original
release path and #523 completed source merge after all 35 exact-head CI jobs.
Generated EF #524 merged after its qualification, but publication failed as
recorded above. The #532 repair subsequently passed source and resulting-main
qualification; generated #533 merged after its own complete matrix, CodeQL and
exact release attestation. Its actual publication, public FMS archive/signature/
provenance verification and all 35 resulting-main CI jobs are complete.
Orchestrator #173's exact public-package adoption, frozen install, ordinary
source checks and original common 8/100/500 qualification are complete; it is
merged with the same reviewed tree. All 10 resulting-main jobs and the new
original common artifact passed on that exact source. The subsequent complete
local installed 1000-feature series and independent original-artifact review
also passed on that same clean main, with all original budgets unchanged.
Runtime #239 and #291 passed exact-head and resulting-main qualification;
#292 and #293 passed exact-head and resulting-main qualification.
Node-or-bun 0.3.0 publication, seven-call Keeper adoption,
exported development support and the exact native/PostgreSQL TEST join completed.

**Remaining end-to-end work includes implementation and qualification:**
production-native profile/admission and
the real J management integration
remain unfinished beyond the completed native/PostgreSQL development TEST. The separate
[Runtime C0–C3 capacity lane](https://github.com/agent-teams-ai/agent-runtime/blob/20e3802eac5432fae008d95c8adea16a86113038/docs/architecture/capacity-admission-delivery-plan.md)
and applicable product §9 seams remain in scope beyond the completed inventory.
The owner has explicitly deferred the H1/H2 production choice; the
[recorded recommendation](agent-handoff-qualification-plan.md#owner-steering-and-recommended-sequence--2026-12-09)
is H1 manual after-turn/fresh-target first and H2 through a separate qualified
model-step successor. Continue defined engineering without treating that
recommendation as accepted implementation admission. A.1 still needs the blind
independent human trial. Already-selected D7/ADR-0121 profiles do not need a
repeated generic permission request. Queued checks remain work in progress;
no outstanding part may be relabeled PASS or replaced by unrelated TEST evidence.

## 14. Contract-first live evolution foundation — 2026-12-14

### 14.1 Owner instruction, baseline and scope

The owner now explicitly requests the six missing foundation directions from
the 2026-12-14 review, with **contracts before implementation**, detailed
steps, multiple substantive reviews, practical author and operator UX, and
actual E2E/merge. Agents should already be able to design and start eligible
consumers against the reviewed contracts without waiting for every stronger
execution profile. This is a new coordinated assignment, not a claim that the
older LMU-only work is incomplete. The earlier LMU-only boundary still applies
to its historical receipts; the six lanes below may coordinate their actual
owners. Runtime/Custody Keeper implementation and new integration remain
paused until explicit owner “ГО”; H1/H2 production transfer is not silently
selected. No legacy application retrofit.

Verified baseline on 2026-12-14:

| Owner | Exact evidence | Consequence |
| --- | --- | --- |
| LMU | Published 0.5.0 from [52f3f7f3](https://github.com/agent-teams-ai/live-module-updates/commit/52f3f7f323575d3974137f156b23b34e5d63bfde), [main receipt](https://github.com/agent-teams-ai/live-module-updates/pull/80#issuecomment-7685403044), [npm release](https://github.com/agent-teams-ai/live-module-updates/actions/runs/49307751613) | Reuse root, Resources and selected native PostgreSQL/browser adapters. 387 runner tests, 13 checks, actual 0.4 -> 0.5 upgrade, registry readback and promotion passed. No new LMU API needed merely to start. |
| GM | [f2810bde](https://github.com/agent-teams-ai/get-modular/commit/f2810bdea9f98e6896313cfe105f8a5653654067), public Core/Assembly 0.8.0 and optional Resources, [CMS](https://github.com/agent-teams-ai/get-modular/blob/main/docs/architecture/common-assembly.md#consumer-module-standard) | Consume actual selected plans and typed factories. Static composition is already useful; no generic hot loader implied. Active #289–292 remain with their owners. |
| EF | [c581208a](https://github.com/agent-teams-ai/extension-foundation/commit/c581208a70f3983e15621591784f5ad637648ab0), [plugin delivery plan](https://github.com/agent-teams-ai/extension-foundation/blob/main/docs/architecture/plugin-delivery-plan.md), [#97 release](https://github.com/agent-teams-ai/extension-foundation/pull/97), [#108 portable browser join](https://github.com/agent-teams-ai/extension-foundation/issues/108), [#57 product lifecycle](https://github.com/agent-teams-ai/extension-foundation/issues/57) | Five qualified provisional libraries; public release, selected browser join and product Host remain distinct. |
| Orchestrator | [f57a851a](https://github.com/agent-teams-ai/agent-teams-orchestrator/commit/f57a851a59c4a0459401e0abbd5537963a687b8b), [#172 proposal](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/172), [#174 summary contract](https://github.com/agent-teams-ai/agent-teams-orchestrator/pull/174) | Use existing owning decisions and local receipts. No product production admission by this programme. |
| UI / product authority | [UI Foundation](https://github.com/agent-teams-ai/ui-foundation/blob/b33fc9ce6f3fb1b6702119235e8dbd22a300683f/README.md), [Frontend](https://github.com/agent-teams-ai/agent-teams-frontend/blob/f23dab7b0a7c08d19ba19afb3fe67c885c522e80/README.md), [Management](https://github.com/agent-teams-ai/agent-teams-management/blob/7781a3f75d1443be6612153c1204c529a7af6c41/README.md) | Neutral UI and product-specific authority/client-state ownership are distinct. Private UI experiments exist; production renderer and authority APIs are not yet admitted. |

The target is one reusable **trusted, cooperative, finite-work live application
foundation** that supports useful independently replaceable frontend and backend
capabilities, an explicit installation lifecycle, and agent-assisted delivery.
The later hostile-code, unbounded stream, multi-node, coordinated distributed
cutover, arbitrary schema migration and bootstrap-replacement profiles retain
their owner gates. Browser and Desktop are confirmed architectural targets;
actual unsupported profiles must refuse or declare their bounded fallback.

Use the existing [organization evolution-readiness guide](https://github.com/agent-teams-ai/.github/blob/main/docs/architecture/evolution-readiness.md),
[agent module reference](../architecture/agent-module-reference.md),
[headless/UI proposal](../architecture/headless-plugins-and-ui.md), the owning
ADRs and existing source. This section is the current cross-owner handoff, not
a second normative standard, independent status database, global service,
universal renderer, public SDK or accepted product SPI. Preserve each accepted
decision and package pin. An unresolved owner choice blocks only the dependent
contract or production claim. Test-only bounded implementations are permitted
where the existing owner profile permits them.

### 14.2 Contract-first gates and early consumption

| Gate | Deliverable before dependent work | Acceptance / what an agent may rely on |
| --- | --- | --- |
| C0: owner and profile | One compact declaration of capability, replacement unit, owners, public entries, permitted work/state/effects, exact cohort and failure boundary in the existing plan | Accepted current behavior may be designed against now; planned profiles are visibly not enabled. No extra manifest on a pure helper. |
| C1: semantic contract | Typed input/output/error and owned-value/lifetime semantics; one source owner and compatibility matrix | Ordinary static and live consumer use the same feature port. Compile actual public declarations and positive/negative consumer examples. |
| C2: identity and authority | Define immutable candidate facts, current head/basis, effect receiver, scope, authority, replay/retention and review binding | Existing LMU/GM/EF public primitives remain authoritative. Reject foreign, stale, mismatched and missing inputs before their prohibited effects. |
| C3: lifecycle and recovery | Original attempt facts, explicit install/open/activate, drain, cleanup debt, rollback and removal meaning; durable schema/retention profile | Original failure/unknown stays original; native reopen and actual release witnessed; no fake committed state from a status label. |
| C4: interaction and delivery | Stable author/user entry, preview/apply and diagnostics, UI state owner, build/verified artifact boundary | Agent can implement a compatible component without needing the eventual product UX. Actual preview, stale review, useful apply and retained user intent have tests. |
| C5: contract release | Owner-reviewed declaration/evidence, exact installed bytes, support profile and documented unsupported mode | Separate source merge, package publication, independent consumer qualification and product adoption. Only an owner-accepted revision and providing release may be called a stable supported SPI. |

A contract can reach C1–C4 before the implementation of the strongest target.
For the current trusted profile, consumers may already use the providing
LMU 0.5.0 and selected GM public contracts, pinning real versions and passing
their own acceptance. Public API and durable record changes require an
owning successor decision, actual independent compatibility evidence and
migration/refusal path; do not silently rewrite accepted contracts. A proposed
new inter-owner seam is a reviewable contract packet, not a fabricated stable
package. Compile an executable private consumer before extracting a common API.

Every lane maintains its owner contract first, then a useful reference,
negative controls, independent review, exact-head checks, normal merge and
resulting-main evidence. Do not start two agents on the same files or create
a PR for each individual test. Reuse current PRs and existing issue IDs. A
source or artifact review cites exact commits and actual observations;
unexecuted cases remain planned.

### 14.3 Shared semantic contracts: identities and boundaries

Do not force these into one envelope or put all fields on every call. Map
them at the boundary that actually consumes them.

| Fact | Sole semantic owner | Required rule |
| --- | --- | --- |
| Capability and contract revision | Feature / contract owner | Same meaning, input/output/failure/ownership, not merely structurally equal types. Consumers depend on the narrow port. |
| Module, implementation, bindings, plan digest | GM and the consumer's adopted composition profile | Inert, deterministic exact plan; plan digest is not executable identity. |
| Artifact, publisher, digest, release, target and signature | EF artifact/trust owner | Verify complete executable closure before evaluation; a manifest or signature never grants authority. |
| Effective configuration and state compatibility | Host / feature state owner | Immutable normalized config and declared state compatibility bind the exact candidate; config revision is not a data schema. |
| Installation, namespace and retained data | Product installation/state owner | One durable installation identity; create only on explicit installation, never when reopen fails. |
| Activation domain and generation | Host authority / LMU operation | One serving authority per domain; immutable candidate identity; old admitted work retains the exact owned closure. |
| Attempt and original result | Existing LMU operation plus canonical Host receipt owner | Exact original request and receipt; same payload replay only within selected retention. Unknown is not failure, and expiry is not permission to replay. |
| Head, basis, authorization and effect receipt | Canonical product/state owner and actual receiver | Compare expected head and current policy immediately before authoritative effect; stale callbacks do not recover old grants. |
| Scope, resource and original cleanup | Actual native owner / GM Resources | Acquire only after custody exists; release the exact owner after registered work settles; borrow without taking ownership. |
| Draft, interaction and observed view | UI / feature client-state owner | Preserve valid input and interaction state independently of replaceable presentation; stale result cannot overwrite current user intent. |
| Change request, review and consent | Existing product policy/approval owner | Review binds exact target, artifact, config, affected scope and observed basis; no agent self-grant, no second approval ledger. |

Use the [three existing LMU Host ports](../architecture/cooperative-operation-usage.md#the-three-host-ports)
and current root API: compatibility, preparation, authority; stable
invocation facade; original update handle, publication, adoption, cleanup.
No common feature base class, blanket registry lookup, global mutable
service bag, transport on every call or second update state machine.
Ordinary synchronous helpers remain direct calls. Wire/RPC contracts are
needed only at an actual independently executed boundary. A finite operation
can retain one exact generation, while an independent later operation may
observe the new one. If a business operation needs two dependent calls to
agree on a version, make them one coherent retained operation; do not infer a
multi-domain snapshot from two ordinary calls.

#### Lifecycle facts and failure policy

An installation exists independently of its serving generation. Retain
separate facts for admitted artifact, approved installation, current grants,
active head, preparation, publication, adoption, original operation and
retirement. A view can derive a clear status without hiding uncertainty.

| Operation | Required input and output | Rejecting / recovery case |
| --- | --- | --- |
| Inspect / discover | Inert manifest, exact target and claimed capabilities; report candidate and unmet requirements | No evaluation, native acquisition, grant or state mutation for discovery or preview. |
| Install / explicit create | Verified bytes, selected compatible profile, authority and unique installation | Tamper, unsupported revision, denied grant or duplicate installation refuses; partial acquired owner cleans up. |
| Enable / activate | Existing exact installation and current authorized candidate; prepare then publish; report useful adoption separately | Stale authorization, current schema conflict or readiness failure retains previous usable head where valid. |
| Update | Original request bound to expected head, basis, candidate and authorized target; return original operation handle | Exact retry joins original only; changed payload refuses; lost acknowledgement reconciles canonical receipt, never repeats effects. |
| Disable | Revoke fresh admission at actual receiver, retain allowed admitted work and separate cleanup | A Promise finishing, tab disappearing or signal request is not physical termination. |
| Rollback | Fresh authorized candidate from retained verified bytes, current schema/grants and fresh generation | Cannot resurrect old authority, old grant, attempt or undo settled business effects; incompatible data refuses. |
| Remove | Disable, settle applicable ownership and remove only selected installation; independent retain/export/delete policy | Unresolved native debt prevents claiming removed; borrowed/other product data survives. |
| Restart / recovery | Explicit openExisting with original installation descriptor, lock/profile and verified recovery artifact | Missing/incompatible record refuses, exact originals and current head reconstructed; no automatic reinitialization or fake success. |

Every operation has one owner of acceptance and one canonical state change.
UI displays “preparing”, “active but draining”, “unknown, reconcile” and
“cleanup debt” when those are the facts; no infinite spinner or automatic
retry of an unknown operation. Diagnostic contains stable reason, relevant
owner, field/identity when safe, whether prior generation still serves, and
one concrete remediation. No raw secrets, native command arguments or arbitrary
exception payloads in public UI. The existing LMU handle/outcome distinctions
are reused; these rows do not introduce a second public union.

### 14.4 Lane E — EF and portable browser integration (P0)

Owner: EF [#97](https://github.com/agent-teams-ai/extension-foundation/pull/97)
and [#108](https://github.com/agent-teams-ai/extension-foundation/issues/108).
Use the existing contribution core, exact catalog/artifact planner, Node
verified artifact path, portable GM assembly and LMU browser authority. Recheck
the old EF private cohort against the published LMU 0.5.0 before selecting
the test pins; source-level availability alone is insufficient.

E0 contract: supported target, semantic capability revision and exact artifact
identity are separate; portable metadata remains inert; required contributions
must match, optional unsupported contributions are reported, not executed.
Use current native ESM/Wasm contracts as their own profiles. Browser first
supports trusted preloaded artifacts; this does not qualify a browser OCI
installer, arbitrary URL evaluation or third-party code sandbox.

E1 verify actual EF release PR, producer inputs, exact exports, strict declared
peer/consumer installation and normal release owner. Do not rebuild the old
qualified artifact or invent a new publisher. Merge/publish only through the
owning release route. Use exact pins, not latest, for all joined tests.

E2 adapt the existing portable document and EF contribution selector to one
actual GM provider. Compatibility is checked before native DOM/resource
acquisition. Use existing assembly/Resources and LMU browser create/openExisting;
no copied IDB authority, graph resolver, grants or loader.

E3 native browser A → B: capture exact selected artifact and config, hold
admitted A, fresh B serves, old receiver rejects disallowed effects, correct
original listener/resources release once. A competing page cannot serve the
same domain. A separate observer sees committed B without taking writer
authority. Close/reopen preserves receipt, head and selected policy; disabled
reopen does not prepare/evaluate. Native persistence grant is real or explicit
best-effort mode with truthful limits. Reuse actual IndexedDB/Web Locks.

E4 negative controls: wrong contribution revision, malformed payload, missing
provider, artifact mismatch, denied grant, stale basis, failed preparation,
unknown native commit, duplicate acquisition, cleanup debt, old-reader
incompatibility. Assert useful A and unrelated borrowed data remain intact
where applicable. Existing #108 acceptance remains authoritative; do not
duplicate it in another PR. Native target jobs, independent installed lock
and actual package evidence required.

E5 record precise supported browser/runtime targets and public API boundaries.
Deliver complete selected profile; additional installation transport or security
profile gets its own decision, not an implicit browser guarantee.

Estimated 800–2,000 production/integration, 900–1,800 TEST LOC after reuse,
complexity 5/10, reliability target 9/10, confidence 7/10.

### 14.5 Lane H — complete Host component lifecycle (P0)

Owners: existing EF [#57](https://github.com/agent-teams-ai/extension-foundation/issues/57),
product owner and applicable Management/Orchestrator/Frontend decisions.
Use the existing signed lifecycle and PostgreSQL/native Desktop reference,
not a new package called PluginManager. The foundation fixture owns its
disposable test authority. Actual production installation/grants remain with
the product's accepted owner; the Management repository is still architecture
definition. Do not migrate authorization or schema ahead of that decision.

H0 contracts: installation identity, actual target and scope, grant receipt
and current receiver authority, requested operation and idempotency,
installed artifact/config and generation, visible lifecycle facts. Keep
technical trust, admission, business authorization, data custody and physical
execution separate. Reuse LMU native record for activation facts; one Host
receipt links original installation action to original update, not a second
copy of LMU history. Choose a bounded single-host, one-tenant TEST first.
For external installed contributions distinguish reusable artifact versus a
particular installation and separately owned canonical state.

H1 use current signed test author and inspected artifact to exercise inert
inspection → explicit consent → install → enable → useful invocation. Exercise
required/optional contributions independently: tool and skill (ordinary
typed request), UI (selected presentation), finite worker (registered work),
private state (owner-declared namespace), plus one unrelated consumer-defined
capability with no neutral-core edit. Reuse signed path and one semantic
reference application; no taxonomy engine.

H2 update A → B, old invocation/worker custody, current receiver denial,
fresh useful B and exact original receipt. Separate the installation's
artifact selection from native readiness. A denied update must not close A.

H3 same-operation retry after unknown ACK, exact original lookup, crash between
durable intent/commit/readback, restore exact installation on explicit reopen.
No hidden fallback to create. Keep process termination and effect receipts
independent.

H4 disable, drain, useful rollback as fresh generation, then remove; preserve
separately authorized retained/exported private state and borrowed canonical
state. Demonstrate real native cleanup failure and explicit recovery, not
only a returned complete flag.

H5 connect the management surface to real owner ports (no production API
claim in the TEST). UI and agent can both see preview, actionable diagnostics,
current/old generations, unknown, debt and exact last useful state. Use
existing owner-specific decisions including Orchestrator OD-043 and Frontend
#8 for later adoption. Do not gate unrelated fixture work on product delivery.

Acceptance: one real signed artifact journey and independently authored
contract through actual installed libraries, all selected lifecycle operations,
current authorization/tenant negative controls, native restart/cleanup and
useful behavior. Later production durable grant/catalog owner, keys,
isolation and multi-tenant admission remain explicit gates.

Estimated 1,200–2,800 production/integration, 1,400–3,000 TEST LOC,
complexity 6/10, reliability target 9/10, confidence 6/10 pending owning
installation contract selections.

### 14.6 Lane G — granular component replacement (P0)

Owners: GM for composition semantics; LMU for one domain operation; consumer
Host for grouping, actual resource owners and apply authorization. Reuse
[cohort-preview.ts](../../tests/qualification/composed-document/hosts/cohort-preview.ts)
and [runtime-host.ts](../../tests/qualification/composed-document/hosts/runtime-host.ts)
as the existing TEST impact oracle. It already includes old/new plan bindings,
scoped occurrences, artifact/state changes, reverse dependencies, owner units,
retained generations and refusal of a promised atomic change across independent
domains. Borrower completeness covers only the supplied active and retained
owners: the oracle cannot discover a borrower omitted from both plans and census.
Cross-domain replacement requires the actual external owner census and its
corresponding plans; an absent census must refuse. Do not write another graph compiler, promote this private fixture as public
API or require incremental compiler internals. Existing 256-processor
connected graph and independent domain results are different evidence.

G0 contract: define a replacement unit by a cohesive capability and its
native/canonical owners, not by folder, class, file or a mandatory one-to-one
module/runtime mapping. A stable parent/transport/presentation facade depends
on an explicit child port; the child can be a small independently selected
unit. Mark construction-bound references versus stable compatible invocation
facades in the actual owner design. Only a documented compatible stable facade
permits a consumer instance to survive a provider change. Do not split an
operation that requires one coherent closure.

G1 compute the impact conservatively over actual old/new public GM plans,
changed bindings/contract/implementation/bytes/config, root changes,
reverse dependencies and unsplittable owner units. Require complete current
borrower census including retained work and other domains. Incomplete facts,
cross-domain atomic requirement, incompatible state or unknown custody refuse
or explicitly select an existing coherent whole-domain replacement. A
proposal must name changed, affected, retained, reused/borrowed and excluded
units and explain why each is safe; never equate unchanged plan digest with
unchanged executable.

G2 first executable increment in the existing composed-document campaign:
construct a stable outer GM parent once, inject one independently replaceable
child through the existing narrow invocation facade, retain a distinct stable
sibling/draft owner. Use actual independently wired Node and Chromium
environments, existing LMU and real native resource probes. Hold old child
work, update child A → B via existing reviewed Configure/preview/apply, new
calls through the same parent use B, the held call finishes through A.
Assert the actual parent and sibling object identities and construction
counts stay unchanged, user draft/revision unchanged and old child native
resource closes exactly once after settlement. A rejected/stale proposal
preserves parent, sibling, state and current child. Close child without
destroying the unrelated owner until its own parent closes. No new production
entry, per-file reload or in-process module cache promise. The actual plan
scope is one existing child activation domain inside a stable parent, not
arbitrary incremental replacement inside an already unsplittable domain.

G3 add a second independently constructed capability that truly depends on
the first and requires cohort consistency. Use the existing impact oracle
to distinguish safe stable-facade consumer from a captured generation
dependency. If changing a provider forces rebuilding two children, admit
one coherent owner group; do not coordinate independent commits and call
them atomic. Reject incomplete borrower/retained census and stale reviewed
plan; useful siblings survive. Test actual nontrivial graph only after G2
proves the smaller seam. Extract a common impact helper only if two actual
independent consumers require identical semantics and owner approves the
surface.

G4 qualify capacity and repeated update: bounded retained owners, work,
preparation and evaluation count/bytes, 100/500 independent domains vs
connected graph, no arbitrary Node ESM unloading. Measure actual acquisition,
cutover, useful B and cleanup latency, unchanged instance counts, memory
and resource plateau against same workload before/after. Use explicit budget
and controlled realm rollover when necessary. Do not claim p99 or limitless
operation without measured target profile.

Acceptance: one parent with two meaningful independent components, exact
affected set, stable parent/sibling state/identity, held A and useful B,
refusals and exact native teardown, same behavior in Node/Chromium, no
unintended re-evaluation. Later shared owner/cross-domain work requires
additional owner evidence. Initial G2 estimate 0 production and 100–250
TEST LOC. Full lane 700–1,800 production/integration only if actual missing
seams emerge, 800–1,800 TEST LOC, complexity 6/10, reliability target 9/10,
confidence 7/10.

### 14.7 Lane U — live UI with retained interaction state (P0)

Owners: UI Foundation owns neutral reusable interaction primitives, Frontend
owns renderer/product UX and client state; Host owns update permission; LMU
owns selected live operation. See [Frontend #8](https://github.com/agent-teams-ai/agent-teams-frontend/issues/8)
and [headless/UI](../architecture/headless-plugins-and-ui.md). Do not choose
React, a universal DSL, state library or native renderer merely because a
fixture or old product uses it. Current renderer decision remains owner-owned.

U0 contract first: semantic view/interaction identity and revision, required
actions and inputs, useful outcomes and denied states; Host-owned state
(draft, selection, scroll, focus, pending intent) with an explicit policy for
retained/converted/discardable fields. UI-local ephemeral state may be
reset only if the contract permits it. Stable shell and state owner outlive
presentation generation. Use a native action identity with current receiver
authorization; never let a DOM handle or plugin visibility act as a grant.
Separate display revision from business/schema revision.

U1 extend the existing actual DOM reference: keep a text draft, selection and
stable shell; update one compatible presented child, rebind its supported
actions, preserve another active region and user edits. Use an actual
keyboard/input/selection/focus sequence and owned listener/resource witness.
Demonstrate old result is ignored or explicitly surfaced according to the
current intent policy; do not silently submit a different action.

U2 select the first renderer-specific TEST adapter under Frontend/UI
owner choice. Reuse existing library primitives and actual renderer
composition; only replace the affected subtree, not the app root. Keep
draft outside remounted generation through an explicit typed store/port,
preserve focus/selection if supported and explain otherwise. Test actual
unmount/finalization, pending async action, stale event, wrong capability
revision, failed preparation, unknown result, disable and rollback.
A full-page reload is not a passing live-UI result.

U3 qualify supported presentation variants separately: Host-rendered
semantic control first; optional custom trusted view when needed. Independently
wired browser and Desktop hosts consume same supported behavior and target
appropriate presentation. No arbitrary HTML/JS evaluation, universal schema,
custom renderer or arbitrary DOM access for untrusted code. Accessibility:
named controls, keyboard navigation, focus restoration, errors and announced
status; record unsupported controls and preserve previous usable view.
Test interaction, not screenshot equality alone.

U4 actual user UX: “preview changes”, useful before/after sample, exact
affected regions and state policy, approval/decline, progress with real
facts, rollback/actionable failure, no loss of draft. Default safe path is
single compatible component, do not force user to understand every native
state. Advanced details show immutable revision/receipt and unsupported
profile. Preserve no dependency from neutral UI into product backend.

Estimated 900–2,000 integration, 1,000–2,200 TEST LOC after selected renderer
reuse, complexity 6/10, reliability target 9/10, confidence 6/10. Actual
product renderer adoption and hostile UI profiles separately owned.

### 14.8 Lane A — agent-assisted change delivery (P0)

Owner: existing product authoring/approval/execution contracts; EF artifact,
GM composition, Host authority and LMU remain mechanism owners. Use the
existing [Configure authoring reference](../../tests/qualification/composed-document/README.md#configure-authoring-in-an-already-running-host),
its checked draft/preview/apply and source identity, then extend through
actual built artifacts rather than create a parallel authoring engine.
No new Agent Runtime or Keeper implementation while paused. First TEST uses
one real finite build/verification adapter, not a fake LLM or unreviewed
autonomous production execution. Ordinary source edits do not change serving
code by themselves.

A0 contract: immutable requested target and intent, source/draft revision,
selected profile and owning boundary, exact base code and artifact identities,
candidate/normalized config and proposed impact, validation evidence,
current permission/basis, review/consent identity and original operation
handle. Each is a separate owner fact; do not invent a universal JSON
workflow envelope. Reuse exact plan/manifest/operation contracts. Bind review
to the actual bytes and target; any material change requires recheck.
An agent may prepare a draft but cannot grant itself execution permission.

A1 choose bounded author task: “change document formatting and displayed
toolbar label while the document is open.” First implement useful backend
change and one separate presentation change through their existing ports.
Use the existing agent-facing entry route, branch/patch and real strict
typecheck/test/build in isolated workspace. Keep allowed files and commands,
finite time/size limits, no production secrets/credentials in author
environment. Build outputs are immutable; no unverified source import on
production request path. Reuse node-or-bun for new finite commands where
applicable, existing native exceptions at their owner.

A2 verify captured artifact with EF, resolve actual GM plan and impact,
check candidate against current contracts/schema and state owner, and
produce an actionable preview with useful sample, affected scope,
preserved state and fallback. Failure or declined approval leaves A
available and retains editable draft. Review exact bytes/basis; no
stale approval after concurrent edit/grant/head change.

A3 authorized apply invokes actual Host lifecycle and original LMU operation.
Observe fresh B while admitted A completes, unaffected components keep
serving, client draft remains. Retain status/receipt for later reconciliation
rather than blind retries. If agent requests replacement of itself, return
accepted intent and let the existing separate executor own retirement;
never await own teardown. Actual Runtime handoff needs explicit future
owner authorization, not this TEST.

A4 rollback with fresh authorized generation against current state; refuse
wrong artifact/target, tamper, incompatible contract, unauthorized grant,
stale preview and unknown publication. Retain original draft and failed
result, show repair instructions. Restart reconstructs installed verified
candidate and receipt with existing native owner.

A5 prove full loop using real isolated source edit → compiler/build →
verified installed artifact → authorized live activation → actual user
behavior → restore/close. First agent automation can be a deterministic
author action; do not label it autonomous model quality or human usability.
Later actual agent entry uses these contracts with explicit authorization and
retains audit. Two independent author-context runs; actual human trial
[#46](https://github.com/agent-teams-ai/live-module-updates/issues/46) stays
separate.

Estimated 1,200–2,800 integration, 1,200–2,500 TEST LOC; complexity 7/10,
reliability target 9/10, confidence 6/10. No new generic coding agent,
workflow engine, IDE, approval service or source build platform.

### 14.9 Lane Q — independent consumers and integration qualification (P0)

Owner: shared foundation coordination at the existing LMU/EF references,
with each actual consumer retaining its own profile. Qualify the foundation
before real products. At least two independently wired Host implementations
with different actual native authority/state/resource paths; not two
configurations of one adapter. Reuse existing independent Node/Chromium
environments, durable PostgreSQL and browser/Electron references where their
claimed native profile applies. Additional renderer and actual product
admission have separate gates.

Q0 pin exact releases and package lock for the actual cohort, compile public
declaration closure on selected TS7.0.2+ and supported Node, no producer
source alias, mandatory optional-peer leakage or private fixture import.
Capture immutable source, artifact digest/SRI, actual compiler/runtime,
lock, platform and actual run. Test a fresh author route with useful
outcome and actionable refusal.

Q1 establish independent baseline: useful A, one held operation, unrelated
sibling and native owner, state/draft/selection, current grants.
Apply selected changed child; verify real useful B while A held, exact old
and new output, unaffected sibling/state/native identity and exact release.
Negative controls are handwritten independently of algorithm under test.

Q2 joined lifecycle: invalid artifact/revision/target before acquisition,
rejected grant/basis, failed readiness, lost ACK, old receiver denied, disable,
rollback, remove and restart; actual native debt recovery and borrowed data
survival. Observe physical resource/DOM/SQL state separately from API report.
Each stronger profile needs its actual native experiment, not a copied row.

Q3 performance and practicality: record cold installation/build time
separately from ready-to-publish and publication-to-useful B, p50/p95 of
a declared repeat workload, unaffected construction count, retained
generations/resources and cleanup time. Compare same workload static,
whole-domain and selected component replacement. No hard universal latency
promise; establish candidate budget from observed real baseline and agree
before broadening profile. Fail the specific bounded workload if its declared
budget or useful invariant fails; do not inflate timeout to hide defect.

Q4 independent reuse: one author supplies a new narrow capability contract
without editing neutral cores; ordinary static consumer and live consumer
compile/use the same semantics. Change only consumer A's exact pin and
prove B's lock and behavior unchanged. No product migration or additional
shared SDK until genuine repeated friction is measured. Human author
time-to-first-plugin and broad scale qualification remain measured separately.

Q5 source review, public API/contract compatibility, architecture and
quality gates, exact installed artifact E2E, original native evidence,
normal merge and resulting-main qualification. Publication only through
existing trusted owner route; readback and installed consumers separate.
Never add counts of nested reports to runner totals, turn skipped/queued
into PASS, borrow old-head evidence after changed input or bypass gate.

Estimated 400–1,200 integration, 800–1,800 TEST LOC, complexity 5/10,
reliability target 9/10, confidence 7/10. Reuse existing campaigns, not
another testing or reporting framework.

### 14.10 Execution order, dependencies and ownership handoffs

| Packet | Entry / concrete exit | Can progress independently |
| --- | --- | --- |
| K0 | This contract-first packet, owner/identity/failure matrix and author navigation; existing C0–C5 support evidence separated from proposals | Existing EF release and browser work, G2 reference, UI contract discussion |
| K1 | EF E0–E5 / #97 and #108: published verified cohort and selected native portable join | G2 and U0/U1; no dependency on broad product Host |
| K2 | G0–G2 stable-parent child update, actual native identity preservation and refusal | E1, H0, U0 |
| K3 | H0–H4 finite trusted installed lifecycle with current actual owner; explicit recovery | U1/U2 within selected private profile, A0/A1 |
| K4 | G3/G4 and U1–U3: affected cohort, actual view continuity and independent resource/state owners | A0/A1 and Q0/Q1 |
| K5 | A1–A5 real artifact-backed agent-assisted apply, using K1–K4 as applicable | Q2–Q4 |
| K6 | Q0–Q5 independent exact-artifact joined behavior, review, merge, main and public support record | Later real product owners select qualified subset |

Use one existing owner PR per cohesive increment; no cross-owner branch
fan-out merely to record a plan. Before beginning a lane, fetch current
main/PR/issue, compare actual edited paths and check ongoing automation/agent
ownership. Do not change the same source as another writer. A handoff
records source, exact changed paths, contract authority, known defects,
dependencies, remaining acceptance and one next action. Waiting on CI,
publication or approval never blocks independent authorized work. Do not
poll or rerun repeatedly.

The six estimates above are residual engineering estimates, not LOC quotas:
about 5,200–12,600 production/integration and 6,100–13,100 TEST LOC before
deduplicating shared fixtures; uncertainty about product/SPI and renderer
decisions is material. The earlier 6,500–14,000 estimate was before finding
the existing private impact oracle and Configure/native reference. Count shared
Host/fixture work once, revise from actual measured gaps after K2, no code
solely to reach an estimate. Prefer 0 production LOC where the providing API
already expresses the behavior. Overall complexity 7/10, target reliability
9/10 within the selected envelope, estimate confidence 6/10. No claim of
universal production readiness follows from the estimate.

### 14.11 Review checklist and stop conditions

Perform separate review passes, preserving concrete findings and corrections
in the owning PR/plan, not ceremonial votes.

1. Contract and ownership: compare actual public APIs, accepted ADRs and
   immutable identities. Remove duplicate authority, graph, grant or lifecycle
   responsibility; do not turn proposed SPI into accepted.
2. Compatibility and granularity: distinguish stable facade vs captured
   dependency, state schema vs code revision, changed artifacts with same
   plan, exact borrower census and cross-domain refusal. Whole-domain
   fallback is honest; do not implement arbitrary fine-grained reload.
3. Lifecycle and recovery: old work, real receiver fences, unknown/receipt,
   actual owner disposal, restart, rollback/retained state, finite limits.
   A new call, publication and useful adoption are separate facts.
4. UX and agent authoring: clear contract selection and small example, exact
   before/after preview, user draft, accessible interaction, no dangerous
   automatic retry or hidden permission. Remove needless configuration and
   package ceremony.
5. Architecture and quality: Clean Architecture, SOLID, DRY, actual FMS/CMS,
   strict public declarations and owner-qualified peers, no new runtime
   dependency, no unused generic interface, preserve normal checks.
6. E2E truth: real installed bytes, exact inputs and independent negative
   controls; no fake human result, source-only native proof or publication
   inferred from a merged plan. Review final SHA and resulting main.

A lane ends at useful positive and rejecting acceptance for its selected
contract with reviewed implementation and delivery; do not add a new profile
or more test variants just to make the programme look bigger. The full
foundation checkpoint ends only when the six selected lanes have a usable
contract, actual implementation and independent joined evidence or an
explicitly owner-resolved unsupported mode. Broader “everything updates”
requires separate selected profiles for incompatible substrate replacement,
distributed coordination, hostile code, long-lived provider handoff and
migration. Do not promise these under the finite trusted profile.

### 14.12 Initial source review and implementation start

Contract pass found an existing inert impact oracle, Configure checked
preview/apply, whole-closure and independent-domain tests, actual native
durable recovery and signed Node lifecycle. Reuse them; no replacement graph
compiler, public generic SPI, duplicate registry, or new application runtime.
Ownership pass separates product grant/state policy, GM plans, EF artifacts,
LMU operation, UI interaction state and agent delivery; preserves paused
Runtime/Keeper and pending renderer/product decisions. DX pass establishes
early adoption of qualified public contracts and one agent entry route
instead of mandatory new SDK. Review exposes the specific first missing
G2 discriminator: an unchanged stable parent with an independently replaceable
child and retained sibling ownership, not another test of two isolated
whole-document domains. The next implementation commit must exercise that
seam through installed libraries and both existing native environments.

This records initial source/plan review and its scope corrections, not
executed new E2E. Remaining reviews use actual implementation and receipts.

### 14.13 G2 first implementation and exact contract review

The first implementation uses the actual providing 0.5.0/GM 0.8.0 public
declarations, not a new common SDK. The installed composed fixture gains
one stable parent with a native draft sibling and borrowed child invocation.
The three-selection/two-binding GM plan is constructed once. Both child and
draft remain owner-defined capabilities; the parent's input is keyed by
the provided semantic contract identity, not by the child module ID.
A local declaration probe on the actual extracted published/qualified
archives identified and corrected that distinction. TypeScript 5.8.3
compiled the outer composition probe, but local Node 22.16.0 lacks
`Promise.try` required by the selected Resources package, so no local
native runtime success is claimed. The supported Node24/26 hosted native
matrix and installed actual Chromium remain mandatory.

The scenario uses existing Configure check/preview/apply, not a second
authoring or lifecycle implementation. Stale approval, held old call,
fresh useful child, unchanged parent and draft construction counts,
distinct actual native owner, child-only close and final parent release
are independently checked. Source plan and implementation are separate
commits in the same Draft PR. The exact new case is added to the existing
native census; all previous cases and quality gates remain. The new
fixture is not a proof of arbitrary splitting of an already coherent
generation, multi-domain atomic replacement, actual UI remount, or a
stable public SDK. Stronger work remains in G3/G4 and U/H/A/E/Q.

### 14.14 Independent review correction

CodeRabbit's material observation on the initial contract packet is valid:
the bounded preview oracle compares supplied plans and supplied borrower
facts, not the whole application's hidden inventory. The contract above
now requires the real external census and refuses incomplete authority
facts. G2 uses a stable borrowed invocation facade, not a captured
generation dependency; no global borrower completeness is claimed.
Agent navigation now identifies the current plan, exact providing release
and a small typed consumer port rather than suggesting a new public SDK.

The implementation review also preserves the original scenario failure if
joining a held invocation itself rejects. It keeps the held work joined
without replacing the primary cause. Source-review correction only; the
fresh native installed campaigns are the execution gate.


### 14.15 G3 — actual dependent closure and stable outer owner (successor candidate)

The G2 native receipt is tied to #81 at `97aeba15`. Do not rewrite that
green head merely to strengthen the witness. This successor extends the
same maintained case after its normal acceptance; no new coordinator,
graph compiler, public impact API, or per-file reload.

- **C0/C1 boundary:** reuse the actual composed child closure and its
  independently declared Format → Export → Summary dependencies. The
  parent consumes the stable Invocation capability and owns its separate
  draft. The parent is not a borrower of an inner generation. The actual
  captured dependent capability belongs to the same coherent child owner.
- **C2 impact:** combine the actual admitted and candidate GM plans with
  the actual outer GM plan. The borrowed canonical document and stable
  outer invocation facade have distinct owner units and an explicit
  census. Omitting the known outer borrower must refuse; a complete
  supplied census is not proof of undiscovered global borrowers.
  Change exactly Format; reverse dependencies are Format, Export and
  Summary; expand to the generation-owned Document and Delivery. Exclude
  the borrowed canonical state and stable shell/draft/facade. Compare
  the reviewed Host affected set to this combined TEST oracle.
- **C3/C4 useful behavior:** hold an A view and an A nested Summary through
  the same stable parent. The fresh B returns the new configured text
  while both A roots remain owned. Resume both: original view returns its
  original result; the nested Summary actually invokes the captured A
  formatter/export chain, then the stale effect is refused by the receiver.
  Require handwritten exact A output, exact A/B evaluation counts, two
  actual publication deliveries, retained draft/parent/sibling identities,
  and the same exact native release and parent shutdown guarantees as G2.
  Join both original promises even on error; retain primary cause.
- **C5 acceptance:** actual installed Node24/26 and Chromium reports with
  the existing exact case census and all negative controls. Retain the
  combined plan, expected scope, omission refusal, captured trace and
  physical retirement. Do not equate source review with native execution
  or claim a product-level cross-domain atomic protocol.

G4 reuse: the existing domain-scale workload already measures 100/500
independent authorities and native descriptors, and coherent graph
qualification separately measures 259 entries/513 edges. Do not recreate
either workload or use these results to promise unrestricted replacement.
The remaining measurement gap is a like-for-like static vs whole-domain vs
selected-component benchmark for a declared practical profile; select and
measure a concrete comparison before inventing universal latency budgets.

Estimate for this G3 increment: 0 production LOC, about 100 fixture lines
and 40 plan lines. Complexity 5/10, target reliability 9/10 for the
selected trusted finite profile, confidence 7/10 before native evidence.
Source passes: exact providing APIs and graph/owner facts; then original
work and cleanup, census completeness, fixture limits and no repeated G2
implementation. No product renderer, Runtime/Keeper, package or policy change.


### 14.16 G4/Q3 — comparable bounded graph workload (integration candidate)

Use the same installed three-selection outer GM parent/draft and authored
Document → Format → Export → Summary closure with actual native state and
resources. Compare three distinct, explicitly named profiles:

- Static: direct GM construction with the final marked provider, without LMU
  runtime, then the same useful summary workload and original resource close.
- Whole-root: ordinary plain static graph; close its original entire child and
  parent/draft owners, reconstruct the marked graph in a new finite native
  domain and explicitly restore the captured draft. This is same-process
  quiescent reconstruction, not an atomic live replacement or restart-safe
  storage migration. Construction counts include both real roots.
- Selected-child: ordinary actual LMU Host, same outer GM parent and draft;
  original preview and apply to marked B. Observe first publication, useful B,
  actual A drain and one original release; parent/draft remain the same.

Five fresh samples per profile, rotate order, 16 actual useful summaries per
sample. Report raw durations and nearest-rank p50/p95, separate construction,
review, apply-to-publication, publication-to-useful, post-useful wait for
original drain, and physical cleanup. The
whole-root interruption includes close/rebuild/restore/first useful output.
The post-useful wait is not total predecessor retirement latency: a quiescent
predecessor may already have drained. The static profile has no update or
publication latency. The actual `fixture-timing.json` records producer build
and staging (including producer intermediate installs), the isolated cold
consumer install, and installed compile/quality time separately. Do not
confuse those setup costs with the already-installed runtime operations.
Every summary must deliver the handwritten exact bytes through its actual
receiver, the draft must remain correct, native acquisitions and owner counts
must match the selected profile, and final physical resources close exactly.
The existing timeout is unchanged, no universal SLA inferred from five
samples or a synthetic graph. Retain separate actual Node and Chromium
measurements; do not merge their distributions or count them as independent
product integrations.

No new production API, registry, graph resolver, benchmark framework or
runtime option. Static comparison's narrow test adapter supplies only the
summary call to the existing outer slot, never a fake LMU receipt. Existing
G2/G3 overlapping in-flight and Q scale workloads remain separate proofs.
After one integrated exact-head run, use the observed distribution to select
any later performance target; no speculative latency threshold.


### 14.17 Integration checkpoint — one follow-through PR

The normal #81 squash merge was accepted as `d9c9253c` after exact
`97aeba15` checks and source review. GitHub's live ruleset returned effective
owner approval exception `always` for the authenticated owner; identity and
native-quality rulesets remained non-bypassable. Read back the exact merge
and tree equality; resulting-main native qualification remains separate.

Consolidate the existing #82/#83/#84 follow-ups into the G3 successor #85,
retarget it onto actual main, and preserve the original source-bound
receipts. Source overlaps in composed census/README and PostgreSQL runner
were disjoint; preserve both author/rollback census and actual UI byte
check. No second implementation, new production dependency or relaxed gate.
The older separate native reports are useful diagnostic witnesses, not
qualification of the combined source. Close the superseded PRs only after
actual integrated acceptance and resulting-main evidence.

Existing exact independent witnesses: [U4 on #82](https://github.com/agent-teams-ai/live-module-updates/pull/82),
[A5 on #83](https://github.com/agent-teams-ai/live-module-updates/pull/83),
[H4/A4 on #84](https://github.com/agent-teams-ai/live-module-updates/pull/84),
[G3 on #85](https://github.com/agent-teams-ai/live-module-updates/pull/85).
EF [#109](https://github.com/agent-teams-ai/extension-foundation/pull/109)
and [#108](https://github.com/agent-teams-ai/extension-foundation/issues/108)
retain their separate contract/release/browser ownership; current frontend
renderer decision and product adoption remain outside this TEST integration.


### 14.18 Q4 — independent ordinary archive selections

Use the original and changed author packages from the joined A5 journey.
Two clean ordinary consumers install the original package independently,
with closed lock graphs and strict installed declaration compilation. Only
consumer A is repinned to the edited immutable archive; B is compiled and
executed again without reinstall or lock mutation. Assert B's manifest,
lock bytes, source, installed declarations/implementation and actual output
are unchanged. A must retain the same public declaration and unchanged
consumer source, receive the exact new compiled implementation and useful
uppercase result. Match A's emit to the signed executable prefix used by
the real Desktop Host. These are ordinary file-archive TEST selections;
no global dependency update, package publication or supported product
migration is implied. Retain actual before/after locks and package/source
identities in the existing author evidence packet. Require native TS7.0.2
and Node24/26; a local older-toolchain preflight is not that acceptance.


### 14.19 H4/U4 — reviewed rollback using the native management view

Reuse the existing durable PostgreSQL rollback row and its actual sandboxed
Desktop management consumer. No new authority, renderer framework, runtime
or rollback API. The separate installation owner prepares C from verified
A bytes; the existing UI can review an installed selection, not invent an
installation. In the reopened B Host, selecting spent A must refuse without
intent or acquisition and show actionable fresh-selection guidance. C's
review shows the actual matching digest as a display fact; a fresh current
review/authority, not the prior grant or bytes, permits activation. Keep the
same real useful C result, held B outcome and exact native retirement, then
read the canonical original receipt through the UI. Reopen the Host and
actual Desktop, verify the same receipt, retained local draft and canonical
user bytes. The UI receipt hash is computed from the original SQL record,
not a separately serialized response projection. Retain the existing
backend disabled, stale basis and exact replay oracles. This is the
selected private native reference; the real product renderer and installation
management remain their owners' decisions.

### 14.20 Q5 — exact native case census at the archive boundary

The original native client producers check their handwritten case names, but
the downloaded-archive verifier at the accepted `b0aa949b` baseline accepts
one arbitrary passing row with `complete: true`. The published test fixture
even uses an unnamed singleton row. A success marker is not an independent
census of executed cases. Correct this existing qualification boundary before
claiming final client readiness.

- **Contract:** the five selected clients continue to supply the same exact
  source, runtime, compiler, root lock, archive bytes and single run attempt.
  Each portable browser profile must contain exactly the existing 24 named
  scenarios; each Electron profile exactly its existing eight. Ordering is
  not semantic. No absent, duplicate, foreign, failed or unnamed case can
  satisfy a complete report.
- **Implementation:** move the existing handwritten native producer censuses
  to one dependency-free TEST tooling module. The actual browser/Electron
  producers and existing archive verifier read those names; the execution
  paths do not generate the expected list. Keep the precise existing
  development dependency edge, native runners, release selection and original
  archived bytes. No package, production API, CI retry rule or release bypass.
- **Review and qualification:** reproduce the previous false acceptance; add
  positive exact reports and negative truncation, same-length substitution,
  duplicate, extra and cross-profile rows. Recheck exact-head installed native
  campaigns and resulting-main; the previous successful platform artifacts
  remain historical observations, not qualification of the new head.
  A cancelled ARM64 runner still requires a real complete native campaign.

Estimated zero production LOC, approximately 35 moved census lines and
30–50 changed tooling/test LOC. Complexity 3/10, reliability target 9/10,
confidence 8/10 pending supported hosted qualification.
