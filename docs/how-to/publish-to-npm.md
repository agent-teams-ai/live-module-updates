---
id: docs.how-to.publish-to-npm
type: how-to
status: active
owner: live-module-updates/maintainers
summary: Publish a reviewed LMU version to npm through the central tokenless GitHub Actions workflow, verify the installed result and recover from a failed run.
---

# Publish LMU to npm

## Goal

Publish the exact archive that main already qualified, without any stored npm
credential, and confirm that a clean consumer can install and run it on both
supported runtimes. Promoting a version to `latest` makes it the public support
line for that version, as recorded in
[ADR-0008](../decisions/0008-public-npm-trusted-publication.md).

## Before you start

- `package.json` holds the stable `major.minor.patch` you intend to release and
  `main` is at the commit you want. The workflow refuses any other commit.
- That commit has a successful push run of **Native library checks** and of
  **Repository admission**: `native-library`, `native-library-node26`,
  `native-qualification-gate` and `admission / repository-admission`.
- The successful native run retains both `native-library-evidence` and
  `native-library-evidence-node26`, including the Browser, Electron and PostgreSQL
  Host identities and installed archives. Missing evidence prevents publication.
- The GitHub environment `npm` exists in this repository and admits only `main`.
- The npm trusted publisher is configured for the package. The package settings
  must show **GitHub Actions** with repository `agent-teams-ai/live-module-updates`,
  workflow `npm-release.yml`, environment `npm`, and the permissions **npm
  publish**, **npm stage publish** and **npm dist-tag**. Check it with:

  ```sh
  npm trust list live-module-updates
  ```

  A new configuration is **Pending validation** until its first successful
  publish and must get that publish within two days of creation, otherwise it
  expires and has to be deleted and created again. Do not edit an existing
  connection; delete it and create a new one.

## Steps

1. Open **Actions**, choose **npm release** and run it on `main`.
2. `prepare` selects the successful exact-main native run and downloads its two
   evidence artifacts. It builds and packs once, then requires the release bytes,
   source, Node version, root lock hash, SHA-256 and SHA-512 integrity to match all
   six installed Browser, Electron and PostgreSQL Host archives. It writes
   `release.json` only after those comparisons succeed.
3. `publish` calls the central workflow, which uploads the absent version under a
   candidate tag and reads the archive back from the registry.
4. `installed-consumer` runs on Node 24.22.3 and 26.12.1. It installs the registry
   archive into an empty project and runs the maintained useful replacement and
   the eight authority laws through the public entries.
5. `promote` moves `latest` to the verified version. It runs only when both
   installed-consumer jobs succeeded.

Do not merge anything into `main` until `promote` has finished: the central
workflow re-reads `main` before every registry write and stops if the release
commit is no longer its tip.

The native profiles execute in source CI. Their archive identity is carried
through preparation and registry readback; the installed-consumer jobs add the
maintained Node scenarios using those same registry bytes. If native evidence has
expired, rerun source CI on the exact main commit before starting a release.

## If a run fails

Never repack the archive or publish by hand, and never repeat an upload before
checking whether it already happened. The central
[npm publication guide](https://github.com/agent-teams-ai/.github/blob/ff94f77116923d7842a37a8004a5f4e31d65201e/docs/npm-trusted-publishing.md)
owns the recovery rules; in short:

1. Look up the exact name and version in the registry
   (`npm view live-module-updates@<version>`) and read the retained registry and
   effects artifacts of the run.
2. If a job failed after the upload (for example the installed consumer), use
   **Re-run all jobs** on the same run. A rerun is attempt 2 or later: it
   reconciles identical existing bytes without uploading again, then continues to
   `promote`.
3. If the first attempt uploaded nothing (for example `prepare` or a central
   preflight failed), start a new dispatch from `main` instead. A rerun cannot
   upload an absent version.
4. If the registry holds different bytes under the version, stop: choose a new
   version deliberately and record it in the decision.

## After the first release

The package namespace was created with two placeholder versions and a dist-tag.
Once `0.3.1` is promoted to `latest`, clean them up as the package owner:

```sh
npm dist-tag rm live-module-updates bootstrap
npm deprecate live-module-updates@0.0.0 "Namespace placeholder, use a later version"
npm deprecate live-module-updates@0.0.0-stage "Namespace placeholder, use a later version"
```

Then confirm that the trusted publisher is no longer **Pending validation** with
`npm trust list live-module-updates`.

## What this does not do

It does not change the supported runtime matrix (Node 24.22.3 and 26.12.1), and
it does not qualify any product consumer. Those stay with their own evidence.
