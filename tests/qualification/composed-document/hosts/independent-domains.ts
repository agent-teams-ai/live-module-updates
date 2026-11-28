import { baseline, invoke, published, summary } from "./live-cases.js";
import { createComposedRuntime } from "./runtime-host.js";
import { requireFact, throwFailures, type ArtifactInputs, type EnvironmentFactory, type NativeEnvironment } from "./environment.js";
import { createStreamRequest, runStream } from "./stream-fixture.js";

export async function qualifyIndependentDomains(create: EnvironmentFactory, artifacts: ArtifactInputs) {
  for (const order of [0, 1]) {
    const first = create({ domain: "composed/independent/first/" + String(order) });
    let second: NativeEnvironment;
    try { second = create({ domain: "composed/independent/second/" + String(order) }); }
    catch (cause) {
      const failures = [cause]; try { first.dispose(); } catch (cleanup) { failures.push(cleanup); }
      throwFailures(failures, "second native environment failed"); throw cause;
    }
    const left = createComposedRuntime(first, { artifacts }); const right = createComposedRuntime(second, { artifacts });
    const held = order === 0 ? left : right; const free = order === 0 ? right : left;
    const failures: unknown[] = [];
    try {
      await left.construct(); await right.construct(); await baseline(left); await baseline(right);
      held.generations.streams.configure("A", { holdPull: { index: 0, barrier: "independent" } });
      const input = createStreamRequest();
      const pending = order === 0 ? runStream(held, input) : invoke(held, { kind: "held-view", barrier: "independent" });
      await held.environment.entered("independent");
      const preview = await held.preview("B");
      requireFact(preview.status === "ready" && preview.domains.length === 1
        && preview.domains[0] === held.environment.authority.read().domainId, "c.preview-independent-scope");
      requireFact(free.environment.authority.observeHead().generationId === "A"
        && free.environment.alive("A") && free.environment.releases("A") === 0, "c.preview-unrelated-owner");
      const observed = Promise.withResolvers<void>();
      held.environment.authority.beforeMutation(() => { observed.resolve(); });
      const applied = held.applyPreview(preview);
      requireFact(applied.status === "started", "c.preview-independent-apply");
      const retained = applied.handle;
      await Promise.race([observed.promise, retained.completion]);
      requireFact(held.environment.authority.observeHead().generationId === "B", "c.preview-independent-publication");
      await (await published(free, "B")).completion; await (await published(free, "C")).completion;
      await summary(free, "C", "Author revision 0\nBy author: seed");
      requireFact(held.environment.alive("A") && !free.environment.alive("A"), "c.independent-native-custody");
      held.environment.resume("independent"); await pending; await retained.completion;
      if (order === 0) { requireFact(input.chunks.join("") === "seed", "d.independent-domain-stream"); }
      requireFact((await held.closeParent()).complete, "c.independent-first-close");
      await summary(free, "C", "Author revision 0\nBy author: seed");
      requireFact(free.environment.alive("C") && free.environment.foreignIntact(), "c.independent-owner-survival");
    } catch (cause) { failures.push(cause); }
    for (const result of await Promise.allSettled([left.dispose(), right.dispose()])) {
      if (result.status === "rejected") { failures.push(result.reason); }
    }
    for (const environment of [first, second]) { try { environment.dispose(); } catch (cause) { failures.push(cause); } }
    throwFailures(failures, "independent domains and/or native disposal failed");
  }
  return { orders: 2, streamAndFiniteWork: true, independentHeads: true, exactNativeOwners: true, actualPreviewAndApply: true };
}
