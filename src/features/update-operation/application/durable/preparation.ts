import type { PreparationContext, PreparationCustody, PreparationPort, PreparedGeneration } from "../ports/preparation.ts";
import type { AuthoritySession } from "./session.ts";

export function captureCustody<Args extends readonly unknown[], Result>(
  port: PreparationPort<Args, Result>, context: PreparationContext,
): PreparationCustody<Args, Result> {
  const owner = port.open(context);
  const prepare = owner.prepare; const close = owner.close;
  if (typeof prepare !== "function" || typeof close !== "function") { throw new TypeError("Preparation requires one inert complete custody owner"); }
  return Object.freeze({ prepare: prepare.bind(owner), close: close.bind(owner) });
}

export function durablePreparation<Args extends readonly unknown[], Result>(
  session: AuthoritySession, port: PreparationPort<Args, Result>, reserveBeforePrepare = true,
): PreparationPort<Args, Result> {
  return Object.freeze({ open: (context: PreparationContext): PreparationCustody<Args, Result> => {
    // Capture the original inert owner first; no external acquisition is allowed in open().
    const owner = captureCustody(port, context);
    let original: Promise<PreparedGeneration<Args, Result>> | undefined;
    return Object.freeze({
      prepare: () => {
        original ??= (async () => {
          if (reserveBeforePrepare) { await session.reserve({ domainId: context.domainId, ...context.request, expectedHead: context.baseline.head, basis: context.baseline.basis }); }
          return await owner.prepare();
        })();
        return original;
      },
      close: owner.close,
    });
  } });
}
