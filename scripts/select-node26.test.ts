import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { runtimeMatrix, selectNode26, type ChangeInput } from "./select-node26.ts";

const input: ChangeInput = { event: "pull_request", repository: "agent-teams-ai/live-module-updates",
  pullRequest: 58, base: "a".repeat(40), candidate: "b".repeat(40) };
const changed = (filename: string, status = "modified", previous_filename?: string) =>
  ({ filename, status, ...(previous_filename === undefined ? {} : { previous_filename }) });
function reader(files: readonly unknown[], options: { count?: number; moved?: boolean; failed?: boolean } = {}) {
  let reads = 0;
  return async (route: string): Promise<unknown> => {
    if (options.failed) { throw new Error("Provider unavailable"); }
    const page = /page=(\d+)$/u.exec(route);
    if (page !== null) {
      const offset = (Number(page[1]) - 1) * 100;
      return files.slice(offset, offset + 100);
    }
    reads += 1;
    return { changed_files: options.count ?? files.length, base: { sha: input.base },
      head: { sha: options.moved && reads > 1 ? "c".repeat(40) : input.candidate } };
  };
}

await test("only a complete unchanged prose-only PR may omit the additional runtime", async () => {
  const result = await selectNode26(input, reader([changed("docs/plans/continuation.md"), changed("docs/reviews/result.md", "removed")]));
  assert.equal(result.selected, false);
  assert.equal(result.reason, "complete-change-has-only-independent-prose");
  assert.deepEqual(result.paths, ["docs/plans/continuation.md", "docs/reviews/result.md"]);
});

await test("native, shared, package README, selectors and unknown inputs require Node26", async () => {
  for (const path of ["src/index.ts", "tests/module/packed-consumer.test.ts", "package.json", "pnpm-lock.yaml",
    "README.md", ".github/workflows/ci.yml", "scripts/select-node26.ts", "docs/architecture/contract.md",
    "docs/plans/../../src/hidden.md", "new-owner/input.txt"]) {
    assert.equal((await selectNode26(input, reader([changed(path)]))).selected, true, path);
  }
});

await test("both rename directions and deleted source remain in the complete census", async () => {
  for (const file of [changed("docs/plans/moved.md", "renamed", "src/old.ts"),
    changed("src/new.ts", "renamed", "docs/plans/old.md"), changed("src/removed.ts", "removed")]) {
    const result = await selectNode26(input, reader([file]));
    assert.equal(result.selected, true);
    assert.ok(result.paths.includes(file.filename));
    if (file.previous_filename !== undefined) { assert.ok(result.paths.includes(file.previous_filename)); }
  }
});

await test("pagination inspects earlier pages and the complete PR rather than its latest commit", async () => {
  const files = Array.from({ length: 201 }, (_, index) => changed(`docs/plans/${index}.md`));
  assert.equal((await selectNode26(input, reader(files))).selected, false);
  files[0] = changed("src/first-commit.ts");
  const result = await selectNode26(input, reader(files));
  assert.equal(result.selected, true);
  assert.equal(result.paths.length, 201);
});

await test("missing pages, provider limits, moved identities and failed observation execute Node26", async () => {
  const files = [changed("docs/plans/only.md")];
  for (const read of [reader(files, { count: 2 }), reader(files, { count: 3000 }),
    reader(files, { moved: true }), reader(files, { failed: true }), reader([]),
    reader([files[0], files[0]]), reader([changed("docs/plans/new.md", "renamed")]),
    reader([changed("docs/plans/unknown.md", "unsupported")])]) {
    assert.equal((await selectNode26(input, read)).selected, true);
  }
  for (const changedInput of [{ ...input, base: "c".repeat(40) }, { ...input, candidate: "c".repeat(40) },
    { ...input, base: "" }, { ...input, repository: "../outside" }]) {
    assert.equal((await selectNode26(changedInput, reader(files))).selected, true);
  }
});

await test("push and explicit qualification select both exact runtimes without a PR observation", async () => {
  for (const event of ["push", "workflow_dispatch"]) {
    assert.equal((await selectNode26({ ...input, event }, async () => { throw new Error("Unexpected provider call"); })).selected, true);
  }
  assert.deepEqual(runtimeMatrix(false).map(row => row.name), ["native-library"]);
  assert.deepEqual(runtimeMatrix(true).map(row => row.node), ["24.22.3", "26.12.1"]);
  const parsed: unknown = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(typeof parsed === "object" && parsed !== null && "engines" in parsed);
  const engines = parsed.engines;
  assert.ok(typeof engines === "object" && engines !== null && "node" in engines);
  assert.equal(engines.node, ">=24.22.3 <25 || >=26.12.1 <27");
});
