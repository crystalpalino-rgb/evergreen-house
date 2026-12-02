/**
 * Apply the dining room lighting card: JONATHAN Y Pagoda 4-Light Lantern Pendant.
 *
 * Source of every figure: curation/dining-light-2026-12-02.md, read live on the
 * Amazon product page on 2026-12-02. Nothing here is typed by hand: the price,
 * the 4.4 rating and the 167 ratings are a read figure, so the card carries no
 * "Price set by hand" label.
 *
 * The products table has no ASIN column, so the row is matched on amazon_url.
 * This is an INSERT, not an edit: the file records zero matches for B07GYLZZV1
 * and the dining room carries no lighting card today.
 *
 * The file lists availability as "In Stock" (the live read). The table stores
 * the state as `in_stock`, which is the value product-jsonld.ts maps to
 * schema.org/InStock, so that is what this script writes.
 *
 * Usage:
 *   node scripts/apply-dining-light-2026-12-02.mjs --dry-run   # default, no writes
 *   node scripts/apply-dining-light-2026-12-02.mjs --apply     # backup, then insert
 *   node scripts/apply-dining-light-2026-12-02.mjs --revert    # delete the row it inserted
 *
 * The backup lands in curation/dining-light-2026-12-02/backup.json before the
 * insert runs, and --revert reads it back so the delete can only ever hit the
 * row this script created.
 */
import { neon } from "@neondatabase/serverless";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const argv = process.argv.slice(2);
const APPLY = argv.includes("--apply");
const REVERT = argv.includes("--revert");
const DRY = argv.includes("--dry-run") || (!APPLY && !REVERT);

if (APPLY && REVERT) throw new Error("pass --apply or --revert, not both");

const ASIN = "B07GYLZZV1";
const CHECKED_AT = "2026-12-02";
const BACKUP_DIR = "curation/dining-light-2026-12-02";
const BACKUP = `${BACKUP_DIR}/backup.json`;

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    if (!existsSync(name)) continue;
    const line = readFileSync(name, "utf8")
      .split("\n")
      .find((l) => l.startsWith("DATABASE_URL="));
    if (line) return line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");
  }
  throw new Error("DATABASE_URL is not set");
}

const sql = neon(resolveDatabaseUrl());

/** The row exactly as curation/dining-light-2026-12-02.md lists it. */
const ROW = {
  name: "JONATHAN Y Pagoda 4-Light Lantern Pendant, Antique Gold",
  display_title: "JONATHAN Y Pagoda 4-Light Lantern Pendant, Antique Gold",
  card_hook:
    "An open lantern cage in antique gold, chosen because it lights the table without closing off the room.",
  room: "dining-room",
  product_type: "lighting",
  brand: "JONATHAN Y",
  amazon_url: `https://www.amazon.com/dp/${ASIN}?tag=crystalcost09-20`,
  price: 72.66,
  price_currency: "USD",
  rating: 4.4,
  review_count: 167,
  availability: "in_stock", // the file reads "In Stock"; the table stores the state
  is_active: true,
  image_url: "https://m.media-amazon.com/images/I/71vOGcTM6cL._AC_SL1500_.jpg",
  price_checked_at: CHECKED_AT,
};

const diningCount = async () => {
  const [r] = await sql`SELECT count(*)::int AS c FROM products WHERE room = 'dining-room'`;
  return r.c;
};

// ── revert ──────────────────────────────────────────────────────────────────
if (REVERT) {
  if (!existsSync(BACKUP)) throw new Error(`no backup at ${BACKUP}, refusing to guess a row`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (backup.revertedAt) throw new Error(`${BACKUP} is already marked reverted, refusing`);
  if (!backup.insertedId) throw new Error(`${BACKUP} records no inserted id, refusing`);

  const row = await sql`
    SELECT id, name, room, product_type, amazon_url, price, rating, review_count
      FROM products WHERE id = ${backup.insertedId}`;
  if (row.length !== 1) throw new Error(`row ${backup.insertedId} is gone, nothing to revert`);
  const r = row[0];
  if (r.room !== "dining-room" || r.product_type !== "lighting") {
    throw new Error(`row ${r.id} is ${r.room}/${r.product_type}, not the lighting card, refusing`);
  }
  if (!String(r.amazon_url).includes(ASIN)) {
    throw new Error(`row ${r.id} does not carry ${ASIN}, refusing`);
  }

  console.log(`reverting row ${r.id} ${r.name}`);
  const [deleted] = await sql`DELETE FROM products WHERE id = ${backup.insertedId} RETURNING id`;
  if (!deleted) throw new Error(`delete of row ${backup.insertedId} matched nothing`);
  backup.revertedAt = new Date().toISOString();
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
  console.log(`deleted row ${deleted.id}. dining-room rows now: ${await diningCount()}`);
  process.exit(0);
}

// ── apply (and dry run) ─────────────────────────────────────────────────────
const existing = await sql`SELECT id, name FROM products WHERE amazon_url LIKE ${`%${ASIN}%`}`;
if (existing.length > 0) {
  throw new Error(`${ASIN} already has row ${existing[0].id} (${existing[0].name}), refusing to insert a twin`);
}
const sameTitle = await sql`SELECT id, name FROM products WHERE name = ${ROW.name}`;
if (sameTitle.length > 0) {
  throw new Error(`a row already carries this title (id ${sameTitle[0].id}), refusing`);
}

const beforeRows = await sql`
  SELECT id, name, room, product_type, price, rating, review_count, availability,
         price_checked_at, is_active, pin_rank, image_url, card_hook, amazon_url
    FROM products WHERE room = 'dining-room' ORDER BY id`;
const beforeCount = beforeRows.length;
const activeBefore = beforeRows.filter((r) => r.is_active).length;

console.log(`ASIN ${ASIN}: no existing row`);
console.log(`dining-room now: ${beforeCount} rows, ${activeBefore} active, none of them lighting`);
console.log("\nplan: INSERT one row");
for (const [k, v] of Object.entries(ROW)) console.log(`  ${k.padEnd(16)} ${v}`);

if (DRY) {
  console.log(`\ndry run, nothing written. backup would land at ${BACKUP}`);
  console.log("re-run with --apply to write, or --revert to undo an apply.");
  process.exit(0);
}

mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(
  BACKUP,
  JSON.stringify(
    {
      script: "scripts/apply-dining-light-2026-12-02.mjs",
      source: "curation/dining-light-2026-12-02.md",
      asin: ASIN,
      appliedAt: new Date().toISOString(),
      insertedId: null,
      before: { diningRoomRows: beforeRows },
    },
    null,
    2,
  ) + "\n",
);
console.log(`\nbackup written: ${BACKUP} (${beforeCount} dining-room rows)`);

const [inserted] = await sql`
  INSERT INTO products (
    name, display_title, card_hook, room, product_type, brand, amazon_url,
    price, price_currency, rating, review_count, availability, is_active,
    image_url, price_checked_at, updated_at
  ) VALUES (
    ${ROW.name}, ${ROW.display_title}, ${ROW.card_hook}, ${ROW.room},
    ${ROW.product_type}, ${ROW.brand}, ${ROW.amazon_url},
    ${ROW.price}, ${ROW.price_currency}, ${ROW.rating}, ${ROW.review_count},
    ${ROW.availability}, ${ROW.is_active}, ${ROW.image_url},
    ${ROW.price_checked_at}, now()
  ) RETURNING id`;

const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
backup.insertedId = inserted.id;
writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
console.log(`inserted row ${inserted.id}`);

const [check] = await sql`
  SELECT id, display_title, room, product_type, price, rating, review_count,
         availability, price_checked_at, is_active, amazon_url
    FROM products WHERE id = ${inserted.id}`;
console.log("\nread back:");
for (const [k, v] of Object.entries(check)) console.log(`  ${k.padEnd(16)} ${v}`);

if (Number(check.price) !== ROW.price) throw new Error(`price reads ${check.price}`);
if (Number(check.rating) !== ROW.rating) throw new Error(`rating reads ${check.rating}`);
if (Number(check.review_count) !== ROW.review_count) throw new Error(`reviews read ${check.review_count}`);
if (!String(check.amazon_url).endsWith("tag=crystalcost09-20")) {
  throw new Error(`affiliate tag missing from ${check.amazon_url}`);
}
console.log(`\ndining-room rows now: ${await diningCount()} (was ${beforeCount})`);
