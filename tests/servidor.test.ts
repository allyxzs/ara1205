import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "../src/servidor.ts";
import { DEMO } from "../src/core.ts";
let server: ReturnType<typeof makeServer>; let base = "";
before(async () => { server = makeServer(); await new Promise<void>(r => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`; });
after(() => server.close());
test("health", async () => {
  const r = await (await fetch(`${base}/api/health`)).json();
  assert.deepEqual(r, { ok: true, agente: "ara1205", porta: 12050 });
});
test("demo + page + POST analyze + 400 + 404", async () => {
  const demo = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(demo.summary.total, 8);
  const html = await (await fetch(`${base}/`)).text();
  assert.ok(html.includes("ARA 1205"));
  const ok = await fetch(`${base}/api/analyze`, { method: "POST", body: JSON.stringify(DEMO) });
  assert.equal(ok.status, 200);
  const bad = await fetch(`${base}/api/analyze`, { method: "POST", body: "{}" });
  assert.equal(bad.status, 400);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});
