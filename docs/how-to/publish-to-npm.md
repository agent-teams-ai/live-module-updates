---
id: docs.how-to.publish-to-npm
type: how-to
status: active
owner: live-module-updates/maintainers
summary: Publish the reviewed LMU package archive to npm through the central tokenless GitHub Actions workflow and verify the installed result.
---

# Publish LMU to npm

## Goal

Publish the exact archive that main already qualified, without any stored npm
credential, and confirm that a clean consumer can install and run it.

## Before you start

- The version in `package.json` is the stable `major.minor.patch` you intend to
  release, and `main` has a successful push run of **Native library checks**
  (`native-library`, `native-library-node26`, `native-qualification-gate`) on
  the exact commit.
- An npm trusted publisher exists for the package that admits repository
  `agent-teams-ai/live-module-updates`, workflow file `npm-release.yml` and the
  GitHub environment `npm`. A newly created configuration must complete its
  first publish within two days.
- The `npm` environment exists in this repository.

## Steps

1. Open **Actions**, choose **npm release** and run it on `main`.
2. `prepare` checks the exact-source qualification, builds, packs the archive
   once and writes `release.json` with its SHA-256 and SHA-512 integrity.
3. `publish` calls the central workflow, which uploads the absent version under
   a candidate tag and reads the archive back from the registry.
4. `installed-consumer` installs that registry archive into an empty project and
   imports the root, `resources` and `testing` entries.
5. `promote` moves `latest` to the verified version. It runs only when the
   consumer check succeeded.

## If a run fails

Do not publish again by hand and do not change the archive bytes. Read the
retained registry and effects artifacts, check the exact name and version in the
registry, then rerun with a new attempt so existing identical bytes reconcile
without a second upload. The central
[npm publication guide](https://github.com/agent-teams-ai/.github/blob/main/docs/npm-trusted-publishing.md)
owns the recovery rules.

## What this does not do

It does not change the supported runtime matrix (Node 24.22.3 and 26.12.1), and
it does not decide the public support line. Those remain owner decisions.
