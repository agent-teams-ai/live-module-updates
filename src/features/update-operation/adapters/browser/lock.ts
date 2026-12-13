import type { AuthorityClaim } from "../../application/durable/contract.ts";
import { BrowserAuthorityRefused } from "./contract.ts";

/** No queue, steal, timeout or heartbeat. The callback owns the lock until actual session release. */
export async function claimBrowserLock(databaseName: string, domainId: string): Promise<AuthorityClaim> {
  const acquired = Promise.withResolvers<AuthorityClaim>();
  const held = Promise.withResolvers<void>();
  let owned = false;
  let releasing = false;
  const completion = navigator.locks.request(JSON.stringify(["live-module-updates", 1, databaseName, domainId]),
    { mode: "exclusive", ifAvailable: true }, lock => {
      if (!lock) {
        acquired.reject(new BrowserAuthorityRefused("domain-busy", "Another realm owns this browser authority domain"));
        return;
      }
      owned = true;
      acquired.resolve(Object.freeze({
        check: () => { if (!owned || releasing) { throw new Error("The browser authority claim is no longer held"); } },
        release: async () => { releasing = true; held.resolve(); await completion; },
      }));
      return held.promise;
    });
  void completion.then(() => { owned = false; return; }, (cause: unknown) => { owned = false; acquired.reject(cause); return; });
  return await acquired.promise;
}
