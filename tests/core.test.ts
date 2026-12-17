import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, DEMO, graficoSvg } from "../src/core.ts";

test("demo summary: totals, resolution, SLA breach/risk, satisfaction", () => {
  const r = analyze(DEMO);
  assert.equal(r.summary.total, 8);
  assert.equal(r.summary.open, 5);
  assert.equal(r.summary.resolved, 3);
  assert.equal(r.summary.resolution_rate_pct, 37.5);
  assert.equal(r.summary.sla_breached, 1); // T-101: 30h > 24h
  assert.equal(r.summary.sla_at_risk, 2); // T-103 (83%), T-106 (87.5%)
  assert.equal(r.summary.avg_satisfaction, 4);
  assert.equal(r.summary.backlog_high_priority, 3);
});
test("groupings by status/channel/priority", () => {
  const r = analyze(DEMO);
  assert.equal(r.by_status.resolved, 3);
  assert.equal(r.by_channel.email, 3);
  assert.equal(r.by_priority.high, 3);
});
test("breached ticket first, resolved last, levels right", () => {
  const r = analyze(DEMO);
  assert.ok(r.items[0].title.startsWith("T-101"));
  assert.equal(r.items[0].level, "critical");
  assert.equal(r.items.at(-1)?.level, "ok");
  assert.ok(r.items.every(i => i.group && i.detail));
});
test("invalid input throws", () => {
  assert.throws(() => analyze({ tickets: [] }));
  assert.throws(() => analyze({ tickets: [{ id: "X", channel: "email", priority: "urgent",
    status: "new", age_hours: 1, sla_hours: 2, assignee: "A", satisfaction: null }] }));
  assert.throws(() => analyze({ tickets: [{ id: "X", channel: "email", priority: "low",
    status: "new", age_hours: 1, sla_hours: 0, assignee: "A", satisfaction: null }] }));
});
test("grafico is deterministic SVG with the breached ticket in red", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("#f87171"));
  assert.ok(graficoSvg().startsWith("<svg"));
});
