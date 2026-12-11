## 8. Continuity boundaries and future decisions

Ordinary A→B→C replacement inside one runtime can continue serving fresh work
while older admitted work retains its generation. Exhausting `maxAttempts`
refuses further fresh updates before acquisition; it does not itself close the
invocation boundary. Both properties belong in this increment's concrete tests.

Replacing the coordinator itself remains the selected
[ADR-0005 quiescent renewal](../decisions/0005-process-owned-postgresql-reference.md)
profile: seal new admission, join actual work, outstanding publication and
cleanup, close ingress and original process, then let a fresh process/epoch
reconstruct the same canonical head. There is one live runtime per authority
domain. The durable intent/acquisition limits in that profile survive renewal;
a new local coordinator is not unlimited durable history.

| Alternative | Useful result | Cost / why not implemented here |
| --- | --- | --- |
| Larger explicit finite budget plus S1 optimization | More qualified updates within the same accepted contract | Selected current option; still finite, no historical eviction |
| Bounded outer queue during quiescence | Could accept a bounded amount of work while execution is paused | New outer owner, byte/work/cancellation budgets and policy for prolonged unknown/debt; does not guarantee continuous execution |
| Hot transfer of coordinator ownership | Could preserve a stable ingress while coordinator ownership changes | Needs a selected handoff contract for admission, original handles, receipts, cleanup and effect fences; cannot run two coordinators on one domain |
| History eviction / external historical owner | Could change memory-growth behavior | Changes exact replay and identity-window contract, needs explicit durability/retention owner and failure semantics |

Record these as future decisions, not TODOs silently pulled into S1–S6. A concrete
product requirement for uninterrupted coordinator replacement, an observed
unacceptable finite-history bound, or a durable replay requirement is a trigger
for a separate owner/profile proposal. Runtime/Keeper work still needs the
explicit “ГО”; generic completion instructions do not change that pause. Do not
claim whole-system production readiness or unlimited live updates from this PR.

## 9. Failure policy, invariants and useful evidence

### 9.1 Preserve original outcomes

A `committed` receipt says what the authority committed for one attempt. It does
not promise that the generation is still current, that a product's useful probe
passed, that old work retired, or that every original authority call settled.
`firstPublication`, original `completion`, current `inspect`, useful adoption and
resource release must remain separately observable. Explicit recovery may improve
current state without rewriting historical outcomes.

No effect-level retry is added. A command may have performed an externally owned
effect before returning failed; its owner chooses idempotency and retry policy.
Retained code keeps its original continuation and nested generation, but reads
through a live state port follow that port's actual contract. Compatibility must
cover all still-permitted retained accesses, not only the freshly current module.

Do not treat a timer, abandoned observer, closed admission, settled wrapper,
failed generation lookup, global current-head read, or candidate cleanup count
as proof of actual original native-owner release. Reuse FD identity (descriptor,
device, inode) and browser listener witnesses; ensure closing one owner cannot
mistakenly count a reused descriptor or another registration.

### 9.2 Evidence layers and exact identities

| Layer | What it proves | What it does not prove |
| --- | --- | --- |
| Source proof and scratch comparison | Mechanism and bounded cost diagnosis; alternative comparison | Hosted/native qualification or product SLA |
| Strict authored source / public declarations | Selected TypeScript contracts, optional dependency boundaries and intended rejecting diagnostics | Useful runtime behavior |
| Installed ordinary current + legacy package | Actual package exports, byte identity, public consumer behavior and old pin independence | Native cleanup or private new API on old declarations |
| Native Node/Chromium and composed reference | Actual selected resource/authority/closure behavior and concrete useful outcomes | Arbitrary plugins, product rollout or every state-migration policy |
| 100/500 independent domains | Selected bounded isolation, useful work and native teardown under one process | A 500-module coherent graph or unlimited domain admission |
| Main CI and retained archive install | Reviewed merged source produced and retained a reproducible private artifact | Public npm availability or managed/production admission |

Every execution packet must bind source SHA/tree or local diff, exact runtime and
compiler, dependency/lock hashes, command/exit, expected scenario census, outputs,
original failures and artifact bytes. Preserve failed runs and setup failures with
their actual scope; a corrected rerun does not erase them. Never label queue,
running, skipped, cancelled, neutral or source-only review as PASS.

Correctness gates use independent expected values/counts and known original owner
identities. Performance samples are diagnostic only: separate cold setup, first
useful result, publication, old retirement and final cleanup. Include work counts,
concurrency and active resource observations alongside elapsed time. No broad
benchmark framework, tracing backend or generated-only expected oracle.

## 10. Execution, review and delivery procedure

### P0 — publish a concrete plan before production work

1. Use the repository's Docs Protocol find/preview/reviewed-digest/apply route.
   Retain the command receipts and do not overwrite accepted ADR or sealed evidence.
2. Publish this complete initial plan and bounded research packet to a Draft PR
   on the exact baseline. Keep implementation status honest in the PR body.
3. Review round 1: independent semantic, consumer/DX and qualification/scope
   readers inspect the complete draft against current source. Capture severity,
   exact location, evidence, correction and any deliberate remaining limitation.
4. Correct material findings. Review round 2 must examine the changed decisions,
   not merely repeat approval of the old text. Review round 3 uses a fresh
   cross-lane acceptance reading: ownership, adverse races, package lifecycle,
   duplicated helpers, selected scale axes and paused-owner scope.
5. A disagreement that changes a contract is resolved in this document before
   implementation. Routine bounded implementation choices are already authorized;
   do not ask the user to approve textual edits or the existing merge route.

### P1 — implement small mechanisms and real consumers

1. Implement S1 without history removal; run relevant existing lifetime/budget/
   shutdown cases and the bounded history regression. Compare diagnostic results
   using the same retained harness and exact production patch.
2. Implement S2 at actual observation sites. Test racing publication and explicit
   lookup before changing consumer glue. Preserve all original authority holds.
3. Replace the selected actual polling route. Keep deliberate canonical-head
   observation in lost-ACK composed cases, and useful-adoption callbacks, because
   those observe different facts. Do not rename all events to publication.
4. Extract only the shared native workload Host/FD primitives needed by existing
   W5 and S3. Keep old W5 semantics and output fields; the new campaign has its
   own explicit scenario census. Extend installation inventory/compiler coverage
   for every new staged source.
5. Add the selected readiness/state cases to their existing owning Host scenarios,
   with handwritten outcomes. Ensure all exits join/clean original resources;
   avoid test success that leaves pending work or cleanup debt behind.
6. Update JSDoc, usage, tutorial and agent reference once at their existing owners.
   Link the nine-field adoption declaration; do not fork it into another contract.

### P2 — local verification and repeated implementation review

1. Run `pnpm docs:protocol:check`; full `pnpm check` remains the repository gate.
   Use exact accepted Node/TS/development pins and current FMS/source-quality scope.
   Missing native platform tools are not replaced by stubs or test-only success.
2. Run focused local functional/installed checks where available. Hosted CI owns
   the exact native PostgreSQL, Electron and Chromium campaigns; wait for their
   real results before merge. Record which local checks did/did not execute.
3. Independent code review round 1 covers publication races, history capacity,
   cleanup/authority custody and retained state. Another reader covers test-oracle
   independence, package lifecycle and cross-project portability.
4. Fix actionable findings and add only regression tests that discriminate the
   reported error. Round 2 inspects the material corrections and revised evidence.
5. Final round performs an installed-consumer/readiness walk-through from public
   documentation, checks no old declaration falsely acquires the new API, audits
   scenario counts and verifies the exact diff that will merge. Agent execution
   is agent evidence, not independent human approval or a production customer.
6. Preserve every review round's scope and exact reviewed input; no invented
   APPROVED, no self-review labeled independent, no hidden findings suppression.

### P3 — merge source, retain actual artifact, verify final delivery

1. Push each useful commit immediately. Update the Draft PR with implemented
   behavior, pending gates and review findings. Do not modify another owner's PR.
2. At the final source head, require native Node24 and Node26 success, full current
   and legacy installed checks, Docs/source/declaration/quality gates, repository
   admission and identity. Inspect review threads and fixes; preserve protections.
3. Verify the actual connected account and live applicable rulesets. Use the
   existing maintainer exception only if effective for that actor, exactly as
   AGENTS requires. Optional quota-exhausted review services are neutral, not an
   independent approval; a required gate is never waived as a convenience.
4. Remove Draft only after ready, merge the full reviewed expected head through
   the official route, then verify main commit/tree/author and await actual main
   CI results. A successful PR run does not substitute for resulting main.
5. Retain the exact new private 0.2.0 CI archive bytes and provenance from a
   successful producer run. Do not regenerate/repack an archive and call it the
   CI-produced artifact. Keep old 0.1.0 archive/provenance byte-for-byte unchanged.
6. Archive retention and tutorial pins may require a narrow follow-up PR because
   producer SHA/run and retained commit are only known after source qualification.
   Record the producer, retention and example-source identities separately; do
   not construct a self-referential commit pin or stop after only the first merge.
7. Qualify the current and retained 0.2.0 new-contract consumer, legacy0.1 baseline,
   unchanged sibling pin, and the actual published tutorial install. Main checks
   must cover the final retention/pin diff too. Record all URLs/hashes/run IDs.
8. Complete the ledger only after these concrete results. Public registry release,
   paused Runtime/Keeper and real product integrations remain explicitly excluded,
   rather than quietly declared completed by this library deliverable.

## 11. Acceptance and review ledger

This is the only live status ledger for this increment. Add concise dated rows
with exact inputs, findings/corrections and evidence links as work happens.

| Item | Required result | Current status / evidence |
| --- | --- | --- |
| S0 baseline research | Pinned LMU/OpenClaw sources, bounded alternatives, retained raw diagnostic and original failures | Completed locally; packet to retain with initial Draft |
| Plan round 1 | Independent semantic, DX and scope critiques of full plan | Pending |
| Plan round 2 | Material correction review with explicit resolutions | Pending |
| Plan round 3 | Fresh cross-lane acceptance/scope read | Pending |
| S1 history | No inner scan; full finite replay/capacity/custody regression | Pending |
| S2 first observation | Exact contract and complete adverse observation coverage | Pending |
| S3 selected scale | Installed100/500-domain useful/isolated/native teardown rows; H64/128/256/512 | Pending |
| S4 readiness/state | Concrete useful before/after readiness and selected retained access/effect policy | Pending |
| S5 DX/version | Three entry paths; actual consumer simplification;0.2 versus0.1 public declaration/package proof | Pending |
| Code review rounds | Independent initial review, correction review, final installed-consumer audit | Pending |
| Source PR / main | Exact reviewed head merged, both native runtimes and required checks passed on result | Pending |
| Artifact retention / tutorial | Original successful CI-produced0.2 archive retained; published install and final main verified | Pending |

### 11.1 Completion criteria

The in-scope result is complete when each selected lane and all required review,
installed/native, merge, main and retention results above have actual evidence;
no actionable P1/P2 finding remains; documentation states the selected guarantees
and limitations accurately; and another project can use the delivered contracts
without copying LMU internals or introducing a second capability owner.
