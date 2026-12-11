# Independent review of the original LMU 0.2 archive retention

Date: 2026-12-11. Reviewer: `/root/lmu_fresh_final_review`.

**Verdict: 0 remaining P1 / 0 remaining P2 in the reviewed retention change.** The staged archive and all four raw receipts are unchanged original successful-main CI bytes. The authored provenance accurately joins those bytes to the producer source, both runtime jobs, complete member inventories, ordinary/PG consumer locks and the completed PostgreSQL result census. The README and canonical ledger preserve the distinction between source delivery, this pending retention merge and the later published retained-current installation.

This is independent read-only artifact and documentation review. I authored none of the retention files and did not execute the package, install dependencies, rebuild/repack it, run qualification, or mutate the repository/Git/PR. My independent byte/JSON inspection does not rely solely on the root's `original-archive-audit.json`. The audit result was not used as the basis for the assertions below. Original provider ZIPs, raw member receipts, job logs, Git objects and source emission code were inspected directly.

## 1. Exact reviewed inputs

Producer source is **`67bea1f3b8a914e9fa10e649191bf61c4f86299a`**, from PR #65. Git source tree **`7d305281c3359a8b56b358c668f7001392f6226a`** matches the provider's merged commit and the reviewed final head `6645ca4bc73a0898a90e1a00776a22b423448c0a`. Production `src` tree is **`d245806aca9a8871abb9bf332d6cdd0686a2dd5a`**.

Review input copies and structured observations are in `/tmp/lmu-scale-retention-review-inputs/`:

| Record | SHA-256 | Meaning |
| --- | --- | --- |
| `original-input-review.json` | `0f466f280faec369953f581b2715a63162b404bc0f8909aba0fb5ce8c60b522c` | Independent original-provider checks and exact input identities; staged-file review was still pending in this first record. |
| `staged-input-review.json` | `365a9fafdb9f0b35a0633bdcc7d4d20785d1e76d2332b0f06b72e43617b547be` | Subsequent exact comparison of the seven retention files and canonical plan, after the root's ready signal. |

The second record binds the staged working-copy bytes, since a retention commit did not yet exist. Its copied files are under `staged/`. The source/harness/workflow/root README are unchanged by this retention increment. The only tracked diff against producer source at inspection was `docs/reference/lmu-scale-and-continuity-plan.md`, plus the new seven-file archive directory.

Key authored-file hashes:

- Retention `README.md`: `47eff24b9b3091a8d55602a0505f4e7b3b921e2246fa6be532bad0200d915c44`.
- Retention `provenance.json`: `b00997ba02a3c6a97139c61be73200aab92896a4356048752f3da86b69231d31`.
- Canonical plan/ledger: `4edbd01abc9336696a05eb94ee5642522256a1ac12d70f31c2be2bc6881219c6`.

## 2. Provider, source and runtime joins

Original main-push run **48892338429**, attempt **1**, is recorded as completed/success on the exact producer SHA. The independent Node26 selection receipt names that SHA, selects the complete non-PR qualification and does not represent a skipped runtime as passing.

| Runtime | Native job | Provider artifact | Original ZIP bytes / SHA-256 |
| --- | ---: | ---: | --- |
| Node 24.22.3, npm 11.19.1 | 150361936566 | 16578767101 | 2,746,066 / `9b1de01bdf0c9f7109570133df66938c965c18d4d1493bba581550e3bbb506ff` |
| Node 26.12.1, npm 11.20.0 | 150361936786 | 16578688415 | 2,729,941 / `29a1976d9e036a5eed67556cbbc307f4fa6a5638a2b24e3d3ff7f56cc298ced4` |

Both actual ZIP sizes and hashes match provider artifact metadata and the corresponding original job's upload output. ZIP CRC checks pass and no duplicate ZIP member names were found. Provider artifact workflow-run/source fields, each job's actual run ID, logged Git checkout and runtime/version output agree. This does not assume a `head_sha` field exists on a normalized job object.

Both original logs contain **159 tests, 159 passed, 0 failed/cancelled/skipped/TODO**. They show TypeScript 7.0.2, pnpm 11.28.10, the recorded engine-strict frozen install, `pnpm check`, and the selected build command. The PostgreSQL executables report 19.0 from the recorded PGDG cohort. Aggregate native, portable reference, repository-admission and Actions CodeQL source bindings agree with the provider check records. Original main checks are distinct from future checks on the retention commit.

## 3. Archive and raw receipt preservation

The retained TGZ is **32,474 bytes**, SHA-256:

`2f1120f039a40f92aff15c9d1857b9772b054a509f17802a93d4bce82ae94e05`

Its independently calculated SHA-512 integrity is:

`sha512-9yXSaFDnoZkeqrwfh/LsrhDaRAhvTYBE04QpMuKgV2ne6TW88wW2M1VMP3jd4kw7/TjjMGh/nCBA1mE/sbvr4A==`

The ordinary-root and PostgreSQL TGZs from both runtime ZIPs are all byte-identical, and the staged archive equals those original bytes. The stated Node26 origin therefore names an actual matching producer artifact. No local rebuilt archive was used for this review.

I read the TAR directly without extracting executable files. It contains **41 distinct ordinary files**, no links or other member kinds, and only safe `package/` member paths. Every member's calculated SHA-256 equals both original PostgreSQL inventory receipts and the staged authored `packedSha256`. The complete member-name set equals both ordinary packed-consumer receipts. Package metadata, LICENSE and README equal their producer Git source bytes. Metadata is private version 0.2.0; the actual packed public declaration includes the required readonly `firstPublication: Promise<PublicationState>`.

All four staged raw receipts equal the corresponding original ZIP member bytes:

| Receipt | SHA-256 |
| --- | --- |
| Node24 archive provenance | `c5296a0508e6c9a526501ed8ad549e95ec7e35c577d25fc0bdf862b0d7a61094` |
| Node24 packed consumers | `59fadfab37deda96d0d1dff679dcc0550e030a186af4300d402c78a6d7c860fe` |
| Node26 archive provenance | `ebe524d4e274b44056885cff1d425ac7be073320f4d2bf59d25b865fcd7c5e01` |
| Node26 packed consumers | `e6ffd47b26012a18dea0aae0dcbc54ab1dfaf50fd00cefe9da9c0b3c3c5da92f` |

The authored provenance is correctly labeled an **unsigned verification record**, with `signedAttestation: false`. Original CI receipts are not rewritten to adopt that authored record's shape.

## 4. Installed, lock and native result evidence

The original packed-consumer receipts bind source, runtime, compiler, archive digest/integrity and root lock. Both record actual direct first-publication use with unchanged ordinary semantic output and the public testing-entry authority laws. The source hash for the current caller matches its deliberate public-import relinking from producer Git source.

The root lock SHA-256 is `63772db132f0b84382275e75c12f59a1d06dc0869610eecc007d4465c9ef0b73`. I compared the actual original ordinary, Resources, testing and PostgreSQL lock bytes with the staged provenance, and verified the LMU integrity in ordinary and PostgreSQL installed records. Runtime-specific consumer-lock hashes are preserved; they are not forced to equal each other.

Both original PostgreSQL result files have `complete: true`, eight public authority laws and the exact ordered **64 distinct outer rows: 53 passed / 11 expected rejected**. I compared names/outcomes with the frozen source-derived census and checked every census source hash against producer Git. I also read the owning top-level emission/order and finalization code: it writes completed results only after `settleCampaign`, and its public-law count is nested evidence, not eight extra outer rows. The raw expected-rejection diagnostics identify their intended native/oracle observations rather than setup failures. No failure or cleanup-failure artifact is present in these successful original ZIPs.

PostgreSQL result hashes match the authored record:

- Node24: `d06816e03fb63fd7edd4a372f034518fbdbe77fb6563aaf20eda2716bf707068`.
- Node26: `3764792d2100987054a62da70279fac093c7f040ea2cb67b06101be715351773`.

The history, domain-scale and readiness/state receipts also bind the same original archive, source, runtime, compiler and ordinary consumer lock. Their staged-source hashes match the producer's deliberate public-entry relinking. I inspected the four passed history rows, both 100/500 rows with 44/284 attempts and 111/551 plateaus, and all three state/readiness cases. Final native inventories are released, and their selected success reports contain no unresolved acquisition, original failure or cleanup debt. These are inspections of completed provider results, not newly executed campaigns.

The original retained 0.1 route still uses its actual old archive and has the precise missing-`firstPublication` TS2339 control. All **10 historical retention files** were independently compared with both baseline `43c03c7a66776b80e0348d4fe7b51032e8b97a8c` and producer/main/working-copy bytes; they are unchanged.

## 5. Documentation and bounded disposition

README correctly names the actual source and successful jobs, exact archive identity, private trusted cooperative profile and both supported Node versions. It separates expected-member checks in the original ordinary producer from the complete installed inventory/no-links check in the PostgreSQL route. The retained-current follow-up still requires its own complete installed inventory proof.

The ledger's main result, original archive checks and pending retention/tutorial boundaries are consistent. Neither file guesses the future retention SHA or constructs a self-referential archive URL. Consumers are directed to pin the actual merged retention commit separately from the producer source and example-source commit. The current pending merge, final retained-current harness and clean published tutorial installation remain explicitly unfinished. No public npm release, product admission, large coherent-graph qualification, independent human trial or resumed Runtime/Keeper work is claimed.

No correction is required in the reviewed bytes. The root may proceed through the existing required checks, exact-head merge and resulting-main verification for this narrow retention change, followed by the separately reviewed retained-current consumer/tutorial delivery. This report does not pre-approve future file changes, claim those subsequent steps are complete, or constitute GitHub `APPROVED`.
