import assert from "node:assert/strict";
import { createServer } from "node:http";

/** Development-only delivery of the two fixed Desktop guest documents. */
export async function serveDesktopGuestDocuments(documents: ReadonlyMap<string, string>, policy: string) {
  assert.deepEqual([...documents.keys()].toSorted(), ["/replacement", "/selected"]);
  const served: string[] = [];
  const server = createServer((request, response) => {
    const path = request.url ?? ""; const body = request.method === "GET" ? documents.get(path) : undefined;
    if (body === undefined) { response.writeHead(404); response.end(); return; }
    served.push(path);
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": policy, "Cache-Control": "no-store" });
    response.end(body);
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => { server.removeListener("error", reject); resolve(); });
  });
  const address = server.address(); assert.ok(address !== null && typeof address !== "string");
  const origin = "http://127.0.0.1:" + address.port;
  return { origin, served,
    close: () => new Promise<void>((resolve, reject) => {
      server.close(error => { if (error) { reject(error); } else { resolve(); } }); server.closeAllConnections();
    }) };
}
