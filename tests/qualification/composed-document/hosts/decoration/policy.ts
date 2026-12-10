type Entry<Context, Command, Reply> = (context: Context, command: Command) => Reply | PromiseLike<Reply>;
export interface EntryDecorator<Command, Reply> {
  readonly id: string;
  readonly invoke: (command: Command, next: (command: Command) => Promise<Reply>) => Reply | PromiseLike<Reply>;
}
type Settlement<Reply> = { readonly ok: true; readonly value: Reply } | { readonly ok: false; readonly cause: unknown };

async function settle<Reply>(work: () => Reply | PromiseLike<Reply>): Promise<Settlement<Reply>> {
  try { return { ok: true, value: await work() }; }
  catch (cause) { return { ok: false, cause }; }
}

/** Private TEST composition. LMU alone owns generation admission and retirement. */
export function decorateEntry<Context, Command, Reply>(base: Entry<Context, Command, Reply>,
  decorators: readonly EntryDecorator<Command, Reply>[]): Entry<Context, Command, Reply> {
  const chain = decorators.map(({ id, invoke }) => Object.freeze({ id, invoke }));
  return (context, command) => {
    async function dispatch(index: number, input: Command): Promise<Reply> {
      const decorator = chain.at(index);
      if (decorator === undefined) { return base(context, input); }
      const state = { open: true, called: false, downstreamSettled: false };
      let downstream: Promise<Settlement<Reply>> | undefined;
      const next = (request: Command): Promise<Reply> => {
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
