# ADR-0008: publish the library to npm through the central trusted workflow

Status: selected, 2026-12-12. Source delivery, the retained private archive,
public release and product adoption remain separate observations.

## Context and authority

LMU has been delivered privately as retained archives that a consumer pins by
commit and integrity (ADR-0001, ADR-0007). The owner asked for a public npm
release with no stored npm credential. The organization already owns one shared
tokenless publication workflow, documented in the central
[npm publication guide](https://github.com/agent-teams-ai/.github/blob/ff94f77116923d7842a37a8004a5f4e31d65201e/docs/npm-trusted-publishing.md),
used by other repositories. Adding a second publication mechanism here would
create a local variant with no owner.

## Selected change

1. Publish the package `live-module-updates` under its existing name. Do not
   rename it: the name is part of every packed byte, retained fixture and
   installed example.
2. Publish only through `.github/workflows/npm-release.yml`, started by hand from
   `main`. It calls the central reusable workflow pinned to commit
   `ff94f77116923d7842a37a8004a5f4e31d65201e` with the graph
   `prepare -> publish -> installed-consumer -> promote`. `publish` uploads under a
   candidate tag; `promote` moves `latest` and only runs after the installed
   consumer passed on both selected runtimes.
3. `prepare` refuses a commit unless it is the tip of `main` and its push run of
   `ci.yml` and the checks `native-library`, `native-library-node26`,
   `native-qualification-gate` and `admission / repository-admission` all
   succeeded. One archive is packed once and its SHA-256 and SHA-512 integrity are
   written to `release.json`.
4. `installed-consumer` installs the registry readback archive on Node 24.22.3 and
   26.12.1 and runs the maintained useful replacement (A to B to C) and the eight
   authority laws through the public entries.
5. The npm trusted publisher admits repository
   `agent-teams-ai/live-module-updates`, workflow `npm-release.yml` and the GitHub
   environment `npm`, with permissions to publish, stage-publish and manage
   dist-tags. No automation token or stored credential is part of the route.
6. Promotion of a version to `latest` is the public support line for that
   version. The supported runtimes stay exactly `24.22.3 || 26.12.1`.

## Version and archive identity

The retained private 0.3.0 archive (SHA-256
`b2f174322d352b764a44681f1b1a4b5feac2b7ecf6b2c31d0e4d0f9199d54f91`, integrity
`sha512-WZJwjU7YyY/+MHaq6ai/K8cOGmiuWZKwpZx0j6f1OOMlNVyS3h5VIrom1HdchMWoQK3IvDCKt6ulfWb8HYyb0A==`)
stays immutable and keeps its consumers. The central workflow rejects
`private: true`, and a public README replaces the private-delivery wording, so
the public archive necessarily has different bytes. It is therefore released as
**0.3.1**, not as a second archive for 0.3.0. Its exact SHA-256 and integrity are
the values in the run's `release.json` and `receipt.json`, retained with the
release run. The two archives differ in package metadata and README only.

## Consequences

- A release needs the owner-controlled trusted publisher and a manual dispatch;
  merging a change never publishes.
- Two placeholder versions (`0.0.0-stage`, `0.0.0`) and a `bootstrap` dist-tag
  exist only to create the package namespace. They are deprecated and the tag is
  removed after the first promotion.
- A failed run is recovered by reconciling the registry, never by repacking; see
  the [release how-to](../how-to/publish-to-npm.md).
- Qualification of runtime profiles, product adoption and consumer evidence is
  unchanged and still owned by the earlier decisions.
