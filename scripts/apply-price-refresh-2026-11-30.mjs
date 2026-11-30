/**
 * Price refresh for three cards that printed a stale figure (owner request
 * 2026-11-30).
 *
 * Every figure below is a live read of the Amazon listing on 2026-11-30, taken
 * on the ASIN in the row's own amazon_url:
 *
 *   id   ASIN         before            after    product
 *   36   B0BS9PDNRV   89.99 (2026-11-04)  69.99  Bedsure Cotton Duvet Cover Queen
 *   453  1441339701    4.50 (2026-11-04)  10.24  A Christmas Carol, Deluxe Edition
 *   491  B00YPP2LBM   37.00 (2026-11-29)  37.00  Thymes Frasier Fir Pine Needle Candle
 *
 * The third row's price was already right and only its verification date was
 * stale; it is written anyway so every card for the three ASINs carries the same
 * day. Cards print products.price and products.price_checked_at, so one row
 * update moves every card that prints it: room pages, edit pages, pin pages, the
 * homepage section and the product pages. The edit snapshots carry no
 * price_override for any of the three (checked before this pass), so nothing is
 * pinned to an older typed price.
 *
 * public/evergreen-products.csv is regenerated from the catalog in the same run
 * so the mirror file does not keep the old figures.
 *
 * Usage:
 *   node scripts/apply-price-refresh-2026-11-30.mjs            # apply
 *   node scripts/apply-price-refresh-2026-11-30.mjs --dry-run  # checks only, no writes
 *   node scripts/apply-price-refresh-2026-11-30.mjs --revert   # restore the backup
 *
 * The before values are written to curation/price-refresh-backup-2026-11-30.json
 * before the first update, both beside the repo and in the team's shared folder.
 * --revert reads the repo copy and puts every row back to the exact values it
 * held before this pass. Every check runs before the first write; any failure
 * prints "ABORT - nothing was written" and exits 1.
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("../", import.meta.url);
const BACKUP_REPO = new URL("curation/price-refresh-backup-2026-11-30.json", ROOT);
const BACKUP_SHARED = "/home/team/shared/curation/price-refresh-backup-2026-11-30.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const CHECKED_AT = "2026-11-30";

/** id, ASIN in amazon_url, name fragment for a sanity check, before, after. */
const ROWS = [
  {
    id: 36,
    asin: "B0BS9PDNRV",
    nameHas: "Bedsure Cotton Duvet Cover",
    oldPrice: "89.99",
    oldDay: "2026-11-04",
    newPrice: "69.99",
  },
  {
    id: 453,
    asin: "1441339701",
    nameHas: "A Christmas Carol Deluxe Gift Edition",
    oldPrice: "4.50",
    oldDay: "2026-11-04",
    newPrice: "10.24",
  },
  {
    id: 491,
    asin: "B00YPP2LBM",
    nameHas: "Thymes",
    oldPrice: "37.00",
    oldDay: "2026-11-29",
    newPrice: "37.00",
  },
];

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    try {
      const file = readFileSync(new URL(name, ROOT), "utf8");
      const line = file.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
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

/**
 * The two checked-in mirrors that print a price: the products CSV and the
 * Google merchant feed. Both are regenerated from the catalog after the rows
 * move, so neither keeps a figure this pass corrected.
 */
function regenerateStatics() {
  execFileSync(process.execPath, ["scripts/generate-products-csv.mjs"], {
    cwd: ROOT.pathname,
    stdio: "inherit",
  });
  execFileSync("bun", ["run", "scripts/generate-merchant-feed.ts"], {
    cwd: ROOT.pathname,
    stdio: "inherit",
  });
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
  }
  for (const saved of backup.rows) {
    await sql`update products set price = ${saved.price}, price_checked_at = ${saved.price_checked_at}
      where id = ${saved.id}`;
  }
  for (const saved of backup.rows) {
    const after = await sql`select id, name, price, price_checked_at from products where id = ${saved.id}`;
    const back = money(after[0].price);
    const backDay = dayOf(after[0].price_checked_at);
    if (back !== saved.price || backDay !== saved.price_checked_at) {
      fail(`Read back ${back} (${backDay}) for ${saved.id}, expected ${saved.price} (${saved.price_checked_at}).`);
    }
    console.log(`REVERTED ${saved.id} ${saved.asin}: ${back} dated ${backDay}  ${saved.name}`);
  }
  regenerateStatics();
  console.log(`REVERTED - ${backup.rows.length} rows restored from ${backupPath}.`);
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
  if (!row.is_active) fail(`Row ${spec.id} is parked (is_active = false); a parked row is not the one on the card.`);

  const now = money(row.price);
  const nowDay = dayOf(row.price_checked_at);
  if (now === spec.newPrice && nowDay === CHECKED_AT) {
    already += 1;
    plan.push({ ...spec, name: row.name, room: row.room, current: now, currentDay: nowDay, action: "already applied" });
    continue;
  }
  if (now !== spec.oldPrice || nowDay !== spec.oldDay) {
    fail(
      `Row ${spec.id} is ${now} (${nowDay}), expected ${spec.oldPrice} (${spec.oldDay}) before this pass. Someone else changed it.`,
    );
  }
  todo += 1;
  plan.push({ ...spec, name: row.name, room: row.room, current: now, currentDay: nowDay, action: "update" });
}

console.log(`CHECKS PASSED - ${plan.length} rows matched on ASIN in amazon_url, all active.`);
for (const p of plan) {
  console.log(`  ${p.id} ${p.asin} ${p.current} (${p.currentDay}) -> ${p.newPrice} (${CHECKED_AT})  [${p.room}]  ${p.name}  [${p.action}]`);
}

if (todo === 0) {
  console.log(`ALREADY APPLIED - all ${already} rows already read the 2026-11-30 figures. Nothing to write.`);
  process.exit(0);
}

if (DRY) {
  console.log(`DRY RUN - ${todo} rows would be written, ${already} already applied. Nothing written.`);
  process.exit(0);
}

/* ---- backup ------------------------------------------------------------- */
const backup = {
  reason: "Stale card prices: live Amazon reads of 2026-11-30 applied to every card that prints these three rows",
  applied_at: new Date().toISOString(),
  price_checked_at: CHECKED_AT,
  rows: plan
    .filter((p) => p.action === "update")
    .map((p) => ({
      id: p.id,
      asin: p.asin,
      name: p.name,
      room: p.room,
      price: p.current,
      price_checked_at: p.currentDay,
      newPrice: p.newPrice,
      newPriceCheckedAt: CHECKED_AT,
    })),
};
const text = JSON.stringify(backup, null, 2) + "\n";
if (!existsSync(BACKUP_REPO)) {
  writeFileSync(BACKUP_REPO, text);
  console.log(`Backup written: ${BACKUP_REPO.pathname}`);
}
writeFileSync(BACKUP_SHARED, text);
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

regenerateStatics();
console.log(`APPLIED - ${backup.rows.length} rows now read the 2026-11-30 figures, and the products CSV and merchant feed are regenerated.`);
