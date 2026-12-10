# ADR-0007: qualify the private library on two exact Node runtimes

Status: selected for private implementation and fixture qualification,
2026-12-10. Successful execution, source delivery, immutable artifact retention,
public release and product adoption remain separate observations.

## Context and authority

The owner requested completion of the remaining plugin plan after C6a. The
Orchestrator manifest-summary continuation uses Node 24.22.3 and 26.12.1, while
LMU's current package and retained private archive declare only Node 24.22.3.
Installing that archive under Node26 with engine enforcement disabled would
conceal an actual unsupported consumer boundary.

The selected continuation qualifies the existing LMU operation on both exact
runtimes. It adds no runtime implementation, public API, permission provider,
update coordinator or product Host. The cooperative scope and ownership in
[ADR-0001](0001-cooperative-update-profile.md) remain unchanged.

## Selected bounded change

1. The private candidate's Node engine is exactly `24.22.3 || 26.12.1`.
   Do not infer support for every Node24 or Node26 release. Existing compiler,
   package manager, Foundation, GM, native-tool and artifact pins stay unchanged.
2. Reuse the complete existing native route, `pnpm check`, for each selected
   runtime. Each execution must perform its actual source checks, strict
   compilation, packed consumers, independent Hosts, signed artifact controls,
   PostgreSQL/process and Desktop cases. Record separate runtime artifacts.
   No missing-tool skip, smaller replacement test campaign or reused Node24
   result can establish the new Node26 observation.
3. The current PostgreSQL/desktop campaign consumes the current built and packed
   LMU package through its public exports. Capture archive SRI, every installed
   member's bytes, the current source identity and the strict consumer inputs.
   The historical `25679d10` archive and its provenance remain immutable.
   This narrowly supersedes ADR-0005's exact archive/runtime choice for the
   maintained campaign; all authority, receipt, exclusion, recovery and native
   cleanup obligations in that ADR remain unchanged.
4. Electron retains its separately verified official distribution and embedded
   Node/Chromium versions. Running the outer qualification owner on Node26 does
   not rename Electron's embedded runtime or qualify another Desktop target.
5. After both actual runtime campaigns pass on the reviewed source, preserve a
   resulting-main producer archive and its original receipt through the existing
   immutable TEST retention route. A consumer pins the merged retention commit
   and real integrity, then qualifies its own installed adapter. This is not an
   npm publication or production admission.

## Bounded CI selection

The existing Node24 `native-library` result remains required and is selected for
every workflow event. The additional Node26 run uses one small repository-owned
complete-change classifier, executed from the trusted PR base. The first
adoption, pushes and explicit qualification select both runtimes.

Only a complete PR containing independent Markdown under `docs/plans` or
`docs/reviews` may omit Node26. Other paths, shared inputs, manifests, locks,
package README, workflow/selector changes and unknown ownership select it.
Read every PR-files page, include both rename paths and deletions, and verify
the original base/head identities and total count again after observation.
Unavailable or incomplete input and the provider's 3,000-file boundary select
execution. The always-evaluated final gate requires successful classification
and every selected runtime; a recorded omission is not executed test evidence.
An infrastructure failure before classification prevents the dependent native
jobs from running and fails the final gate. It is neither a permitted omission
nor a successful native qualification. The native job and its setup dependency
remain unconditional for the existing repository-admission route.

This follows the existing
[CI selection rule](https://github.com/agent-teams-ai/.github/blob/main/docs/engineering-quality-standard.md#ci-selection-and-project-boundaries)
without a general selector framework or a second process runner. The baseline
Node24 job and separate portable authoring-reference workflow are not weakened.

## Alternatives and remaining evidence

Keeping a separately installed Node24-only Orchestrator test workspace is
technically possible but introduces another tooling boundary for the same
portable library. It does not meet the selected Node26 consumer need.
An engine override or checkout-source alias is not a qualification alternative.

The [execution continuation](../plans/competitive-extension-implementation-plan.md#node26-private-consumer-continuation-2026-12-10)
records delivery and remaining evidence. This decision selects the candidate;
it does not claim that the new native campaign has already passed.
