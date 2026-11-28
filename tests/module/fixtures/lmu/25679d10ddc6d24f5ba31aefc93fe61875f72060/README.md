# Retained cooperative LMU TEST archive

This directory retains the unmodified package built from public LMU source
[`25679d10ddc6d24f5ba31aefc93fe61875f72060`](https://github.com/agent-teams-ai/live-module-updates/tree/25679d10ddc6d24f5ba31aefc93fe61875f72060).
It provides an immutable HTTPS input for development-only fixture consumers.
The package remains `private: true`; this is not an npm release, a stable public
SPI commitment, production admission or adoption by a product.

## Exact bytes and producer

| Input | Recorded value |
| --- | --- |
| Archive | [live-module-updates-0.1.0.tgz](live-module-updates-0.1.0.tgz) |
| SHA-256 | `334cb34a4ed477b2187441cb379508aa80ececbfe803eba8ae9a1672906b6db0` |
| Size | 29,867 bytes |
| Source tree | `99271f03201a5f24063867bbb6a32b93612a951a` |
| Production source tree | `177d102b85c34523cf9d5f6ecf8ba1dccf648bef` |
| Producer tools | Node 24.22.3, pnpm 11.25.0, TypeScript 7.0.2 |

[provenance.json](provenance.json) records the build commands, exact input
digests, archive SHA-512 integrity and all 41 packed member hashes. It is a
local build and byte-verification receipt, not a signed provenance attestation.
All compiled members were compared to the recorded producer build. The archive
contains the producer's public package metadata, README, Apache-2.0 license,
compiled JavaScript and declarations; it contains no consumer implementation,
credentials, dependency binaries or private-source material.

## Consumption boundary

Use the full **merged retention commit**, this directory's archive path and the
recorded integrity in the consumer's ordinary package manager lockfile. Do not
pin a moving branch or infer a retention commit from the producer source SHA:
the source predates this archive addition. Verify the retrieved bytes before
qualifying the installed consumer through public package exports.

This follows the existing [retained EF TEST artifact route](../../ef/package-inputs.json).
It changes the transport identity of these bytes without changing the library,
its declared engine, dependencies or quality gates. No runtime or package
manifest changes are part of this retention checkpoint.

The selected [cooperative profile](https://github.com/agent-teams-ai/live-module-updates/blob/25679d10ddc6d24f5ba31aefc93fe61875f72060/docs/decisions/0001-cooperative-update-profile.md)
and [usage contract](https://github.com/agent-teams-ai/live-module-updates/blob/25679d10ddc6d24f5ba31aefc93fe61875f72060/docs/architecture/cooperative-operation-usage.md)
retain their limits: trusted finite work, one activation domain owner and
borrowed canonical state. Existing producer qualification is source-bound.
Each consumer must qualify the actual installed artifact, its own Host ports,
selected runtime and negative controls. In particular, retaining a Node 24
producer build does not certify an additional Node 26 consumer target.
