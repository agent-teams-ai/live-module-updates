import type { ModuleEntry } from "live-module-updates";
import type { DocumentCommand, DocumentReply } from "@fixture/composed-document";

type Entry = ModuleEntry<readonly [DocumentCommand], DocumentReply>;
export type DecorationNext = (command: DocumentCommand) => Promise<DocumentReply>;
export interface EntryDecorator {
  readonly id: string;
  readonly invoke: (command: DocumentCommand, next: DecorationNext) => DocumentReply | PromiseLike<DocumentReply>;
}
export type DecorationFactory = (generation: string) => readonly EntryDecorator[];
type Settlement = { readonly ok: true; readonly value: DocumentReply } | { readonly ok: false; readonly cause: unknown };

async function settle(work: () => DocumentReply | PromiseLike<DocumentReply>): Promise<Settlement> {
  try { return { ok: true, value: await work() }; }
  catch (cause) { return { ok: false, cause }; }
}

/** Private TEST composition. LMU alone owns generation admission and retirement. */
export function decorateEntry(base: Entry, decorators: readonly EntryDecorator[]): Entry {
  const chain = decorators.map(({ id, invoke }) => Object.freeze({ id, invoke }));
  return (context, command) => {
    async function dispatch(index: number, input: DocumentCommand): Promise<DocumentReply> {
      const decorator = chain[index];
      if (decorator === undefined) { return base(context, input); }
      const state = { open: true, called: false, downstreamSettled: false };
      let downstream: Promise<Settlement> | undefined;
      const next: DecorationNext = request => {
        if (!state.open) { throw new Error("c.decorate-next-closed", { cause: decorator.id }); }
        if (state.called) { throw new Error("c.decorate-next-twice", { cause: decorator.id }); }
        state.called = true;
        // The chain suffix receives the original bound context, without invoking it again.
        const original = dispatch(index + 1, request);
        downstream = settle(() => original).then(result => { state.downstreamSettled = true; return result; });
        return original;
      };
      const own = await settle(() => decorator.invoke(input, next));
      state.open = false;
      const early = state.called && !state.downstreamSettled;
      // Join the actual started Promise even when its decorator returned or threw early.
      // This keeps the existing LMU root admitted; there is no extra work/cleanup owner.
      await downstream;
      if (!own.ok) { throw own.cause; }
      if (!state.called) { throw new Error("c.decorate-next-missing", { cause: decorator.id }); }
      if (early) { throw new Error("c.decorate-next-detached", { cause: decorator.id }); }
      return own.value;
    }
    return dispatch(0, command);
  };
}
