import { AuthorityContractViolation, authorityContractCases } from "../../src/testing.ts";
import { consumerCandidate, createConsumerAuthority } from "./consumer-authority.ts";

/** Register these runner-neutral cases in the consumer's existing test runner. */
export async function runTestingConsumer() {
  const completed: string[] = [];
  let disposed = 0;
  const laws = authorityContractCases(name => {
    const native = createConsumerAuthority("installed-laws/" + name);
    return { ...native, candidate: consumerCandidate("B"), successor: consumerCandidate("C"),
      dispose: () => { native.dispose(); disposed += 1; } };
  });
  for (const law of laws) { await law.run(); completed.push(law.name); }
  if (disposed !== laws.length) { throw new Error("installed law fixtures were not disposed"); }
  const acquisition = new Error("the consumer owns fixture acquisition");
  const first = authorityContractCases(() => { throw acquisition; })[0];
  if (first === undefined) { throw new Error("the public testing entry has no cases"); }
  let preserved = false;
  try { await first.run(); } catch (cause) { preserved = cause === acquisition; }
  const violation = new AuthorityContractViolation("detached-read", "consumer diagnostic");
  return { names: completed, frozen: Object.isFrozen(laws) && laws.every(Object.isFrozen),
    passed: completed.length, disposed, acquisitionFailurePreserved: preserved, diagnostic: violation.code };
}
