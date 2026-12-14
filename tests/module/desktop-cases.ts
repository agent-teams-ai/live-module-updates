import type { InstalledCaseInputs } from "../qualification/postgres-authority/installed-lifecycle-cases.ts";
import type { Campaign } from "../qualification/postgres-authority/scenario-support.ts";
import type { EvidenceRow } from "../qualification/postgres-authority/scenarios.ts";
import { desktopClientLoss, desktopJourney, desktopRecoveryClose, desktopUnknownAndDebt } from "./desktop-lifecycle-cases.ts";
import { desktopReceiver, desktopReceiverMutant, desktopStalePreview } from "./desktop-receiver-cases.ts";
import type { DesktopCampaign } from "./desktop-support.ts";
import type { DesktopAuthorCandidate } from "./desktop-author-edit.ts";

export const desktopCases = [
  ["desktop-signed-update-held-old-sibling-and-dirty-state", desktopJourney],
  ["desktop-renderer-crash-and-original-main-exit-during-ack", desktopClientLoss],
  ["desktop-original-unknown-outcome-and-native-cleanup-debt", desktopUnknownAndDebt],
  ["desktop-admitted-recovery-joins-after-finalizing-cutoff", desktopRecoveryClose],
  ["desktop-stale-reviewed-request-refuses-without-effect", desktopStalePreview],
  ["desktop-actual-privileged-receiver-and-native-domain-fences", desktopReceiver],
] as const;
export async function runDesktopCases(campaign: Campaign, native: DesktopCampaign, input: InstalledCaseInputs,
  options: { readonly prepareAuthor: () => Promise<DesktopAuthorCandidate>;
    readonly report: (rows: readonly EvidenceRow[]) => Promise<void> }): Promise<readonly EvidenceRow[]> {
  const { prepareAuthor, report } = options;
  const [first, ...remaining] = desktopCases;
  const rows: EvidenceRow[] = [{ name: first[0], outcome: "passed", evidence: await first[1](campaign, native, input, prepareAuthor) }];
  await report(rows);
  for (const [name, run] of remaining) { rows.push({ name, outcome: "passed", evidence: await run(campaign, native, input) }); await report(rows); }
  rows.push({ name: "desktop-unapproved-native-sender-defect-rejected", outcome: "rejected", evidence: await desktopReceiverMutant(campaign, native, input) });
  await report(rows); return rows;
}
