/**
 * Apply the evening price-outlier calls (2026-12-28): rows 480 and 518.
 *
 * Brief: /home/team/shared/content/price-outliers-apply-evening-2026-12-28-brief.md
 * Source: /home/team/shared/curation/price-outliers-2026-12-28.md, section
 * "Evening run, 19:15 UTC refresh: rows 480 and 518" (live reads 2026-12-28).
 *
 * Both are real moves and both rows stay active.
 *
 *   480 B0F19YY96Z  Summer Fridays Jet Lag Hydrating Eye Patches, 6 Pairs
 *       50.00 / 4.6 / 908 -> 24.00 / 4.6 / 959, in_stock, checked 2026-12-28
 *       24.00 is the One-time purchase price; the refresh's 21.60 was the 10%
 *       Subscribe and Save price and is not used. The stored image
 *       71oiAL5NikL is gone from the listing, so image_url moves to the
 *       current listing image 71sIYrjqIQL (checked: 200, 154849 bytes JPEG
 *       1500x1385). The row has no display_title; it is set to
 *       "Summer Fridays Jet Lag Hydrating Eye Patches, 6 Pairs" so the card
 *       carries the 6-pair size (the brief allows this; no new name invented).
 *
 *   518 B0C53ZPTX2  Reed & Barton Silverplate Rectangular Serving Tray, 16-Inch
 *       130.00 / 4.6 / 157 -> 274.97 / 4.6 / 165, in_stock, checked 2026-12-28
 *       The 10% clip coupon is taken at checkout and is not the price.
 *       No card copy change.
 *
 * The active catalog count does not change (no row is parked), so the checked-in
 * statics do not need regenerating; the merchant feed is served from the
 * database at request time.
 *
 * Usage:
 *   node scripts/apply-price-outliers-evening-2026-12-28.mjs --dry-run
 *   node scripts/apply-price-outliers-evening-2026-12-28.mjs
 *   node scripts/apply-price-outliers-evening-2026-12-28.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. The before values go to
 * curation/price-outliers-backup-evening-2026-12-28.json (repo and shared)
 * before the first update. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("../", import.meta.url);
const BACKUP_REPO = new URL("curation/price-outliers-backup-evening-2026-12-28.json", ROOT);
const BACKUP_SHARED = "/home/team/shared/curation/price-outliers-backup-evening-2026-12-28.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const CHECKED_AT = "2026-12-28";
const IMAGE_480 = "https://m.media-amazon.com/images/I/71sIYrjqIQL._AC_SL1500_.jpg";
const DISPLAY_TITLE_480 = "Summer Fridays Jet Lag Hydrating Eye Patches, 6 Pairs";

const ROWS = [
  {
    id: 480,
    asin: "B0F19YY96Z",
    nameHas: "Summer Fridays Jet Lag Hydrating Eye Patches",
    before: {
      price: "50.00",
      rating: "4.6",
      review_count: 908,
      availability: "in_stock",
      day: "2026-12-10",
      image_url: "https://m.media-amazon.com/images/I/71oiAL5NikL._AC_SL1500_.jpg",
      display_title: null,
    },
    after: {
      price: "24.00",
      rating: "4.6",
      review_count: 959,
      availability: "in_stock",
      image_url: IMAGE_480,
      display_title: DISPLAY_TITLE_480,
    },
  },
  {
    id: 518,
    asin: "B0C53ZPTX2",
    nameHas: "Reed and Barton Silverplate Serving Tray",
    before: {
      price: "130.00",
      rating: "4.6",
      review_count: 157,
      availability: "in_stock",
      day: "2026-12-10",
      image_url: "https://m.media-amazon.com/images/I/71jJ1pOOY2L._AC_SL1500_.jpg",
      display_title: "Reed & Barton Silverplate Serving Tray, 16 In",
    },
    after: {
      price: "274.97",
      rating: "4.6",
      review_count: 165,
      availability: "in_stock",
      image_url: null,
      display_title: null,
    },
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

const sql = neon(resolveDatabaseUrl());
const ids = ROWS.map((r) => r.id);

const SELECT = `select id, name, price, rating, review_count, availability, price_checked_at,
  is_active, room, image_url, display_title, amazon_url from products where id = any($1::int[]) order by id`;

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
    image_url: row.image_url ?? null,
    display_title: row.display_title ?? null,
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
    s.image_url === b.image_url &&
    s.display_title === b.display_title &&
    s.amazon_url.includes(spec.asin)
  );
}

/** Is the row already in the state this pass writes? */
function matchesAfter(spec, row) {
  const s = snapshot(row);
  const a = spec.after;
  return (
    s.is_active === true &&
    s.price === a.price &&
    s.rating === a.rating &&
    s.review_count === a.review_count &&
    s.availability === a.availability &&
    s.price_checked_at === CHECKED_AT &&
    s.image_url === (a.image_url ?? spec.before.image_url) &&
    s.display_title === (a.display_title ?? spec.before.display_title) &&
    s.amazon_url.includes(spec.asin)
  );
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
      image_url = ${saved.image_url}, display_title = ${saved.display_title}
      where id = ${saved.id}`,
  );
  await sql.transaction(queries);
  const after = await readRows();
  for (const saved of backup.rows) {
    const spec = ROWS.find((r) => r.id === saved.id);
    const row = after.get(saved.id);
    if (!matchesBefore(spec, row)) {
      fail(`Read back ${JSON.stringify(snapshot(row))} for ${saved.id}, expected the pre-pass values.`);
    }
    console.log(`REVERTED ${saved.id} ${saved.asin}: ${saved.price} / ${saved.rating} / ${saved.review_count} / ${saved.availability} / ${saved.image_url} / ${saved.display_title}`);
  }
  console.log(`REVERTED - ${backup.rows.length} rows restored from ${backupPath}.`);
  process.exit(0);
}

/* ---------- checks: everything before the first write ---------- */
const current = await readRows();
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
  plan.push({ spec, row, action: "update" });
}

console.log(`CHECKS PASSED - ${plan.length} rows matched on ASIN in amazon_url; ${todo} to write, ${already} already applied.`);
for (const p of plan) {
  const s = snapshot(p.row);
  const a = p.spec.after;
  console.log(
    `  ${p.spec.id} ${p.spec.asin} ${s.price}/${s.rating}/${s.review_count}/${s.availability} (${s.price_checked_at})` +
      ` -> ${a.price}/${a.rating}/${a.review_count}/${a.availability} (${CHECKED_AT})` +
      (a.image_url ? ` image ${a.image_url}` : "") +
      (a.display_title ? ` display_title "${a.display_title}"` : "") +
      `  [${p.action}]  ${p.row.name}`,
  );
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
  reason: "The evening price-outlier calls of 2026-12-28: rows 480 and 518 take the live read; row 480 image and display_title updated",
  brief: "/home/team/shared/content/price-outliers-apply-evening-2026-12-28-brief.md",
  source: "/home/team/shared/curation/price-outliers-2026-12-28.md",
  applied_at: new Date().toISOString(),
  rows: ROWS.map((spec) => {
    const row = current.get(spec.id);
    return { id: spec.id, asin: spec.asin, name: row.name, ...snapshot(row) };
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
const queries = plan
  .filter((p) => p.action === "update")
  .map((p) => {
    const a = p.spec.after;
    const imageUrl = a.image_url ?? p.row.image_url;
    const displayTitle = a.display_title ?? p.row.display_title;
    return sql`update products set price = ${a.price}, rating = ${a.rating}, review_count = ${a.review_count},
      availability = ${a.availability}, price_checked_at = ${CHECKED_AT},
      image_url = ${imageUrl}, display_title = ${displayTitle}
      where id = ${p.spec.id} and is_active = true`;
  });
await sql.transaction(queries);

/* ---------- read back ---------- */
const after = await readRows();
for (const spec of ROWS) {
  const row = after.get(spec.id);
  if (!matchesAfter(spec, row)) {
    fail(`Row ${spec.id} read back as ${JSON.stringify(snapshot(row))}, which is not the 2026-12-28 state. Run --revert.`);
  }
  const s = snapshot(row);
  console.log(`APPLIED ${spec.id} ${spec.asin}: ${s.price} / ${s.rating} / ${s.review_count} / ${s.availability} (${s.price_checked_at}) / ${s.image_url} / ${s.display_title}`);
}
console.log("APPLIED - 2 rows updated to the 2026-12-28 live read.");
