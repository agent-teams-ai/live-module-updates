type Fault = "abort-put" | "hold-read-complete" | "hold-write-complete";
let armed: { readonly database: string; readonly fault: Fault } | undefined;
let delivery: (() => void) | undefined;
let completed = 0; let captured = 0; let putSuccesses = 0; let aborted = 0;
const durability: string[] = [];
const nativeTransaction = nativeMethod(IDBDatabase.prototype, "transaction");
const nativePut = nativeMethod(IDBObjectStore.prototype, "put");
const nativeListen = nativeMethod(EventTarget.prototype, "addEventListener");

function requireCondition(value: boolean, message: string): asserts value {
  if (!value) { throw new Error(message); }
}

function nativeMethod<Owner, Name extends keyof Owner>(prototype: Owner, name: Name): Owner[Name] {
  const method: unknown = Object.getOwnPropertyDescriptor(prototype, name)?.value;
  requireCondition(typeof method === "function", "expected original native method");
  return method as Owner[Name];
}

function holdCompletion(transaction: IDBTransaction): void {
  let registered = false;
  Object.defineProperty(transaction, "addEventListener", { value(type: string,
    listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions): void {
    if (type !== "complete" || listener === null || registered) {
      nativeListen.call(transaction, type, listener, options); return;
    }
    registered = true;
    nativeListen.call(transaction, type, (event: Event) => {
      requireCondition(delivery === undefined, "one original native completion may be held");
      captured += 1;
      // The native get handler already captured its actual row. Preserve this exact
      // terminal event and original consumer callback; no result or event is invented.
      delivery = () => {
        if (typeof listener === "function") { listener.call(transaction, event); }
        else { listener.handleEvent(event); }
      };
    }, options);
  } });
}

IDBDatabase.prototype.transaction = function (this: IDBDatabase, ...args: Parameters<IDBDatabase["transaction"]>): IDBTransaction {
  const transaction = nativeTransaction.call(this, ...args);
  if (transaction.mode === "readwrite") { durability.push(transaction.durability); }
  nativeListen.call(transaction, "complete", () => { completed += 1; });
  const selected = armed;
  if (selected?.database === this.name
    && ((selected.fault === "hold-read-complete" && transaction.mode === "readonly")
      || (selected.fault === "hold-write-complete" && transaction.mode === "readwrite"))) {
    armed = undefined; holdCompletion(transaction);
  }
  return transaction;
};

IDBObjectStore.prototype.put = function (this: IDBObjectStore, ...args: Parameters<IDBObjectStore["put"]>): IDBRequest<IDBValidKey> {
  const request = nativePut.call(this, ...args);
  if (armed?.database === this.transaction.db.name && armed.fault === "abort-put") {
    armed = undefined;
    const transaction = this.transaction;
    nativeListen.call(transaction, "abort", () => { aborted += 1; }, { once: true });
    nativeListen.call(request, "success", () => {
      putSuccesses += 1;
      // A real successful put precedes an actual terminal abort of that same
      // transaction. Treating request success as publication must fail this case.
      transaction.abort();
    }, { once: true });
  }
  return request;
};

export function armBrowserFault(database: string, fault: string): void {
  requireCondition(armed === undefined && delivery === undefined, "release the original native barrier first");
  requireCondition(fault === "abort-put" || fault === "hold-read-complete" || fault === "hold-write-complete", "unknown native fault");
  armed = { database, fault };
}

export function releaseBrowserCompletion(): void {
  const original = delivery;
  requireCondition(original !== undefined, "no native terminal event is held");
  delivery = undefined; original();
}

export function inspectBrowserFault() {
  return { armed: armed?.fault ?? null, held: delivery !== undefined, completed, captured, putSuccesses, aborted, durability: [...durability] };
}
