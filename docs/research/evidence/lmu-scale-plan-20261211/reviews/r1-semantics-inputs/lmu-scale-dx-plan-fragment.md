# Draft plan sections: first publication observation, consumer paths and private delivery

Status: proposed implementation-plan fragment for independent review. This is not a qualification result or a new consumer policy. Source inspection used LMU main `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`. No tests, production changes, Git mutations or PR actions were performed while drafting this fragment.

These sections extend the completed W0–W8 baseline with a narrow public observation, its actual consumer use and its own immutable delivery. They do not reopen that programme, select product integrations, resume Runtime/Custody Keeper, or assign GM/EF/plugin implementation. Existing accepted ownership and profile contracts remain authoritative.

## P1. A passive first publication observation

### P1.1. Problem and chosen public surface

The ordinary installed consumer currently wraps `authority.publish` to release a private one-shot Promise before A retires. The native Host contract suite polls `handle.inspect().publication` for the same positive committed milestone. Waiting for `handle.completion` instead would wait for the held A work that the consumer has not yet released. LMU already owns the normalized original-attempt publication facts; consumers should not have to reconstruct this particular observation from authority wrappers or timer polling.

Add exactly one readonly field to the existing public `UpdateHandle`:

```ts
readonly firstPublication: Promise<PublicationState>;
```

Reuse the existing `PublicationState` discriminated union. Do not introduce another outcome enum, `UpdateSnapshot` return value, subscriber registry, generic event bus, callback API, polling utility or publication controller. The field observes one existing attempt; it does not initiate any action.

`PublicationState` is sufficient because the result describes publication knowledge only. Returning a full `UpdateSnapshot` would add unrelated adoption, work and cleanup facts captured at an incidental earlier moment. Callers obtain current details through `inspect()`, the result of an explicit `reconcile()`, and the existing original `completion`. The existing handle binds the observation to its original request. A Host that transports or aggregates observations retains its domain identity and the original handle/attempt identity; an `attemptId` alone is not globally unique.

### P1.2. Exact meaning of “first” and “actual”

The Promise fulfills once with the first normalized publication observation actually received by LMU for this attempt, or with the final no-publication outcome. Eligible observations are:

1. An actual returned publication result, including an explicit `unknown`.
2. A synchronous throw, asynchronous rejection, or malformed/unbound publication result normalized by the existing rules to `unknown`.
3. A result or failure from a lookup that an owner actually initiated through `handle.reconcile()`, including a known original receipt or an explicit unknown result.
4. A completed planning/preparation path that definitively will not issue a publication request, represented by `not-requested`.

The field does not wait only for a known terminal decision. An actually observed `unknown` fulfills the Promise and remains its original result. This lets the caller handle uncertainty without first arranging another action that the Promise itself would otherwise be waiting for. Later knowledge belongs to `inspect()` and explicit `reconcile()`.

The following are not eligible observations:

- The initial `not-requested` state while planning or preparation can still progress.
- Assigning `publication = { status: "unknown" }` when LMU sends the publication request.
- Reading `inspect()` or the current canonical head.
- Calling `reconcile()` before this attempt has a publication request, when the existing implementation returns a snapshot without calling lookup.
- An observer timeout, abandoned wait, cancellation request or unrelated successor.

“First” is the first eligible normalized observation processed for the original attempt, not network send order or wall-clock order. Both publish and explicit lookup must be eligible: the existing native `lookup-overtakes-publish` case proves that lookup can establish the committed original receipt while the original publish call still uses borrowed Host infrastructure.

The Promise itself does not call `publish`, `lookup`, `reconcile`, retry, rollback or close. It does not create a replacement attempt. Domain/head/request/receipt validation continues to use the existing owner contracts and normalization functions.

### P1.3. Fulfillment, immutability and ownership

Expected protocol outcomes fulfill with the existing union; they do not reject the Promise to signal refusal, uncertainty or failed preparation. A throw from an authority call remains an `unknown` observation with the existing optional cause. The first observation preserves the existing readonly/frozen publication state and copied receipt boundaries. Opaque `cause` values retain their existing contract; this change does not promise arbitrary deep immutability or safe serialization of foreign error objects.

Same-payload replay returns the original handle and therefore the exact same `firstPublication` Promise. A changed payload is still rejected by the existing start contract. Later receipts, reconciliation, C superseding B, observer mutation attempts and cleanup retries cannot rewrite the first result.

`not-requested` from this Promise is final for this attempt, unlike the initial state visible through `inspect()`. Read its reason from the original handle's `planning` or `preparation` facts. Do not add a second mutable reason record. A planning or preparation failure can yield this result before the failed candidate's native cleanup settles; the result does not imply cleanup success.

`committed` proves the validated original receipt. It does not promise that its generation is still current when the caller resumes, that useful adoption passed, that previous work finished, or that authority/native resources were released. A later C can already be current. An accepted original receipt can coexist with an actual publish or lookup call that still retains borrowed infrastructure.

`unknown` can coexist with a useful B invocation and a canonical B head. It neither permits a blind retry nor proves that publication failed. A Host may use its existing original-attempt recovery policy to invoke `reconcile()`; this field supplies no new policy. Keep failed business invocation retry separate from update reconciliation.

The Promise is not a deadline. If real preparation never settles, or publication remains in flight and no explicit lookup produces an observation, it can remain pending. Abandoning a caller's wait does not change work admission, original calls, custody, budgets or physical cleanup.

### P1.4. Implementation locations and event hooks

Use the existing feature and public entry. Expected owning files are `application/models.ts`, `application/operation-state.ts`, `application/update-operation.ts`, the usage contract, and focused feature/module consumers. A new role, feature, package or runtime dependency is unnecessary.

Create the per-attempt Promise/resolution state before invoking callbacks that can expose or reenter the operation. Store the Promise on the existing frozen handle. Its retained storage is bounded by the existing finite attempt limit. Reuse the normalized publication object, preserving original receipt ownership; do not maintain a second authority history.

| Existing transition | Observation action | Required preservation |
| --- | --- | --- |
| `startUpdate` refuses before creating a handle | No new object or Promise | Existing `StartUpdateResult` unchanged |
| Accepted attempt cannot obtain a valid initial authority snapshot | Fulfill `not-requested` after planning failure is fixed and pending preparation ends | Preserve the original cause; do not acquire candidate custody |
| `prepare(...).finally` finishes a definitive no-publication path | Fulfill `not-requested` once actual preparation decision is over | Cleanup may remain pending or indebted |
| `acceptReceipt` accepts committed/rejected/refused | Fulfill with that normalized state if no eligible observation was recorded | Original request binding, receipt checks, adoption and retirement stay owned by existing code |
| `uncertain` handles an actual publish/lookup result or error | Fulfill the normalized unknown state if first | Do not resolve from the initial send-state assignment |
| A later response contradicts a known original outcome | Preserve first result and existing `observationIssue` handling | Never replace original knowledge with the later response |
| Initial `requestPublication` state setup | Do not fulfill | Publication remains genuinely in flight |
| `reconcile` is a pre-publication no-op | Do not fulfill | No lookup was performed |
| `inspect`, close initiation, observer abandonment | Do not manufacture an observation | Existing lifecycle transitions remain decisive |

Capture the eligible state after normalization and before avoidable external reentrancy through adoption/provider callbacks. Resolution is a one-shot observation; it must not add a callback whose exception can interfere with publication or cleanup. Do not derive eligibility from `publication.status !== "not-requested"` in generic `refresh`: that would incorrectly expose the initial unknown state as an actual response.

### P1.5. Adversarial acceptance table

Use existing feature fixtures and the original native authority-overlap discriminator. Prefer explicit preparation, publication, lookup, work and cleanup gates over timer sleeps. Every pending assertion must be tied to an entered real gate and paired with eventual release/cleanup. Preserve primary and teardown failures. Do not grow another generic test runner.

| ID | Scenario and independent facts | Required first observation and later behavior |
| --- | --- | --- |
| FP01 | Hold a real A call, prepare and commit B, obtain a fresh useful B result before releasing A | `committed` resolves while A is alive and completion is pending; release A, then retain exact final cleanup assertions |
| FP02 | Refuse compatibility before owner acquisition | Final `not-requested`; planning reason retained; no prepare/evaluation/publication |
| FP03 | Throw during planning or authority baseline read | Final `not-requested`; original planning cause retained |
| FP04 | Fail preparation after real acquisition; hold its cleanup or return cleanup debt | Final `not-requested` before cleanup completion; truthful native ownership/debt still observed |
| FP05 | Hold successful preparation before readiness | Promise remains pending; initial `not-requested` is not delivered |
| FP06 | Call `reconcile()` during FP05, before publication request exists | No lookup is called and first observation remains pending |
| FP07 | Hold original publish before an actual response; do not call lookup | Initial `unknown` does not fulfill the Promise; after releasing the call its normalized response does |
| FP08 | Return explicit unknown without a terminal receipt yet | First result is unknown; no fabricated rejection or custody release; later original resolution is inspected separately |
| FP09 | Commit B, then lose acknowledgement by throw/rejection | First result unknown; actual B remains useful; explicit reconcile proves original committed receipt; first unknown object stays unchanged |
| FP10 | Lookup proves commit while original publish response remains held | First result committed from actual lookup; logical progress does not release the actual publish/borrowed-infrastructure hold |
| FP11 | Explicit lookup first returns unknown while original publish is held, then publish commits | First result unknown; latest inspect becomes committed; no original-result rewrite |
| FP12 | Original publish resolves before an already-started lookup finishes | First publish observation available; pending lookup still retains actual authority infrastructure |
| FP13 | Return malformed or wrong-request publication/lookup result | Existing normalization yields unknown with issue/cause; do not accept unbound receipt as progress |
| FP14 | Definite rejection/refusal after candidate preparation, with delayed/incomplete candidate cleanup | First definite publication result available; cleanup ownership/debt remains separate |
| FP15 | B first yields unknown, then C is current, then B reconciles | First B observation stays unknown; B's latest receipt still describes B; C cannot satisfy B; existing superseded adoption behavior preserved |
| FP16 | Close while preparation is held | No immediate invented cancellation result; once preparation settles on the no-publication path, first result is final not-requested; original owner remains accountable |
| FP17 | Close with a still-possible publication | Close cannot manufacture rejection/not-requested; actual response or explicit lookup supplies observation; real calls/custody remain retained |
| FP18 | Replay the exact original request before and after observation | Same handle, same Promise and same fulfilled result; changed payload still refuses |
| FP19 | Observer reads/mutates received structural state, abandons wait, or attaches a rejecting continuation | Original receipt/custody and other observers unchanged; no added action by the Promise |
| FP20 | B commits, but adoption is held, fails or is superseded | First publication remains the committed original fact; no promise of useful B or rollback |

Retain existing authority-call counts where applicable to prove that observation does not initiate another publication or lookup. New tests must fail against deliberate premature fulfillment at initial unknown/not-requested, discarded unknown, receipt-from-current-head substitution and resolution tied to retirement. A small number of focused controls may cover several table rows; do not create a duplicate mutant framework.

## P2. Use the observation and distinguish three consumer paths

### P2.1. Exact removal opportunities

The following consumers require different observations. Only the matching semantics are converted.

| Existing source | Current mechanism | Planned treatment |
| --- | --- | --- |
| `tests/module/consumer-contract.ts`, ordinary held A → B | Private `published` deferred plus authority wrapper, then useful B before A release | The selected narrow TEST wait seam lets the current-API caller use the raw authority and direct Promise while the legacy caller keeps its old-compatible wait |
| `tests/module/host-cases.ts`, `heldCohort` and `receiverFence` | Poll `handle.inspect().publication.status === "committed"` | Await first observation, assert committed, continue the same native witness and semantic assertions in both Node and Chromium |
| Same file, lost/pending publication cases | Timer-based waiting for an actually returned unknown or committed response | Convert only predicates whose meaning is exactly an eligible first response; retain explicit native gates for outstanding calls and repeated/latest-state questions |
| `tests/qualification/composed-document/hosts/live-cases.ts`, `published()` | Native mutation notification and canonical head; deliberately works during lost ACK | Keep this separate. The lost-ack-through-successor scenario needs useful B while original publication is unknown |
| `tests/module/adoption-workload.ts` | Generation-bound adoption predicate and useful result | Keep the useful-adoption observation; first publication cannot replace that fact |

Remove a `turns()` delay only if its original purpose was solely to let the publication observation catch up, and replace it with the actual semantic/native witness. Do not remove unrelated gate or lifetime observations just because the new Promise exists. Do not turn a one-shot unknown result into “wait until committed” by spinning on the already-fulfilled Promise.

### P2.2. Smallest safe split of the installed ordinary example

The current packed harness compiles the same `consumer-contract.ts` against both current declarations and retained `0.1.0` declarations. Its independent-pin case also requires the common source bytes and useful baseline result to match. Adding an unconditional `.firstPublication` reference to that file would break genuine old-artifact regression.

**Selected: one explicit TEST wait callback.** Keep one `runOrdinaryConsumer` scenario and add only `waitForPublication?: (handle: UpdateHandle) => Promise<void>` at its existing held A → B wait. Undefined selects the existing legacy notification; a supplied function selects raw authority plus that function. A small `publication-contract.ts` caller directly awaits the new field and asserts committed. Preserve sealed historical sources/archives and use identical maintained baseline bytes for the old/new independent-pin proof. Current maintained source need not remain byte-identical to today's main forever.

Source inspection found one tightly localized difference: the wait at the held A → B transition. Acquisition, useful oracle, retained nested A, B → C exact-instance disposal, initial failure and final close do not differ. Copying those parts into a second first-use implementation would create real maintenance duplication. Supplying one callback at this TEST seam avoids it without moving Host policy into the library. The selected change is approximately 10–25 shared-scenario lines plus a 20–40 line current-API caller; do not create a separate full scenario.

Implement the selected seam with these strict boundaries:

1. The shared scenario references only existing public `UpdateHandle` and old-compatible contracts. It never reads `.firstPublication`. Thus its current maintained source still compiles against genuine retained `0.1.0` declarations.
2. Undefined selects the historical old-compatible notification explicitly. When a callback is supplied, pass `native.authority` directly; do not create or execute the old publication wrapper, and do not await both strategies.
3. `publication-contract.ts` calls the shared scenario with a function that directly awaits `handle.firstPublication`, asserts committed for this positive normal case, and records that the new wait actually ran. Keep its result distinct from the baseline result. No property-existence detection, cast, optional chaining or fallback is allowed in the new-API caller.
4. Keep all existing useful/native-owner assertions in the shared scenario unchanged in meaning. Existing feature/native fixtures cover first unknown, explicit reconciliation, failure and flight-order cases; do not copy all those suites into the small installed caller.
5. Both independently pinned consumers receive the same maintained `consumer-contract.ts` bytes and run its legacy-compatible entry. Only the new-providing installed input receives positive execution of the new caller. The old input receives a precise separate compiler rejection for the unavailable field after its valid baseline passes.
6. This seam is local TEST/example code and is not an LMU package export. Reject any expansion into a strategy object, generic observer manager, second state store, wrapper lifecycle or policy callbacks beyond this wait. Keep native FD/listener claims in the existing Node/Chromium suite.

Convert the real publication polling in the existing native Host cases as well. That supplies an independently implemented Node/Chromium integration use, while the ordinary new-API caller supplies external installed-declaration/runtime proof. Two runs of the same ordinary scenario are not two independent Host integrations. Reuse the existing authority helper and public eight-law implementation; do not create another authority implementation, business capability framework or Host SDK.

### P2.3. Tutorial routes and maintenance

Update the existing installed tutorial and agent module reference. Do not create another onboarding framework, status ledger or duplicate contract specification. The three entry routes are:

| Reader task | Read and change | Does not need to be recreated |
| --- | --- | --- |
| Add a module to an already qualified Host | Its useful semantic contract, ordinary implementation, input/output ownership, accepted work shape, ports and applicable positive/rejecting cases; use the existing Portable Document/Format/Export/Summary source route | Authority, LMU coordinator, publication/recovery policy or lifecycle for every helper |
| Build the first Host for a selected profile | The three Host ports, initial ownership transfer, receiver-side state/effects, finite budgets, native ownership and existing authority contract kit | LMU's update operation, GM composition semantics or Resources ownership |
| Add another activation domain using that Host profile | Explicit domain/session identities, actual authority/state/native owners, existing Host composition and sibling isolation evidence | A copied generic updater or a new global module registry |

Distinguish an activation domain from each GM module inside a coherent replacement closure. Adding a domain does not choose cross-domain atomicity, shared transaction semantics or global budgets. Reuse an adapter package only after at least two independent consumers demonstrate the same actual semantics; two workload instances are not that product-level proof.

For the new-API tutorial, install the newly retained archive and the exact separately pinned maintained example source, including `publication-contract.ts`. The preferred current-API entry runs the one useful scenario through its explicit first-publication wait; the legacy-compatible entry remains available for the old regression. They share the same installed package and authority helper. Keep the legacy archive's guide/source identities accessible; an old archive must never be presented as providing the new field.

Explain the five first-observation outcomes beside the call, plus the separation between publication, useful adoption, retained work and release. Show explicit handling of unknown, not an unconditional “published successfully” log. Link the existing original-attempt runbooks and compact consumer declaration. The module route should not inherit the complete first-Host tutorial as mandatory boilerplate.

A fresh-context reproduction is useful only against the newly published exact inputs after the instructions materially change. Preserve actual tooling/provisioning, source/archive/lock identities, failures and correction. It remains agent evidence unless an actual human trial is performed; the independent human issue is not closed by this work.

## P3. New private API package and immutable delivery

### P3.1. Package identity and compatibility boundary

Use private package version **`0.2.0`** for this new public field, with `private: true` preserved. This is the selected package identity for this implementation plan. It is a private additive API delivery, not public npm release, stable production SPI admission or a runtime support expansion. Exact source, archive path and integrity remain necessary identifiers even with a new version.

Preserve both existing `0.1.0` archive directories, their bytes, provenance, receipts, historical source identities and accepted runtime claims. In particular, the dual-runtime archive from producer `31e19fb825d8652bd709a30ec292fe281bf1edb9`, retained through `e525b13352b2f17c3e04750797ec4fe899eacd5b`, remains a legacy input with no `firstPublication` contract.

The source change is not free of compatibility obligations merely because the field is additive. `UpdateHandle` is an exported interface: handwritten structural stubs or adapters that claim to implement it may need adjustment. Find actual repository constructions and exported assignments; update only those legitimate owners. Do not add fake resolved Promises to satisfy the compiler, and do not broaden this into downstream product adoption.

### P3.2. Installed test structure

Extend the existing `packed-consumer.test.ts` route and `copyConsumerSource` staging. Keep strict ES-only ordinary declarations, exact public imports, optional peer isolation and actual runtime execution. No source alias, declaration shim, fallback implementation or generated substitute for the new API is allowed.

| Installed input | Positive proof | Negative/boundary proof |
| --- | --- | --- |
| Freshly packed current producer (`0.2.0`) | Existing legacy-compatible ordinary scenario, optional Resources consumer, public authority laws and existing workload; additional `publication-contract.ts` compiles and executes against the installed field | Existing private-import and variance controls; first-observation race/ownership cases belong to the changed source/native campaign |
| Original retained dual-runtime `0.1.0` | Existing legacy-compatible ordinary scenario and unchanged applicable regression route still compile/run against its real old declarations/bytes | Stage the focused new-API reference as a separate expected-failure compiler case: require the precise missing `firstPublication` property diagnostic after a valid old installation, with no unrelated errors |
| Newly retained current private archive after its retention merge | Verify exact artifact/lock/member inventory; compile and execute `publication-contract.ts` and existing public test entry outside source aliases on the supported runtime inputs | No fallback to producer source or legacy recipe; archive identity must be the newly retained bytes |

The maintained baseline scenario does not mention `firstPublication`, so it continues compiling against both old and new installed declarations. Only the new contract file references the field. A minimal standalone negative probe may name that same public property to keep the expected compiler diagnostic census exact; it must compile against the real old declarations after valid setup. Keep baseline and new-API result records distinct. Do not relabel a passing baseline as new-API coverage.

Keep `independentPins` meaningful: both A and B still use identical legacy-compatible scenario source. A's old → new dependency change runs after its old coordinator closes; B's original lock, installed inventory and useful result stay unchanged. New-API use belongs only to the appropriately installed current input. Library pin upgrade and live application-generation replacement remain separate operations.

Once the new archive is retained, keep the old archive as an explicit legacy row rather than silently replacing its identity in every historical regression. The fixed test input descriptors may distinguish freshly packed, newly retained current, and retained legacy roles. They are fixture input metadata, not another product capability registry. Reuse staging, compilation and inventory helpers; do not duplicate entire installed harnesses or rerun unrelated native profiles solely for another label.

Retain a precise capability boundary control against old declarations. Do not expect the new field to exist on the old runtime, patch that runtime, or compile the old negative against new source declarations. Verify a valid old baseline first so download/setup failure cannot satisfy the expected rejection.

### P3.3. Delivery order and evidence chain

1. Review the exact contract, hook map, adversarial cases and consumer split before production edits. Resolve P1/P2 findings in the plan through the ordinary review record; approval of prose is not executed qualification.
2. Implement the field, focused tests, actual consumer conversions, private package version and usage changes in one coherent source increment. Keep the installation guide's old accepted pin valid until a new retained pin exists; label any new source-only material accordingly.
3. Run the smallest relevant checks for changed code, then the required complete repository route and existing native/packed/admission gates on the exact reviewed head. The changed production API requires the actual supported Node `24.22.3` and `26.12.1` inputs. Preserve original failures and all applicable native boundaries; do not suppress unrelated gates to make the new field pass.
4. Merge through the authorized repository route after required checks/review conditions, then verify the actual resulting-main source and successful checks. Do not identify a PR-head artifact as resulting-main qualification.
5. From that successful main producer's original CI artifacts, retrieve the emitted private package and its original inventory/receipts. Verify archive size, SHA-256, SHA-512 SRI, package version, producer source/tree identities, installed members and relevant runtime jobs. If the two jobs produce different archive bytes, investigate and record the actual identities; do not silently assert byte identity.
6. Retain the exact qualified bytes in a new directory `tests/module/fixtures/lmu/<new-producer-sha>/` with its own README/provenance and original receipts. Do not rebuild locally and call the result the original CI artifact. Do not overwrite an old archive under the same path or mutate sealed evidence.
7. Deliver the retention change through its own reviewed/checkable commit/PR as appropriate. Record its merged retention SHA separately from the earlier producer SHA. An Actions artifact URL alone is not the durable consumer pin.
8. Only after the retention SHA is known, update the maintained tutorial/example pins to that exact merged retention commit, archive path and SRI, plus the exact compatible example-source commit. A follow-up documentation/consumer commit may be necessary; do not create self-referential placeholder pins or use moving main as a dependency.
9. Install from the actual retained bytes outside the producer tree, compile and run the new public observation and useful held-A scenario, retain its ordinary lock and member inventory, and complete applicable resulting-main checks for the final delivery. The retained legacy row remains reproducible on its unchanged archive.

The final report distinguishes source implementation, PR checks, merged-main checks, retained artifact, externally installed consumption and product/human adoption. Public npm, product pin changes, production credentials and human trial completion are not prerequisites for this scoped private delivery and are not claimed as completed by it.

## P4. Review budget, estimated size and no-go boundaries

The following are planning estimates from the inspected sources, not executed measurements or scope limits that authorize dropping acceptance cases.

| Work | Estimated maintained change | Main review concern |
| --- | --- | --- |
| First-observation field and event hooks | Approximately 35–80 production TypeScript lines across existing owner files | Actual versus initial unknown, lookup/publish ordering, no extra authority calls, no ownership change |
| Focused feature/native acceptance | Approximately 180–320 TypeScript lines, preferably by extending existing fixtures/cases | Assertions distinguish publication knowledge, useful work and physical lifetime; truthful failure/teardown |
| Ordinary consumer wait seam and small caller | Approximately 30–65 changed/new TypeScript lines | Identical old/new maintained baseline source, genuine old regression, no new-API fallback or copied whole consumer |
| Existing packed harness additions | Approximately 60–110 TypeScript lines | Installed declarations, old missing-property negative, input identity and independent pins |
| Native positive polling removals | Small replacements, usually net reduction | Preserve independent Node/Chromium witnesses; do not replace canonical-head or adoption semantics |
| Three tutorial paths and exact outcome guidance | Approximately 100–180 Markdown lines in existing documents | Avoid assigning full Host implementation to each module author |
| Retention/provenance and exact-pin follow-through | Original archive plus original receipts and a small owning explanation | Producer versus retention identity; original CI bytes; no historical mutation |

Confidence is high that the source consumers need the early observation and that the legacy/current compiler split is necessary. Implementation line counts are medium-confidence estimates. Performance benefit, ordinary human ease and production adoption are unmeasured.

Do not add:

- A Host SDK, universal adapter, module registry, update queue or lifecycle per module/helper.
- A second authority/head, receipt database, cleanup stack, business-state owner or GM resolver.
- Automatic reconciliation, retry, rebase, latest-wins ordering, history eviction or business-command replay.
- UI subscriptions, a generic telemetry transport, an unbounded event buffer or a new global progress service.
- A guarantee that current head equals the generation in an old first observation.
- An assumption that useful adoption, native settlement or ownership release follows from the Promise resolving.
- A replacement of canonical-head/lost-ACK or adoption-specific observations with this publication result.
- A compatibility branch that allows the new-API proof to pass without the new API.
- Changes to the bytes or claims of retained `0.1.0`, Runtime/Custody Keeper work, GM/EF/plugin implementation, or product rollout.

The exact source/consumer files and evidence belong in the existing programme/review/qualification routes. This fragment creates no second status ledger. Before accepting implementation, reviewers must be able to identify both converted consumer paths, the removed glue/polling, the preserved legacy proof, and the new artifact's complete evidence chain.

## Inspected source anchors

- [Public model and original handle](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/models.ts).
- [Actual coordinator transitions](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/update-operation.ts) and [attempt/hold facts](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/src/features/update-operation/application/operation-state.ts).
- [Ordinary consumer and authority-wrapper wait](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/consumer-contract.ts).
- [Native Host cases](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/host-cases.ts) and [real authority-flight ordering discriminator](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/owned-runtime-authority-discriminator.test.ts).
- [Canonical-head observation and lost ACK through successor](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/qualification/composed-document/hosts/live-cases.ts).
- [Existing installed current/legacy harness and independent pin proof](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/tests/module/packed-consumer.test.ts).
- [Current tutorial](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/docs/tutorials/first-live-update.md), [consumer routes/declaration](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/docs/architecture/agent-module-reference.md), and [owning usage contract](https://github.com/agent-teams-ai/live-module-updates/blob/43c03c7a66776b80e0348d4fe7b51032e8b97a8c/docs/architecture/cooperative-operation-usage.md).
- [Original dual-runtime retained archive and provenance route](https://github.com/agent-teams-ai/live-module-updates/blob/e525b13352b2f17c3e04750797ec4fe899eacd5b/tests/module/fixtures/lmu/31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md).
