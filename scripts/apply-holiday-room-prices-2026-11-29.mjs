/**
 * Holiday room price refresh (2026-11-29).
 *
 * Six cards on /room/holiday still printed the prices read on 2026-11-04.
 * The live reads for those six listings were taken on 2026-11-29 and are
 * recorded in the Under $50 build sheet for that day:
 *
 *   /home/team/shared/curation/under50-2026-11-29/under50-build-sheet-2026-11-29.csv
 *
 * Each row below is matched to its product by the ASIN in products.amazon_url,
 * never by title. The price written is the one the sheet records for that ASIN
 * on 2026-11-29, and price_checked_at is set to that same day. Nothing else on
 * the row is touched: no name, no rating, no review count, no room, no flag.
 *
 *   ASIN        id   old price (2026-11-04)   new price (2026-11-29)
 *   B00E8HTRZ0  482      147.94                    119.00   Lenox Holiday Porcelain Dinner Plates, Set of 6
 *   B00HZFCQL4  515       42.28                     60.00   Marquis by Waterford Markham Old Fashioned Glasses, Set of 4
 *   B0C53ZPTX2  518       92.76                    130.00   Reed and Barton Silverplate Serving Tray, 16 Inch
 *   B06XHB31HQ  517       17.27                     26.99   Creative Co-Op Hammered Metal Serving Bowl, Gold Finish
 *   B00YPP2LBM  491       33.30                     37.00   Thymes Frasier Fir Pine Needle Candle
 *   B07TZL35QZ   78       25.86                     24.10   Eddie Bauer Throw Blanket Brushed Fleece
 *
 * The read sheet flags a variant for five of the six (the price was read on a
 * named variant of the listing). That flag is about the listing, not the row:
 * the row's Amazon URL already points at the ASIN the price was read on.
 *
 * Usage:
 *   bun run scripts/apply-holiday-room-prices-2026-11-29.mjs            # apply
 *   bun run scripts/apply-holiday-room-prices-2026-11-29.mjs --dry-run  # checks only, no writes
 *   bun run scripts/apply-holiday-room-prices-2026-11-29.mjs --revert   # restore the backup
 *
 * The before values are written to a backup before the first update, both
 * beside the repo (curation/) and in the team's shared curation folder.
 * --revert reads the repo copy and puts every row back to the exact values it
 * held before this pass. Every check runs before the first write; any failure
 * prints "ABORT - nothing was written" and exits 1.
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("../", import.meta.url);
const BACKUP_REPO = new URL("curation/holiday-room-prices-backup-2026-11-29.json", ROOT);
const BACKUP_SHARED = "/home/team/shared/curation/holiday-room-prices-backup-2026-11-29.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const CHECKED_AT = "2026-11-29";

/** id, ASIN in amazon_url, name fragment for a sanity check, old price, new price. */
const ROWS = [
  { id: 482, asin: "B00E8HTRZ0", nameHas: "Lenox", oldPrice: "147.94", newPrice: "119.00" },
  { id: 515, asin: "B00HZFCQL4", nameHas: "Waterford", oldPrice: "42.28", newPrice: "60.00" },
  { id: 518, asin: "B0C53ZPTX2", nameHas: "Reed", oldPrice: "92.76", newPrice: "130.00" },
  { id: 517, asin: "B06XHB31HQ", nameHas: "Creative Co-Op", oldPrice: "17.27", newPrice: "26.99" },
  { id: 491, asin: "B00YPP2LBM", nameHas: "Thymes", oldPrice: "33.30", newPrice: "37.00" },
  { id: 78, asin: "B07TZL35QZ", nameHas: "Eddie Bauer", oldPrice: "25.86", newPrice: "24.10" },
];

const ROOM = "holiday";

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    try {
      const file = readFileSync(new URL(name, ROOT), "utf8");
      const line = file
        .split("\n")
        .find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    } catch {
      /* try the next file */
    }
  }
  throw new Error("DATABASE_URL is not set and the repo has no DATABASE_URL line in .env.local or .env.");
}

function fail(msg) {
  console.error(`ABORT - nothing was written. ${msg}`);
  process.exit(1);
}

function dayOf(value) {
  if (!value) return null;
  return new Date(value).toISOString().slice(0, 10);
}

function money(value) {
  if (value === null || value === undefined) return null;
  return Number(value).toFixed(2);
}

const sql = neon(resolveDatabaseUrl());

const ids = ROWS.map((r) => r.id);
const current = await sql`select id, name, price, price_checked_at, is_active, room, amazon_url
  from products where id = any(${ids}::int[]) order by id`;
if (current.length !== ROWS.length) {
  fail(`Expected ${ROWS.length} rows for ids ${ids.join(", ")}, found ${current.length}.`);
}
const byId = new Map(current.map((r) => [Number(r.id), r]));

/* ---- revert ------------------------------------------------------------- */
if (REVERT) {
  const backupPath = existsSync(BACKUP_REPO) ? BACKUP_REPO : BACKUP_SHARED;
  if (!existsSync(backupPath)) fail(`No backup at ${BACKUP_REPO.pathname} or ${BACKUP_SHARED}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(backupPath, "utf8"));
  if (backup.rows?.length !== ROWS.length) {
    fail(`Backup holds ${backup.rows?.length ?? 0} rows, expected ${ROWS.length}.`);
  }
  for (const saved of backup.rows) {
    const row = byId.get(Number(saved.id));
    if (!row) fail(`Backup names product ${saved.id}, which is not in the table.`);
    if (row.name !== saved.name) fail(`Row ${saved.id} is now "${row.name}", backup says "${saved.name}".`);
    const now = money(row.price);
    if (now !== saved.newPrice) {
      fail(`Row ${saved.id} is ${now}, expected ${saved.newPrice} before reverting this pass.`);
    }
    console.log(`REVERT ${saved.id}: ${now} (${dayOf(row.price_checked_at)}) -> ${saved.price} (${saved.price_checked_at})`);
  }
  if (!DRY) {
    for (const saved of backup.rows) {
      await sql`update products set price = ${saved.price}, price_checked_at = ${saved.price_checked_at}
        where id = ${Number(saved.id)}`;
    }
    for (const saved of backup.rows) {
      const after = await sql`select price, price_checked_at from products where id = ${Number(saved.id)}`;
      const back = money(after[0].price);
      const backDay = dayOf(after[0].price_checked_at);
      if (back !== saved.price || backDay !== saved.price_checked_at) {
        fail(`Read back ${back} (${backDay}) for ${saved.id}, expected ${saved.price} (${saved.price_checked_at}).`);
      }
    }
    console.log(`REVERTED - ${backup.rows.length} rows restored from ${backupPath}.`);
  } else {
    console.log("DRY RUN - nothing written.");
  }
  process.exit(0);
}

/* ---- checks ------------------------------------------------------------- */
let todo = 0;
let already = 0;
const plan = [];

for (const spec of ROWS) {
  const row = byId.get(spec.id);
  if (!row) fail(`No row for product ${spec.id}.`);
  if (!String(row.amazon_url || "").includes(spec.asin)) {
    fail(`Row ${spec.id} has amazon_url "${row.amazon_url}", which does not carry ASIN ${spec.asin}.`);
  }
  if (!String(row.name || "").includes(spec.nameHas)) {
    fail(`Row ${spec.id} is "${row.name}", which is not the ${spec.nameHas} listing.`);
  }
  if (row.room !== ROOM) fail(`Row ${spec.id} sits in room "${row.room}", not ${ROOM}.`);
  if (!row.is_active) fail(`Row ${spec.id} is parked (is_active = false); a parked row is not the one on the card.`);

  const now = money(row.price);
  const nowDay = dayOf(row.price_checked_at);
  if (now === spec.newPrice && nowDay === CHECKED_AT) {
    already += 1;
    plan.push({ ...spec, name: row.name, current: now, currentDay: nowDay, action: "already applied" });
    continue;
  }
  if (now !== spec.oldPrice) {
    fail(`Row ${spec.id} is ${now} (${nowDay}), expected ${spec.oldPrice} before this pass. Someone else changed it.`);
  }
  todo += 1;
  plan.push({ ...spec, name: row.name, current: now, currentDay: nowDay, action: "update" });
}

console.log(`CHECKS PASSED - ${plan.length} rows matched on ASIN in amazon_url, all active in room ${ROOM}.`);
for (const p of plan) {
  console.log(`  ${p.id} ${p.asin} ${p.current} (${p.currentDay}) -> ${p.newPrice} (${CHECKED_AT})  ${p.name}  [${p.action}]`);
}

if (todo === 0) {
  console.log(`ALREADY APPLIED - all ${already} rows already read the 2026-11-29 prices. Nothing to write.`);
  process.exit(0);
}

if (DRY) {
  console.log(`DRY RUN - ${todo} rows would be written, ${already} already applied. Nothing written.`);
  process.exit(0);
}

/* ---- backup ------------------------------------------------------------- */
const backup = {
  reason: "Holiday room price refresh: live Amazon reads of 2026-11-29 applied to /room/holiday cards",
  source: "/home/team/shared/curation/under50-2026-11-29/under50-build-sheet-2026-11-29.csv",
  applied_at: new Date().toISOString(),
  price_checked_at: CHECKED_AT,
  rows: plan
    .filter((p) => p.action === "update")
    .map((p) => ({
      id: p.id,
      asin: p.asin,
      name: p.name,
      price: p.current,
      price_checked_at: p.currentDay,
      newPrice: p.newPrice,
      newPriceCheckedAt: CHECKED_AT,
    })),
};
const text = JSON.stringify(backup, null, 2) + "\n";
writeFileSync(BACKUP_REPO, text);
writeFileSync(BACKUP_SHARED, text);
console.log(`Backup written: ${BACKUP_REPO.pathname}`);
console.log(`Backup written: ${BACKUP_SHARED}`);

/* ---- apply -------------------------------------------------------------- */
for (const p of backup.rows) {
  await sql`update products set price = ${p.newPrice}, price_checked_at = ${CHECKED_AT} where id = ${p.id}`;
}

for (const p of backup.rows) {
  const after = await sql`select id, name, price, price_checked_at from products where id = ${p.id}`;
  const now = money(after[0].price);
  const nowDay = dayOf(after[0].price_checked_at);
  if (now !== p.newPrice || nowDay !== CHECKED_AT) {
    fail(`Read back ${now} (${nowDay}) for ${p.id}, expected ${p.newPrice} (${CHECKED_AT}).`);
  }
  if (after[0].name !== p.name) fail(`Row ${p.id} name changed to "${after[0].name}" during the update.`);
  console.log(`APPLIED ${p.id} ${p.asin}: ${now} dated ${nowDay}  ${p.name}`);
}
console.log(`APPLIED - ${backup.rows.length} holiday rows now read the 2026-11-29 prices.`);
