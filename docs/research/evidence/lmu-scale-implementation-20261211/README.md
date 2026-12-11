# LMU scale and continuity implementation evidence

This packet accompanies [the single execution ledger](../../../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
and [PR #65](https://github.com/agent-teams-ai/live-module-updates/pull/65).
The source baseline is `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`.
The initial complete implementation is `755421ad05d623dd0f62ee7a67b0cff4a758b47c`;
subsequent corrections have their own source hashes and commands. These are
development observations and independent agent reviews. They are not GitHub
`APPROVED` reviews, a completed human trial, public release or product admission.

## Initial local validation

`local-validation.tar.xz` preserves 344 ordinary files, 8,618,606 uncompressed
bytes, from the four original validation packets. The archive is 617,592 bytes;
SHA-256 `fee5a285e90fe3c714e98f4d718ccc5e09409781e21ea4a0c533ac9500e907a7`.
`local-validation-manifest.json` lists every original file length/hash and eight
excluded dependency symlinks; its SHA-256 is
`458109cc88ee55e08280f0f928a8250c0d10f90fe79c21646d7c2e35aa417bd1`.
No dependency symlink was followed or installed dependency graph copied.

| Packet inside the archive | Observation and limits |
| --- | --- |
| `lmu-scale-core-validation` | Strict compilation; corrected 60/60 feature/history/native-FD tests and 4/4 post-correction history cases; five intentionally incorrect observation controls; exact FP01–FP20 mapping; original failures and the unchanged diagnostic method on the implemented history change |
| `lmu-scale-domain-validation` | Corrected strict compilation; independent native witness and wrong-domain oracle; actual source 100/500 independent-domain rows with exact 44/284 attempts and 111/551 generation-file plateaus; original W5 pilot plus three measured sessions |
| `lmu-scale-dx-validation` | Docs and source checks, build, actual current 0.2 / original legacy 0.1 installed consumers, sole expected old-declaration TS2339, H64/128/256/512, scale, state/readiness, W5 and independent pins; the packet explicitly identifies the then-staged Node getter bytes |
| `lmu-scale-state-validation` | Three actual Node source scenarios, all seven generation files released, strict focused compilation; no durable migration or Chromium state-expansion claim |

Every packet retains its actual commands, exits, input identities and original
failures. In particular, the initial history oracle compared JSON field order,
the scale source hit TS7022, and the diagnostic setup hit TS2877 before their
recorded corrections. The local installed run belongs to its staged source
hashes, including the older getter described in its README. It does not qualify
later source bytes. Deliberately failed controls are labeled as such.

The historical diagnostic's locally measured H512 final-update median changed
from 7.797 ms to 0.1414 ms, and construction from 1,915.381 ms to 57.673 ms.
Shared-executor/JIT context is retained. These observations support the identified
source cost; neither a stable speed-up ratio nor a timing SLA is asserted.

## Hosted failure and corrections

Initial full native run
[48884315765](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48884315765)
on `755421ad05d623dd0f62ee7a67b0cff4a758b47c` completed with **148/153 passed**
on each exact runtime, zero cancellations, skips or TODOs. Jobs were
[Node24 150334000551](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48884315765/job/150334000551)
and [Node26 150334000421](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48884315765/job/150334000421).
Its five failed test records represent two causes plus the affected parent:

- The current composed reference still declared the exact old LMU dependency
  `0.1.0`, so the real offline installed build refused the supplied `0.2.0`
  archive. The correction changes that current TEST manifest to `0.2.0` without
  altering either historical retained archive. The targeted eight-package
  prepare/install and strict consumer compilation passed afterward.
- Both native platforms' deliberate lost-publication-as-rejection control
  stopped at a newly introduced observation assertion before the original
  `b6.unknown-custody` discriminator. The corrected combined assertion requires
  first unknown, latest unknown and independently observed A/B native ownership
  under that original oracle. The targeted installed Node campaign passed its
  30 positive rows and six named negative controls. Chromium remains owned by
  the actual hosted campaign, not that explicitly filtered local invocation.

Independent implementation reviews also correct failure-evidence preservation
and native acquisition/disposal boundaries. Original report hashes, exact input
snapshots, correction probes and the repeated-review disposition are retained
with the completed review packet. The execution ledger owns current completion
status; this historical failure is never relabeled as a successful native run.

The eventual retained 0.2.0 dependency must be the original bytes from a
successful resulting-main CI artifact, with separate producer, retention and
example-source identities. This local packet does not supply those bytes.

## Review corrections and their exact inputs

`review-corrections.tar.xz` retains 304 ordinary files, 3,276,027 uncompressed
bytes. The archive is 481,444 bytes; SHA-256
`42866e7df8175ea1acca0d93bafd9c8b21cb58ea9e2907afc1376b3b30c116ec`.
`review-corrections-manifest.json` lists all original file hashes and two
excluded dependency links; its SHA-256 is
`05745affe3accf2c511f13a378abe10dc9572ded2a9516afb6c4da62fadc4daa`.

The archive contains the core-test, DX, shared native-domain, S4, composed-package
and failed-CI correction packets; original R1 review inputs; and the final local
Docs/source command. The actual green a3a4b9e native job logs remain separate
from the original red 755421ad logs. The final local command on source48ed7704
passed Docs Protocol (61 documents), compiler-floor, FMS, topology, source scope
and all four strict compiler projects.

The shared native packet preserves its initial two-fix index unchanged as
`evidence.initial-two-fixes.json`. Its later six real caller controls cover W5
initial/static/held-B and scale sentinel/initial/candidate failures. S4 separately
executes real A and B acquisition/close failures. Each deliberately failed
workload report retains its original causes, unproven native custody and paths;
only the independent probe explicitly recovers its injected exact descriptor
after recording the result. A source diagnostic is never labeled an installed,
Node24, final-main or production qualification.

Round2 independently rechecked exact source
`48ed7704ae9e1a35837e544b4ba71ccb5df1f905` and the original command/report packets:

- [Semantics R2](reviews/lmu-scale-code-review-r2-semantics.md), with its
  [input manifest](reviews/r2-semantics-input-manifest.json).
- [Author R2](reviews/lmu-scale-code-review-r2-author.md), with its
  [input manifest](reviews/r2-author-input-manifest.json).
- [DX R2](reviews/lmu-scale-code-review-r2-dx.md), with its
  [input manifest](reviews/r2-dx-input-manifest.json).

All three report zero remaining P1/P2 in their independently reviewed scopes,
explicitly excluding approval of their own implementation. They preserve the
compound-caller and never-entered milestone findings discovered during that
round instead of relabeling the preliminary review as successful. Paths to
`/tmp/` in original reports identify their actual execution locations; the source
inputs are recoverable from their recorded Git commit/file hashes and the
preserved packet members. The single execution ledger owns subsequent fresh
review and delivery status.

## Fresh final source review

[R3](reviews/lmu-scale-code-review-r3-fresh.md) reports **0 remaining P1 / 0
remaining P2** on source `48ed7704ae9e1a35837e544b4ba71ccb5df1f905` against
baseline `43c03c7a66776b80e0348d4fe7b51032e8b97a8c`. Its
[47-file manifest](reviews/r3-manifest.json) binds inputs independently compared
with the immutable Git objects. The reviewer did not author implementation or
execute a new campaign. The supplemental manifest identifies prior review and
validation records; the external manifest binds the original organization-rule
snapshot retained unchanged at
[`reviews/external/engineering-quality-standard.md`](reviews/external/engineering-quality-standard.md).
That dated review input is not a second maintained rule or a CI attestation.

The same source passed native [run 48888033121](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48888033121):
**159/159** on Node 24.22.3 and **159/159** on Node 26.12.1, with no failures,
cancellations, skips or TODOs. This is final source qualification, not a receipt
for a future evidence commit, resulting main or retained archive. The canonical
[execution ledger](../../../reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
tracks those delivery steps separately.
