import type { UpdateHandle } from "../../src/index.ts";
import { runOrdinaryConsumer } from "./consumer-contract.ts";

/** The providing installed artifact uses its original-attempt Promise without an authority wrapper. */
export async function runPublicationConsumer() {
  let observations = 0;
  const result = await runOrdinaryConsumer(async (handle: UpdateHandle) => {
    const publication = await handle.firstPublication;
    if (publication.status !== "committed") { throw new Error("ordinary replacement did not observe committed publication"); }
    observations += 1;
  });
  if (observations !== 1) { throw new Error("ordinary consumer did not use the supplied publication observation"); }
  return result;
}
