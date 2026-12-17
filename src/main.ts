#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { analyze, DEMO, graficoSvg } from "./core.ts";
import { makeServer, PORT } from "./servidor.ts";
const args = process.argv.slice(2).filter((a, i, arr) => a !== "--lang" && arr[i - 1] !== "--lang");
const cmd = args[0] ?? "demo";
if (cmd === "--version" || cmd === "version") console.log("ara1205 1.0.0");
else if (cmd === "demo") console.log(JSON.stringify({ input: DEMO, ...analyze(DEMO) }, null, 2));
else if (cmd === "analyze") {
  if (!args[1]) { console.error("usage: ara1205 analyze <tickets.json>"); process.exit(2); }
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(args[1], "utf-8"))), null, 2));
} else if (cmd === "grafico") {
  if (args[1]) writeFileSync(args[1], graficoSvg()); else process.stdout.write(graficoSvg());
} else if (cmd === "serve") {
  makeServer().listen(PORT, "127.0.0.1", () =>
    console.log(`ARA 1205 Customer Service Manager at http://127.0.0.1:${PORT}`));
} else { console.error(`unknown command: ${cmd}`); process.exit(2); }
