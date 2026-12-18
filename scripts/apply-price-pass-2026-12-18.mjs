/**
 * Price pass (read 2026-12-18): apply the 26 clean reads.
 *
 * Brief: /home/team/shared/briefs/price-pass-apply-2026-12-18.md
 *
 * Source of truth: /home/team/shared/curation/price-pass-2026-12-18/batch-1.csv
 * (30 rows, read live on 2026-12-18).
 *
 * What it writes, on the products row of every listing it applies:
 *   price, rating, review_count and price_checked_at = 2026-12-18.
 *
 * What it leaves alone:
 *   - id 573 (Geegoods mums, card Burgundy, listing Beige), id 474 (Brooklinen
 *     robe, card Turkish Cotton, listing Super-Plush Striped Abyss), id 456
 *     (Beige Pumpkin Pillow Covers, per-cover card figure against an 11.99 set of
 *     two) and id 116 (The Folio, name and colourway differ). They describe a
 *     different variant than the listing opens on and wait on Crystal.
 *   - nothing is parked: no read fell below 4.3 stars and none lost its buy box.
 *
 * Rows are matched by the CSV's id and the ASIN in the listing's own
 * amazon_url. A row whose ASIN disagrees with the CSV stops the run.
 *
 * Usage:
 *   node scripts/apply-price-pass-2026-12-18.mjs --dry-run
 *   node scripts/apply-price-pass-2026-12-18.mjs --apply
 *   node scripts/apply-price-pass-2026-12-18.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const CSV =
  "/home/team/shared/curation/price-pass-2026-12-18/batch-1.csv";
const BACKUP_DIR = "/home/team/shared/curation/price-pass-2026-12-18";
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-18.json`;

const READ_DATE = "2026-12-18";
const CSV_ROWS = 30;
const APPLY_ROWS = 26;
/** Different variant than the listing opens on, waiting on Crystal. */
const HELD_IDS = [116, 456, 474, 573];

const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
      const line = raw
        .split("\n")
        .find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) {
        return line
          .slice(line.indexOf("=") + 1)
          .trim()
          .replace(/^["']|["']$/g, "");
      }
    } catch {
      /* no such file - try the next one */
    }
  }
  throw new Error(
    "DATABASE_URL is not set and the site has no .env.local or .env DATABASE_URL line.",
  );
}

const db = neon(resolveDatabaseUrl());

function fail(message) {
  console.log("\nABORT - nothing was written.");
  console.log(message);
  process.exit(1);
}

const money = (value) => {
  const text = String(value ?? "").replace(/[$,]/g, "").trim();
  return text === "" ? null : Number(text);
};
const count = (value) => {
  const text = String(value ?? "").replace(/,/g, "").trim();
  return text === "" ? null : Number(text);
};
const day = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};
const num = (value) => (value === null || value === undefined ? null : Number(value));
const cents = (value) => Math.round(Number(value ?? 0) * 100);

/* ---- CSV ---------------------------------------------------------------- */

/** One CSV row, quotes and all: titles and notes hold commas and quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.some((cell) => cell !== ""));
  return body.map((cells) =>
    Object.fromEntries(header.map((name, index) => [name, cells[index] ?? ""])),
  );
}

const cards = parseCsv(readFileSync(CSV, "utf8"));
if (cards.length !== CSV_ROWS) {
  fail(`The CSV holds ${cards.length} rows, expected ${CSV_ROWS}.`);
}

/* ---- plan --------------------------------------------------------------- */

const reads = [];
const held = [];
for (const card of cards) {
  const id = Number(String(card.id).trim());
  if (!Number.isInteger(id) || id <= 0) fail(`Bad id in the CSV: "${card.id}".`);
  const asin = String(card.asin).trim();
  if (!/^[A-Z0-9]{10}$/.test(asin)) fail(`Bad ASIN in the CSV: "${card.asin}".`);
  if (String(card.read_date).trim() !== READ_DATE) {
    fail(`Row ${id}: read_date is "${card.read_date}", expected ${READ_DATE}.`);
  }
  if (HELD_IDS.includes(id)) {
    held.push({ id, asin, title: String(card.title).trim() });
    continue;
  }
  const price = money(card.price_today);
  const rating = money(card.rating_today);
  const reviews = count(card.review_count_today);
  if (price === null || !Number.isFinite(price) || price <= 0) {
    fail(`Row ${id}: price_today is not a readable price ("${card.price_today}").`);
  }
  if (rating === null || !Number.isFinite(rating)) {
    fail(`Row ${id}: rating_today is not a readable rating ("${card.rating_today}").`);
  }
  if (reviews === null || !Number.isFinite(reviews)) {
    fail(`Row ${id}: review_count_today is not a readable count ("${card.review_count_today}").`);
  }
  if (rating < 4.3) fail(`Row ${id}: rating ${rating} is below the 4.3 bar, this pass parks nothing.`);
  if (String(card.buy_box).trim() !== "yes") fail(`Row ${id}: no buy box, this pass parks nothing.`);
  if (!String(card.stock).trim().toLowerCase().startsWith("in stock")) {
    fail(`Row ${id}: stock is "${card.stock}", this pass parks nothing.`);
  }
  reads.push({ id, asin, title: String(card.title).trim(), price, rating, reviews });
}

if (held.length !== HELD_IDS.length) {
  fail(`The CSV names ${held.length} of the 4 held rows, expected all 4.`);
}
if (reads.length !== APPLY_ROWS) {
  fail(`The CSV yields ${reads.length} rows to apply, expected ${APPLY_ROWS}.`);
}
if (new Set(reads.map((r) => r.id)).size !== reads.length) {
  fail("The CSV repeats an id among the rows to apply.");
}

/* ---- the products rows -------------------------------------------------- */

const ids = reads.map((r) => r.id);
const rows = await db`
  SELECT id, name, display_title, amazon_url, room, price, rating, review_count,
         price_checked_at, is_active
    FROM products
   WHERE id = ANY(${ids}::int[])
`;
const byId = new Map(rows.map((row) => [Number(row.id), row]));
const asinOf = (url) => {
  const match = String(url || "").match(/\/dp\/([A-Z0-9]{10})/);
  return match ? match[1] : null;
};

const updates = [];
for (const read of reads) {
  const row = byId.get(read.id);
  if (!row) fail(`No products row with id ${read.id} (${read.asin}).`);
  const asin = asinOf(row.amazon_url);
  if (asin !== read.asin) {
    fail(`Row ${read.id}: amazon_url carries ${asin ?? "no ASIN"}, the CSV read ${read.asin}.`);
  }
  const before = {
    price: num(row.price),
    rating: num(row.rating),
    review_count: num(row.review_count),
    price_checked_at: day(row.price_checked_at),
    is_active: row.is_active,
  };
  const after = {
    price: read.price,
    rating: read.rating,
    review_count: read.reviews,
    price_checked_at: READ_DATE,
    is_active: before.is_active,
  };
  updates.push({
    id: read.id,
    asin: read.asin,
    name: row.display_title || row.name,
    room: row.room,
    before,
    after,
    changed:
      cents(before.price) !== cents(after.price) ||
      before.rating !== after.rating ||
      before.review_count !== after.review_count ||
      before.price_checked_at !== READ_DATE,
  });
}

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (backup.rows?.length !== APPLY_ROWS) {
    fail(`The backup at ${BACKUP} holds ${backup.rows?.length ?? 0} rows, expected ${APPLY_ROWS}.`);
  }
  const now = await db`
    SELECT id, price, rating, review_count, price_checked_at, is_active
      FROM products
     WHERE id = ANY(${backup.rows.map((r) => r.id)}::int[])
  `;
  const current = new Map(now.map((row) => [Number(row.id), row]));
  for (const saved of backup.rows) {
    const row = current.get(saved.id);
    if (!row) fail(`Row ${saved.id} is gone, so the backup no longer matches the table.`);
    const same =
      cents(row.price) === cents(saved.after.price) &&
      num(row.rating) === num(saved.after.rating) &&
      num(row.review_count) === num(saved.after.review_count) &&
      day(row.price_checked_at) === day(saved.after.price_checked_at);
    if (!same) {
      fail(
        `Row ${saved.id} (${saved.asin}) no longer holds the 2026-12-18 values this backup was taken after. Restore it by hand and run --revert again.`,
      );
    }
  }
  for (const saved of backup.rows) {
    await db`
      UPDATE products
         SET price = ${saved.before.price},
             rating = ${saved.before.rating},
             review_count = ${saved.before.review_count},
             price_checked_at = ${saved.before.price_checked_at}
       WHERE id = ${saved.id}
    `;
  }
  console.log(`REVERTED - ${backup.rows.length} rows back to their pre-2026-12-18 values.`);
  process.exit(0);
}

/* ---- report ------------------------------------------------------------- */

const moved = updates.filter((r) => r.changed).length;
console.log(`Batch: ${CSV}`);
console.log(`${cards.length} CSV rows, ${reads.length} to apply, ${held.length} held for Crystal.`);
console.log("");
console.log(`Would write: ${updates.length} rows (${moved} of them move a figure)`);
for (const row of updates) {
  console.log(
    `  id ${row.id} | ${row.asin} | ${row.name} | $${row.before.price} -> $${row.after.price} | ${row.before.rating} -> ${row.after.rating} stars | ${row.before.review_count} -> ${row.after.review_count} reviews | checked ${row.before.price_checked_at} -> ${row.after.price_checked_at}`,
  );
}
console.log("");
console.log("Held, not touched:");
for (const row of held) console.log(`  id ${row.id} | ${row.asin} | ${row.title}`);
console.log("");
console.log("Parked: 0 rows (no read below 4.3 stars, no lost buy box)");

if (DRY) {
  console.log("");
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}
if (!APPLY) {
  fail("Pass --dry-run or --apply.");
}

/* ---- backup, then write ------------------------------------------------- */

const backup = {
  batch: "price-pass-2026-12-18",
  csv: CSV,
  read_date: READ_DATE,
  written_at: new Date().toISOString(),
  rows: updates.map((entry) => ({
    id: entry.id,
    asin: entry.asin,
    name: entry.name,
    action: "update",
    reasons: [],
    before: entry.before,
    after: entry.after,
  })),
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

for (const entry of updates) {
  await db`
    UPDATE products
       SET price = ${entry.after.price},
           rating = ${entry.after.rating},
           review_count = ${entry.after.review_count},
           price_checked_at = ${entry.after.price_checked_at}
     WHERE id = ${entry.id}
  `;
}

const after = await db`
  SELECT id, price, rating, review_count, price_checked_at
    FROM products
   WHERE id = ANY(${ids}::int[])
`;
const written = new Map(after.map((row) => [Number(row.id), row]));
let wrong = 0;
for (const entry of updates) {
  const row = written.get(entry.id);
  const ok =
    row &&
    cents(row.price) === cents(entry.after.price) &&
    num(row.rating) === entry.after.rating &&
    num(row.review_count) === entry.after.review_count &&
    day(row.price_checked_at) === READ_DATE;
  if (!ok) {
    wrong += 1;
    console.log(`  MISMATCH after write: id ${entry.id}`);
  }
}
console.log(
  `APPLIED - ${updates.length} rows updated, ${updates.length - wrong} read back correct, 0 parked. Backup at ${BACKUP}.`,
);
