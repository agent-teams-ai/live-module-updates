# Native document management reference

This is the selected J0/E3 **TEST** profile in
[ADR-0005](../../../docs/decisions/0005-postgresql-authority-reference.md#selected-j0-and-electronlinux-management-reference).
It provides one real Electron/Linux management view over the existing signed
PostgreSQL document Host. Source implementation is present. Native qualification
requires the complete report from the exact reviewed source; no Electron PASS
is inferred from the earlier Node or Chromium campaigns.

## What owns what

| Owner | Responsibility |
| --- | --- |
| Existing PostgreSQL Host | Canonical head/basis, immutable installation facts, original requests/receipts, native acquisitions, serving gate and original accepted operations |
| Installed LMU operation | Preparation, publication, admission, held old calls, adoption, retirement and cleanup recovery |
| Actual EF/Resources owners | Signed artifact verification, finite evaluation and the same physical generation resources used by ordinary document author code |
| Electron main | Current window/frame receiver and bounded observation connections to one configured Host domain |
| Sandboxed renderer | Canonical list/detail projection, exact update review, original receipt query, disable/remove and explicit recovery; only personal draft state is stored locally |
| Native campaign | Independent SQL/kernel observations, real published fixtures and native Electron input/output evidence |

The Host runs independently of Electron. Closing or crashing a window does not
own the accepted operation. Main's normal exit destroys and joins only its own
observation sockets, removes its receiver and leaves the Host alive. Reconnection
queries the same original operation. The renderer never forwards arbitrary Host
commands, fixture controls, SQL or artifact transport configuration.

## Maintained source and native inputs

`main.ts`, `preload.ts`, `renderer.ts` and `management-client.ts` are maintained
strict TypeScript. `index.html` and `style.css` provide the small semantic view.
The adjacent PostgreSQL `management.ts` reads all canonical facts in one real
statement snapshot. Its exact update preview uses the existing durable accept
and LMU path; apply never silently refreshes the expected head or basis.

The view distinguishes selected canonical state from local serving knowledge,
useful document output, held generations and original/current cleanup reports.
An original receipt remains observable while serving is closed. Cleanup recovery
does not rewrite an earlier incomplete outcome. Removal requires the original
reviewed source set, a disabled installation and actual released custody; it does
not delete user document bytes or the personal draft.

The native runner pins Electron **45.5.0**, Node **24.22.3** and Chromium
**156.0.8078.109** from the official Electron release. The
[input manifest](../../module/fixtures/electron/input.json) records the exact
123,890,853-byte Linux archive, all 72 regular distribution files, and actual
1,197,678-byte public declarations. `desktop-inputs.ts` verifies complete file
inventory and byte hashes before the application is launched. The helper's
successful verification proves input identity, not application behavior.

Playwright **1.65.1** launches the verified executable with
`chromiumSandbox: true`. Both sandbox-disabling switches are rejected. The native
gate requires the shipped `chrome-sandbox` helper owned by root with mode 4755,
checks the trusted preload's actual sandbox flag and records runtime versions.
No browser-only substitution, AppArmor/sysctl bypass or `--no-sandbox` is allowed.

Under [ADR-0007](../../../docs/decisions/0007-dual-node-private-qualification.md),
the maintained campaign installs the current built and packed LMU library,
recording its actual source, archive integrity and complete member inventory.
The historical retained source `25679d10ddc6d24f5ba31aefc93fe61875f72060` and
SHA-256 `334cb34a4ed477b2187441cb379508aa80ececbfe803eba8ae9a1672906b6db0`
remain unchanged historical evidence. The PostgreSQL staging verifies the real EF/Resources and ordinary
author archives, their complete leaf inventories and public declaration inputs.
Desktop compiles against those staged sources and the exact official Electron
declarations. The preload alone is staged with a `.cts` extension for Electron's
native sandbox CJS loader; no handwritten SDK declaration shim is used. The
source and emitted JS/CJS/HTML/CSS identities are retained independently.

## Execute the selected gate

Use the exact Node and pnpm versions declared in the root package and the frozen
dependency graph. The existing native CI workflow installs the selected
PostgreSQL 19.0 tools, exact verified OCI/signing/registry tools, browser inputs,
Electron distribution and Xvfb. A private Xauth-protected Xvfb service runs as the
runner user with TCP disabled; actual `xdpyinfo` verifies readiness. The separate
gate step keeps the ordinary supported shell and executes the complete route:

```sh
pnpm install --frozen-lockfile --ignore-scripts --engine-strict --strict-peer-dependencies
pnpm check
```

CI always joins its original display service and retains its journal. A successful
synchronous stop may leave either an inactive loaded unit or an already unloaded
transient unit; missing unit state alone never proves cleanup. An occupied display
refuses setup without unlinking or connecting to a foreign server. Local callers
may use the ordinary `xvfb-run` wrapper shown below; it is not a supported shell
adapter for the repository's bounded inert admission checker.

For a focused native run after the same prerequisites are installed, set
`EF_ARTIFACT_TOOLS_DIR` and `LMU_ELECTRON_DIR` to the verified tool and extracted
Electron directories, and select the existing PostgreSQL test:

```sh
xvfb-run --auto-servernum --server-args="-screen 0 1280x900x24 -nolisten tcp" \
  node --test tests/module/postgres-authority-e2e.test.ts
```

`LMU_POSTGRES_BIN` may select the actual PostgreSQL 19.0 binary directory.
PostgreSQL uses a private Unix socket and normal durable settings. Missing
native tools or a forbidden socket fail the gate; they do not produce skips.
The earlier local workspace rejected PostgreSQL Unix socket creation with EPERM,
so source/type/staging checks must remain distinct from required CI-native proof.

The first [PR #22 native run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46196009304)
on `5938c1dd34907306ef2f661a8aee7d3cab24dfb9` genuinely failed before its first
Electron window. Source inspection also found a startup hazard: awaiting
`app.whenReady()` at module scope can block the ESM entry that Electron itself
awaits before announcing readiness. The entry now registers a readiness
continuation after synchronous security/configuration hooks.

The next executed [native run](https://github.com/agent-teams-ai/live-module-updates/actions/runs/46204993502)
on `0ea2746157e1b1b3ef008bb3118e57efb294887e` still failed before a window;
its retained actual runtime observation records `app.isReady() === true` and zero
windows. Its exact `argv` proves the earlier configuration lookup selected
Playwright's `--remote-debugging-port=0` switch instead of the configuration file.
The public custom-executable launch preserves those switches. The entry now
finds its own exact filename once and requires one absolute configuration path
after it. Both failed artifacts preserve prior rows and actual cleanup. The
existing first-window timeout, sandbox and useful UI oracles remain unchanged;
only a new complete native run can qualify the correction.

## Required useful evidence

The same campaign retains all accepted B/E/F rows and eight public authority laws,
then exercises the following newly implemented discriminators:

| Cases | Required observation |
| --- | --- |
| J0 exact preview and replay | Stale basis refuses before acquisition; exact original replay survives disable/restart; canonical COMMIT and local visibility remain distinct |
| Signed native journey | Useful A, reviewed B, useful B while a real A call/FD remains held, unchanged sibling, disable/removal refusal followed by quiescent removal, retained document/draft |
| Client recovery | Actual window replacement and renderer crash; normal main exit/PID completion while a committed management ACK remains held; same Host/original receipt after relaunch with no repeated effect |
| Unknown/debt recovery | Real failed SQL readback, independent historical receipt, fail-closed serving, explicit original reconciliation, incomplete physical cleanup and later actual release without rewriting the original report |
| Finalizing cutoff | An accepted native recovery joins after the Host seals new commands; no hidden post-cutoff history query escapes or falsely fails the original operation |
| Receiver/refusal | Stale signed preview, canonical disable after review, unsupported preview version, malformed IPC, wrong native credential/domain and an actual sandboxed Electron window with the exact URL but unapproved webContents |
| Defect controls | Baseline refresh actually admits forbidden successor work; removing the actual main receiver check allows the foreign window to change canonical enabled state. Only those independent effect oracles may reject the mutants |

The complete combined report must satisfy the distinct positive and rejecting
case census enforced by the
[existing native campaign](../../module/postgres-authority-e2e.test.ts), together
with its eight public authority laws. Use that maintained census and the exact
run's retained report; do not reuse an earlier campaign's totals as current
acceptance or replace the original counts in historical reports. Evidence under
`.qualification/evidence/postgres-authority/` includes installed/input/source
identities, actual runtime versions/argv/sandbox and bounded stdout/stderr per process,
original observations, an Electron screenshot,
native server logs and the whole campaign's results. `complete: true` is written
only after actual Electron client, Host, SQL-child, PostgreSQL and registry joins.
Failures preserve the primary error and cleanup failures; unresolved native
construction/custody retains the recoverable fixture paths.

## Limits of this profile

Only Linux x64, the selected signed read-document contract and cooperating local
processes are covered. The endpoint has bounded messages/connections/operations;
it is not a latency promise or hostile same-user authorization service. The UI
does not provide a catalogue, arbitrary installation input, changed grants or
live enable/restart. Cold install/enable and quiescent bootstrap remain with the
existing Host; the screen controls already installed sources.

Normal Electron main exit plus a real renderer crash does not qualify unexpected
main-process crash supervision or cleanup of surviving arbitrary descendants.
Signed Host process loss still retains unresolved acquisitions and refuses unsafe
reconstruction. There is no stale Unix socket repair, new native keeper, all-OS
support, hostile isolation, general renderer/plugin SPI, offline authority,
production Electron distribution or materialized Orchestrator application here.
