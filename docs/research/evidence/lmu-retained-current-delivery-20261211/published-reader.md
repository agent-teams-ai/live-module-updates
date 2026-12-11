# Independent published LMU tutorial reader run

## Result

The immutable published tutorial reproduced successfully on Node **26.12.1**, with the environment's **npm 11.21.3** executing under that exact Node binary. Its unchanged setup, clean install, useful publication scenario, and eight public authority laws all passed. A separate TypeScript **7.0.2** strict compilation passed. A fresh offline consumer installed successfully using `npm ci --offline --ignore-scripts --no-audit --no-fund` with a recorded initially empty npm cache, and produced byte-identical useful and authority output.

**No concrete published-recipe or LMU contract failure was observed on this tested path.** All failed attempts are retained and described below; they are reader/tool-path mistakes, not changed or hidden tutorial failures.

This is an independent **agent reader reproduction**, not the separate human-author trial.

## Starting boundary and unchanged inputs

The only starting content was:

https://raw.githubusercontent.com/agent-teams-ai/live-module-updates/7f9f744173bac0d7e276de63e0c572d79890dd4f/docs/tutorials/first-live-update.md

The run started in a newly created empty `/tmp/lmu-published-reader-20261211/consumer` directory. `evidence/run-start.json` records the empty initial directory. No producer checkout, another reader's evidence, or expected-output correction was consulted. The only external local executables used for the qualification were the supplied Node and TypeScript compiler, the normally available npm CLI, and ordinary shell/Python/curl tooling. No package was repacked or published, and no repository was modified.

The exact guide is `evidence/first-live-update.md`; HTTP headers are `evidence/tutorial.headers`. Its four POSIX blocks are preserved in `evidence/tutorial-step-1.sh` through `tutorial-step-4.sh`. The setup code was extracted without content edits into `consumer/setup.mjs` and run directly using the qualified Node executable. The consumer directory has an intentionally different unique name from the guide's suggested name; its generated package is still named `lmu-first-update`.

The setup's own native fetch performed all five downloads. An explicit second retrieval captured untouched original source bytes, transport headers, URLs and hashes in `evidence/public-inputs/`. These are second-retrieval HTTP identities, not intercepted first-fetch headers. The second archive is byte-identical to the archive saved by setup. Each second-retrieval original source, after exactly the guide's single public import replacement, is byte-identical to setup's corresponding output. That comparison passed in attempt 018.

### Original downloaded byte identities

| Original input | Bytes | SHA-256 |
| --- | ---: | --- |
| Published guide | 16031 | `3ccd710e3236c5eb540b4439f6392f86520feddb06fadb434e966c9ca6007228` |
| live-module-updates-0.2.0.tgz | 32474 | `2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05` |
| consumer-contract.ts | 12448 | `983c0cdf3028ed1bc18521c894d36ce229d09da3af40aefc2e4b8f0de537cd71` |
| consumer-authority.ts | 4650 | `f37476d45a67e551ab517c2194468a8948538093a4be30909972003733dcd5aa` |
| consumer-testing.ts | 1447 | `1ba79c0c076c1a2f84379a88169b604acaf2080e668e10fc81746d53fbc9b64f` |
| publication-contract.ts | 720 | `ad7cb7ab003b5d2a810eb89dc2afe1d5a706b1901cdf995421a18f89c43878f6` |

The archive retention commit is `2f02751878869634353806d83ce2420bac1ef6a0`; the four caller sources are pinned at `67bea1f3b8a914e9fa10e649191bf61c4f86299a`. The archive has 32,474 bytes and the installed package declares `live-module-updates@0.2.0`. Its SHA-512 SRI, independently recomputed and checked against both the tutorial and ordinary npm lock, is:

```text
sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==
```

All six public HTTP requests captured by curl returned HTTP 200. Raw headers, ETags, content types, dates and GitHub request IDs are preserved; `evidence/http-identities.json` provides an index. No archive/source identity is inferred from a version number alone.

## Actual install and useful behavior

The exact runtime executable was:

`/workspace/scratch/9cd5dca775ed/lmu-tools/node_modules/node-linux-x64/bin/node`

The normally available npm CLI resolved to:

`/opt/codex/runtimes/codex-primary-runtime/dependencies/node/lib/node_modules/npm/bin/npm-cli.js`

Npm ran by explicitly passing that CLI to the qualified Node executable. Its debug logs independently identify npm 11.21.3 and Node v26.12.1. This npm differs from the producer's receipt versions and is recorded as the actual reader input, as the guide requests. The pre-existing environment produced an npm warning about its `http-proxy` configuration; no proxy or access control was changed.

`npm install --ignore-scripts --no-audit --no-fund` added one package. The npm cache was directed under the assigned reader directory so writes stayed within the task boundary. `evidence/014-clean-npm-install/` holds the command, exit status and raw output; `evidence/initial-install/` holds the package and lock snapshots.

The exact useful POSIX block exited zero and returned:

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

This JSON was compared with the expected JSON parsed from the untouched guide and matched exactly. The maintained publication caller awaits `handle.firstPublication`; it checks committed publication before releasing the held A work. The useful consumer proves the documented finite in-memory scenario: useful B while A work remains alive, retained/nested A, useful C, binding cleanup to the exact B owner, compatibility refusal before evaluation, refusal after close, all three releases, cleanup retained by the caller after failed initial construction, and recovery from definite publication refusal. This run does not claim broader authority/backend behavior beyond those exercised assertions.

The exact public testing POSIX block exited zero and returned:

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

The consumer calls the installed package's `authorityContractCases` factory and executes its returned law cases; the law implementations are not copied into the consumer.

## Installed package boundary and separate strict compilation

`evidence/archive-inventory.json` records all 41 regular files in the retained archive. Each archive file was checked byte-for-byte against its installed counterpart. `evidence/installed-inventory.json` records 42 regular installed files, including npm's hidden installation lock; there were no installed symlinks. The ordinary lock contains exactly the consumer root and `node_modules/live-module-updates`. The optional `@get-modular/resources` peer is not installed; `npm ls` represents it as an empty optional-peer entry. No GM package, Node ambient package or DOM ambient library was needed for this ordinary path.

The consumer's four downloaded source files have exactly their documented public import rewrite and no other content edit. Runtime `import.meta.resolve` and `realpath` resolve `live-module-updates` and `live-module-updates/testing` to ordinary files in this consumer's `node_modules/live-module-updates/dist/`, specifically `index.js` and `testing.js`. Evidence is in attempts 015, 018 and 027.

Native Node TypeScript execution was not counted as typechecking. Attempt 020 separately invoked the provided TypeScript 7.0.2 executable:

```sh
/tmp/lmu-scale-20261211/node_modules/.bin/tsc --project tsconfig.public.json --listFiles --traceResolution
```

The reader-authored `tsconfig.public.json` has `strict: true`, `skipLibCheck: false`, `noEmit: true`, `target: ES2024`, `lib: ["ES2024"]`, `types: []`, `module: NodeNext`, `moduleResolution: NodeNext`, and `allowImportingTsExtensions: true`. Its explicit input list is the four downloaded consumer files. This configuration was added for the requested strict verification; the guide describes the strict gate but does not supply this config as part of its executable transcript.

Compilation exited zero. The full untruncated resolution trace is saved in `evidence/020-strict-public-typecheck/stdout.txt`. Its file set consists of the four consumer files, 13 installed package declaration files and 69 compiler standard-library files. The trace selects the installed package's `types` exports for `index.d.ts` and `testing.d.ts`. No producer source, Node ambient types, DOM ambient types, unexpected declarations or path alias inputs appear. `evidence/strict-resolution-scope.json` explicitly lists this scope.

## Offline reinstall

A distinct new `/tmp/lmu-published-reader-20261211/offline-consumer` received the generated package, unchanged lock and inputs, vendored original archive, four callers and strict config. Before installation it had no `node_modules`; `/tmp/lmu-published-reader-20261211/offline-cache` was newly created and empty. `evidence/offline-baseline.json` records actual directory state and every supplied file hash.

The qualified Node/npm invocation then ran:

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
```

It exited zero and added one package from the vendored file. Its npm debug log says there was no local tarball data and that it extracted from the file manifest. The cache was populated by that run, rather than supplied prewarmed. The post-ci cache snapshot is `evidence/offline-cache-after.json`; the cache itself and debug logs remain intact.

The offline lock, package and input bytes remain identical to the initial install. The complete regular installed inventory matches the initial install. The guide's useful and authority blocks were run from this offline installation and returned byte-identical stdout. Evidence is in attempts 021, 022, 025, 026, 028 and 030 and `evidence/offline-install/`.

The offline conclusion concerns npm's offline mode with a fresh cache and a local vendored artifact. It is not a claim that the host network was physically disabled or that initial public downloads need no HTTPS.

## Preserved failed attempts and evidence limits

1. **Attempt 004:** The handoff suggested npm co-location with the supplied Node binary. That guessed npm executable did not exist. The recorder itself raised `FileNotFoundError` before starting a child. Its original command record is retained, with an explicitly transcribed raw runner traceback and completion observation. Nothing from this attempt is presented as successful npm execution. Attempt 009's search likewise returned no matching npm CLI in the supplied runtime directory. Normal environment resolution in attempt 010 located npm, and attempt 013 recorded the actual version before install.
2. **Attempt 023:** An additional reader-written runtime export probe incorrectly asserted that `authorityContractCases` itself was an array. It is a factory, as the public installed declaration and already-passing tutorial usage show. Its exit-1 stderr and original probe input are retained. Attempt 024 inspected the public shape, and attempt 027 used the correct factory assertion while proving installed public runtime resolution. No tutorial source or expected result was changed.
3. **Recorder provenance:** Early heredoc inputs were not copied into evidence by the initial recorder; the eight corresponding inputs have been transcribed from their original tool-call payloads as `stdin-transcribed.txt`, explicitly distinguished from contemporaneous data. From attempt 027 onward, actual stdin is recorded in `stdin.bin`. Child stdout/stderr and command metadata were captured throughout, except the explicitly described pre-child runner error in 004. The full published blocks and setup are preserved exactly. See `evidence/reader-script-provenance.md` and `evidence/failed-attempts.json`.

Qualification is limited to this Linux environment, Node 26.12.1, npm 11.21.3, TypeScript 7.0.2 and the pinned artifact/source bytes. Node 24.22.3, hostile-code isolation, persistent/database/native authority qualification, long-duration leak behavior, coherent multi-module composition, producer CI authenticity and human-authored integration were not tested. No such broader claim is inferred from these results.

## Evidence map and final manifest

- Original downloads and their HTTP identities: `evidence/first-live-update.md`, `evidence/tutorial.headers`, `evidence/public-inputs/`, `evidence/http-identities.json`.
- Generated consumer recipe and outputs: `consumer/`, exact shell block copies, `inputs.json`, package and lock snapshots.
- Raw commands/results: numbered `evidence/001-*` through `evidence/035-*` directories, with `command.json`, raw streams and input provenance where applicable.
- Archive/installed identity and public boundaries: `archive-inventory.json`, `installed-inventory.json`, `offline-installed-inventory.json`, runtime probe 027 and strict scope/trace 020/028.
- Offline freshness and artifacts: `offline-baseline.json`, `offline-cache-after.json`, `offline-install/`, `offline-consumer/`, `offline-cache/`.
- `regular-files.manifest.json` is the final relative-path, byte-count and SHA-256 inventory. Its per-file classification separates original downloaded bytes, HTTP metadata, installed artifacts, generated recipes, raw outputs, caches and report/tooling files. The manifest excludes only itself and its own hash sidecar, whose identities are reported separately.

All contents are within `/tmp/lmu-published-reader-20261211`. Once the final manifest is emitted, the reader performs no further writes so the parent can archive the complete evidence without racing this run.
