// Pantry reset render proof: heading order and the ten minute rule copy.
//   bun run build && bun run scripts/verify-pantry-order.ts
import { existsSync, readFileSync } from "node:fs";

const envPath = new URL("../.env.local", import.meta.url);
if (existsSync(envPath)) {
  const envLocal = readFileSync(envPath, "utf8");
  const real = envLocal.match(/^DATABASE_URL=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "");
  if (real) process.env.DATABASE_URL = real;
}
if (!process.env.DATABASE_URL) throw new Error("no DATABASE_URL");
process.env.DATABASE_URL = process.env.DATABASE_URL.replace(/[?&]channel_binding=require/g, "");

const handler = (await import("../dist/server/server.js")).default;
const BASE = "https://evergreenhouse.co";
const get = (path: string) =>
  handler.fetch(new Request(BASE + path, { headers: { accept: "text/html,application/xhtml+xml" } }));

const fail: string[] = [];
const ok = (cond: boolean, label: string, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${extra ? " :: " + extra : ""}`);
  if (!cond) fail.push(label);
};

const res = await get("/blog/pantry-reset");
const html = await res.text();
ok(res.status === 200, "post 200", `status=${res.status}`);

const headings = [...html.matchAll(/<h[123][^>]*>([\s\S]*?)<\/h[123]>/g)]
  .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
  .filter(Boolean);
console.log("HEADINGS:", JSON.stringify(headings));

const order = [
  "Containers earn their shelf or they do not stay",
  "The shortlist",
  "The ten minute rule that keeps it done",
  "What to do this weekend",
];
const positions = order.map((h) => ({ h, at: headings.indexOf(h) }));
console.log("ORDER:", JSON.stringify(positions));
let ordered = true;
for (let i = 0; i < positions.length; i++) {
  if (positions[i].at < 0) { ordered = false; ok(false, `heading present: ${positions[i].h}`); continue; }
  if (i > 0 && positions[i].at <= positions[i - 1].at) ordered = false;
}
ok(ordered, "heading order: shortlist, ten minute rule, what to do this weekend");

const para = "A reset fails in the grocery run, not in the organizing. Mine holds because of one small habit: before I shop, I look at the pantry for ten minutes with the list open. Backups get checked before they get rebought, which is how the three bags of pasta happened in the first place. When something runs out, it goes on the list the moment the empty container hits the counter, not at the store when I am trying to remember. Ten minutes, once a week, and the zones mostly police themselves.";
ok(html.includes(para), "ten minute paragraph present verbatim");
ok(!html.includes("lives here:"), "findsOutro line dropped");
ok((html.match(/href="\/pantry-organization"/g) || []).length >= 2, "Pantry Organization links still present");
for (const h of [
  "Start with the shelf you open every day",
  "The four zones that hold",
  "Containers earn their shelf or they do not stay",
  ...order,
]) ok(headings.includes(h), `section present: ${h}`);
ok((html.match(/Shop on Amazon/g) || []).length === 10, "10 cards", `cards=${(html.match(/Shop on Amazon/g) || []).length}`);

// Cozy Bedroom post unchanged: 4 h2 and no ten minute rule.
const cozy = await (await get("/blog/cozy-bedroom-ideas")).text();
ok(cozy.includes("December 1, 2026") && !cozy.includes("The ten minute rule"), "Cozy Bedroom post unchanged");

console.log(fail.length ? `FAILURES: ${fail.join("; ")}` : "ALL PASS");
