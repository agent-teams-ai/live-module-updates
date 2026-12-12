# Repository bootstrap status

## Current LMU repository continuation, 2026-12-11

The [active LMU-only completion map](docs/plans/competitive-extension-implementation-plan.md#lmu-only-continuation--2026-12-11)
governs this continuation. The older sections retain their original dates,
toolchain identities and admission observations; they are not the current
instructions for selecting a Docs profile or remote protections.

The continuation's original checkpoint was LMU main `e525b13352b2f17c3e04750797ec4fe899eacd5b`.
Its [native](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583365598),
[packed](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583365474)
and [source-admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48583366065)
checks passed. The source inspector's `configured_not_qualified` result describes
its inert configuration check; it is not a failed native campaign or production
admission.

### Portable documentation and native validation

[LMU PR #60](https://github.com/agent-teams-ai/live-module-updates/pull/60),
merged as [`0716fed281fcffacd10e3dce9973a9aca903ed0e`](https://github.com/agent-teams-ai/live-module-updates/commit/0716fed281fcffacd10e3dce9973a9aca903ed0e),
delivered the published portable `@agent-teams/docs-protocol@0.6.2` as an exact
development dependency in the existing pnpm lock. The package's official
[portable guide](https://github.com/agent-teams-ai/engineering-foundation/blob/main/docs/reference/open-source-docs-protocol.md)
owns its support and recovery contract. Foundation 4.0.3, FMS 0.4.4 and Stack
0.4.0 remain the accepted source tooling; no managed Cohort is selected.

The inert [Docs profile](docs.config.yaml) uses the strict
[metadata sidecar](.docs-protocol/metadata.yaml) for the 47 existing maintained
Markdown documents. Five canonical category indexes bring the catalog to 52
documents. Accepted ADR text and existing sealed evidence remain unchanged;
the evidence tree is excluded from the authoring catalog. New documents use
the published preview/reviewed-digest/apply route and its templates.

The actual existing-corpus bootstrap preview refused its conflicting
`docs/README.md`. A separate empty starter passed the canonical reviewed apply;
its inert authority was then adopted as repository-owned data with the strict
sidecar. This does not claim that bootstrap apply succeeded over the existing
LMU corpus, and that corpus must not be moved or overwritten to make it succeed.

`pnpm docs:check` validates the catalog. `pnpm docs:protocol:check` adds the
existing `check:fast` source semantics. The complete `pnpm check` now starts
with Docs validation, so the unchanged native workflow runs it on every
selected runtime before its full native campaign. Local exact Node 26.12.1 /
pnpm 11.28.10 validation passed: a complete 52-document catalog with zero
diagnostics; published portable create/crash/recovery/apply qualification in
a disposable copy; and rejection of a duplicated ADR identity and an
unclassified new Markdown file. The real repository receives no probe ADR.
The [local onboarding archive](docs/research/evidence/docs-portable-onboarding-20261211/manifest.json)
retains original outputs and the limits of their local source binding.
PR #60's reviewed head `b9d337290240904c2933a914ead0a0e63437ed9a` has a successful
`commit-author-identity` status. Resulting main `0716fed281fcffacd10e3dce9973a9aca903ed0e`
passed [Native 48806164858/2](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48806164858/attempts/2),
[Packed 48806164660/2](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48806164660/attempts/2)
and [source admission 48806165160/1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48806165160/attempts/1).
The original failed [Native attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48806164858/attempts/1)
and [Packed attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48806164660/attempts/1)
remain failures; the successful later attempts do not rewrite them. Identity
reports on PR heads, so no identity status or four-context success is claimed
on the squash main SHA. Earlier results do not certify a new head.

### Central registration and enforcement remain separate

[Central PR #595](https://github.com/agent-teams-ai/.github/pull/595) merged the
individual LMU registration as `pending_classification` at
[`196356a0f1f1d7fddcede5afcbb9d6fa4ee2c7c8`](https://github.com/agent-teams-ai/.github/commit/196356a0f1f1d7fddcede5afcbb9d6fa4ee2c7c8).
Its two selected push workflows passed:
[CI 48806620523/1](https://github.com/agent-teams-ai/.github/actions/runs/48806620523/attempts/1)
and [Node24 compatibility 48806620815/1](https://github.com/agent-teams-ai/.github/actions/runs/48806620815/attempts/1).
This is a pending registration observation; it does not turn the dated complete
inventory or a configuration check into positive qualification. The Central source inspected at
`cfa60f1a3e9b2d55cfc1c0b5279bdb78c22c46b1` has no ordinary first-admission
variant for a newly registered repository: its portable authorizer reads only
already-admitted historical policy rows, while its individual supplement
requires `pending_classification`. The historical admitted shape requires
managed coordinates. LMU must not fabricate those coordinates, copy another
consumer, or install a caller that cannot be authorized.

The native portable route above is installed independently of that upstream
gap. Full Central ordinary admission needs its governance owner's reviewed
source successor: reuse the existing individual-registration authority,
explicitly distinguish an ordinary candidate from admitted hosted evidence,
and retain the existing trusted artifact/caller checks and all historical
managed records. It is separate Central implementation work, not a replacement
registry or hidden LMU runtime dependency.

### Required checks installed; live qualification remains separate

The [installation readback](docs/research/evidence/lmu-required-checks-20261211/readback.json)
records the owner-authenticated Settings installation on 2026-12-11 at main
`0716fed281fcffacd10e3dce9973a9aca903ed0e`, followed by GitHub plugin API reads
of the actual ruleset IDs. Its result is **`configured_not_live_qualification`**.
The existing identity caller retains the accepted alias-aware Central revision
`77a0f46cbfc7688cbabbe12ee819e50ba6f64234`.

| Installed active ruleset | Required contexts |
| --- | --- |
| [29291406 — Commit author identity](https://github.com/agent-teams-ai/live-module-updates/rules/29291406) | `commit-author-identity` |
| [29291958 — LMU native quality and admission](https://github.com/agent-teams-ai/live-module-updates/rules/29291958) | `native-library`, `native-qualification-gate`, `admission / repository-admission` |

Both new rules target the default branch, use strict required status checks
bound to GitHub Actions integration `15368`, and have no bypass actors. The
authenticated installation actor's readback is `current_user_can_bypass: never`
for both. Existing history/review ruleset `28503084` and its settings remain
unchanged. The three native/admission contexts succeeded on resulting main;
the identity success belongs to the reviewed PR head identified above.

The owner-authenticated organization and repository Actions Settings UI showed
`default_workflow_permissions: read` and
`can_approve_pull_request_reviews: false`, unchanged. The repository approval
control was disabled. These are visible Settings observations, not administrative
API responses. Administrative API reads still return HTTP 403 to the integration;
that capability limitation no longer prevents recording the installed rules and
their actual readback through the available owner route.

No new PR-specific merge-denial experiment or all-organization administrative
API audit is claimed. The selectively emitted `native-library-node26` and
path-filtered `portable-document` job are not unconditionally required; the
aggregate enforces every selected native lane. The central Docs context is not
installed while ordinary first-admission remains pending. Configuration readback,
successful source checks and live enforcement qualification remain distinct.

Source implementation, ordinary Docs adoption, Central registration, effective
remote enforcement, exact private artifact qualification and product admission
remain separate facts. Private artifact delivery is selected under ADR-0001/0007;
public npm release follows ADR-0008 and is a separate act with its own evidence.

## Historical tooling migration, 2026-11-27

The owner requested the latest compatible development graph in the single
[PR #12](https://github.com/agent-teams-ai/live-module-updates/pull/12).
[ADR-0006](docs/decisions/0006-current-tooling-adoption.md) records the genuine
Foundation 4.0.3/FMS 0.4.4/Stack 0.4.0 migration, schema-5 coverage, public
FMS projection and Stack-owned compiler projects. The maintained static reference
has its own upgraded Foundation/FMS lock and separate native route.

Canonical locks and topology were generated by the actual installed tools in
[preparation run 46001466080](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46001466080);
the [receipt](docs/research/evidence/tooling-module-reuse-20261127/preparation.json)
preserves source/input/output identities. Preparation is not frozen final-source
qualification. Native checks and normal admission are tracked by the same PR
and [review record](docs/reviews/tooling-and-module-reuse-2026-11-27.md).

The [repository-admission caller](.github/workflows/repository-admission.yml)
uses the accepted immutable Central revision
[`57e3f5b91a9a0699b50d3553009b13112e0b1823`](https://github.com/agent-teams-ai/.github/commit/57e3f5b91a9a0699b50d3553009b13112e0b1823)
delivered through [PR #447](https://github.com/agent-teams-ai/.github/pull/447).
Its schema-5 inspector recognizes the selected 4.0.3 / 0.4.4 / 0.4.0 graph.
The accepted FMS v1.1 content pin and adoption digest remain unchanged. The
[delivery review](docs/reviews/tooling-and-module-reuse-2026-11-27.md#delivery-reconciliation-2026-11-28)
records the earlier hosted results, local reconciliation evidence and remaining
final-source gates. A successful source-admission result is
`configured_not_qualified`; managed Docs, central registration and remote
required-check enforcement remain separate observations.

## Accepted production-source checkpoint, 2026-11-26

The repository now contains substantive `update-operation` implementation and
clean installed consumers in the single [LMU PR #9](https://github.com/agent-teams-ai/live-module-updates/pull/9).
[ADR-0002](docs/decisions/0002-production-source-adoption.md) records the first
production-source adoption, and the [source ownership guide](docs/architecture/source-ownership.md)
defines its one immutable FMS v1.1 profile, complete compiler/source coverage,
strict quality route and native positive/negative controls. `pnpm check` runs
the complete native route; individual fixture results do not replace it.

The packed package contains substantive behavior. Its ordinary entry
has no runtime dependencies; Resources is an optional peer for the separate
adapter entry. The initial native tooling graph is Foundation 3.0.0, FMS 0.3.0,
Stack 0.1.1 and TypeScript 7.0.2. Compiler resolution is checked through the
actual tooling graph. No earlier production quality profile existed to downgrade.
The attempted newer Foundation inspection was not adopted or represented as a
managed Docs cohort. The ADR records why this exact graph fits the current
native source-admission schema.

The current central source inspected is
[`89b5d7c`](https://github.com/agent-teams-ai/.github/tree/89b5d7c512d9c4b5ae63709857a0d71cb2e6d178).
Its repository checker reports `configured_not_qualified` with no configuration
issues for this source. That is not positive qualification. Separate facts:

- The exact central repository-admission and commit-identity callers are
  configured; hosted results belong to the actual source revision.
- Central registration of this repository and managed Docs initialization are
  still pending. The observed stable33 producer cohort is `QUALIFIED` for its
  named canary, not `RECOMMENDED` for arbitrary consumers; it is not silently
  adopted here. No Docs exemption or copied consumer identity is introduced.
- The rulesets endpoint returns no rulesets. The GitHub integration cannot read
  legacy branch protection (HTTP 403), so remote enforcement is unverified.
  Successful CI does not establish enforced protection.
- The missing tracked `CLAUDE.md` was added as a short route to `AGENTS.md` after
  confirming it was absent in this checkout. No owner-local ignored file was
  overwritten.
- Public npm release is selected in ADR-0008 and runs only through the manual
  `npm-release` workflow; stronger runtime profiles and product adoption remain
  separate owner decisions and qualification tasks.

The [qualification matrix](docs/research/foundation-qualification-matrix.md)
owns runtime evidence. The source adoption, exact checks, managed Docs,
registration, remote enforcement and public delivery are distinct axes.

## Historical creation and research bootstrap, 2026-11-23

The following observations describe the initial research packet. Their
research-only status is superseded by the production-source checkpoint above;
their original source identities and capability limitations remain historical.

The original creation-capability check was **2026-11-23, 16:39 UTC**.
The owner's subsequent real GitHub creation supersedes that original limitation.

## Verified new repository identity (2026-11-23)

- Public organization repository: [agent-teams-ai/live-module-updates](https://github.com/agent-teams-ai/live-module-updates).
- GitHub repository ID: **1469193941**; visibility **public**; default branch **main**.
- Initial committed main HEAD: **5ba2eca9a175b3cff40fd9725b86b658aece1c47**.
- The first main tree contains **17 regular project files**; the transfer manifest describes **18**, including CLAUDE.md. The owner reports that a global .gitignore excluded their local CLAUDE.md. This research change does not overwrite that local ignored file.
- Creation and initial research transfer are observed; central **classification / pending registration**, required-check enforcement and production FMS/Docs/quality admission are **not** established by these facts.
- This directory remains a **research/specification** repository. No runtime package, accepted public API, library E2E or release is implied by its existence.

## What is prepared

This directory provides current architecture, a critical industry register,
reviewed experiment evidence, unresolved choices and immutable history routes.
The library scope is portable and intended for open-source consumers. The
maintained qualification fixtures exercise real package/runtime boundaries
before products exist; their test packages are not released runtime packages.
The [qualification matrix](docs/research/foundation-qualification-matrix.md)
separates those results from production bootstrap and consumer adoption.

The name describes the capability without an Agent Teams or framework prefix.
**Historical note:** before the owner's action, the recovery lookup returned
HTTP 404, and the earlier agent could not observe a remote. That finding was
correct at its inspection time but is **superseded** by the verified repository
identity above. A missing repository is never inferred from an unauthenticated
search result alone.

## Historical creation capability observed (before the owner action)

At the recheck, the active GitHub connector could publish to the existing
authorized research repository but exposed no repository-creation operation.
`gh auth status` reported no authenticated CLI account. The available browser
operation reported:

> Browser access requires the originating browser context. Open ChatGPT in the
> browser with the connected extension and try again.

This historical check did **not** create the remote. The owner later created
and pushed it through their authenticated CLI; the immutable repository ID and
initial commit are now recorded above. The fact of creation does **not** imply
that a central ruleset, organization registration or qualification was installed.
The original native results still belong to Extension Foundation at
`cc07959309f65ab2401f838c982911743075fe1e`.

## Onboarding sequence after actual creation

1. **Observed, research-only:** the owner created the public repository, pushed
   initial main, and the repository identity was independently read. The source
   Apache-2.0 license and notices remain part of the transferred packet.
2. **Partially complete:** main contains 17 of the 18 manifest-listed current
   files. Resolve CLAUDE.md through a reviewed tracked-file addition after
   checking the owner's unchanged local contents; do not discard or overwrite
   the globally ignored local file. Historical packets remain referenced as
   immutable sibling evidence; they are not blindly unpacked over current files.
3. Classify and register the actual repository through the central pending
   registration route. Individual registration is not a complete organization
   census or positive qualification.
4. In the first production bootstrap, adopt full immutable FMS v1.1 with the real
   feature, layer/source mappings, strict compiler coverage, suppression policy,
   positive/negative fixtures and complete native gates. Foundation remains
   development-only. No stub public package or empty feature precedes its
   substantive behavior and consumer proof.
5. Choose an eligible exact documentation/tooling graph through its owning
   admission process. Use reviewed preview/apply for Docs initialization and
   the exact central identity/admission callers. Do not copy this research
   source repository's managed consumer identity.
6. Observe checks on actual final source, then separately observe required-check
   enforcement. A configured caller, successful local checker or package
   release does not establish enforced remote protection.

The source authority is the organization
[repository admission](https://github.com/agent-teams-ai/.github/blob/0b44c64c824f536bd1b085341e7669bcc64ef124/docs/repository-admission.md)
and [registration](https://github.com/agent-teams-ai/.github/blob/0b44c64c824f536bd1b085341e7669bcc64ef124/docs/repository-registration.md)
guidance inspected for this preparation. Recheck current guidance when the
repository actually enters that process; do not reinterpret a dated observation
as permanent authorization of a changed tool graph.

## Historical tooling-graph observation

The inspected central registry's last RECOMMENDED cohort is
`docs-2026-10-03-stable31`: Docs Protocol 0.6.2, Agent Teams preset 0.3.2 and
Engineering Foundation 1.7.2, with its exact transitive closure and workflow.
Current public release metadata separately lists Foundation 3.1.0, FMS tooling
0.3.2 and stack-toolchain 0.2.0. Those facts do not prove that the newer combined
graph is eligible for managed consumer admission.

Reconcile a production implementation's quality requirements with an eligible
cohort. The bounded test fixture records its own exact compiler/runtime graph;
that execution does not silently admit a production tooling profile. Do not independently mix those pins, downgrade an adopted quality
profile, or declare a blanket Docs exemption to obtain a green bootstrap.
Producer graph qualification and consumer admission have their existing owners.
This research task changes neither the central registry nor existing pins.

## What the original research packet did not assert

There is no accepted public API, package release, FMS conformance, managed Docs
admission, production host adoption or whole-library comparative E2E here.
Executed mechanism results retain their exact limited scope in
[validation](docs/research/validation.md). Representative test Hosts do not
wait for product selection. Applicable Q1-Q7 choices for a complete update
profile and later production adoption remain explicit, not scaffold defaults.
