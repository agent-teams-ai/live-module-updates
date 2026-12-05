import type { FormatPort } from "@fixture/portable-document";

export interface ConfigureValue {
  readonly version: 1;
  readonly titlePrefix: string;
  readonly bodyPrefix: string;
}

/** The same maintained pure factory is used by preview and the signed TEST bundle. */
export function createConfiguredFormat(config: ConfigureValue): FormatPort {
  return { title: revision => config.titlePrefix + String(revision), body: text => config.bodyPrefix + text };
}
