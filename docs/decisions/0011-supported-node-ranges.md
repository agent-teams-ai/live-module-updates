---
id: ADR-0011
type: adr
status: accepted
owner: live-module-updates/maintainers
summary: Support Node 24 from 24.22.3 and Node 26 from 26.12.1, proved from the installed archive on Linux, macOS, Windows and Electron.
---

# ADR-0011: Supported Node ranges and platforms

## Context

Version 0.5.0 declared exactly `24.22.3 || 26.12.1`. A plugin Host that uses the
library runs on newer releases of both lines, on macOS, Windows and Linux, and
inside Electron. The exact pins refused those installations.

## Decision

1. The package engine is `>=24.22.3 <25 || >=26.12.1 <27`. This supersedes only
   the exact engine selected by
   [ADR-0007](0007-dual-node-private-qualification.md). The full native campaign
   keeps running on the two exact floor versions.
2. Every pull request and main push installs the packed archive with engine
   enforcement and runs the maintained replacement and authority consumers on
   Ubuntu, macOS and Windows, on the floor and newest release of both lines, and
   in the Electron 45.5.0 main process on all three. The release gate requires it.
3. This covers the root and `/testing` scenarios and loading `/resources`.
   `/postgres` stays Linux only and qualified on the two floor versions, and
   `/browser` keeps the profile of
   [ADR-0010](0010-browser-durable-authority-and-shared-recovery.md).

Node 25, Node 27, other Electron majors and product adoption are not covered.
