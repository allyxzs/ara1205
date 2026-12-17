import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { analyze, DEMO } from "./core.ts";
export const PORT = 12050;
const page = readFileSync(new URL("../web/page.html", import.meta.url), "utf-8");
export function makeServer() {
  return createServer((req, res) => {
    const send = (code: number, type: string, body: string) => {
      res.writeHead(code, { "Content-Type": type }); res.end(body);
    };
    if (req.method === "GET" && req.url === "/") return send(200, "text/html; charset=utf-8", page);
    if (req.method === "GET" && req.url === "/api/health")
      return send(200, "application/json", JSON.stringify({ ok: true, agente: "ara1205", porta: PORT }));
    if (req.method === "GET" && req.url === "/api/demo")
      return send(200, "application/json", JSON.stringify({ input: DEMO, ...analyze(DEMO) }));
    if (req.method === "POST" && req.url === "/api/analyze") {
      let body = "";
      req.on("data", c => { body += c; if (body.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try { send(200, "application/json", JSON.stringify(analyze(JSON.parse(body)))); }
        catch (e) { send(400, "application/json", JSON.stringify({ error: String(e) })); }
      });
      return;
    }
    send(404, "application/json", JSON.stringify({ error: "not found" }));
  });
}
