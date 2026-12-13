import assert from "node:assert/strict";
import { setTimeout } from "node:timers/promises";
import type { Page } from "playwright";
import { object } from "./pack-operation.ts";

type Message = Readonly<Record<string, unknown>>;
export interface DirectCasePage {
  readonly nativeCommand: (message: Message) => Promise<unknown>;
  readonly nativePersisted: () => Promise<boolean>;
}
export type CasePage = Page | DirectCasePage;
export interface CaseEnvironment<P extends CasePage> {
  page(): Promise<P>;
  closePage(page: P): Promise<void>;
}
export function storagePersisted(page: CasePage): Promise<boolean> {
  return "nativePersisted" in page ? page.nativePersisted() : page.evaluate(() => navigator.storage.persisted());
}
export interface Row { readonly name: string; readonly outcome: "passed"; readonly evidence: unknown }
export const history = { maxAttempts: 8, maxBytes: 65_536 };

export async function reply(page: CasePage, message: Message): Promise<Record<string, unknown>> {
  if ("nativeCommand" in page) { return object(await page.nativeCommand(message)); }
  return object(await page.evaluate(async input => {
    const exposed: unknown = Reflect.get(globalThis, "lmuBrowserHostCommand");
    if (typeof exposed !== "function") {
      throw new Error("The installed browser worker did not export its command");
    }
    const command = exposed as (message: Message) => Promise<unknown>;
    return await command(input);
  }, message));
}
export async function call(page: CasePage, message: Message): Promise<unknown> {
  const result = await reply(page, message); assert.equal(result["ok"], true, JSON.stringify(result)); return result["value"];
}
export async function refused(page: CasePage, message: Message, code?: string): Promise<unknown> {
  const result = await reply(page, message); assert.equal(result["ok"], false, JSON.stringify(result));
  if (code !== undefined) { assert.equal(object(result["error"])["code"], code, JSON.stringify(result)); }
  return result["error"];
}
export function keep<T>(flight: Promise<T>): Promise<T> { void flight.catch(() => null); return flight; }
export async function eventually(read: () => Promise<unknown>, accept: (value: unknown) => boolean): Promise<unknown> {
  const deadline = Date.now() + 10_000; let value: unknown;
  do { value = await read(); if (accept(value)) { return value; } await setTimeout(10); } while (Date.now() < deadline);
  assert.fail("Native browser observation did not arrive: " + JSON.stringify(value));
}
export async function observe(page: CasePage) { return object(await call(page, { command: "inspect" })); }
export async function host(page: CasePage) { return object((await observe(page))["host"]); }
export async function waitCounter(page: CasePage, field: string, generation: string, count = 1) {
  return await eventually(() => observe(page), value => object(object(value)[field])[generation] === count);
}
export async function waitBarrier(page: CasePage) {
  return await eventually(() => observe(page), value => object(object(value)["faults"])["held"] === true);
}
export function domain(domainId: string, limits = history): Message { return { domain: domainId, history: limits }; }
export async function open(page: CasePage, database: string, domainId: string, existing = false, limits = history) {
  await call(page, { command: "store", database, persistence: "best-effort" });
  return object(await call(page, { command: existing ? "existing" : "create", ...domain(domainId, limits) }));
}
export async function attach(page: CasePage) { assert.equal(object(await call(page, { command: "attach" }))["status"], "attached"); }
export async function update(page: CasePage, attempt: string, generation: string) {
  return object(await call(page, { command: "update", attempt, generation }));
}
export function committed(value: Record<string, unknown>): void { assert.equal(object(value["first"])["status"], "committed", JSON.stringify(value)); }
export async function useful(page: CasePage, generation: string, text = "useful") {
  const result = object(await call(page, { command: "invoke", text }));
  assert.equal(result["status"], "returned"); assert.equal(result["value"], generation + ":" + text); return result;
}
export async function closed(page: CasePage): Promise<void> {
  assert.equal(object(await call(page, { command: "close" }))["complete"], true);
  await call(page, { command: "close-store" });
}
export function row(name: string, evidence: unknown): Row { return { name, outcome: "passed", evidence }; }

export function heldLocks(value: unknown): string[] {
  const held = object(value)["held"]; assert.ok(Array.isArray(held));
  return held.map((entry: unknown) => { const name = object(entry)["name"]; assert.ok(typeof name === "string"); return name; }).toSorted();
}

