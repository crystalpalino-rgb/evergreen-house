/**
 * Apply the 10 price-outlier calls (2026-12-28).
 *
 * Brief: /home/team/shared/content/price-outliers-apply-2026-12-28-brief.md
 * Source: /home/team/shared/curation/price-outliers-2026-12-28.md (live reads
 * on 2026-12-28; the daily price refresh held these 10 rows on its outlier
 * guard and they will keep failing every run until handled).
 *
 * Seven rows take the live read of 2026-12-28 (price, rating, review_count,
 * availability in_stock, price_checked_at = 2026-12-28). Titles, copy, room
 * and images are not touched.
 *
 *   80  B0DN5ZZ951  19.99 / 4.7 / 260 -> 3.99 / 4.6 / 37
 *   82  B0DN621CHN   9.99 / 4.7 / 260 -> 3.99 / 4.5 / 31
 *   448 B0FFT96CDC  24.99 / 4.6 / 1108 -> 49.99 / 4.5 / 1164
 *   449 B0H8T57DFP  19.99 / 4.5 / 95  -> 9.99 / 4.6 / 113
 *   451 B0DN62PWVJ   9.99 / 4.7 / 261 -> 3.99 / 4.6 / 101
 *   454 1646433998  11.36 / 4.8 / 393 -> 29.99 / 4.8 / 450  (+ book tag fix)
 *   535 B0DBHRTZJN  12.98 / 4.5 / 182 (no_buy_box) -> 25.99 / 4.5 / 209 (in_stock)
 *
 * Three rows are parked (is_active = false, reversible, nothing deleted):
 *   452 B0H1MDRVMQ  rating fell to 3.9, below the 4.3 floor
 *   523 B0HCNFB3PV  listing is now 20"x20" only; the stored 18"x18" no longer matches
 *   110 B0DBWKZPJG  no featured offer, See All Buying Options only
 *
 * Row 454 is a book: owner decision 207 says book links carry todaysnope-20
 * everywhere including the site, so its amazon_url tag moves from
 * crystalcost09-20 to todaysnope-20 in the same run.
 *
 * The catalog count drops from 934 to 931 active rows, so the two checked-in
 * statics that read it are regenerated after the write (and after a revert):
 * public/evergreen-products.csv and the sitemaps. The merchant feed is served
 * from the database at request time, so it follows with no rebuild.
 *
 * Usage:
 *   node scripts/apply-price-outliers-2026-12-28.mjs --dry-run
 *   node scripts/apply-price-outliers-2026-12-28.mjs
 *   node scripts/apply-price-outliers-2026-12-28.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. The before values go to
 * curation/price-outliers-backup-2026-12-28.json (repo and shared) before the
 * first update. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("../", import.meta.url);
const BACKUP_REPO = new URL("curation/price-outliers-backup-2026-12-28.json", ROOT);
const BACKUP_SHARED = "/home/team/shared/curation/price-outliers-backup-2026-12-28.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const CHECKED_AT = "2026-12-28";
const EXPECT_ACTIVE_AFTER = 931;
const BOOK_TAG_FROM = "?tag=crystalcost09-20";
const BOOK_TAG_TO = "?tag=todaysnope-20";

/** action: "update" takes `after`; action: "park" only flips is_active. */
const ROWS = [
  {
    id: 80,
    asin: "B0DN5ZZ951",
    nameHas: "Vintage Christmas Wall Art",
    action: "update",
    before: { price: "19.99", rating: "4.7", review_count: 260, availability: "in_stock", day: "2026-11-04" },
    after: { price: "3.99", rating: "4.6", review_count: 37, availability: "in_stock" },
  },
  {
    id: 82,
    asin: "B0DN621CHN",
    nameHas: "Vintage Christmas Tree Wall Art",
    action: "update",
    before: { price: "9.99", rating: "4.7", review_count: 260, availability: "in_stock", day: "2026-11-04" },
    after: { price: "3.99", rating: "4.5", review_count: 31, availability: "in_stock" },
  },
  {
    id: 448,
    asin: "B0FFT96CDC",
    nameHas: "Gingerbread Nutcracker Snow Globe",
    action: "update",
    before: { price: "24.99", rating: "4.6", review_count: 1108, availability: "in_stock", day: "2026-11-04" },
    after: { price: "49.99", rating: "4.5", review_count: 1164, availability: "in_stock" },
  },
  {
    id: 449,
    asin: "B0H8T57DFP",
    nameHas: "Vintage Nostalgic Christmas Print",
    action: "update",
    before: { price: "19.99", rating: "4.5", review_count: 95, availability: "in_stock", day: "2026-11-15" },
    after: { price: "9.99", rating: "4.6", review_count: 113, availability: "in_stock" },
  },
  {
    id: 451,
    asin: "B0DN62PWVJ",
    nameHas: "Old World Christmas Santa",
    action: "update",
    before: { price: "9.99", rating: "4.7", review_count: 261, availability: "in_stock", day: "2026-11-04" },
    after: { price: "3.99", rating: "4.6", review_count: 101, availability: "in_stock" },
  },
  {
    id: 454,
    asin: "1646433998",
    nameHas: "The Night Before Christmas",
    action: "update",
    before: { price: "11.36", rating: "4.8", review_count: 393, availability: "in_stock", day: "2026-11-04" },
    after: { price: "29.99", rating: "4.8", review_count: 450, availability: "in_stock" },
    bookTag: true,
  },
  {
    id: 535,
    asin: "B0DBHRTZJN",
    nameHas: "Dried Orange Slice Christmas Garland",
    action: "update",
    before: { price: "12.98", rating: "4.5", review_count: 182, availability: "no_buy_box", day: "2026-11-04" },
    after: { price: "25.99", rating: "4.5", review_count: 209, availability: "in_stock" },
  },
  {
    id: 452,
    asin: "B0H1MDRVMQ",
    nameHas: "TOWPONICS Christmas Pathway",
    action: "park",
    reason: "rating fell to 3.9 on 2026-12-28, below the 4.3 floor",
    before: { price: "8.99", rating: "4.4", review_count: 35, availability: "in_stock", day: "2026-11-04" },
  },
  {
    id: 523,
    asin: "B0HCNFB3PV",
    nameHas: "Heritage Christmas Throw Pillow Covers",
    action: "park",
    reason: "listing is now 20\"x20\" only at $92.99; the stored 18\"x18\" photo is gone (2026-12-28)",
    before: { price: "19.99", rating: "4.6", review_count: 35, availability: "unverified", day: "2026-11-04" },
  },
  {
    id: 110,
    asin: "B0DBWKZPJG",
    nameHas: "YETI Rambler",
    action: "park",
    reason: "no featured offer on 2026-12-28, See All Buying Options only",
    before: { price: "49.95", rating: "4.7", review_count: 10851, availability: "in_stock", day: "2026-12-10" },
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

const money = (v) => (v === null || v === undefined ? null : Number(v).toFixed(2));
const ratingStr = (v) => (v === null || v === undefined ? null : Number(v).toFixed(1));
const intOrNull = (v) => (v === null || v === undefined ? null : Number(v));
function dayOf(value) {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

/** The checked-in statics that read the active catalog count. */
function regenerateStatics() {
  execFileSync(process.execPath, ["scripts/generate-products-csv.mjs"], {
    cwd: ROOT.pathname,
    stdio: "inherit",
  });
  execFileSync("bun", ["run", "scripts/generate-sitemaps.ts"], {
    cwd: ROOT.pathname,
    stdio: "inherit",
  });
}

const sql = neon(resolveDatabaseUrl());
const ids = ROWS.map((r) => r.id);

const SELECT = `select id, name, price, rating, review_count, availability, price_checked_at,
  is_active, room, amazon_url from products where id = any($1::int[]) order by id`;

async function readRows() {
  const rows = await sql.query(SELECT, [ids]);
  const map = new Map(rows.map((r) => [Number(r.id), r]));
  if (map.size !== ROWS.length) {
    fail(`Expected ${ROWS.length} rows for ids ${ids.join(", ")}, found ${map.size}.`);
  }
  return map;
}

function snapshot(row) {
  return {
    price: money(row.price),
    rating: ratingStr(row.rating),
    review_count: intOrNull(row.review_count),
    availability: row.availability ?? null,
    price_checked_at: dayOf(row.price_checked_at),
    is_active: Boolean(row.is_active),
    amazon_url: String(row.amazon_url ?? ""),
  };
}

/** Does the row still hold the exact values the brief read before this pass? */
function matchesBefore(spec, row) {
  const s = snapshot(row);
  const b = spec.before;
  return (
    s.is_active === true &&
    s.price === b.price &&
    s.rating === b.rating &&
    s.review_count === b.review_count &&
    s.availability === b.availability &&
    s.price_checked_at === b.day &&
    s.amazon_url.includes(spec.asin) &&
    (!spec.bookTag || s.amazon_url.endsWith(BOOK_TAG_FROM))
  );
}

/** Is the row already in the state this pass writes? */
function matchesAfter(spec, row) {
  const s = snapshot(row);
  if (spec.action === "park") {
    const b = spec.before;
    return (
      s.is_active === false &&
      s.price === b.price &&
      s.rating === b.rating &&
      s.review_count === b.review_count &&
      s.availability === b.availability &&
      s.price_checked_at === b.day &&
      s.amazon_url.includes(spec.asin)
    );
  }
  const a = spec.after;
  return (
    s.is_active === true &&
    s.price === a.price &&
    s.rating === a.rating &&
    s.review_count === a.review_count &&
    s.availability === a.availability &&
    s.price_checked_at === CHECKED_AT &&
    s.amazon_url.includes(spec.asin) &&
    (!spec.bookTag || s.amazon_url.endsWith(BOOK_TAG_TO))
  );
}

function newAmazonUrl(spec, url) {
  if (!spec.bookTag) return url;
  if (!url.endsWith(BOOK_TAG_FROM)) fail(`Row ${spec.id} amazon_url "${url}" does not end with ${BOOK_TAG_FROM}.`);
  return url.slice(0, -BOOK_TAG_FROM.length) + BOOK_TAG_TO;
}

/* ---------- revert ---------- */
if (REVERT) {
  const backupPath = existsSync(BACKUP_REPO) ? BACKUP_REPO : BACKUP_SHARED;
  if (!existsSync(backupPath)) fail(`No backup at ${BACKUP_REPO.pathname} or ${BACKUP_SHARED}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(backupPath, "utf8"));
  if (backup.rows?.length !== ROWS.length) {
    fail(`Backup holds ${backup.rows?.length ?? 0} rows, expected ${ROWS.length}.`);
  }
  const current = await readRows();
  for (const saved of backup.rows) {
    const spec = ROWS.find((r) => r.id === saved.id);
    if (!spec) fail(`Backup names product ${saved.id}, which is not part of this pass.`);
    const row = current.get(saved.id);
    if (row.name !== saved.name) fail(`Row ${saved.id} is now "${row.name}", backup says "${saved.name}".`);
    if (!matchesAfter(spec, row)) {
      fail(`Row ${saved.id} is not in the state this pass wrote (${JSON.stringify(snapshot(row))}); refusing to overwrite it.`);
    }
  }
  const queries = backup.rows.map(
    (saved) => sql`update products set price = ${saved.price}, rating = ${saved.rating},
      review_count = ${saved.review_count}, availability = ${saved.availability},
      price_checked_at = ${saved.price_checked_at}, is_active = ${saved.is_active},
      amazon_url = ${saved.amazon_url} where id = ${saved.id}`,
  );
  await sql.transaction(queries);
  const after = await readRows();
  for (const saved of backup.rows) {
    const spec = ROWS.find((r) => r.id === saved.id);
    const row = after.get(saved.id);
    if (!matchesBefore(spec, row)) {
      fail(`Read back ${JSON.stringify(snapshot(row))} for ${saved.id}, expected the pre-pass values.`);
    }
    console.log(`REVERTED ${saved.id} ${saved.asin}: ${saved.price} / ${saved.rating} / ${saved.review_count} / ${saved.availability} / active=${saved.is_active} / ${saved.amazon_url}  ${saved.name}`);
  }
  regenerateStatics();
  console.log(`REVERTED - ${backup.rows.length} rows restored from ${backupPath}.`);
  process.exit(0);
}

/* ---------- checks: everything before the first write ---------- */
const current = await readRows();
const activeNow = (await sql`select count(*)::int as n from products where is_active = true`)[0].n;

const plan = [];
let todo = 0;
let already = 0;
for (const spec of ROWS) {
  const row = current.get(spec.id);
  if (!row) fail(`No row for product ${spec.id}.`);
  if (!String(row.amazon_url || "").includes(spec.asin)) {
    fail(`Row ${spec.id} has amazon_url "${row.amazon_url}", which does not carry ASIN ${spec.asin}.`);
  }
  if (!String(row.name || "").includes(spec.nameHas)) {
    fail(`Row ${spec.id} is "${row.name}", which is not the ${spec.nameHas} listing.`);
  }
  if (matchesAfter(spec, row)) {
    already += 1;
    plan.push({ spec, row, action: "already applied" });
    continue;
  }
  if (!matchesBefore(spec, row)) {
    fail(`Row ${spec.id} is ${JSON.stringify(snapshot(row))}, which is neither the pre-pass state nor the post-pass state. Someone else changed it.`);
  }
  todo += 1;
  plan.push({ spec, row, action: spec.action });
}

const parksToWrite = plan.filter((p) => p.action === "park").length;
const activeAfter = activeNow - parksToWrite;
if (activeAfter !== EXPECT_ACTIVE_AFTER) {
  fail(`Active rows would be ${activeAfter} after the three parks, expected ${EXPECT_ACTIVE_AFTER}. Someone else changed the catalog.`);
}

console.log(`CHECKS PASSED - ${plan.length} rows matched on ASIN in amazon_url; ${todo} to write, ${already} already applied.`);
for (const p of plan) {
  const s = snapshot(p.row);
  if (p.spec.action === "update") {
    const a = p.spec.after;
    console.log(
      `  ${p.spec.id} ${p.spec.asin} ${s.price}/${s.rating}/${s.review_count}/${s.availability} (${s.price_checked_at})` +
        ` -> ${a.price}/${a.rating}/${a.review_count}/${a.availability} (${CHECKED_AT})` +
        (p.spec.bookTag ? ` tag ${BOOK_TAG_FROM} -> ${BOOK_TAG_TO}` : "") +
        `  [${p.action}]  ${p.row.name}`,
    );
  } else {
    console.log(`  ${p.spec.id} ${p.spec.asin} park is_active true -> false: ${p.spec.reason}  [${p.action}]  ${p.row.name}`);
  }
}

if (todo === 0) {
  console.log(`ALREADY APPLIED - all ${already} rows are in their 2026-12-28 state. Nothing to write.`);
  process.exit(0);
}

if (DRY) {
  console.log(`DRY RUN - ${todo} rows would be written, ${already} already applied. Nothing written.`);
  process.exit(0);
}

/* ---------- backup (before the first write) ---------- */
const backup = {
  reason: "The 10 price-outlier calls of 2026-12-28: 7 rows take the live read, 3 rows parked, row 454 book tag to todaysnope-20",
  brief: "/home/team/shared/content/price-outliers-apply-2026-12-28-brief.md",
  source: "/home/team/shared/curation/price-outliers-2026-12-28.md",
  applied_at: new Date().toISOString(),
  active_before: activeNow,
  active_after: activeAfter,
  rows: ROWS.map((spec) => {
    const s = snapshot(current.get(spec.id));
    return {
      id: spec.id,
      asin: spec.asin,
      name: current.get(spec.id).name,
      action: spec.action,
      reason: spec.reason ?? null,
      ...s,
    };
  }),
};
const text = JSON.stringify(backup, null, 2) + "\n";
if (!existsSync(BACKUP_REPO)) {
  writeFileSync(BACKUP_REPO, text);
  console.log(`Backup written: ${BACKUP_REPO.pathname}`);
}
writeFileSync(BACKUP_SHARED, text);
console.log(`Backup written: ${BACKUP_SHARED}`);

/* ---------- apply (one transaction) ---------- */
const queries = [];
for (const p of plan) {
  if (p.action === "already applied") continue;
  if (p.spec.action === "update") {
    const a = p.spec.after;
    const url = newAmazonUrl(p.spec, String(p.row.amazon_url));
    queries.push(
      sql`update products set price = ${a.price}, rating = ${a.rating}, review_count = ${a.review_count},
        availability = ${a.availability}, price_checked_at = ${CHECKED_AT}, amazon_url = ${url}
        where id = ${p.spec.id} and is_active = true`,
    );
  } else {
    queries.push(sql`update products set is_active = false where id = ${p.spec.id} and is_active = true`);
  }
}
await sql.transaction(queries);

/* ---------- read back ---------- */
const after = await readRows();
for (const spec of ROWS) {
  const row = after.get(spec.id);
  if (!matchesAfter(spec, row)) {
    fail(`Row ${spec.id} read back as ${JSON.stringify(snapshot(row))}, which is not the 2026-12-28 state. Run --revert.`);
  }
  const s = snapshot(row);
  console.log(`APPLIED ${spec.id} ${spec.asin}: ${s.price} / ${s.rating} / ${s.review_count} / ${s.availability} / active=${s.is_active} / ${s.amazon_url}  ${row.name}`);
}
const activeAfterWrite = (await sql`select count(*)::int as n from products where is_active = true`)[0].n;
if (activeAfterWrite !== EXPECT_ACTIVE_AFTER) {
  fail(`Active rows read back ${activeAfterWrite}, expected ${EXPECT_ACTIVE_AFTER}. Run --revert.`);
}

regenerateStatics();
console.log(
  `APPLIED - 7 rows updated to the 2026-12-28 live read, 3 rows parked, row 454 book tag set to todaysnope-20; ` +
    `active catalog ${activeNow} -> ${activeAfterWrite}; products CSV and sitemaps regenerated.`,
);
