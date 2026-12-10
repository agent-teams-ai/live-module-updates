# Retained dual-runtime cooperative LMU TEST archive

This directory preserves the original successful-main CI package from
[`31e19fb825d8652bd709a30ec292fe281bf1edb9`](https://github.com/agent-teams-ai/live-module-updates/tree/31e19fb825d8652bd709a30ec292fe281bf1edb9),
the resulting main of [PR #58](https://github.com/agent-teams-ai/live-module-updates/pull/58).
The private package was qualified on exactly Node **24.22.3** and **26.12.1**
under [ADR-0007](../../../../../docs/decisions/0007-dual-node-private-qualification.md).
It provides an immutable HTTPS development input for independent fixture
consumers. It is not an npm release, stable public SPI commitment or product
admission.

## Exact bytes and source

| Input | Recorded value |
| --- | --- |
| Archive | [live-module-updates-0.1.0.tgz](live-module-updates-0.1.0.tgz) |
| SHA-256 | `031ce6ed83d25c95807117948642dc38aace357f96faeed42950d4fbcbe1a8c8` |
| SHA-512 integrity | `sha512-c9q17K3gO4DZH3hbX1qDUXMcBEoXe5izhnhe/qNLHYOb/EHK/yGRye7gK+4URBfVmbJolq1IjqQYszXMbIhGng==` |
| Size | 30,580 bytes |
| Source tree | `1bc54434e1da5dce77b41e7f88feb0e04d3f5825` |
| Production source tree | `177d102b85c34523cf9d5f6ecf8ba1dccf648bef` |
| Declared Node engine | `24.22.3 || 26.12.1` |
| Shared compiler and package manager | TypeScript 7.0.2; pnpm 11.28.10 |

## Original native qualification

Both jobs in resulting-main [run 48577072780, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780)
executed the complete `pnpm check` route, including strict compilation,
packed consumers, native PostgreSQL/process and Desktop cases. Each passed
**138/138 tests**, with zero failures, cancellations, skips or TODOs. The
[aggregate gate](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780/job/149265639954),
[packed authoring reference](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072611)
and [repository admission](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577073495)
also passed on that source.

| Runtime and npm | Successful native job | Original artifact ZIP |
| --- | --- | --- |
| Node 24.22.3; npm 11.19.1 | [149260577287](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780/job/149260577287) | [16418989082](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780/artifacts/16418989082); SHA-256 `d69a3bad6933cd79a20ba135c84270d6621a2b520be2a2561ffc9a40848f9513` |
| Node 26.12.1; npm 11.20.0 | [149260577176](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780/job/149260577176) | [16419918157](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48577072780/artifacts/16419918157); SHA-256 `8f189c8c5f94ee2066356d119a01e1d39b2d127a958e519ec7b4cd78d399299d` |

The independently produced runtime archives are byte-identical. In each job,
the ordinary packed-consumer archive also equals the PostgreSQL consumer's
archive. All 41 packed members match that runtime's producer-build and
installed-inventory receipt. The retained TGZ is copied unchanged from the
Node26 artifact; no local rebuild or repack supplied its bytes.

The four JSON files below are unchanged original CI receipts:

- [Node24 packed consumer](node-24.22.3-packed-consumers.json) and
  [producer/installed inventory](node-24.22.3-archive-provenance.json).
- [Node26 packed consumer](node-26.12.1-packed-consumers.json) and
  [producer/installed inventory](node-26.12.1-archive-provenance.json).

[provenance.json](provenance.json) indexes the verified archive, source and
input hashes, original receipt hashes, runtime jobs and provider ZIP digests.
It is a byte-verification record, not a signed provenance attestation. The
retained package contains public package metadata, README, Apache-2.0 license,
compiled JavaScript and declarations. It contains no consumer implementation,
credentials or dependency binaries.

## Consumption boundary

Pin the full **merged retention commit**, this directory's archive path and
the recorded SHA-512 integrity in the ordinary consumer lockfile. The producer
source SHA above predates this archive addition; it is not the archive's
retention commit. A moving branch or expiring Actions download is not a durable
dependency identity.

The [historical Node24-only archive](../25679d10ddc6d24f5ba31aefc93fe61875f72060/README.md)
and its sealed evidence remain unchanged. This successor records the two exact
qualified runtimes; it does not infer every Node24/Node26 release or change
Electron's separately verified embedded runtime.

Each consumer still qualifies the actual installed archive, its own narrow
Host ports, original authority/custody obligations and useful behavior. The
[cooperative profile](https://github.com/agent-teams-ai/live-module-updates/blob/31e19fb825d8652bd709a30ec292fe281bf1edb9/docs/decisions/0001-cooperative-update-profile.md)
and [usage contract](https://github.com/agent-teams-ai/live-module-updates/blob/31e19fb825d8652bd709a30ec292fe281bf1edb9/docs/architecture/cooperative-operation-usage.md)
remain authoritative. This retention does not provide a product permission
provider or complete the downstream manifest-summary integration.
