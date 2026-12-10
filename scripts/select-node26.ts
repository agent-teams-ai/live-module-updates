import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export interface ChangeInput {
  readonly event: string;
  readonly repository: string;
  readonly pullRequest: number;
  readonly base: string;
  readonly candidate: string;
}
type ReadJson = (route: string) => Promise<unknown>;
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function record(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined;
}
function text(value: unknown): string { return typeof value === "string" ? value : ""; }

function observedCount(value: unknown, input: ChangeInput): number | undefined {
  const current = record(value);
  const count = current?.["changed_files"];
  return text(record(current?.["base"])?.["sha"]) === input.base &&
    text(record(current?.["head"])?.["sha"]) === input.candidate &&
    typeof count === "number" && Number.isSafeInteger(count) && count > 0 ? count : undefined;
}

/** Only these prose-only owners can omit the additional runtime; unknown paths select it. */
function independent(path: string): boolean {
  return /^docs\/(?:plans|reviews)\/.+\.md$/u.test(path) &&
    !path.split("/").some(part => part === "." || part === ".." || part === "") && !path.includes("\\");
}

/** A complete immutable PR comparison, with uncertainty selecting actual execution. */
export async function selectNode26(input: ChangeInput, read: ReadJson) {
  let paths: readonly string[] = [];
  const result = (selected: boolean, reason: string) => ({
    schemaVersion: 1, suite: "node26-native-library", ...input, selected, reason, paths,
  });
  if (input.event !== "pull_request") { return result(true, "complete-non-pr-qualification"); }
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]+$/u.test(input.repository) ||
      input.repository.split("/").some(part => part === "." || part === "..") ||
      !Number.isSafeInteger(input.pullRequest) || input.pullRequest <= 0 ||
      !/^[a-f0-9]{40}$/u.test(input.base) || !/^[a-f0-9]{40}$/u.test(input.candidate)) {
    return result(true, "missing-or-invalid-change-identity");
  }
  try {
    const route = `/repos/${input.repository}/pulls/${input.pullRequest}`;
    const count = observedCount(await read(route), input);
    // GitHub's PR-files endpoint returns at most 3,000 files. At the boundary,
    // do not infer that an apparently complete page set covers the whole change.
    if (count === undefined || count >= 3000) { return result(true, "unbound-or-provider-limited-change"); }
    const names = new Set<string>();
    const allPaths = new Set<string>();
    for (let page = 1; page <= Math.ceil(count / 100); page += 1) {
      const files = await read(`${route}/files?per_page=100&page=${page}`);
      const expected = Math.min(100, count - (page - 1) * 100);
      if (!Array.isArray(files) || files.length !== expected) { return result(true, "incomplete-file-list"); }
      for (const item of files) {
        const file = record(item);
        const name = text(file?.["filename"]);
        const status = text(file?.["status"]);
        if (name.length === 0 || names.has(name) ||
            !["added", "removed", "modified", "renamed", "copied", "changed", "unchanged"].includes(status)) {
          return result(true, "malformed-or-duplicate-file-list");
        }
        names.add(name); allPaths.add(name);
        if (status === "renamed" || status === "copied") {
          const previous = text(file?.["previous_filename"]);
          if (previous.length === 0) { return result(true, "missing-original-path"); }
          allPaths.add(previous);
        }
      }
    }
    paths = [...allPaths].toSorted();
    if (names.size !== count || observedCount(await read(route), input) !== count) {
      return result(true, "change-moved-during-observation");
    }
    return paths.every(independent)
      ? result(false, "complete-change-has-only-independent-prose")
      : result(true, "native-shared-or-unmapped-input-changed");
  } catch {
    return result(true, "change-observation-unavailable");
  }
}

export function runtimeMatrix(selected: boolean) {
  return [{ node: "24.22.3", name: "native-library", artifact: "native-library-evidence" },
    ...(selected ? [{ node: "26.12.1", name: "native-library-node26", artifact: "native-library-evidence-node26" }] : [])];
}

async function main() {
  const parsed: unknown = JSON.parse(await readFile(process.env["GITHUB_EVENT_PATH"] ?? "", "utf8"));
  const event = record(parsed);
  const pull = record(event?.["pull_request"]);
  const number = event?.["number"];
  const input: ChangeInput = {
    event: process.env["GITHUB_EVENT_NAME"] ?? "", repository: process.env["GITHUB_REPOSITORY"] ?? "",
    pullRequest: typeof number === "number" ? number : 0,
    base: text(record(pull?.["base"])?.["sha"]),
    candidate: text(record(pull?.["head"])?.["sha"]) || process.env["GITHUB_SHA"] || "",
  };
  const selection = await selectNode26(input, async route => {
    const response = await fetch("https://api.github.com" + route, { signal: AbortSignal.timeout(10_000), headers: {
      Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28",
      Authorization: "Bearer " + (process.env["GITHUB_TOKEN"] ?? ""),
    } });
    if (!response.ok) { throw new Error("The complete change could not be read"); }
    const value: unknown = await response.json();
    return value;
  });
  await mkdir(".qualification/evidence", { recursive: true });
  const receipt = JSON.stringify(selection, null, 2) + "\n";
  await writeFile(".qualification/evidence/node26-selection.json", receipt);
  console.log(receipt);
  const output = process.env["GITHUB_OUTPUT"];
  if (output === undefined) { throw new Error("GitHub output destination is required"); }
  await appendFile(output, `node26=${selection.selected}\nruntimes=${JSON.stringify(runtimeMatrix(selection.selected))}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) { await main(); }
