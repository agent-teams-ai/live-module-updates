# Retained scale and continuity LMU TEST archive

This directory preserves the original private **0.2.0** package produced by
successful main commit
[`67bea1f3b8a914e9fa10e649191bf61c4f86299a`](https://github.com/agent-teams-ai/live-module-updates/tree/67bea1f3b8a914e9fa10e649191bf61c4f86299a),
the result of [PR #65](https://github.com/agent-teams-ai/live-module-updates/pull/65).
It is an immutable development input for the trusted cooperative profile,
qualified on exact Node **24.22.3** and **26.12.1**. The production contract now
provides passive `UpdateHandle.firstPublication` observation while preserving
original work, publication knowledge and native custody as separate obligations.

## Original bytes

| Input | Verified value |
| --- | --- |
| Archive | [live-module-updates-0.2.0.tgz](live-module-updates-0.2.0.tgz) |
| SHA-256 | `2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05` |
| SHA-512 SRI | `sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==` |
| Archive size | 32,474 bytes |
| Complete ordinary member count | 41 |
| Source tree | `7d305281c3359a8b56b358c668f7001392f6226a` |
| Production source tree | `d245806aca9a8871abb9bf332d6cdd0686a2dd5a` |
| Compiler / package manager | TypeScript 7.0.2 / pnpm 11.28.10 |

[Main-push run 48892338429, attempt 1](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48892338429)
completed the full native route. Each runtime passed **159/159 tests**, with zero
failures, cancellations, skips or TODOs. The aggregate, portable reference,
admission and Actions CodeQL checks also passed on this exact source. Actual
checkout and tool versions were read from the original provider job logs.

| Runtime / observed npm | Successful job | Original provider artifact / ZIP SHA-256 |
| --- | --- | --- |
| Node 24.22.3 / npm 11.19.1 | [150361936566](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48892338429/job/150361936566) | [16578767101](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48892338429/artifacts/16578767101) / `9b1de01bdf0c9f7109570133df66938c965c18d4d1493bba581550e3bbb506ff` |
| Node 26.12.1 / npm 11.20.0 | [150361936786](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48892338429/job/150361936786) | [16578688415](https://github.com/agent-teams-ai/live-module-updates/actions/runs/48892338429/artifacts/16578688415) / `29a1976d9e036a5eed67556cbbc307f4fa6a5638a2b24e3d3ff7f56cc298ced4` |

Both original ZIP hashes match the provider digests. The two ordinary-consumer
TGZs and two PostgreSQL-consumer TGZs are **all byte-identical**. The retained
archive is copied directly from the Node26 original ZIP. Its 41 ordinary files
match both producer/installed inventory receipts; package metadata, README and
license also match the actual merged source. Archive links and nonordinary
members are refused by the byte audit.

The completed PostgreSQL receipts independently contain the exact 64 source-owned
rows: 53 passed and 11 deliberately rejected controls, plus the recorded eight
public authority laws. Rejected controls must reach their specified oracle and
complete cleanup. They are not omitted failures. Original receipt and native
job-log hashes, source-owned row names/outcomes and actual tool versions are
recorded in [provenance.json](provenance.json).

## Unmodified original receipts

- Node24 [packed consumer](node-24.22.3-packed-consumers.json) and
  [producer/installed inventory](node-24.22.3-archive-provenance.json).
- Node26 [packed consumer](node-26.12.1-packed-consumers.json) and
  [producer/installed inventory](node-26.12.1-archive-provenance.json).

These four files and the TGZ retain their original CI bytes. The provenance
record is a separately authored unsigned verification record, not a signed
attestation. The existing ordinary producer verified expected member bytes;
the PostgreSQL producer performed the complete installed-inventory/no-links
check. The retained-current consumer follow-up must additionally qualify its own
complete installed inventory.

## Consumption and delivery boundary

Pin the actual **merged retention commit**, this archive path and its integrity;
the producer commit above predates the archive addition. Keep the example
source pin separate. This retention alone does not qualify a future tutorial or
claim that a clean published installation has run. The existing
[execution ledger](../../../../../docs/reference/lmu-scale-and-continuity-plan.md#11-acceptance-and-review-ledger)
tracks those final delivery steps.

The [dual-runtime 0.1 input](../31e19fb825d8652bd709a30ec292fe281bf1edb9/README.md)
and [earlier Node24 input](../25679d10ddc6d24f5ba31aefc93fe61875f72060/README.md)
remain unchanged. This archive is private TEST delivery; it is not a public npm
release, universal ABI promise or product qualification. The selected 100/500
independent-domain campaign does not imply a 500-member coherent graph or a
production SLA. Runtime/Custody Keeper, plugin ownership and product adoption
remain outside this delivery increment.
