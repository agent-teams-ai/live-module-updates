# Agent-initiated replacement and provider continuation — qualification plan

Status: bounded H1/H2 implementation follow-through, 2026-11-30.
Parent: [competitive extension implementation plan](competitive-extension-implementation-plan.md),
sections 7, 8 and 13.3–13.4 (the section 13 successor is in
[LMU #26](https://github.com/agent-teams-ai/live-module-updates/pull/26)).
This document refines the next owner seams, not a second Run engine or public
provider contract. It incorporates the source inventory in
[#26's H1/H2 checkpoint](https://github.com/agent-teams-ai/live-module-updates/pull/26#issuecomment-7286573927).
The existing owner decisions and admission gates remain authoritative.

## 1. Separate the three useful guarantees

| Slice | Meaning | Explicitly excluded |
| --- | --- | --- |
| H1.0 | An admitted module can initiate a compatible update without waiting for its own retirement. Original A work and B's publication receipt remain distinct. | Provider tool execution, product management authority, semantic continuation. |
| H1 | Agent asks an authorized Host to update; the current technical turn reaches its actual supported terminal boundary; an authorized successor input continues the same logical conversation. | In-turn provider migration, retry of uncertain calls, implicit privilege expansion. |
| H2 | One product turn continues across explicit application-owned model/tool steps, with original tool offer and outcomes fixed until settlement. | Migration of opaque CLI/SDK stacks, arbitrary live server-side tool replacement, exactly-once provider billing. |

For H1.0, extend the existing packed operation cases and independent Node
FD/Chromium DOM Hosts. No production source or dependency changes. For H1/H2,
reuse the actual Runtime/Orchestrator management and execution owners; do not
derive their business authority from the H1.0 proof.

## 2. Exact owner inventory

Runtime inspected at [be8a55df](https://github.com/agent-teams-ai/agent-runtime/tree/be8a55df3f5cf177a08fe7e2c5492c957872cbaf);
Orchestrator inspected at [88e3d608](https://github.com/agent-teams-ai/agent-teams-orchestrator/tree/88e3d6081055b3d16b0369197729adab2fa2867d).

| Fact | Actual owner and evidence | Missing join |
| --- | --- | --- |
| Technical interactive session | Runtime [ADR-0091](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/docs/decisions/0091-interactive-agent-session-synthetic-vertical-slice.md), [public API](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/contracts/interactive-session.ts) | Existing open/read/submit/reply/interrupt/close/restore; not a product Run or plugin manager. |
| Scheduling and settlement | [Interactive feature factory](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/composition/interactive-session-factory.ts) and [owner](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/application/use-cases/interactive-session-owner.ts) | Trusted Host dispatch/pumpOutput/recover/checkpoint/cleanup, durable CAS and exact command/input/operation identities. Need actual plugin handoff and current admission, not a second scheduler. |
| Provider continuation | [Provider SPI](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/packages/contexts/agent-execution/src/features/interactive-agent-session/application/ports/outbound/interactive-provider-driver.ts), [Claude experiment](https://github.com/agent-teams-ai/agent-runtime/blob/be8a55df3f5cf177a08fe7e2c5492c957872cbaf/experiments/interactive-provider-contract/README.md), [#239](https://github.com/agent-teams-ai/agent-runtime/pull/239) | The experiment is synthetic/localhost SDK evidence; actual adopted provider package/Host/credential and native settlement need independent qualification. #239 is not merged at this observation. |
| Provider/native authority | Runtime [#180](https://github.com/agent-teams-ai/agent-runtime/pull/180), [#257](https://github.com/agent-teams-ai/agent-runtime/issues/257), [#259](https://github.com/agent-teams-ai/agent-runtime/pull/259), [#260](https://github.com/agent-teams-ai/agent-runtime/pull/260) | Existing owners of public composition and actual route/receipt arbitration. Do not reproduce their adapters or merge the intentionally RED cross-boot oracle as a shortcut. |
| Product continuation | [OD-028](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/open-decisions/OD-028-agent-context-lifecycle.md), [OD-033](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/open-decisions/OD-033-ooda-convergence-and-context-activation.md), [ADR-0116](https://github.com/agent-teams-ai/agent-teams-orchestrator/blob/88e3d6081055b3d16b0369197729adab2fa2867d/docs/decisions/0116-native-temporal-for-fully-local-durable-workflows.md) | Product Run owns causal continuation, ResumeGate and stop; Temporal adapter is the selected durable engine, not a reason to add workflow state to LMU. |
| Update publication and custody | LMU [public operation usage](../architecture/cooperative-operation-usage.md), [ADR-0005](../decisions/0005-postgresql-authority-reference.md), signed reference #21–23, G candidate [#24](https://github.com/agent-teams-ai/live-module-updates/pull/24) | Original update receipt, affected generation and cleanup; accepted EF #70 then #75 and reconciled #24 are the G delivery chain. H1.0 need not wait for G. |

The actual Runtime owner refuses checkpoint while active/control-pending or not
ready. Restore requires closed state, no active/control-pending input, existing
checkpoint and the same configRevision; it opens a new technical generation.
Do not reuse an old configRevision to make a changed tool/SDK placement appear
compatible. Native resume after changed configuration requires a qualified
successor contract or explicit semantic continuity-loss handling. A completed
technical turn does not complete product Work.

## 3. H1.0 — concrete independent native discriminator

Add one case to the existing packed operation campaign, not another Host,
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

Add the named row to the closed case census. Keep all six existing deliberate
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

Select the existing interactive Claude session route, conditional on accepted
provider/Host adoption. Use its same logical conversation, explicit operation
identity and an existing owner-bound tool receiver. Prove actual management
tool call/reply and technical terminal/output drain under the selected profile.
Use an admitted synthetic provider for deterministic recovery and the existing
official SDK/CLI localhost fixture for native transport; preserve their separate
claims. A real authenticated provider qualification uses an explicitly authorized
non-production account and a bounded budget. No user project credentials.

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

| Remaining slice | Incremental estimate | R/U/C |
| --- | --- | --- |
| H1.0 native packed discriminator | 0 P / 30–45 T | 9/9/3 |
| H1 actual owner joins beyond H1.0 | 600–1,300 P / 1,000–2,000 T | 8/7/6 |
| H2 beyond H1, if existing admitted loop supports it | 500–1,100 P / 900–1,700 T | 8/6/7 |

These are the parent plan's conditional budgets, not added scope or a mandate
to write that many lines. Re-estimate only from the actual owner inventory.
If the application-owned model loop or product ResumeGate is absent, name
the missing owner contract and continue independently available work. Do not
hide its implementation cost in LMU. Each actual source change follows the
existing normal review, exact-head native/packed checks, ordinary merge and
resulting-main evidence. This plan and H1.0 do not authorize a product release.
