// ARA 1205 core: ticket board + service indicators. Pure, deterministic.
export interface Ticket { id: string; channel: string; priority: string; status: string;
  age_hours: number; sla_hours: number; assignee: string; satisfaction: number | null; }
export const DEMO = {"tickets": [{"id": "T-101", "channel": "email", "priority": "high", "status": "new", "age_hours": 30, "sla_hours": 24, "assignee": "Ana", "satisfaction": null}, {"id": "T-102", "channel": "chat", "priority": "normal", "status": "in_progress", "age_hours": 5, "sla_hours": 8, "assignee": "Bruno", "satisfaction": null}, {"id": "T-103", "channel": "phone", "priority": "high", "status": "waiting", "age_hours": 20, "sla_hours": 24, "assignee": "Ana", "satisfaction": null}, {"id": "T-104", "channel": "email", "priority": "low", "status": "resolved", "age_hours": 10, "sla_hours": 48, "assignee": "Carla", "satisfaction": 5}, {"id": "T-105", "channel": "chat", "priority": "normal", "status": "resolved", "age_hours": 3, "sla_hours": 8, "assignee": "Bruno", "satisfaction": 4}, {"id": "T-106", "channel": "social", "priority": "high", "status": "in_progress", "age_hours": 7, "sla_hours": 8, "assignee": "Diego", "satisfaction": null}, {"id": "T-107", "channel": "email", "priority": "normal", "status": "new", "age_hours": 2, "sla_hours": 24, "assignee": "Carla", "satisfaction": null}, {"id": "T-108", "channel": "phone", "priority": "low", "status": "resolved", "age_hours": 40, "sla_hours": 48, "assignee": "Diego", "satisfaction": 3}]} as { tickets: Ticket[] };
const STATUSES = ["new", "in_progress", "waiting", "resolved"];
const PRIORITIES = ["high", "normal", "low"];
const r1 = (x: number) => Math.round(x * 10) / 10;
export function analyze(input: { tickets: Ticket[] }) {
  if (!input || !Array.isArray(input.tickets) || input.tickets.length === 0)
    throw new Error("expected {tickets: [..]} with at least one ticket");
  for (const t of input.tickets) {
    if (!t.id || !STATUSES.includes(t.status) || !PRIORITIES.includes(t.priority))
      throw new Error(`invalid ticket ${t.id ?? "?"}: status/priority`);
    if (!(t.sla_hours > 0) || !(t.age_hours >= 0)) throw new Error(`invalid hours on ${t.id}`);
  }
  const open = input.tickets.filter(t => t.status !== "resolved");
  const resolved = input.tickets.filter(t => t.status === "resolved");
  const breached = open.filter(t => t.age_hours > t.sla_hours);
  const atRisk = open.filter(t => t.age_hours <= t.sla_hours && t.age_hours >= 0.8 * t.sla_hours);
  const sats = resolved.map(t => t.satisfaction).filter((s): s is number => typeof s === "number");
  const count = (key: "status" | "channel" | "priority") => {
    const m: Record<string, number> = {};
    for (const t of input.tickets) m[t[key]] = (m[t[key]] ?? 0) + 1;
    return m;
  };
  const rank = (t: Ticket) => (t.status === "resolved" ? 2 : t.age_hours > t.sla_hours ? 0 : 1);
  const items = [...input.tickets]
    .sort((x, y) => rank(x) - rank(y) || y.age_hours / y.sla_hours - x.age_hours / x.sla_hours || x.id.localeCompare(y.id))
    .map(t => {
      const pct = r1((t.age_hours / t.sla_hours) * 100);
      const level = t.status === "resolved" ? "ok" : pct > 100 ? "critical" : pct >= 80 ? "warning" : "ok";
      return { title: `${t.id} · ${t.channel}`, group: t.status,
        detail: `${t.priority} · ${t.assignee} · ${t.age_hours}h / SLA ${t.sla_hours}h`,
        value: pct, level };
    });
  return {
    agente: "ara1205",
    summary: {
      total: input.tickets.length, open: open.length, resolved: resolved.length,
      resolution_rate_pct: r1((resolved.length / input.tickets.length) * 100),
      sla_breached: breached.length, sla_at_risk: atRisk.length,
      avg_satisfaction: sats.length ? r1(sats.reduce((s, x) => s + x, 0) / sats.length) : 0,
      backlog_high_priority: open.filter(t => t.priority === "high").length,
    },
    by_status: count("status"), by_channel: count("channel"), by_priority: count("priority"),
    items,
  };
}
export function graficoSvg(): string {
  const items = analyze(DEMO).items;
  const rows = items.map((it, i) => {
    const w = Math.min(520, Math.round((it.value / 100) * 520));
    const color = it.level === "critical" ? "#f87171" : it.level === "warning" ? "#facc15" : "#22d3ee";
    return `<text x="24" y="${86 + i * 44}" fill="#e8f6fb" font-family="sans-serif" font-size="15">${it.title}</text>` +
      `<rect x="210" y="${68 + i * 44}" width="${w}" height="22" rx="11" fill="${color}"/>` +
      `<text x="${222 + w}" y="${86 + i * 44}" fill="#a9b8c4" font-family="sans-serif" font-size="14">${it.value}% of SLA</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 ${90 + items.length * 44}">\n` +
    `<rect width="100%" height="100%" fill="#04121a"/>\n` +
    `<text x="24" y="42" fill="#22d3ee" font-family="sans-serif" font-size="24" font-weight="bold">ARA 1205 · SLA use per ticket (%)</text>\n${rows}\n</svg>\n`;
}
