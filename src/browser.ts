/** Optional browser-local durable authority; no ORM, Node runtime or additional package dependencies. */
export { openBrowserAuthorityStore } from "./features/update-operation/composition/create-browser-host.ts";
export type {
  BrowserAuthorityStore, BrowserHostAttachOptions, BrowserHostAttachment, BrowserHostSession,
} from "./features/update-operation/composition/create-browser-host.ts";
export { BrowserAuthorityRefused } from "./features/update-operation/adapters/browser/contract.ts";
export type {
  BrowserAuthorityOptions, BrowserAuthorityRefusalCode, BrowserDomainOptions, BrowserHistoryLimits,
  BrowserHostCloseResult, BrowserHostSnapshot, BrowserOriginalLookup,
} from "./features/update-operation/adapters/browser/contract.ts";
export type { DurableStatus } from "./features/update-operation/adapters/browser/contract.ts";
