# Retained EF Core TEST archive

This is the unchanged `@extension-foundation/core` private TEST `0.0.0` archive
from the same producer campaign as the adjacent retained Node artifact verifier.
It exposes the public root contribution matcher and has no runtime dependencies.
It is retained to support cold negotiation before evaluating a signed document
contribution; no second matcher or private implementation import is needed.

The original [package conformance run](https://github.com/agent-teams-ai/extension-foundation/actions/runs/45914561543)
ran at source `c0a8f2733b54323e2f85322b86167491a169af1d`. Job
`140230571298`, step 16, emitted the Core proof in `core-provenance.json`.
Artifact `15161472710` contained these exact bytes. The archive SHA-256 is
`69e28e28eb7e134598903cbc09edd637599f69a4681581b2e93d4af388ef6802`;
the containing original ZIP SHA-256 is
`407f177a3d6fe369d2c02e8fadae2b0b8804e3c3acae3de9ea69a66311279db1`.
Both match their original producer proof / GitHub artifact metadata.

The producer package-admission job was skipped on that push. Successful
native package conformance and byte retention do not imply online admission,
a public npm release, supported lifecycle SPI or product adoption. This
retention change adds no consumer dependency. A later consumer must bind an
immutable retained URL and SRI, use public exports and pass its own actual
strict compile, native scenarios and normal repository admission.
