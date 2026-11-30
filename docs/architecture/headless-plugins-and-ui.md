# Headless plugins and optional declarative UI

Status: proposed architecture and research plan, 2026-11-24. The owner's direction
is reusable headless plugins across applications, custom presentation and the
ability to declare Headless UI. This document gives that direction precise
boundaries; it does not publish a plugin SDK, select a UI protocol/framework or
qualify any renderer, sandbox or live-update profile.

The owner's later 2026-11-24 clarification requires foundation qualification
through representative fixtures and independent test Hosts before applications.
Browser, desktop and untrusted third-party extensions are confirmed targets,
not optional requirements to rediscover from a first product. Their boundaries
belong in the design now; support is established separately for each tested
runtime, presentation and trust profile.

Read [application foundation](application-foundation.md) for the static starting
path, [delivery plan](../plans/foundation-delivery-plan.md) for acceptance and
[open decisions](../decisions/open-decisions.md) for choices still requiring a
profile owner. A test Host can own a qualification profile before a product
exists. New products live in their owning organization repositories;
legacy behavior is reference material, not the default integration target.

## 1. Three related capabilities

| Capability | Intended meaning | What is not established merely by the name |
| --- | --- | --- |
| Headless module | Useful behavior with explicit ports, independent of a particular application's UI and composition registration | Independent installation, security isolation or cross-process serialization |
| Headless plugin | A supported executable contribution whose useful behavior can be connected to compatible Hosts through a declared contract and adapters | One artifact works in every application, runtime or permission model |
| Optional declarative Headless UI | Renderer-neutral presentation/interaction intent that a compatible Host can realize with its own controls | An accepted universal UI DSL, automatic adoption of a similarly named library, or permission to execute arbitrary submitted code |

UI-independent business behavior and unstyled interactive widget behavior are
also different concerns. A headless widget can still depend on DOM semantics.
A declarative surface can still require a particular vocabulary and renderer.
Each profile needs its own portability claim and evidence.

## 2. Keep one portable behavior owner

The same behavior should be usable as an ordinary library, through a GM
composition adapter, and eventually through an admitted plugin envelope when
independent installation/release is useful. The implementation is not copied
between those forms. Package boundaries follow demonstrated dependency,
release, deployment and reuse needs; these roles do not require six packages.

| Role | Owns | Dependency rule |
| --- | --- | --- |
| Behavior core | Domain/application behavior and consumer-needed ports | No mandatory React/DOM/Electron, GM registration types, product SDK, catalog or organization credentials |
| Public capability contract | Semantic operations, result/error meaning and compatibility revisions | Stable meaning under its actual contract owner; no arbitrary service locator |
| Product adapter | Mapping from product infrastructure and authority to narrow behavior ports | Concrete storage, transport and credentials stay outside the core |
| GM composition adapter | Existing declaration, binding, factory and resource wiring | Follow the consumer's adopted CMS, including composition-only GM imports |
| Optional UI contribution | Supported presentation and interaction contract | Keep framework rendering and UI dependencies out of the portable behavior/declarations |
| Plugin artifact envelope | Identity, required capabilities, compatibility and installation facts | Reuse applicable EF obligations; requests never grant their own permissions |

The [GM CMS](https://github.com/agent-teams-ai/get-modular/blob/850bac5fd02fa5697846cc8958ac447d5c2ee7bb/docs/architecture/common-assembly.md)
and [EF extension model](https://github.com/agent-teams-ai/extension-foundation/blob/70f2bf21203b557e0f5a3b563a6b41eec5925fd8/docs/architecture/extension-model.md)
already provide the ownership boundaries. The proposed GM-first reference path
uses GM at outer composition. External consumers of the ordinary core need not
install a GM-specific adapter. Do not implement a parallel resolver to demonstrate
that independence. A wrapper which imports GM is honestly a GM-specific wrapper.

### Built-in and separately installed forms

Where their semantic contract is the same, a built-in implementation and an
external plugin should be testable against the same capability suite. Their
loading, trust, authority and stop requirements may differ. The fact that a
built-in uses trusted in-process construction must not admit a third-party
artifact under that trust assumption.

An integration bundle may contain several related contributions and different
target adapters. The product can admit supported capabilities individually under
the actual contract. A manifest can be inspected without evaluating candidate
code. Do not make a successful import the mechanism for discovering whether
untrusted code was allowed to run.

## 3. Portability is a contract between independently wired Hosts

For a reusable capability, name two independently wired test Hosts, the useful
outcome in each, their supported contract versions and differences in runtime,
data and authority. Purpose-built Hosts are valid foundation evidence; a first
product is not required. Use distinct entry/composition, adapter and owner
state/lifetime paths. Two scopes or configurations of the same Host builder are
useful isolation/composition evidence, not automatically independent reuse.

Apply the following rows to the declared claim. Pure local behavior does not
need invented capability negotiation, transport or cancellation methods merely
to satisfy this review table; qualify those semantics when the profile promises
them.

| Boundary | Agreement required | Negative control |
| --- | --- | --- |
| Meaning | Operations have the same business or technical meaning | Same-shaped data with different units, ordering or failure semantics is rejected or explicitly mapped |
| Version | Each required capability revision is actually supported | Unknown/incompatible revision fails before the unsupported operation runs |
| Authority | Host grants the exact required operation in the current context | Declared permission, signature or UI visibility cannot authorize a forbidden effect |
| State | Owner, namespace, schema, export and removal meaning are explicit | Uninstalling a plugin does not silently delete another product's canonical data |
| Lifetime | Ownership, borrowing, cancellation, drain and cleanup agree | Dependent failure does not close the shared provider's lifetime |
| Runtime | Actual APIs and physical identity assumptions are supported | Browser entry cannot import Node-only APIs; foreign opaque handles are not accepted by structural resemblance |
| Distribution | Public exports and declaration closure are independently consumable | Missing optional UI/framework packages do not prevent loading the headless entry |

Do not force transport serialization into every local function call. When a
selected deployment crosses a process/language boundary, define a real wire
contract for data, errors, cancellation and stream backpressure. Functions,
closures and local scope/entry identities are not automatically wire values.
An adapter preserves meaning; it cannot manufacture unsupported guarantees.

A bounded portability proof can use two independent Node test Hosts. It does
not qualify browser or desktop support, and it does not remove those confirmed
targets from the initial architecture. For a same-artifact browser claim, load
and exercise that exact built artifact in a real browser realm. If targets need
different builds, qualify the shared contract and each actual target artifact;
source portability is not proof that one binary runs everywhere. Serving a UI
which calls a Node backend qualifies only the observed transport/UI path. The
[qualification matrix](../research/foundation-qualification-matrix.md) keeps the
runtime rows and exact evidence separate.

| Confirmed target | Boundary required from the start | Native evidence still required |
| --- | --- | --- |
| Browser | Portable public declarations, browser-local loading/storage and no accidental Node/privileged shell dependency | Actual artifact execution, supported APIs, cancellation/cleanup and chosen browser identities |
| Desktop | Renderer, privileged main/native owner and versioned IPC separated; authority checked by the actual privileged receiver | Selected real shell/OS, resource ownership, malformed/denied IPC and shutdown/recovery |
| Untrusted third-party plugin | Admission before evaluation, narrow grants, no ambient authority through a generic context, enforceable containment/stop boundary | Actual adversarial file/network/IPC/resource/escape controls and observed termination under the chosen mechanism |

Process or Worker placement alone is not containment. Qualification may reject
an unsupported combination without changing the portable behavior contract.
No arbitrary-code evaluator, universal IPC interface or global grant service
is justified merely by planning these targets.

## 4. Define optional UI intent without creating a universal renderer

The initial research should compare three approaches on one representative
interaction, without waiting for a product:

| Approach | Useful when | Cost or limiting condition |
| --- | --- | --- |
| Host renders an existing capability with its own UI | Behavior reuse is the immediate need; products deliberately own their UX | Presentation work remains per Host; does not demonstrate portable UI declarations |
| Small supported semantic UI vocabulary, mapped to Host controls | A plugin needs portable commands, fields, results or selection while Hosts retain design/accessibility | Must define capability negotiation, action meaning, state ownership and unsupported controls; reuse a suitable existing protocol if it fits |
| Separately delivered custom UI contribution | A specialized interaction cannot be expressed by supported Host controls | Stronger framework/runtime, trust, asset and lifecycle coupling; qualify this as its own profile |

The proposed first comparison uses ordinary Host rendering plus the smallest
semantic contribution needed by the representative interaction. It does not accept a new
JSON schema, compiler, expression language, renderer registry or SDK. The
question is whether an existing contract or a small product-owned extension
point suffices; extract a shared public surface only with actual reuse evidence
and its owning admission. Reuse an established widget library where it fits the
selected renderer; native controls remain valid for a simple fixture. Keep
framework/widget/state-machine types behind the UI adapter rather than in the
portable behavior contract. Unstyled, framework-neutral, DOM-neutral and
process-neutral describe different boundaries.

### Facts a semantic UI contribution would need

These are review questions, not proposed wire field names:

- Which capability and supported revision does the interaction represent?
- Which inputs, results, labels and validation facts are semantic, and which
  layout/styling choices remain local to the Host?
- Which actions are supported, and how does the Host authorize and invoke each
  action through the same product authority as other callers?
- Which product owner retains drafts, selection/history and pending intent?
- What does the Host advertise about supported controls and protocol revisions?
- What happens before effects when a required control or capability is absent?
- How are stale results, repeated actions, cancellation and errors represented
  without equating a view generation to the original command identity?

Unsupported required UI must produce an explicit incompatibility result or a
documented, semantically adequate alternative. Optional contributions can be
omitted only when their contract permits it and the Host communicates the
result. Never silently turn a required confirmation or permission boundary into
a label, default value or hidden action merely to render something.

### Host responsibilities remain substantive

The Host selects its approved renderer components and enforces resource limits,
capabilities and current permissions. It owns the design system, localization,
keyboard/focus behavior, accessibility semantics and integration with actual
product state. Untrusted content, URLs and action parameters require validation
at their real boundaries. A valid schema is not proof of accessible interaction
or permission to run a command.

A plugin may propose UI, but the Host may refuse it. Agent-generated declarations
receive the same validation and authorization as other external input. Generated
code and tests cannot approve their own activation. Reuse existing review,
artifact-trust and product authorization owners.

### Owner-confirmed headless and custom UI direction, 2026-11-29

The owner explicitly prioritizes headless architecture at the behavior,
interaction and UI composition boundaries, while preserving a simple authoring
path. Arbitrary custom third-party UI is a required architectural target from
the start, not permission to execute it in the Host's trusted realm. Standard
Host-rendered surfaces, native trusted custom surfaces and a qualified
isolated custom surface must coexist. This confirms the direction, not a
published SDK, dependency selection, universal renderer or cross-target
execution claim. Continue the already-approved A–J work at its existing
owners. Do not add a mandatory UI controller to ordinary features.

| Layer | Responsibility and dependency direction |
| --- | --- |
| Capability core | Domain/application behavior and narrow ports, usable by CLI, agents, tests, ordinary libraries and plugin Hosts. No dependency on view models, DOM, framework, widget library or UI transport. |
| Optional presentation model/controller | Framework-neutral feature-specific interaction state and commands where reuse justifies them. Consumes public capability ports, not product internals. Pure local presentation state may stay in the actual framework. |
| Framework adapter | React/Vue/Svelte/Solid or other appropriate binding, widget markup, accessibility and styling. A particular adapter is optional, not a dependency of the core. Non-JS consumers use a qualified wire contract if needed; no claim that TS binaries or JSX run everywhere. |
| Product-owned composition | Typed named contributions (settings, actions, navigation, panels, editor, context and results), placement, ordering, availability and failure boundaries. Reuse GM binding facts when applicable; EF owns contribution compatibility, not a second graph compiler. Ephemeral layout and selection stay in presentation, not a full GM recompile per render. |
| Trust / transport adapter | Inert validated catalog data or selected trusted native UI or isolated custom view. Current receiver authorization and lifetime belong to the Host and its native owners, not to a UI library. |

Prefer the direct capability + ordinary view for simple features, including
built-ins. Extract a controller only when two presentations share substantial
interaction behavior, an independent non-UI consumer needs it, or a real
state/lifetime requirement warrants it. No prescribed package count, base
class, global UI store or universal state machine. When a controller is needed,
consider a narrow read-only snapshot/subscription and typed command interface
over existing Observation/Resources or local state: unchanged snapshots retain
identity, updated snapshots are immutable, subscriptions release with the view,
and command outcomes and cancellation retain the original owner. Do not expose
a mutable store, Host internals or privileged handles to a guest. Prefer
existing state ownership; use a real wire schema only across an actual process
or language boundary, with bounded messages, backpressure and resynchronization
where applicable.

#### Presentation choices

| Path | Default and trade-off |
| --- | --- |
| Headless only | No UI artifact or runtime required. The same useful capability works through tools/CLI and independently wired Hosts. |
| Host-rendered semantic contribution | Default for common actions/settings/lists/forms. Reuse a small approved vocabulary or adapt an existing catalog protocol. Host owns design tokens, localization, keyboard navigation, focus, accessibility and confirmation. No arbitrary executable expressions, raw HTML or unregistered action authority. |
| Trusted native custom view | Direct framework component or existing native slot for simple and advanced first-party/explicitly admitted third-party views. Lazy load, check declared runtime/framework/contract compatibility, keep mount cleanup and dependency versions explicit. No forced controller or JSON rendering. A foreign framework needs an appropriate bridge or separate realm; a React component is not a Vue component. |
| Isolated arbitrary custom view | Confirmed target: custom HTML/CSS/JS with its own supported framework inside a separately qualified sandbox/origin or native webview. Use a narrow versioned message bridge and mediated capabilities, no ambient Host DOM, cookies, credentials, Node/Electron APIs, arbitrary IPC or unreviewed network access. Browser/Electron enforcement, current grants and data minimization need distinct actual tests. An iframe is not automatically a complete sandbox. |

CSS tokens/theme, locale and accessibility preferences can be passed as
bounded presentation context, with a native fallback for unsupported controls.
A trusted custom view can offer its own markup and design, within the selected
product trust contract. For isolated views, prefer a distinct unprivileged
origin or opaque sandbox origin, restrictive CSP and no direct privileged
bridge; never combine script and same-origin permissions on an untrusted
same-origin page. Establish the bridge using the selected trusted bootstrap,
validated source/origin (including explicit handling of opaque origins) and
instance-bound channel; validate every message and authorize each operation
at the actual receiver. A frame may not grant permissions, spoof a trusted
confirmation, or dispatch arbitrary Host command names. UI surface identity,
plugin/artifact generation, command attempt and canonical effect identity
remain separate. A view disappearing does not prove the backend operation
stopped. Unmount releases view-owned subscriptions/handles; it must not dispose
borrowed shared providers or forget in-flight effect receipts.

For same-framework native composition, use typed input/output slots and
deterministic attachment constraints, reject ambiguous required providers and
incompatible contract revisions before loading, and isolate view failures
without stopping unrelated UI or core work. For a cross-framework Web
Component wrapper, Shadow DOM can reduce style collisions, but is not a trust
boundary; registry and realm lifetimes constrain replacement. Module
Federation can be an optional delivery adapter for trusted compatible bundles,
not the semantic composition, permissions or update owner.

#### Representative qualification, not a framework matrix

Extend the existing portable document/installed plugin reference with a
single meaningful interaction rather than another product or parallel
harness. One ordinary capability should run without optional UI dependencies,
have a simple native presentation, and be consumed by independently wired
React and one non-React web presentation (Vue is a candidate, not a mandatory
new stack); verify the actual external build and package boundary. Demonstrate
one advanced isolated custom surface with real user actions, denied/forged
messages, stale-view rejection, revoked permissions, unsupported controls and
bridge teardown. Qualify Browser and actual Desktop separately at their
existing native owners. The minimum live-update proof preserves owned drafts
and original command receipts across view replacement; keyboard/focus,
selection and IME continuity are distinct promises, not automatic from
headless architecture. Use existing owner tests, real useful effects, and
actual cleanup; no framework-count or LOC target. Measure authoring glue,
cold bytes/startup, first useful action, render/subscription costs and
retirement overhead before adding adapters or a new shared SDK.

## 5. Prior art used for this distinction

The following are source observations accessed on 2026-11-24, not dependencies
selected or natively executed by this consolidation:

| Primary source | Relevant mechanism | Scope limit for our design |
| --- | --- | --- |
| [Zag introduction](https://www.zagjs.com/overview/introduction) | Unstyled, framework-independent interaction machines with framework adapters and accessibility behavior | Reusable widget behavior does not define our plugin capability, domain state or installation authority |
| [A2UI catalogs](https://a2ui.org/concepts/components/) and [overview](https://a2ui.org/concepts/overview/) | An agreed component/function vocabulary maps declarative messages to native Host widgets and actions | A candidate protocol to compare; actual version, renderer, semantics and trust boundaries need qualification before adoption |
| [Backstage services](https://backstage.io/docs/backend-system/architecture/services/) | Declared service interfaces are separate from selected implementations | Useful dependency discipline; its backend plugin conventions are not our accepted public SPI |
| [VS Code extension hosts](https://code.visualstudio.com/api/advanced-topics/extension-host) | Local/remote Node and browser hosts have distinct execution capabilities | A portable contribution requires explicit placement/runtime support rather than UI independence alone |
| [WIT reference](https://component-model.bytecodealliance.org/design/wit.html) | Named interfaces and worlds define component contracts | Potential later language boundary; it does not specify our behavior, state migration or update protocol |

Additional source observations rechecked on 2026-11-29 (no dependencies
selected or native comparison claimed):

| Source | Take | Do not import by default |
| --- | --- | --- |
| [TanStack Table](https://tanstack.com/table/latest/docs/overview) | Framework-neutral TS state/processing core plus thin framework bindings, controlled state and composable features | A whole table/state framework for simple plugin logic |
| [Zag](https://www.zagjs.com/) / [Ark UI](https://ark-ui.com/) | Reuse accessible interaction machines, then optionally add unstyled component wrappers for React/Vue/Solid/Svelte | One state machine per ordinary feature or DOM semantics in domain contracts |
| [Radix composition](https://www.radix-ui.com/primitives/docs/guides/composition), [React Aria hooks](https://react-aria.adobe.com/hooks.html), [Headless UI](https://headlessui.com/) | Composable component parts, controlled behavior, accessible focus/keyboard and an easy default with an escape hatch | React-specific component types in portable contracts, or assumed accessibility after arbitrary overrides |
| [AI SDK UI](https://ai-sdk.dev/docs/ai-sdk-ui/overview) | Shared chat/stream state with framework-specific bindings; useful pattern for independent feature controllers | Chat-specific streams as the universal UI or domain protocol |
| [Backstage frontend extensions](https://backstage.io/docs/frontend-system/architecture/extensions/) | Typed attachment inputs/outputs, optional/singleton slots and explicit constraints | A second global composition graph or product-specific React dependency in core |
| [A2UI catalogs](https://a2ui.org/concepts/components/) / [json-render renderers](https://json-render.dev/docs/renderers) | Catalog-constrained declarative UI for agent-generated or standard portable surfaces | A new arbitrary-code DSL, a compulsory renderer, or assuming catalog validation grants authority |
| [Shopify Remote DOM](https://github.com/Shopify/remote-dom) | Controlled remote rendering from a restricted execution realm to Host components | Full remote DOM synchronization for a few actions/forms; sandbox remains a separate qualification |
| [MCP Apps specification](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx) / [VS Code webviews](https://code.visualstudio.com/api/extension-guides/webview) | Negotiated custom UI resources, restricted iframe/message bridge, text-only fallback | A mandatory MCP server or arbitrary Host access for local plugins |
| [React external store](https://react.dev/reference/react/useSyncExternalStore) / [Zustand vanilla store](https://zustand.docs.pmnd.rs/reference/apis/create-store) | Small snapshot/subscribe adapter, state independent of React | Mandatory global state library; preserve existing Observation ownership |
| [Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components) / [Module Federation shared configuration](https://module-federation.io/configure/shared) | Optional web interop and trusted asset/dependency delivery | Treating CSS scoping or singleton version negotiation as security isolation or automatic live replacement |

Keep exact versioned sources and native results in the eventual selected
profile's qualification packet. Do not copy an upstream protocol into a new
organization DSL or call source inspection implementation evidence.

## 6. State-preserving change and UI continuity

The headless boundary should expose useful semantic state without serializing
arbitrary implementation objects. Keep the actual owner of drafts and canonical
data independent of a replaceable view where the product requires continuity.
The chosen profile must state whether it preserves only data, also interaction
state, or ongoing work. These promises have different acceptance tests.

The [browser/HTTP study](../research/cross-tier-version-skew-2026-11-23.md)
demonstrated old-client incompatibility, lazy-asset loss, stale completion and
uncertain acknowledgement in a bounded fixture. Its positive controls retained
the selected draft/focus/selection observations and original command receipt.
It did not qualify React, Electron IPC, an entire editor or arbitrary UI state.

For an actual UI qualification profile, observe dirty input, focus, selection and the additional
interaction state actually promised, including composition/IME or undo history
where relevant. Test a late result from the old view against the real state
owner. Preserve compatible assets for legitimately retained clients. A changed
renderer can require remount or controlled restart; report that honestly.

## 7. Trust, installation and removal

Select the trust boundary before enabling execution. A cooperative same-process
profile may use supported GM/Resources mechanisms. Untrusted or adversarial
code requires an explicit execution/enforcement boundary in the initial
architecture and separate native qualification before running it under that
claim. Its existence is a confirmed requirement; its exact mechanism is not
selected here. Third-party provenance alone does not select trust: any trusted
third-party dependency still needs explicit admission under that profile.
Node's [VM documentation](https://nodejs.org/api/vm.html) explicitly
does not offer `node:vm` as a security mechanism for untrusted code.

Keep artifact digest/provenance, installation identity, compatibility, requested
capabilities, current grants and runtime enforcement distinct. Applicable EF
admission checks precede evaluation. A live-update coordinator does not acquire
catalog ownership or a universal permission system by coordinating activation.

Disable, stop, uninstall and delete data are separate product operations. Define
what is retained for recovery, history and old clients, and which owner can
release each hold. A retained old stream, failed cleanup or compatible UI asset
can outlive the new version's usefulness. Storage limits may require defer/refuse
or an explicitly supported fallback; they do not prove old work has stopped.

## 8. Acceptance before calling a capability portable

The [delivery plan](../plans/foundation-delivery-plan.md) orders the work. A
portable headless claim needs independently wired test Host integrations,
independent expectations for the shared behavior/contract, no copied business
logic, and negative cases relevant to its declared contract. Use the same built
package when claiming reuse of one artifact. For different target builds,
qualify each real artifact and their shared contract; do not impose one binary
on native/mobile/Desktop targets merely because the behavior is portable.
Relevant negative cases include
missing capabilities, incompatible revisions, revoked authority, partial setup
and lifetime ownership where applicable. Inspect emitted declarations
as well as runtime loading without optional UI dependencies installed. Expected
receipts/effects must not be calculated by the production admission/reducer
being tested. Observe concrete state, listener, file or work witnesses after
reset and preserve failing controls. A qualified fixture is not automatically
a product adoption or public package release.

This two-Host reuse claim is distinct from EF's public plugin-SPI gate, which
requires its own semantic contract, independent implementations and conformance
evidence. Two adapters that both call one shared behavior implementation cannot
be counted as two independently authored implementations of the same SPI or as stable-SPI
qualification. Each claim follows its actual owning gate.

A portable UI claim additionally needs two actual supported renderers or Host
presentations exercising the declared interaction, accessible operation and
unsupported-contribution behavior. A CLI and backend can qualify headless
behavior without qualifying UI. A successful mount is not the useful-outcome
oracle. Record integration effort and unavoidable Host glue as well as success.

Remaining choices belong in [the decision register](../decisions/open-decisions.md):
representative fixture contract, exact trust/runtime profile, semantic UI scope
and qualification path. Whether browser/desktop/untrusted targets exist is
already settled; their guarantees and implementation choices remain scoped.
Technical alternatives should be compared with rejecting examples before an
owner is asked to choose a public contract. None of these proposals starts a
production implementation or migrates an existing product pin.

## 2026-11-30 J2a: first bounded native Browser discriminator

Use the existing packed Document/Export Chromium Host for behavior, state,
current grants and actual receipts. Add one fixed, harmless TEST-only custom
view, not a new runtime, UI SDK, renderer, command registry or production
permission model. Preserve existing package/asset byte checks and workflows.

### Scope and acceptance

- One opaque-origin iframe (sandbox allow-scripts, no allow-same-origin), one
  export action, real native user click and an independent receipt oracle.
  The fixed synthetic guest transfers a one-shot reply port to the exact Host
  origin. Receiver checks the physical frame, opaque origin, exact two-field
  request, one port, current session and grant, with one in-flight action per
  view. A port is an observation channel, not a new authority.
- A foreign opaque sibling and a retired physical frame cannot publish.
  Unsupported requests refuse. The omitted-source-fence control must cause
  an actual forbidden receipt and fail the same independent oracle. The guest
  observes native SecurityError for parent DOM and localStorage access.
- Retire the old view while its original export is held. Close the observation
  port, retain actual work and its original receipt. The existing controlled
  restart selects the marked formatter, preserving the owned draft and
  original receipts. Bind the successor view to its actual session.
- Revoke during a held successor export at the existing final effect receiver,
  then refuse fresh work before dispatch. Join original work, physically remove
  frames and release the existing Host state. No automatic replay, copied
  lifecycle engine or new effect journal.

This is fixed-content Browser TEST evidence only, not full J2, live LMU A/B
overlap, Desktop qualification or proof of arbitrary hostile markup, network
or navigation isolation. A meta CSP inside fixed content does not replace
trusted delivery enforcement. Self-navigation, delegated ports, hostile flood,
egress, privileged data and native resource enforcement need separately selected
owner contracts and native evidence. No production guest evaluator is added.

### Six critical review passes and alternatives

| Perspective | Incorporated constraint |
| --- | --- |
| Source/origin | Distinguish two actual opaque frames; mutant must produce an unauthorized receipt. |
| Authorization | Check current grant and session at dispatch; test real final receiver denial. |
| Lifetime | Close view observer without cancelling or replaying its held effect. |
| Replacement | Bind a distinct physical view to the actual successor; refuse retired sender. |
| Coupling | Use existing installed public capability and native Host; no changes to the portable core. |
| Threat model | Explicitly defer arbitrary navigation, egress, hostile flood and Desktop; never claim full sandbox support. |

R/U/C 9/8/4 for this bounded discriminator; zero production LOC, approximately
200–270 TEST lines, within the existing J2 budget. Self-review is not independent
approval or executed native evidence. MCP Apps may be appropriate for actual MCP
tool-associated surfaces; its full JSON-RPC protocol is unnecessary for one
local action. Remote DOM is a different remote-rendering option. Neither is a
selected dependency. Same-origin trusted components remain a distinct profile.

Primary sources: [iframe sandbox](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe),
[postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage),
[MCP Apps specification](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx)
and [Electron security](https://www.electronjs.org/docs/latest/tutorial/security).
Run the existing exact-head native/packed checks and actual-main qualification;
do not call source inspection a PASS.

### J2b follow-up: bind admission to a document, not merely its WindowProxy

Source review of J2a found a distinct limitation, outside its fixed-content
claim. The [HTML MessageEvent contract](https://html.spec.whatwg.org/multipage/comms.html#the-messageevent-interface)
and [postMessage guidance](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)
distinguish a browsing-context WindowProxy from the document that sent a
message. Source equality and an opaque serialized origin alone cannot establish
document incarnation after self-navigation. A load notification alone is not a
synchronous authorization fence; a new document can run before an observer's
subsequent load callback. The J2a sibling/stale-frame mutant tests a different
boundary. Do not treat its PASS as navigation safety.

Extend the same packed Browser campaign with one two-arm native discriminator.
Both fixed test documents use the existing loopback HTTP owner, real iframe
sandbox and a restrictive response CSP (see [sandbox directive](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox)
and [frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)).
Both must use the actual installed Document/Export Host and publish once
before a real guest-initiated navigation. Use the same physical frame, no
replacement element. A new document requesting another export under the
source-only comparator must produce a second actual receipt while source
identity and serialized origin remain unchanged. In the one-time-channel
arm, the first fixed trusted bootstrap transfers a persistent channel to the
Host, command ingress moves to that channel, and later global messages cannot
rebind or dispatch. Both a fresh export and fresh connect from the navigated
document must refuse, leaving only the original receipt. Join original work
and release actual frames and state. A failure to navigate or load the
fixture is not an acceptable rejection. Retain exact original native results.

This one-time binding is a candidate mechanism for a controlled bootstrap,
**not** authentication of arbitrary first-loaded documents, proof that an
untrusted guest cannot delegate a port, or proof of no network/CPU abuse.
Do not replace the trusted delivery and authority contracts with a nonce or
WindowProxy identity. An unrestricted first connect remains unsafe. For an
actual custom UI profile, compare a dedicated credential-free origin with a
closed trusted bootstrap and one document-bound channel; a sandboxed opaque
frame with a trusted outer shell that keeps privilege away from arbitrary
inner code; and the existing native Electron receiver with actual navigation
invalidation. Reject direct same-origin arbitrary code, automatic rebind on
load, and use of a generic Host RPC. Frame-src constrains embedding and
frame-ancestors constrains embedders; neither is a complete guest egress
policy. Select a real threat profile before adding reusable protocol code.

Six review perspectives: (1) document identity versus browsing context;
(2) actual receiver/receipt versus guest-reported outcome; (3) bootstrap
provenance versus possession of a port; (4) transferred-port delegation and
revocation versus logical view identity; (5) response CSP versus arbitrary
guest navigation/egress; (6) reuse of the installed Host and existing workflow
instead of a second test platform. R/U/C 9/8/4 for the bounded discriminator,
0 production LOC and approximately 150–210 TEST LOC, no new dependency or
public API. A local Chromium 144.0.7559.96 non-root OS-sandbox launch succeeded,
but its loopback navigation was refused by the execution environment
(ERR_BLOCKED_BY_ADMINISTRATOR); no local native mechanism PASS is claimed.
Use the unchanged official pinned Chromium workflow for the actual test.
Full arbitrary custom UI, Desktop and hostile isolation remain separate.

## J2c — native Desktop guest boundary, fixed TEST profile (2026-11-30)

The delivered J0 Electron screen intentionally uses `frame-src 'none'`.
Its original HTML, preload, actual main-frame IPC receiver, sandbox and Host
authority are not changed. The separate native experiment stages a copy of
that exact HTML with a **TEST-only** frame policy listing two precise HTTP
loopback document URLs. It serves only fixed harmless documents with hash-bound
script and response CSP sandbox, and restores the original staged HTML bytes
after the actual Electron client, Host and HTTP owner are joined. There is no
arbitrary content loader, new privilege policy or UI/runtime SDK.

The controlled guest establishes one inert hello and reply port per explicitly
mounted view. A file: target needs wildcard delivery of the inert hello
(see [MDN postMessage](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage)).
No privileged data or command is sent to a wildcard target. The trusted parent
accepts only the selected frame with opaque origin, exactly one connect and the
closed read request. It maps read to the existing actual main/preload/Host
invoke, exposes only a bounded useful result, and refuses arbitrary management
payloads. An already bound frame is never automatically rebound after navigation.
An explicitly new physical view gets its own channel; current serving authority
is checked by the existing native receiver. This is controlled initial
bootstrap evidence, not general first-document authentication or non-delegable
authority for arbitrary guest code.

### Acceptance in the existing native receiver row

1. The actual guest observes absent preload/Node globals and denied parent
   DOM/bridge access. A real guest action reads A. A valid synthetic disable
   management payload is rejected by the narrow parent; the actual SQL state,
   original-intent absence and installed inventory remain unchanged.
2. The trusted existing UI reviews and publishes B using its actual receiver.
   The same read-only custom surface returns useful B; original SQL receipt and
   user draft/document persist. This tests stable read capability, not in-turn
   guest execution migration.
3. Real self-navigation loads the replacement document in the same physical
   frame while the owner is still enabled. Its new connection refuses, with no
   additional Host read. Retire the frame and close its exact channel.
4. Explicitly mount a fresh fixed view and prove useful B. Disable through
   the actual Host owner; the next guest read receives the native owner
   refusal. Observe zero pending guest calls, physical frame removal, joined
   client/Host/server, preserved original receipt/data and exact restored
   staged J0 HTML. Existing J0 foreign-window negative and all previous native
   Browser controls remain required. Record the two staged policy/asset hashes
   and nested observations within the existing Desktop receiver evidence row.

Six design review passes: (1) J0 policy versus separate bounded TEST shell;
(2) exact CSP paths and script hash versus arbitrary guest distribution;
(3) no subframe preload, Node or parent authority leakage;
(4) original native read/SQL receiver versus guest status or generic RPC;
(5) browsing-context navigation versus document-bound channel and explicit
remount; (6) current owner revocation, original receipt and actual resource
custody versus UI teardown alone. Public references:
[Electron security](https://www.electronjs.org/docs/latest/tutorial/security),
[WebPreferences](https://www.electronjs.org/docs/latest/api/structures/web-preferences),
[frame-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-src),
[response sandbox](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/sandbox).
The loopback HTTP delivery has one development-only owner in
`tests/qualification/desktop-guest/delivery.ts`, restricted to the two fixed
document paths. The module test consumes that entrypoint; neither production
nor the general module-test boundary gains `node:http`. Include the fixture in
the strict test compiler, native typed lint and retained source census. No
production APIs, dependencies or workflow changes. R/U/C 8/7/5 for this
bounded experiment; native execution and exact-head review still required.

The existing native J0 fixed screen remains a different trust profile. This
experiment does not qualify arbitrary document authentication, delegated ports,
network/CPU abuse, navigation containment in every OS, user-installed
third-party UI, hostile native plugins, or full live generation overlap.
A future production profile must select actual trusted asset delivery/origin,
document incarnation and revocation enforcement, and qualify the native
receiver; never expose raw Host IPC or relax the original policy to claim support.
