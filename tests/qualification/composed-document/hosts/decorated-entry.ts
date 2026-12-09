import type { ModuleEntry } from "live-module-updates";
import type { DocumentCommand, DocumentReply } from "@fixture/composed-document";
import { decorateEntry as compose, type EntryDecorator as Decorator } from "./decoration/policy.js";

type Entry = ModuleEntry<readonly [DocumentCommand], DocumentReply>;
export type DecorationNext = (command: DocumentCommand) => Promise<DocumentReply>;
export type EntryDecorator = Decorator<DocumentCommand, DocumentReply>;
export type DecorationFactory = (generation: string) => readonly EntryDecorator[];

/** Concrete Document port over the one shared private continuation guard. */
export function decorateEntry(base: Entry, decorators: readonly EntryDecorator[]): Entry {
  return compose(base, decorators);
}
