/**
 * Phase 2 of the 2026-12-26 owner audit fix list, item A5: the named Christmas
 * products come off the current pages they sit on (owner: "remove or retag";
 * lead defaults: seasonal-only pieces come off the page, stale season tags are
 * retagged). Hold or retag, never delete. One atomic UPDATE.
 *
 *   529  Red Christmas Comforter Set, Queen   bedroom -> holiday
 *        off /room/bedroom. Stays active, so the cozy-christmas-bedroom-edit
 *        snapshot card keeps a live product page; the holiday collection rule
 *        picks it up where a Christmas comforter belongs.
 *    91  Flameless Flicker Candles, 48 Pack   holiday -> living-room
 *        retag: stays on /editors-picks (its card label loses "Holiday" and
 *        reads "Living Room"). Its own Pinterest board and title are Living Room.
 *   414  Matching Family Christmas Pajamas    is_active true -> false
 *        off /apparel (the page lists every active apparel row). No edit
 *        snapshot, pin or manifest references it, so nothing 404s behind a card.
 *   226  YETI Rambler 18 oz Bottle Vacuum     is_active true -> false
 *        the summer-tagged duplicate of row 110 (same ASIN B0DBWKZPJG, Kitchen);
 *        the Kitchen row keeps the YETI bottle card on /editors-picks and the
 *        Summer label leaves with this row.
 *
 * Usage:
 *   node scripts/hold-christmas-off-current-pages-2026-12-26.mjs --dry-run
 *   node scripts/hold-christmas-off-current-pages-2026-12-26.mjs
 *   node scripts/hold-christmas-off-current-pages-2026-12-26.mjs --revert
 */
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
  if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
  throw new Error("DATABASE_URL is not set and .env.local has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());
const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has("--dry-run");
const REVERT = args.has("--revert");

// id, from_room, from_active, to_room, to_active
const FORWARD = [
  [529, "bedroom", true, "holiday", true],
  [91, "holiday", true, "living-room", true],
  [414, "loungewear", true, "loungewear", false],
  [226, "summer", true, "summer", false],
];
const BACK = [
  [529, "holiday", true, "bedroom", true],
  [91, "living-room", true, "holiday", true],
  [414, "loungewear", false, "loungewear", true],
  [226, "summer", false, "summer", true],
];
const PLAN = REVERT ? BACK : FORWARD;
const ids = PLAN.map((r) => r[0]);

function abort(msg) {
  console.error("ABORT - nothing was written:", msg);
  process.exit(1);
}

// ---- checks before the first write ----
const rows = await db`SELECT id, name, display_title, room, is_active, pin_rank FROM products WHERE id = ANY(${ids}) ORDER BY id`;
if (rows.length !== PLAN.length) abort(`expected ${PLAN.length} rows, found ${rows.length}`);
for (const [id, fromRoom, fromActive] of PLAN) {
  const row = rows.find((r) => r.id === id);
  if (!row) abort(`row ${id} missing`);
  if (row.room !== fromRoom || row.is_active !== fromActive) {
    abort(`row ${id} is room=${row.room} is_active=${row.is_active}, expected ${fromRoom}/${fromActive}`);
  }
  if (row.pin_rank !== null) abort(`row ${id} is pinned (pin_rank ${row.pin_rank}); a pinned product must not move`);
}
const inEdits = await db`SELECT product_id FROM edit_items WHERE product_id = ANY(${[414, 226]})`;
if (inEdits.length > 0 && !REVERT) abort(`deactivated rows are in edit snapshots: ${inEdits.map((r) => r.product_id).join(",")}`);

console.log(`${REVERT ? "REVERT" : "APPLY"} plan:`);
for (const r of PLAN) console.log(`  ${r[0]}: room ${r[1]} -> ${r[3]}, is_active ${r[2]} -> ${r[4]}`);

if (DRY_RUN) {
  console.log("dry run - nothing written");
  process.exit(0);
}

// ---- one UPDATE, guarded on the expected prior state ----
const fromRooms = PLAN.map((r) => r[1]);
const fromActives = PLAN.map((r) => r[2]);
const toRooms = PLAN.map((r) => r[3]);
const toActives = PLAN.map((r) => r[4]);
const updated = await db`
  UPDATE products AS p
     SET room = v.to_room, is_active = v.to_active
    FROM unnest(${ids}::int[], ${fromRooms}::text[], ${fromActives}::boolean[], ${toRooms}::text[], ${toActives}::boolean[])
         AS v(id, from_room, from_active, to_room, to_active)
   WHERE p.id = v.id AND p.room = v.from_room AND p.is_active = v.from_active
  RETURNING p.id, p.room, p.is_active`;
if (updated.length !== PLAN.length) abort(`UPDATE touched ${updated.length} rows, expected ${PLAN.length}`);
console.log(`updated ${updated.length} rows`);

// ---- read back ----
const after = await db`SELECT id, name, display_title, room, is_active, pin_rank FROM products WHERE id = ANY(${ids}) ORDER BY id`;
for (const r of after) console.log(`  now ${r.id} ${r.display_title || r.name}: room=${r.room} is_active=${r.is_active} pin_rank=${r.pin_rank}`);
const counts = await db`SELECT room, count(*)::int AS n FROM products WHERE is_active = true AND room = ANY(ARRAY['bedroom','holiday','living-room','loungewear','summer','spring']) GROUP BY room ORDER BY room`;
console.log("active counts:", counts.map((c) => `${c.room}=${c.n}`).join(" "));
const apparel = await db`SELECT count(*)::int AS n FROM products WHERE product_type = 'apparel' AND is_active = true`;
console.log("active apparel:", apparel[0].n);
