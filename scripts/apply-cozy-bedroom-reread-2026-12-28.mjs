/**
 * Cozy Bedroom companion post refresh, 2026-12-28.
 *
 * Brief: /home/team/shared/content/cozy-bedroom-rows-apply-2026-12-28-brief.md
 * Source of truth: /home/team/shared/curation/cozy-bedroom-post-10-reread-2026-12-28.json
 *   (ten rows, live reads of 2026-12-28, every row buy box and in stock).
 *
 * Two targets:
 *   1. products rows 645, 27, 36, 631, 52, 646, 44, 43, 413, 478:
 *      price, rating, review_count, price_checked_at = 2026-12-28,
 *      availability = in_stock. Titles, copy, images and room untouched.
 *   2. src/data/edit-posts/cozy-bedroom-ideas.json: the ten hardcoded cards
 *      carry the same numbers, and the post's verified stamp moves to
 *      December 2026. Prose strings are not touched in this pass.
 *
 * Rows already moved by the 2026-12-28 price-refresh job are left as they
 * are (their values already match the re-read). Row 413 was re-read again at
 * 19:14 that day and reads 4,519 reviews against the re-read file's 4,506;
 * the newer live read stays on the row and on the card.
 *
 * Usage:
 *   node scripts/apply-cozy-bedroom-reread-2026-12-28.mjs --dry-run
 *   node scripts/apply-cozy-bedroom-reread-2026-12-28.mjs --apply
 *   node scripts/apply-cozy-bedroom-reread-2026-12-28.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("..", import.meta.url).pathname;
const SOURCE =
  "/home/team/shared/curation/cozy-bedroom-post-10-reread-2026-12-28.json";
const BACKUP_DIR =
  "/home/team/shared/curation/cozy-bedroom-rows-2026-12-28";
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-28.json`;

const READ_DATE = "2026-12-28";
const VERIFIED_LABEL = "December 2026";
const POST_REL = "src/data/edit-posts/cozy-bedroom-ideas.json";

const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

/** Newer live read of the same day (19:14 refresh job) that supersedes the file. */
const NEWER_READ = { 413: { review_count: 4519 } };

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

const cents = (value) => Math.round(Number(value ?? 0) * 100);
const num = (value) => (value === null || value === undefined ? null : Number(value));
const day = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};
const money = (value) => `$${Number(value).toFixed(2)}`;
const withCommas = (value) => Number(value).toLocaleString("en-US");

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (!backup.rows?.length) fail(`Backup at ${BACKUP} holds no rows.`);

  const ids = backup.rows.map((entry) => entry.id);
  const current = await db`
    SELECT id, price, rating, review_count, price_checked_at
      FROM products
     WHERE id = ANY(${ids}::int[])
  `;
  const now = new Map(current.map((row) => [Number(row.id), row]));
  for (const saved of backup.rows) {
    const row = now.get(saved.id);
    if (!row) fail(`Row ${saved.id} is gone, cannot revert it.`);
    const same =
      cents(row.price) === cents(saved.after.price) &&
      num(row.rating) === saved.after.rating &&
      num(row.review_count) === saved.after.review_count &&
      day(row.price_checked_at) === saved.after.price_checked_at;
    if (!same) {
      fail(
        `Row ${saved.id} no longer holds the 2026-12-28 values this backup was taken after. Restore it by hand and run --revert again.`,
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
  if (backup.post) {
    const nowText = readFileSync(`${ROOT}${backup.post.path}`, "utf8");
    if (nowText !== backup.post.after) {
      fail(
        `${backup.post.path} is not the 2026-12-28 version this backup was taken from. Restore it by hand and run --revert again.`,
      );
    }
    writeFileSync(`${ROOT}${backup.post.path}`, backup.post.before);
  }
  console.log(
    `REVERTED - ${backup.rows.length} rows and ${backup.post ? 1 : 0} file back to their pre-2026-12-28 values.`,
  );
  process.exit(0);
}

/* ---- read the source ---------------------------------------------------- */

const source = JSON.parse(readFileSync(SOURCE, "utf8"));
const items = source.items ?? [];
if (items.length !== 10) fail(`The source holds ${items.length} items, expected 10.`);
if (source.read_date !== READ_DATE) {
  fail(`The source read_date is ${source.read_date}, expected ${READ_DATE}.`);
}

for (const item of items) {
  if (!item.buy_box) fail(`${item.asin} has no buy box in the source.`);
  if (!item.in_stock) fail(`${item.asin} is not in stock in the source.`);
  if (!(item.stars >= 4.3)) fail(`${item.asin} reads ${item.stars} stars, under 4.3.`);
  if (!Number.isFinite(Number(item.live_price))) fail(`${item.asin} has no live price.`);
  if (!Number.isInteger(item.review_count)) fail(`${item.asin} has no review count.`);
}

const ids = items.map((item) => item.row_id);
if (new Set(ids).size !== 10) fail("The source repeats a row id.");

const current = await db`
  SELECT id, name, price, rating, review_count, availability, price_checked_at, is_active
    FROM products
   WHERE id = ANY(${ids}::int[])
`;
const rows = new Map(current.map((row) => [Number(row.id), row]));
if (rows.size !== 10) {
  fail(`Only ${rows.size} of the 10 rows exist in the products table.`);
}

/* ---- plan the 10 rows --------------------------------------------------- */

const plan = [];
for (const item of items) {
  const id = item.row_id;
  const row = rows.get(id);
  if (!row.is_active) fail(`Row ${id} is not active.`);
  if (row.availability !== "in_stock") {
    fail(`Row ${id} availability reads ${row.availability}, expected in_stock.`);
  }

  const target = {
    price: Number(item.live_price),
    rating: item.stars,
    review_count: NEWER_READ[id]?.review_count ?? item.review_count,
    price_checked_at: READ_DATE,
  };

  const matchesTarget =
    cents(row.price) === cents(target.price) &&
    num(row.rating) === target.rating &&
    num(row.review_count) === target.review_count &&
    day(row.price_checked_at) === READ_DATE;
  const matchesSourceBefore =
    cents(row.price) === cents(item.db_value.price) &&
    num(row.rating) === item.db_value.stars &&
    num(row.review_count) === item.db_value.review_count;

  if (!matchesTarget && !matchesSourceBefore) {
    fail(
      `Row ${id} reads $${row.price} / ${row.rating} stars / ${row.review_count} reviews / ${day(row.price_checked_at)}, which matches neither the re-read nor the source's prior values.`,
    );
  }

  plan.push({
    id,
    asin: item.asin,
    title: item.title_post,
    before: {
      price: String(row.price),
      rating: num(row.rating),
      review_count: num(row.review_count),
      price_checked_at: day(row.price_checked_at),
    },
    after: target,
    changed: !matchesTarget,
  });
}

/* ---- plan the post cards ------------------------------------------------ */

const postText = readFileSync(`${ROOT}${POST_REL}`, "utf8");
const post = JSON.parse(postText);
if (post.pieces?.length !== 10) {
  fail(`The post holds ${post.pieces?.length} pieces, expected 10.`);
}
if (post.verifiedDate !== "2026-11-30" || post.verifiedLabel !== "November 2026") {
  fail(
    `The post stamp reads ${post.verifiedDate} / ${post.verifiedLabel}, not the November 2026 stamp this pass replaces.`,
  );
}

const cardLines = [];
for (const item of items) {
  const card = post.pieces.find((piece) => piece.asin === item.asin);
  if (!card) fail(`${item.asin} is in the source and not in the post's pieces.`);
  if (card.title !== item.title_post) {
    fail(`${item.asin} card title reads "${card.title}", not "${item.title_post}".`);
  }
  const target = {
    rating: item.stars,
    reviewCount: NEWER_READ[item.row_id]?.review_count ?? item.review_count,
    price: Number(item.live_price),
  };
  const beforeLine = `${card.rating} stars, ${withCommas(card.reviewCount)} ratings, ${card.price}`;
  card.rating = target.rating;
  card.reviewCount = target.reviewCount;
  card.price = money(target.price);
  card.figuresAsDrafted = `${target.rating} stars, ${withCommas(target.reviewCount)} ratings, ${money(target.price)}`;
  cardLines.push(`${item.asin} ${card.title}: ${beforeLine} -> ${card.figuresAsDrafted}`);
}
post.verifiedDate = READ_DATE;
post.verifiedLabel = VERIFIED_LABEL;
const postAfter = `${JSON.stringify(post, null, 2)}\n`;

/* ---- report ------------------------------------------------------------- */

const writes = plan.filter((entry) => entry.changed);
console.log(`Source: ${SOURCE}`);
console.log(`${plan.length} rows in the re-read, ${writes.length} to write now.`);
for (const entry of plan) {
  console.log(
    `  id ${entry.id} | ${entry.asin} | ${entry.title} | $${entry.before.price} -> $${entry.after.price.toFixed(2)} | ${entry.before.rating} -> ${entry.after.rating} stars | ${entry.before.review_count} -> ${entry.after.review_count} reviews | checked ${entry.before.price_checked_at} -> ${entry.after.price_checked_at}${entry.changed ? "" : " | already current"}`,
  );
}
console.log("");
console.log("Post cards:");
for (const line of cardLines) console.log(`  ${line}`);
console.log(
  `  stamp: ${post.verifiedDate} / ${post.verifiedLabel} (was 2026-11-30 / November 2026)`,
);

if (DRY) {
  console.log("");
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}
if (!APPLY) fail("Pass --dry-run or --apply.");

/* ---- backup, then write ------------------------------------------------- */

const backup = {
  batch: "cozy-bedroom-rows-2026-12-28",
  source: SOURCE,
  read_date: READ_DATE,
  written_at: new Date().toISOString(),
  rows: plan
    .filter((entry) => entry.changed)
    .map((entry) => ({
      id: entry.id,
      asin: entry.asin,
      title: entry.title,
      before: entry.before,
      after: entry.after,
    })),
  post: { path: POST_REL, before: postText, after: postAfter },
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

for (const entry of writes) {
  await db`
    UPDATE products
       SET price = ${entry.after.price},
           rating = ${entry.after.rating},
           review_count = ${entry.after.review_count},
           price_checked_at = ${entry.after.price_checked_at},
           availability = 'in_stock'
     WHERE id = ${entry.id}
  `;
}

writeFileSync(`${ROOT}${POST_REL}`, postAfter);

/* ---- read back ---------------------------------------------------------- */

const after = await db`
  SELECT id, price, rating, review_count, price_checked_at, availability
    FROM products
   WHERE id = ANY(${ids}::int[])
`;
const written = new Map(after.map((row) => [Number(row.id), row]));
let wrong = 0;
for (const entry of plan) {
  const row = written.get(entry.id);
  const ok =
    row &&
    cents(row.price) === cents(entry.after.price) &&
    num(row.rating) === entry.after.rating &&
    num(row.review_count) === entry.after.review_count &&
    day(row.price_checked_at) === READ_DATE &&
    row.availability === "in_stock";
  console.log(
    `  read back id ${entry.id}: $${row?.price} | ${row?.rating} stars | ${row?.review_count} reviews | checked ${day(row?.price_checked_at)} | ${row?.availability}${ok ? "" : " | MISMATCH"}`,
  );
  if (!ok) wrong += 1;
}
if (wrong > 0) fail(`${wrong} rows read back wrong after the write.`);

console.log(
  `APPLIED - ${writes.length} rows updated, ${plan.length} read back correct, post file stamped ${VERIFIED_LABEL}. Backup at ${BACKUP}.`,
);
