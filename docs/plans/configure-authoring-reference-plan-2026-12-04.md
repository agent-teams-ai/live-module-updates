# Configure authoring reference — implementation packet, 2026-12-04

Status: implemented and qualified for the selected trusted TEST profile; exact
source-bound hosted evidence is recorded below.
Baseline: live-module-updates main `aabc9a80b46d20a68f62ef093b0b0716f688854e`.
The initial packet preceded source implementation. Local source checks, executed Node
qualification, hosted Chromium qualification, accepted source and product
admission are separate observations.

## 1. Goal and selected scope

Extend the existing trusted composed-document Host with one useful authoring
cycle: bounded data-only Format draft -> check -> immutable candidate -> existing
impact preview -> existing LMU apply -> manual repair after refusal or failure.
Already-running independent Node and Chromium Hosts must produce the authored
format through the real Document/Format/Export/Summary closure.

The exact JSON shape is `{ "version": 1, "titlePrefix": string, "bodyPrefix": string }`;
additional fields and other value types are refused.
The known Format implementation appends the decimal revision to the title prefix
and preserves document text after the body prefix. The author supplies JSON
source and a separate intent string. Raw source, canonical behavioral config,
implementation provenance and publication authority remain distinct.

This is Configure only. It neither imports nor evaluates submitted code, adds a
renderer/framework, nor installs arbitrary plugins. It adds no public LMU API,
package, dependency, workflow, SQL schema, EF mechanism, process cohort or second
graph/lifecycle/receipt owner. The existing cooperative effect policy remains:
held old work retains its formatter, but a late protected export may be refused
by the current-generation receiver.

## 2. Existing authorities and source boundaries

Reuse [ADR-0003](../decisions/0003-composed-runtime-ownership.md) and the
[maintained reference](../../tests/qualification/composed-document/README.md).

- `hosts/generation-owner.ts` remains the candidate/factory catalogue and uses
  the existing Resources preparation adapter.
- `hosts/runtime-host.ts` retains its actual `impactBasis`, `preview` and
  `applyPreview`. Draft revision checks supplement author interaction; they do
  not copy canonical head/basis or ownership revalidation.
- Installed LMU owns invocation, attempts, publication, reconciliation,
  retirement and original results. Resources owns physical cleanup.
- Native environments retain document state, schema, grants, delivery and native
  resources. Source/intent never grants authority.
- The fixture installer measures core/adapter/reference archives, author source
  and the complete Host source inventory. Candidate identity binds those measured
  inputs to canonical config; equal GM plan digests do not establish equal behavior.

LMU #24 is a separate draft at `518caf0669d4cece8100ca3ad829acfad1084e26`.
This implementation does not edit its cohort, PostgreSQL, portable application,
EF archive or workflow files. The coordinator owns any competitive-ledger links.

## 3. Concrete file map

| File | Work |
| --- | --- |
| New `tests/qualification/composed-document/hosts/configure-authoring.ts` | Bounded draft/check/preview interaction, diagnostics, exact revision/token identity and session-only raw source/intent preservation. |
| `tests/qualification/composed-document/hosts/generation-owner.ts` | At most four Configure bindings; immutable config captured by the actual known Format factory and candidate closure. |
| `tests/qualification/composed-document/hosts/runtime-host.ts` | Wire Configure to the catalogue, compatibility, preview and apply; no second publication path. |
| New `tests/qualification/composed-document/hosts/configure-cases.ts` | Shared meaningful Node/Chromium cases with independent useful-output and custody assertions. |
| `tests/qualification/composed-document/hosts/host-cases.ts` | Register cases in the existing campaign. |
| `tests/module/composed-e2e.test.ts` | Extend independent exact scenario census. |
| `tests/qualification/composed-document/README.md` | Copyable journey, limits and accurately scoped evidence. |
| This packet | Invariants, review passes, actual commands/results and outstanding evidence. |

Split a small parsing/types helper in the same Host directory only if actual
maintainability gates require it. The installer already discovers the complete
Host inventory and checks combined strict Node/browser compiler coverage. No
new runner or source-check exemption is needed.

## 4. Finite state and input limits

The interaction owns one current draft, one current checked result and one
current preview. It is not an operation journal. Original update handles and
failures remain owned by LMU and the caller.

| Selected TEST limit | Value and behavior |
| --- | --- |
| Raw JSON source | At most 4,096 UTF-8 bytes. |
| Intent | At most 1,024 UTF-8 bytes. |
| Each prefix | At most 128 UTF-8 bytes; empty strings are valid. |
| Configure bindings | At most four successful new checks per Host session. |
| Recheck | Same unchanged draft returns the same checked identity without another binding while its current compatibility base remains supported. |
| Edits | Every accepted edit advances a monotonic revision, including A -> B -> A, and invalidates checked/preview state. |
| Invalid input | Bounded malformed/unsupported JSON and its intent remain available. Over-limit edits are refused without retaining unbounded input or replacing the preceding bounded draft. |
| Exhaustion | Refuse before evaluation/acquisition; no history reset, altered-payload attempt reuse or automatic renewal. |

Each successfully checked new revision receives a fresh immutable generation ID.
Reverting to an earlier configuration is not replay of its earlier attempt.
Canonical values may be equal while authored revision/generation are distinct.
No candidate or original failure is rewritten.

Two bases remain distinct. Draft/check provenance identifies the measured
implementation and supported current schema value. Operational preview freshness
belongs to existing `impactBasis` (canonical authority and runtime census).
Unchanged recheck consults current compatibility; observed incompatibility
invalidates check/preview and preserves draft. Changed head/grant/work census
requires a fresh existing preview, not another check ledger. An unobserved
schema excursion back to the supported value is not claimed detectable.

Preservation is session-only: update, refusal and preparation failure cannot
discard current source/intent. Host restart, disk/browser crash recovery, sync,
automatic migration and AI rebase are outside this increment.

## 5. Required invariants

1. Raw source/intent are detached immutable strings. Checked config is a separate
   normalized immutable value. Apply never reparses current editable source or
   closes over a mutable caller object.
2. Actual factory and closure capture the checked config and measured code.
   The public Format contract stays at revision 1; GM remains composition owner.
3. Draft revision is monotonic. A -> B -> A cannot revive prior check/preview.
4. Only the current checked identity can request preview. After awaited existing
   Host preview completes, recheck draft revision and checked identity. A late
   old result cannot become actionable or overwrite newer interaction state.
5. Apply requires the exact current author preview and draft/check identity, then
   delegates to existing `applyPreview`. Reuse `impactBasis`, not another ledger.
6. Compatibility follows existing current schema/contract decisions. Do not add a
   historical schema epoch: schema/1 -> schema/2 -> schema/1 is judged by current
   compatibility and the existing canonical basis rules.
7. Check and impact preview construct no generation, acquire no native resources
   and cause no document write/publication. A bounded illustrative sample uses
   the same known pure formatter and immutable config without GM construction.
   Submitted code is never evaluated.
8. Refusal/failure preserves bounded draft and intent. Original handles/outcomes
   remain observable and immutable; manual repair creates an explicit new candidate.
9. Held work under configured A uses A's captured config while B serves fresh
   work. Native retention/release and late-effect policy remain with existing owners.
10. Host close retains normal runtime cutoff and cleanup debt. No alternate
    invocation/update owner or framework/product/isolation promise is introduced.

## 6. Acceptance cases

Seven shared native cases; expected useful strings are handwritten independently
of the implementation. Group related assertions under the invariant they witness.

| Case | Required observable result |
| --- | --- |
| Invalid draft -> repair -> useful | Retain exact bounded invalid source/intent with diagnostics and no evaluation/acquisition. Repair, check, preview and apply; actual Export/Summary emits authored output. |
| Immutable input and canonical identity | Later mutation of input object cannot change stored strings/config. Configurations sharing a GM plan have distinct closures and independently expected content. |
| Monotonic edit invalidation | Check/preview A, edit B then A. Old identities refuse before acquisition; fresh check receives a new generation. |
| Async preview completion | Begin genuine preview, edit/recheck before awaited completion. Old completion cannot become actionable or erase newer state. |
| Preparation failure -> repair | Existing failure leaves A useful and source/intent intact; repaired candidate becomes useful; original failed handle/result stays unchanged. |
| Held configured work | Hold configured work, apply another config, observe useful successor, then release old work and observe its original traces and actual retention/release under unchanged effect policy. |
| Finite catalogue/current compatibility | Unchanged recheck uses no slot; four bindings fit and next new check refuses before execution. Current incompatible schema refuses through existing port; restored supported schema is not rejected by an invented epoch. |

Existing head/basis, grants, borrowed-owner census, cross-domain, forged impact,
cleanup debt and native-resource controls remain in the same campaign. Do not
duplicate their complete matrices. Add a narrow rejecting control only if review
finds a new invariant lacks a meaningful independent oracle.

## 7. Three review passes

1. **Scope/architecture, before source.** Independent critique selected Configure
   only and the invariants above. Coordinator reviews this packet before edits.
2. **Implementation/failure paths.** Independent review checks mutable aliases,
   A/B/A revival, late results, budget allocation, source loss, generation/attempt
   identity and accidental new authority. Fix material findings before completion.
3. **Evidence/final diff.** Review useful native outputs, original failures and
   cleanup, exact inputs and unaffected gates. Distinguish local Node, unavailable
   local Chromium, hosted browser and product status. Correct claims to facts.

## 8. Validation and delivery

Pinned profile: Node 24.22.3, pnpm 11.25.0, TypeScript 7.0.2. Existing GM cohort,
Foundation/Stack profiles and eight packed archives remain unchanged.

From the repository root:

```sh
pnpm install --frozen-lockfile --ignore-scripts --engine-strict --strict-peer-dependencies
pnpm run check:fast
QUALIFICATION_SOURCE_SHA=local-working-tree-configure-reference node --test --test-skip-pattern='native Chromium' tests/module/composed-e2e.test.ts
```

This CLI selection executes the actual parent and Node subtest. It excludes the
Chromium subtest; the native reporter's two passes and zero reported skips do not
mean that Chromium ran. No committed test skip or altered complete campaign was
added. A working-tree result uses this explicit source label plus measured file
hashes; it must not be attributed to the baseline commit or a newer remote head.

Complete qualification in the existing native CI environment:

```sh
pnpm exec playwright install chromium --only-shell
QUALIFICATION_SOURCE_SHA="$(git rev-parse HEAD)" node --test tests/module/composed-e2e.test.ts
pnpm run check
```

The coordinator observed HTTP 403 downloading pinned Chromium locally. Retain
that environmental limitation; do not use an unpinned substitute or report
Chromium success without execution. Existing CI owns full browser/PG/Electron
prerequisites and resulting-source evidence.

The implementer makes no commits/pushes. The coordinator owns authenticated
connector publication, exact-head review/CI and merge. No Git identity or broad
capability substitutes for current owner authorization and successful checks.

## 9. Execution record

- Packet recorded before source implementation.
- Source/ownership, trust, draft/schema ABA and independent plan critiques passed
  within this scope. Root approved implementation after the base clarification.
- Root source/UX review corrections implemented: field-specific diagnostics and
  remediation; one frozen measured artifact input snapshot; exact accepted UTF-8
  boundaries; and the copyable example stops on a refused edit before checking.
- Independent implementation review: no blockers within the selected scope.
  Confirmed actual immutable factory capture, stale/ABA guards, useful outputs,
  original failure preservation and a held formatter call after an actual await.
- Implementation: complete for the seven selected reference cases. No public
  source, dependencies, workflows, PostgreSQL or EF source changed.
- Local `pnpm run check:fast`: passed. The final changed Host files also passed
  staged strict Node/browser compilation and unchanged native typed lint.
- Local original composed Node campaign: passed, 59 positive cases (including
  all seven Configure cases) and all 11 unchanged independent rejecting controls;
  eight genuine installed archives, native resources and cleanup. Its exact
  working-tree input/source inventories are retained in `identities.json` and
  `node.json` under `.qualification/evidence/composed-document/`.
- Local Node report SHA-256:
  `1e789c62aa6f1f4d332ba65dd1d6b0f0ad5c34e84f90e3859b8343036c0adfd8`.
  Source label: `local-working-tree-configure-reference`, not a qualified commit.
- Original failed local attempts were retained: test-helper union compile error;
  one interrupted rerun without evidence; parser-indexing narrowing compile
  error; and four redundant test comparisons rejected by typed lint. All actual
  source failures were corrected without changing checks, and the final original
  Node campaign passed. No failed run was represented as successful qualification.
- Hosted original full repository qualification: passed for source
  `099c16cfc744ca3847001832da55cd4ab1ce1ea7`; see the immutable evidence checkpoint
  below. The independent final UX review on that published head also found no
  blockers and verified the refused-edit correction and accurate sample/storage
  claims.
- Product adoption, durable draft storage and arbitrary-code authoring are
  outside this selected increment.

### Hosted evidence checkpoint

The original [native-library run 47229628312, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47229628312)
passed `pnpm check` on source
[`099c16cfc744ca3847001832da55cd4ab1ce1ea7`](https://github.com/agent-teams-ai/live-module-updates/commit/099c16cfc744ca3847001832da55cd4ab1ce1ea7).
Both composed reports were downloaded and inspected, including their exact
source, complete case census, useful Configure results and shared installed
input inventory. Each target passed 59 positive scenarios and all 11 existing
independent controls; all seven new Configure cases actually ran in each Host.

| Evidence | Observed identity/result |
| --- | --- |
| Real Chromium | Playwright 1.65.1, revision 1255, actual browser 159.0.8154.6; no browser substitute. |
| Installed input inventory, both Hosts | `3e1e0e67415ac4a68901a904ce438811014529c3989c8e3bb966608e32194090`; eight measured archives. |
| Node report SHA-256 | `f49d2760603b3a872ae88d904a4ff392534e75bc0a64769cfa50ffa7158d5dc4` |
| Chromium report SHA-256 | `06149999fddf3a3a9668f2412e9573778906f02d02d969ddc0cfb8143ea526b8` |
| Native artifact | `native-library-evidence`, ID `15785252718`; downloaded ZIP SHA-256 `bc4a041d61ad21d44e1b6468f92e321c442ee8b99697b37ff107460a60a6112c` matched GitHub's digest. |
| Separate packed qualification | [Run 47229628427, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47229628427) passed. |
| Repository admission configuration | [Run 47229629084, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47229629084) passed its bounded inert configuration check; this is not managed acceptance or product admission. |

The full gate also retained the existing PostgreSQL-authority and native Desktop
qualification. This does not turn Configure's Node/Chromium evidence into a new
Desktop editor, durable customization or arbitrary-code execution claim.
[Delivery PR #32](https://github.com/agent-teams-ai/live-module-updates/pull/32)
tracks final-head review/checks and, after merge, resulting-main verification.
Each result is recorded only after the corresponding action completes.
Subsequent documentation commits must pass the unchanged original workflows
before merge. This checkpoint remains evidence for the named source rather
than an assertion about an untested successor.

## 10. H1 follow-up packet — 2026-12-04

The accepted baseline is `5f874baa01610015a4882700531a87ce6297b206`.
The independently reviewed follow-up plan v2 selects one TEST Host correction:
a fresh preview must not promise a new application of an already used,
noncurrent generation. After CONFIG1 commits and an ordinary update selects B,
the original core operation correctly replays its original handle; that receipt
does not establish a new B-to-CONFIG1 publication.

Use the existing runtime attempt history and the known initial generation A in
Host preview. Preserve the unsettled-owner refusal before this check and the
current generation's `no-material-change` result. A failed attempt remains used
after native cleanup. Configure must retain the bounded source and intent and
explain the existing explicit `edit` → `check` → `preview` → `apply` route, even
when the user chooses the same source. Do not allocate a candidate implicitly.
Keep the core's original handle, completion, replay and reconciliation contract.
The existing attempt-bearing preview basis also rejects a candidate consumed
between preview and apply; no second ledger or apply guard is planned.

The source slice is limited to the TEST Host, Configure adapter/cases, composed
E2E census and this fixture's README/plan. Core, SDK, finite budgets,
dependencies, workflows and production admission remain unchanged. Before the
implementation change, add a regression for CONFIG1 → B and record its erroneous
`ready` result on the original Host. The same case covers initial A, the current
generation, a fresh same-source edit with useful output, original core replay and
the between-preview-and-apply race. Extend the existing failed-preparation case
to reject its cleaned-up spent candidate. Preserve all eleven rejecting controls
and update the exact positive census.

Validation uses the existing Node 24.22.3 / pnpm 11.25.0 / TypeScript 7.0.2
profile and original Node/Chromium routes. Working-tree source labels and
measured inventories identify new local evidence; the historical seven-case,
59-positive records above remain evidence for their named sources. Actual
baseline and final results will be appended after execution. The coordinator
publishes the reviewed source through the existing PR route and verifies
resulting main.

### H1 execution record

- The packet above was recorded before source changes. The installed Node,
  pnpm and initialized root/Foundation/Stack compiler matched the pinned profile.
- At 14:11 UTC, the original composed Node route ran the added regression against
  unchanged Host/Configure implementations. It failed with the first native
  witness `c.configure-used-preview-refused/observed-ready`, after entering the
  real case runner. The working-tree source label was
  `local-working-tree-configure-h1-regression-before`. This expected failure did
  not execute the later eleven controls and is not a successful qualification.
- The source correction uses the existing initial generation and attempt
  history in Host preview, plus an actionable Configure diagnostic. It introduces
  no additional apply guard or runtime state. Final results are recorded below
  only after their commands complete.
- `pnpm run check:fast` passed at 14:12:11 UTC; `pnpm run quality:typed`
  passed at 14:12:26 UTC with zero diagnostics. The composed fixture's unchanged
  strict staged Node/browser compilation and typed consumer checks also passed.
- At 14:13:24–14:13:48 UTC, the original complete composed E2E file ran with
  source label `local-working-tree-configure-h1-after`. Its native Node campaign
  passed all 60 positive cases, including eight Configure cases, and all eleven
  unchanged rejecting controls against eight measured installed archives. The
  new case delivered `Original r0\nmine seed` through fresh CONFIG2 after B,
  retained the original CONFIG1 completion and replayed handle, and rejected a
  consumed CONFIG3 preview with `stale-preview`. The failed-preparation extension
  also passed after native cleanup.
- Final local Node report SHA-256:
  `4b1c1ae1c9b9c4f0b243c3aefd98d50e29dd3fdff644f4f16191e4c0e56f671a`.
  Installed input inventory SHA-256:
  `702d8665ce9419117cbc1fd17ed573ed02657d877fb7c2c2a3bf9c292605d8b0`.
- The complete E2E command exited 1 because the Chromium subtest could not launch
  its missing pinned executable. The preceding ordinary Playwright install for
  shell revision 1255 / browser 159.0.8154.6 failed with HTTP 403. No Chromium case
  executed locally, and no substitute or committed skip was introduced. The
  coordinator must obtain original hosted full-gate evidence for the published
  successor; the prior source's browser result is not transferred to this diff.
- Independent final source review found no material issue in the guard ordering,
  original operation preservation, explicit fresh edit or race witness. The
  final diff is limited to the six planned files; `git diff --check` passed.


### Hosted H1 follow-up evidence — resulting main 2026-12-04

The H1 source correction is now published through merged PR #33. Resulting main
is `916a8236e802565feeb192c51f13b0f13d84641e`. This supersedes the earlier
H1 note that hosted Chromium evidence was still pending for the published
successor. The earlier local HTTP 403 remains an accurate local-environment
observation, but it is no longer an outstanding hosted-evidence gap for this
source.

The original [Native library checks run 47354812899, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47354812899/attempts/1)
completed SUCCESS on that exact main SHA. Its downloaded
`native-library-evidence` artifact (ID `15851339337`) has ZIP SHA-256
`58cb976f88e3a01bf15863ff4953ae4e4ef71cf5756e415147f04315f03f0a69`.
Both reports were opened and parsed from the downloaded artifact:

| Report | Exact source | Result | Positive cases | Rejecting controls | Configure cases |
| --- | --- | --- | ---: | ---: | ---: |
| Node | `916a8236e802565feeb192c51f13b0f13d84641e` | PASS | 60 | 11 | 8 |
| Real Chromium | `916a8236e802565feeb192c51f13b0f13d84641e` | PASS | 60 | 11 | 8 |

Both reports bind the same installed-input inventory SHA-256
`702d8665ce9419117cbc1fd17ed573ed02657d877fb7c2c2a3bf9c292605d8b0`.
The exact report SHA-256 values are:

- Node: `75050ad750d348ab226eca19125c008b0975555000658481dd7d0727e3ba162e`
- Chromium: `25453362ee0d4b3f7973680937c6c48a4b19c4031406e9bc7e172a9a04595b61`

The eight Configure cases include the spent-generation/same-source fresh-edit
regression. All eleven negative controls have observed status `rejected`.
The artifact also retains the full native campaign material, including the
actual Chromium version, native display journal, packed consumers and
PostgreSQL/EF operation evidence.

Separate same-source results on resulting main:

- [Packed headless fixture qualification run 47354812982](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47354812982): SUCCESS.
- [Repository admission run 47354813518](https://github.com/agent-teams-ai/live-module-updates/actions/runs/47354813518): SUCCESS for its bounded inert configuration check only. This is not managed acceptance, production artifact admission or product Host admission.

PR #32 (bounded Configure authoring) and PR #33 (spent-generation preview correction)
are both merged. The resulting-main evidence above qualifies the bounded
cooperative TEST reference and its actual Node/Chromium Hosts. It does **not**
qualify a production Agent Teams Host, durable authoring across restart,
arbitrary submitted code, public Plugin SPI, or the separate LMU #24 producer/
cohort lane. Those remain independent gates.
