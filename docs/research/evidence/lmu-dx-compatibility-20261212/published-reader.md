# Immutable published first-use reader: PASS

## Scope and result

All four literal shell blocks for the guide's setup, useful replacement and eight authority laws passed in a newly created consumer directory on Linux x64 with **Node v26.12.1 and npm 11.21.3**. The setup heredoc matches the fetched published guide byte-for-byte. No repository checkout, local source cache, source repair or changed dependency pin was used. This is one automated HTTPS published-reader qualification; it is not a human-author or UX trial.

Guide: https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/2b1da7b0ff2a46151c7cb807eeaab29ed3a0135a/docs/tutorials/first-live-update.md

- Guide bytes: 16187
- Guide SHA-256: `8b96ac5d0b16e8261178c3ec1ded15d73735e267766f8324f631b0cc52aa8db0`
- Workspace: `/workspace/scratch/34de708cc2a3/lmu-adoption-published-reader-20261212`
- Node executable: `/tmp/foundation-bootstrap-toolchain-20261212/node-26.12.1/package/bin/node`
- Only configured harness environment additions: supplied tools directory prefixed to PATH and a dedicated npm cache that was empty when created.
- Installation command: `npm install --ignore-scripts --no-audit --no-fund` (exit 0).
- npm stderr: one inherited `http-proxy` environment-config deprecation warning. No source or configuration was changed in response.

## Immutable inputs

Archive: https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/2f02751878869634353806d83ce2420bac1ef6a0/tests/module/fixtures/lmu/67bea1f3b8a914e9fa10e649191bf61c4f86299a/live-module-updates-0.2.0.tgz

- Bytes: 32474
- SHA-256: `2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05`
- SRI: `sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==`
- Archive identity matched all three checks embedded in the guide. All four consumer sources came from immutable example commit `67bea1f3b8a914e9fa10e649191bf61c4f86299a` through the literal setup's HTTPS fetches.

Original source bodies were separately downloaded from those exact immutable URLs after the successful setup and retained under `downloads/`. Applying the guide's single public-import replacement to each original reproduces the actual consumer file byte-for-byte. The receipt records each exact URL, byte count, replacement and both hashes.

| Consumer | Original bytes | Original SHA-256 | Transformed SHA-256 |
| --- | ---: | --- | --- |
| consumer-contract.ts | 12448 | `983c0cdf3028ed1bc18521c894d36ce229d09da3af40aefc2e4b8f0de537cd71` | `be6bb2671721d186355f15ded1c9d7fdcff7c1946172c401c2c742d3217ad83d` |
| consumer-authority.ts | 4650 | `f37476d45a67e551ab517c2194468a8948538093a4be30909972003733dcd5aa` | `408820b443fdbd9aec5904ad39030543c9cb891e336f0a2e7914331dc17c2629` |
| consumer-testing.ts | 1447 | `1ba79c0c076c1a2f84379a88169b604acaf2080e668e10fc81746d53fbc9b64f` | `ebb56f3dc5d8901ffaa9eefbdfdeb2a4e326802ed344d9c59806145f8c01509b` |
| publication-contract.ts | 720 | `ad7cb7ab003b5d2a810eb89dc2afe1d5a706b1901cdf995421a18f89c43878f6` | `93432c4ce0663d57f8f4f1f69068ca337e5d8f1d3c5076052396ee9f03b60ebd` |

## Ordinary installed package and lock

The installed package is `live-module-updates@0.2.0`, in an ordinary directory with no symbolic links anywhere under `node_modules`. All 41 installed package files match the retained archive's file names and bytes exactly. The archive itself contains no symbolic or hard links. See `installed-inventory.json` and `archive-inventory.json` for full per-file hashes.

`package-lock.json` uses lockfile version 3; its graph contains exactly `""` and `"node_modules/live-module-updates"`. The installed package entry has version `0.2.0`, resolves the local retained archive, records the archive's exact SRI, and has no link entry. The raw lock, package manifest, inputs receipt and archive are kept together in `lmu-first-update/`.

- Lock SHA-256: `6d8ab0c3eabb585d584b43872cc9197ea87a536660947b5ddb740a4a38090bfa`
- Installed inventory SHA-256: `c8c90f4ad7b3e5867d9fce0225800cb83f60be93e74fcc3615739108860e2ebf`
- Archive inventory SHA-256: `28105693c1ec41a28a16cc3ccf53b95ac46f62aede39a000b0e72eea277659ab`

## Useful replacement

Literal guide command exit: **0**. Observed JSON equals the guide's expected result:

```json
{
  "value": 42,
  "next": 63,
  "retained": 42,
  "nestedGeneration": "A",
  "successor": 84,
  "exactOwnerBinding": true,
  "incompatibleBeforeEvaluation": true,
  "refusedAfterClose": true,
  "releases": 3,
  "initialFailureReleases": 1,
  "publicationRefusalRecovered": true
}
```

## Authority laws

Literal guide command exit: **0**. All eight named cases passed and were disposed, and acquisition failure was preserved:

```json
{
  "names": [
    "detached-read",
    "canonical-publication",
    "original-payload",
    "stale-head",
    "stale-basis",
    "pending-original",
    "lost-acknowledgement",
    "immutable-receipt"
  ],
  "frozen": true,
  "passed": 8,
  "disposed": 8,
  "acquisitionFailurePreserved": true,
  "diagnostic": "lmu.testing.authority.detached-read"
}
```

## Exact execution record

Every command string, working directory, allowed environment overrides, start/finish timestamps, exit, stdout/stderr byte counts and hashes are recorded in `receipt.json`. Exact shell command files and raw outputs are retained in `logs/`; extracted, unchanged shell blocks are in `literal-guide-commands/`.

| Command record | Exit | Raw outputs |
| --- | ---: | --- |
| `01_node_version` | 0 | `logs/01_node_version.stdout` / `logs/01_node_version.stderr` |
| `02_node_identity` | 0 | `logs/02_node_identity.stdout` / `logs/02_node_identity.stderr` |
| `03_npm_version` | 0 | `logs/03_npm_version.stdout` / `logs/03_npm_version.stderr` |
| `04_guide_download` | 0 | `logs/04_guide_download.stdout` / `logs/04_guide_download.stderr` |
| `05_step1_initial` | 0 | `logs/05_step1_initial.stdout` / `logs/05_step1_initial.stderr` |
| `06_setup_file_literal` | 0 | `logs/06_setup_file_literal.stdout` / `logs/06_setup_file_literal.stderr` |
| `07_node_setup_literal` | 0 | `logs/07_node_setup_literal.stdout` / `logs/07_node_setup_literal.stderr` |
| `08_npm_install_literal` | 0 | `logs/08_npm_install_literal.stdout` / `logs/08_npm_install_literal.stderr` |
| `09_useful_replacement_literal` | 0 | `logs/09_useful_replacement_literal.stdout` / `logs/09_useful_replacement_literal.stderr` |
| `10_authority_laws_literal` | 0 | `logs/10_authority_laws_literal.stdout` / `logs/10_authority_laws_literal.stderr` |
| `11_original_consumer_contract` | 0 | `logs/11_original_consumer_contract.stdout` / `logs/11_original_consumer_contract.stderr` |
| `12_original_consumer_authority` | 0 | `logs/12_original_consumer_authority.stdout` / `logs/12_original_consumer_authority.stderr` |
| `13_original_consumer_testing` | 0 | `logs/13_original_consumer_testing.stdout` / `logs/13_original_consumer_testing.stderr` |
| `14_original_publication_contract` | 0 | `logs/14_original_publication_contract.stdout` / `logs/14_original_publication_contract.stderr` |

## Limits

This run qualifies only the stated automated published-reader profile. It does not claim Node24, strict TypeScript compilation, the root agent's separate CI, native workloads, a database/network authority, production Host behavior or human usability. The inline optional `npm ci` reinstall was not run. The npm cache itself is excluded from the evidence bundle; selected npm debug logs are retained. No repository files were edited, no commits or merges were made, and no messages were sent to people.
