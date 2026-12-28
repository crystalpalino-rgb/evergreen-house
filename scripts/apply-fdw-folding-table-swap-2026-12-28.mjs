/**
 * FDW folding table swap (owner approved 2026-12-28): row 1199 goes live on the
 * approved B0DQNHJH6V listing, replacing the parked B0DXTMQLQS listing
 * (batch 3 pick 32, parked at 4.2 stars).
 *
 * Brief: /home/team/shared/content/fdw-folding-table-swap-2026-12-28-brief.md
 * Source: /home/team/shared/curation/cozy-bedroom-post-10-reread-2026-12-28.json,
 * key "fdw_alt" (read live 2026-12-28).
 *
 *   1199 FDW 34 in Folding Table, White, dining-room, seo_slug
 *        fdw-34-in-folding-table-white
 *        amazon_url B0DXTMQLQS -> B0DQNHJH6V?tag=crystalcost09-20
 *        52.99 / 4.2 / 4730 -> 52.99 / 4.4 / 390, in_stock, checked 2026-12-28
 *        image_url -> 51RW-wOa2mL._AC_SL1500_.jpg (200, 41350 bytes, real packshot)
 *        image_width / image_height -> 1375 x 1462, the real file size (the
 *          record said the page image is 1500 x 1500; the served file is not)
 *        is_active false -> true (/room/dining-room goes 102 -> 103 cards)
 *        card_hook and editor_note -> the new line, the old "parked until the
 *          star count clears the bar" wording is dropped
 *
 * Name, full_name, display_title, seo_slug, room, collection and every other
 * column are left alone.
 *
 * Usage:
 *   node scripts/apply-fdw-folding-table-swap-2026-12-28.mjs --dry-run
 *   node scripts/apply-fdw-folding-table-swap-2026-12-28.mjs
 *   node scripts/apply-fdw-folding-table-swap-2026-12-28.mjs --revert
 */

import { neon } from "@neondatabase/serverless";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
const BACKUP_REPO = new URL("curation/fdw-folding-table-swap-backup-2026-12-28.json", ROOT);
const BACKUP_SHARED = "/home/team/shared/curation/fdw-folding-table-swap-backup-2026-12-28.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const CHECKED_AT = "2026-12-28";
const OLD_ASIN = "B0DXTMQLQS";
const NEW_ASIN = "B0DQNHJH6V";
const SLUG = "fdw-34-in-folding-table-white";
const NEW_AMAZON_URL = `https://www.amazon.com/dp/${NEW_ASIN}?tag=crystalcost09-20`;
const NEW_IMAGE = "https://m.media-amazon.com/images/I/51RW-wOa2mL._AC_SL1500_.jpg";
const NEW_LINE = "A 34 inch white folding table for the overflow seats, folded flat in the closet the rest of the year.";

const ROWS = [
  {
    id: 1199,
    nameHas: "FDW 34 in Folding Table",
    before: {
      price: "52.99",
      rating: "4.2",
      review_count: 4730,
      availability: "in_stock",
      price_checked_at: "2026-12-27",
      is_active: false,
      image_url: "https://m.media-amazon.com/images/I/51nGA9vy1GL.jpg",
      image_width: 1500,
      image_height: 1500,
      amazon_url: `https://www.amazon.com/dp/${OLD_ASIN}?tag=crystalcost09-20`,
      card_hook: "A 34 inch white folding table for the overflow seats, parked until the star count clears the bar.",
      editor_note: "A 34 inch white folding table for the overflow seats, parked until the star count clears the bar.",
    },
    after: {
      price: "52.99",
      rating: "4.4",
      review_count: 390,
      availability: "in_stock",
      price_checked_at: CHECKED_AT,
      is_active: true,
      image_url: NEW_IMAGE,
      image_width: 1375,
      image_height: 1462,
      amazon_url: NEW_AMAZON_URL,
      card_hook: NEW_LINE,
      editor_note: NEW_LINE,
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

const SELECT = `select id, name, full_name, display_title, seo_slug, room, collection, price, rating,
  review_count, availability, price_checked_at, is_active, image_url, image_width, image_height,
  amazon_url, card_hook, editor_note from products where id = any($1::int[]) order by id`;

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
    image_width: intOrNull(row.image_width),
    image_height: intOrNull(row.image_height),
    amazon_url: String(row.amazon_url ?? ""),
    card_hook: row.card_hook ?? null,
    editor_note: row.editor_note ?? null,
  };
}

/** Does the row still hold the exact values the brief read before this pass? */
function matchesBefore(spec, row) {
  const s = snapshot(row);
  const b = spec.before;
  return (
    s.is_active === b.is_active &&
    s.price === b.price &&
    s.rating === b.rating &&
    s.review_count === b.review_count &&
    s.availability === b.availability &&
    s.price_checked_at === b.price_checked_at &&
    s.image_url === b.image_url &&
    s.image_width === b.image_width &&
    s.image_height === b.image_height &&
    s.amazon_url === b.amazon_url &&
    s.card_hook === b.card_hook &&
    s.editor_note === b.editor_note
  );
}

/** Is the row already in the state this pass writes? */
function matchesAfter(spec, row) {
  const s = snapshot(row);
  const a = spec.after;
  return (
    s.is_active === a.is_active &&
    s.price === a.price &&
    s.rating === a.rating &&
    s.review_count === a.review_count &&
    s.availability === a.availability &&
    s.price_checked_at === a.price_checked_at &&
    s.image_url === a.image_url &&
    s.image_width === a.image_width &&
    s.image_height === a.image_height &&
    s.amazon_url === a.amazon_url &&
    s.card_hook === a.card_hook &&
    s.editor_note === a.editor_note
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
      image_url = ${saved.image_url}, image_width = ${saved.image_width},
      image_height = ${saved.image_height}, amazon_url = ${saved.amazon_url},
      card_hook = ${saved.card_hook}, editor_note = ${saved.editor_note}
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
    console.log(
      `REVERTED ${saved.id}: ${saved.price} / ${saved.rating} / ${saved.review_count} / ${saved.availability} / active ${saved.is_active} / ${saved.amazon_url} / ${saved.image_url} (${saved.image_width}x${saved.image_height})`,
    );
  }
  console.log(`REVERTED - ${backup.rows.length} row restored from ${backupPath}.`);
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
  if (row.name !== "FDW 34 in Folding Table, White") {
    fail(`Row ${spec.id} is "${row.name}", not the FDW 34 in Folding Table, White row.`);
  }
  if (row.seo_slug !== SLUG) fail(`Row ${spec.id} has seo_slug "${row.seo_slug}", expected ${SLUG}.`);
  if (row.room !== "dining-room") fail(`Row ${spec.id} sits in room "${row.room}", expected dining-room.`);
  if (row.display_title !== "FDW 34 in Folding Table, White") {
    fail(`Row ${spec.id} has display_title "${row.display_title}", expected "FDW 34 in Folding Table, White".`);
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

console.log(`CHECKS PASSED - row ${ROWS[0].id} matched on name, slug, room and display_title; ${todo} to write, ${already} already applied.`);
for (const p of plan) {
  const s = snapshot(p.row);
  const a = p.spec.after;
  console.log(
    `  ${p.spec.id} ${OLD_ASIN} -> ${NEW_ASIN}: ${s.price}/${s.rating}/${s.review_count} active ${s.is_active}` +
      ` -> ${a.price}/${a.rating}/${a.review_count} active ${a.is_active} (${CHECKED_AT})`,
  );
  console.log(`    amazon_url  ${s.amazon_url} -> ${a.amazon_url}`);
  console.log(`    image_url   ${s.image_url} (${s.image_width}x${s.image_height}) -> ${a.image_url} (${a.image_width}x${a.image_height})`);
  console.log(`    card_hook   "${s.card_hook}"`);
  console.log(`             -> "${a.card_hook}"`);
  console.log(`    editor_note "${s.editor_note}"`);
  console.log(`             -> "${a.editor_note}"`);
  console.log(`    [${p.action}]  ${p.row.name}`);
}

if (todo === 0) {
  for (const p of plan) {
    const s = snapshot(p.row);
    console.log(`  ${p.spec.id}: ${s.price} / ${s.rating} / ${s.review_count} / ${s.availability} / active ${s.is_active} (${s.price_checked_at})`);
    console.log(`    amazon_url ${s.amazon_url}`);
    console.log(`    image_url ${s.image_url} (${s.image_width}x${s.image_height})`);
    console.log(`    card_hook "${s.card_hook}"`);
    console.log(`    editor_note "${s.editor_note}"`);
  }
  console.log(`ALREADY APPLIED - row ${ROWS[0].id} is in its 2026-12-28 state. Nothing to write.`);
  process.exit(0);
}

if (DRY) {
  console.log(`DRY RUN - ${todo} row would be written, ${already} already applied. Nothing written.`);
  process.exit(0);
}

/* ---------- backup (before the first write) ---------- */
const backup = {
  reason: "FDW folding table swap (owner approved 2026-12-28): row 1199 moves to B0DQNHJH6V and goes live",
  brief: "/home/team/shared/content/fdw-folding-table-swap-2026-12-28-brief.md",
  source: "/home/team/shared/curation/cozy-bedroom-post-10-reread-2026-12-28.json (fdw_alt)",
  applied_at: new Date().toISOString(),
  rows: ROWS.map((spec) => {
    const row = current.get(spec.id);
    return {
      id: spec.id,
      name: row.name,
      full_name: row.full_name,
      display_title: row.display_title,
      seo_slug: row.seo_slug,
      room: row.room,
      collection: row.collection,
      ...snapshot(row),
    };
  }),
};
const text = JSON.stringify(backup, null, 2) + "\n";
mkdirSync(new URL("curation/", ROOT), { recursive: true });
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
    return sql`update products set amazon_url = ${a.amazon_url}, price = ${a.price},
      rating = ${a.rating}, review_count = ${a.review_count}, availability = ${a.availability},
      image_url = ${a.image_url}, image_width = ${a.image_width}, image_height = ${a.image_height},
      price_checked_at = ${a.price_checked_at}, is_active = ${a.is_active},
      card_hook = ${a.card_hook}, editor_note = ${a.editor_note}
      where id = ${p.spec.id} and is_active = false returning id`;
  });
const results = await sql.transaction(queries);
for (const r of results) {
  if (r.length !== 1 || Number(r[0].id) !== ROWS[0].id) {
    fail(`The update touched ${r.length} rows, expected 1 (id ${ROWS[0].id}). Run the script again after checking the row.`);
  }
}

/* ---------- read back ---------- */
const after = await readRows();
for (const spec of ROWS) {
  const row = after.get(spec.id);
  if (!matchesAfter(spec, row)) {
    fail(`Row ${spec.id} read back as ${JSON.stringify(snapshot(row))}, which is not the 2026-12-28 state. Run --revert.`);
  }
  const s = snapshot(row);
  console.log(`APPLIED ${spec.id}: ${s.price} / ${s.rating} / ${s.review_count} / ${s.availability} / active ${s.is_active} (${s.price_checked_at})`);
  console.log(`  name "${row.name}"  full_name "${row.full_name}"  display_title "${row.display_title}"`);
  console.log(`  seo_slug ${row.seo_slug}  room ${row.room}  collection ${row.collection}`);
  console.log(`  amazon_url ${s.amazon_url}`);
  console.log(`  image_url ${s.image_url} (${s.image_width}x${s.image_height})`);
  console.log(`  card_hook "${s.card_hook}"`);
  console.log(`  editor_note "${s.editor_note}"`);
}
console.log("APPLIED - row 1199 updated to the approved B0DQNHJH6V listing and set active.");
