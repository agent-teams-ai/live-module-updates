/** Exact native case names shared by producers and the release gate.
 * No runtime or test-runner dependencies: the gate reads this before package installation.
 */
export const browserHostExpectedCases = Object.freeze([
  "recent-history-byte-pressure-evicts-with-free-slots-and-oversized-admission-is-atomic",
  "recent-history-crash-after-create-compaction-and-publication-preserves-original-installation",
  "recent-history-bounds-durable-and-live-indices-and-refuses-old-intents",
  "required-persistence-refuses-and-best-effort-is-explicit",
  "held-A-overlaps-useful-B-and-exact-native-listener-release",
  "failed-C-cleans-original-owner-and-preserves-B-receipt",
  "same-domain-contender-refused-independent-domain-remains-useful",
  "cleanup-debt-retains-native-Web-Lock-until-original-retry",
  "failed-initial-readiness-retains-bootstrap-custody-and-lock",
  "close-during-boot-joins-original-preparation-and-refuses-reattach",
  "realm-destruction-reconstructs-B-without-replaying-interrupted-C",
  "durable-attempt-and-generation-identities-refuse-reuse-with-spare-capacity",
  "persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes",
  "missing-reopen-refuses-create-never-overwrites-immutable-domain",
  "finite-original-count-remains-full-after-native-reopen",
  "finite-byte-budget-refuses-before-native-preparation",
  "native-reservation-terminal-completion-precedes-user-preparation",
  "successful-native-put-followed-by-abort-is-never-publication",
  "older-native-readback-cannot-undo-newer-disable-basis-or-mutation-token",
  "aborted-native-schema-upgrade-reconnects-existing-bytes-without-readmission",
  "committed-versionchange-seals-every-owner-and-retains-real-cleanup-claims",
  "versionchange-refuses-late-acquisition-without-losing-created-history",
  "versionchange-refuses-late-attachment-and-retains-bootstrap-custody",
  "versionchange-seals-all-sessions-sharing-one-store",
  "required-persistence-observes-real-browser-storage-grant",
]);
export const portableBrowserHostExpectedCases = Object.freeze([
  ...browserHostExpectedCases.filter(name => name !== "required-persistence-refuses-and-best-effort-is-explicit"
    && name !== "required-persistence-observes-real-browser-storage-grant"),
  "actual-engine-persistence-policy",
]);
export const electronBrowserHostExpectedCases = Object.freeze([
  "held-A-overlaps-useful-B-and-exact-native-listener-release", "failed-C-cleans-original-owner-and-preserves-B-receipt",
  "same-domain-contender-refused-independent-domain-remains-useful", "cleanup-debt-retains-native-Web-Lock-until-original-retry",
  "realm-destruction-reconstructs-B-without-replaying-interrupted-C", "durable-attempt-and-generation-identities-refuse-reuse-with-spare-capacity",
  "persistent-profile-browser-restart-preserves-B-disable-and-lifetime-bytes",
  "recent-history-crash-after-create-compaction-and-publication-preserves-original-installation",
]);
