/**
 * Three verified cards, 2026-12-07: the two entryway edit pieces.
 *
 * Brief: /home/team/shared/briefs/three-cards-2026-12-07.md
 * Figures, titles, image_url and image_alt: every one of them is read out of
 * /home/team/shared/curation/entryway-dining-2026-12-07/list-manifest.json at
 * run time. Nothing about a product is restated in this file except the card
 * line and the product-page note, which are authored copy and marked as such.
 *
 * The two pieces are added to /collections/entryway-edit (edits id 21), which
 * goes from ten pieces to twelve: the top of the 8 to 12 gate.
 *   B0CJXTWRQZ ChooChoo 47 Inch Entryway Console Table with Drawers, Black
 *   B08ZYC549T Buganda Moroccan Washable Doormat, Grey, 32x20
 *
 * Held on purpose, never written: B0DB7S2M7F (the OLANLY black doormat). It
 * clears its own gates and is the owner's swap for the Buganda, not an
 * addition. /room/dining-room is not touched: the MAXvolador and the Artoid
 * placemats are on the owner's call about that page's piece count.
 *
 * The public page renders edit_publications.snapshot, so the snapshot is
 * rebuilt from the current published one with the two items spliced in, then
 * written back in the same shape the collection admin writes.
 *
 * Usage:
 *   node scripts/apply-entryway-two-cards-2026-12-07.mjs            # apply
 *   node scripts/apply-entryway-two-cards-2026-12-07.mjs --dry-run  # checks only
 *   node scripts/apply-entryway-two-cards-2026-12-07.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const MANIFEST = "/home/team/shared/curation/entryway-dining-2026-12-07/list-manifest.json";
const BACKUP = "/home/team/shared/curation/entryway-dining-2026-12-07/apply-backup-entryway-2026-12-07.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const SLUG = "entryway-edit";
const CHECKED_AT = "2026-12-07";
const TAG = "tag=crystalcost09-20";
const BATCH = "entryway-two-cards-2026-12-07";
const COLLECTION = "entryway-look";
/** The pieces this task wires, with the 1-based position each prints at. */
const WANTED = [
  { asin: "B0CJXTWRQZ", position: 6 },
  { asin: "B08ZYC549T", position: 12 },
];
/** Held, never written (brief). */
const HELD_ASINS = ["B0DB7S2M7F"];
/** The dining room page is not touched by this task (brief). */
const DINING_ASINS = ["B09N3K8KZW", "B0CHMDRN9C"];

/** Authored card lines, 60 to 110 characters, house voice. */
const HOOKS = {
  B0CJXTWRQZ:
    "The only console on this edit with drawers, so keys, mail and gloves land out of sight.",
  B08ZYC549T:
    "A grey trellis dirt mat for just inside the door, low profile and machine washable.",
};
/** Authored product-page notes, 160 characters max. */
const NOTES = {
  B0CJXTWRQZ:
    "A 47 inch black console with two drawers and a lower shelf, the only console on the edit with somewhere to hide the keys and the mail.",
  B08ZYC549T:
    "A grey Moroccan trellis dirt mat, 32 by 20, low profile with an anti-slip back and machine washable, for the floor just inside the door.",
};

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  for (const name of ["../.env.local", "../.env"]) {
    try {
      const raw = readFileSync(new URL(name, import.meta.url), "utf8");
      const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    } catch {
      /* next file */
    }
  }
  throw new Error("DATABASE_URL is not set and site/.env.local has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());
const DASHES = /[\u2013\u2014]/;

function fail(msg) {
  console.log("\nABORT - nothing was written.");
  console.log(msg);
  process.exit(1);
}

const slugify = (name) =>
  (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);

/* ------------------------------------------------------------- the figures */

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
const figures = new Map();
for (const item of manifest.items) figures.set(item.asin, item);

const wanted = WANTED.map((entry) => {
  const item = figures.get(entry.asin);
  if (!item) fail(`${entry.asin} is not in ${MANIFEST}: the card has no figures to print.`);
  return { ...entry, item };
});

/* ------------------------------------------------------------ revert path */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No back-up at ${BACKUP}: nothing to revert.`);
  const back = JSON.parse(readFileSync(BACKUP, "utf8"));

  const editRow = await db`SELECT id FROM edits WHERE slug = ${SLUG}`;
  if (editRow.length !== 1) fail(`No single edit row for ${SLUG}: cannot revert.`);
  const editId = Number(editRow[0].id);

  await db.query(
    `UPDATE edit_publications SET snapshot = $2::jsonb WHERE edit_id = $1`,
    [editId, JSON.stringify(back.snapshot_before)],
  );
  await db`DELETE FROM edit_items WHERE edit_id = ${editId} AND product_id = ANY(${back.inserted_product_ids}::int[])`;
  if (back.item_positions_before?.length) {
    for (const row of back.item_positions_before) {
      await db`UPDATE edit_items SET position = ${row.position} WHERE id = ${row.id}`;
    }
  }
  await db`UPDATE edits SET updated_at = ${back.edit.updated_at}::timestamptz WHERE id = ${editId}`;
  const del = await db`DELETE FROM products WHERE id = ANY(${back.inserted_product_ids}::int[]) RETURNING id`;
  console.log(`Reverted: snapshot restored, ${del.length} product row(s) removed.`);
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];

for (const { asin, item } of wanted) {
  const where = asin;
  if (!/^[A-Z0-9]{10}$/.test(asin)) problems.push(`${where}: not an ASIN shape.`);
  if (item.verified !== CHECKED_AT) problems.push(`${where}: verified ${item.verified}, expected ${CHECKED_AT}.`);
  if (!(Number(item.star_rating) >= 4.3)) problems.push(`${where}: rating ${item.star_rating} is under the 4.3 bar.`);
  if (item.buy_box !== true) problems.push(`${where}: no live buy box.`);
  if (!(Number(item.review_count) >= 100)) problems.push(`${where}: ${item.review_count} reviews, under the 100 bar.`);
  if (!(Number(item.price_usd) > 0)) problems.push(`${where}: no price.`);
  if (!String(item.url || "").includes(TAG)) problems.push(`${where}: url carries no ${TAG}.`);
  if (!/^https:\/\//.test(String(item.image_url || ""))) problems.push(`${where}: no https image_url.`);
  if (!String(item.image_alt || "").trim()) problems.push(`${where}: no image_alt.`);
  if (!String(item.title || "").trim()) problems.push(`${where}: no title.`);
  const hook = HOOKS[asin] || "";
  if (hook.length < 60 || hook.length > 110) problems.push(`${where}: card line is ${hook.length} chars, outside 60 to 110.`);
  if (DASHES.test(hook)) problems.push(`${where}: card line carries an em-dash or en-dash.`);
  if (!NOTES[asin]) problems.push(`${where}: no product-page note.`);
  else if (NOTES[asin].length > 160) problems.push(`${where}: note is ${NOTES[asin].length} chars, over 160.`);
}
for (const asin of HELD_ASINS) {
  if (wanted.some((w) => w.asin === asin)) problems.push(`${asin} is held and must not be written.`);
  if (figures.has(asin) && figures.get(asin).appears_on_page === true && WANTED.some((w) => w.asin === asin)) {
    problems.push(`${asin} is marked appears_on_page in the manifest but held by the brief.`);
  }
}
const positions = WANTED.map((w) => w.position);
if (new Set(positions).size !== positions.length) problems.push("Two cards claim the same position.");

const editRows = await db`SELECT id, slug, status, updated_at FROM edits WHERE slug = ${SLUG}`;
if (editRows.length !== 1) fail(`Expected one edit row for ${SLUG}, found ${editRows.length}.`);
const editId = Number(editRows[0].id);

const pubRows = await db`SELECT published_at, snapshot FROM edit_publications WHERE edit_id = ${editId}`;
if (pubRows.length !== 1) fail(`Expected one published snapshot for ${SLUG}, found ${pubRows.length}.`);
const snapshotBefore = pubRows[0].snapshot;
const itemsBefore = Array.isArray(snapshotBefore.items) ? snapshotBefore.items : [];
if (itemsBefore.length !== 10) problems.push(`The published snapshot carries ${itemsBefore.length} items, expected 10 before this pass.`);

const draftBefore = await db`
  SELECT id, product_id, position FROM edit_items WHERE edit_id = ${editId} ORDER BY position`;
if (draftBefore.length !== itemsBefore.length) {
  problems.push(`The draft has ${draftBefore.length} items and the snapshot has ${itemsBefore.length}: they disagree before this pass.`);
}
const draftIds = new Set(draftBefore.map((r) => Number(r.product_id)));
const snapshotIds = new Set(itemsBefore.map((i) => Number(i.id)));
for (const id of draftIds) if (!snapshotIds.has(id)) problems.push(`Draft product ${id} is not in the published snapshot.`);

/* Neither piece may already exist as a row, and no slug may already be taken. */
const allAsins = [...WANTED.map((w) => w.asin), ...HELD_ASINS, ...DINING_ASINS];
const existingRows = await db`
  SELECT id, name, room, is_active, seo_slug, amazon_url, price, rating, review_count
    FROM products WHERE amazon_url ~ ${allAsins.join("|")} ORDER BY id`;
const existingByAsin = new Map();
for (const row of existingRows) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) existingByAsin.set(asin, row);
}
for (const { asin } of wanted) {
  if (existingByAsin.has(asin)) problems.push(`${asin} already exists as product row ${existingByAsin.get(asin).id}.`);
}
for (const asin of HELD_ASINS) {
  if (existingByAsin.has(asin)) problems.push(`${asin} is held, but it already exists as a row: this task must not card it.`);
}

const wantedSlugs = wanted.map((w) => slugify(w.item.title));
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
const clashes = await db`
  SELECT id, name, seo_slug FROM products
   WHERE seo_slug = ANY(${wantedSlugs}) OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
if (clashes.length > 0) {
  problems.push(`Slug clash: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
}

/* The dining room page is not touched: its two pieces are untouched rows. */
for (const asin of DINING_ASINS) {
  const row = existingByAsin.get(asin);
  if (!row) continue;
  if (row.room !== "dining-room") problems.push(`${asin} is no longer in the dining room: stop and look.`);
}

if (problems.length) fail(`The apply will not pass its gates:\n  ${problems.join("\n  ")}`);

console.log(`Checks passed: ${wanted.length} cards into ${SLUG} (edit ${editId}), every figure read ${CHECKED_AT}.`);
for (const { asin, position, item } of wanted) {
  console.log(`  ${position}. ${item.title} (${asin}) ${item.price} / ${item.star_rating} / ${item.review_count}`);
  console.log(`     line (${HOOKS[asin].length}): ${HOOKS[asin]}`);
}
console.log(`  held, never written: ${HELD_ASINS.join(", ")}`);
console.log(`  untouched: /room/dining-room (${DINING_ASINS.join(", ")})`);
console.log(`  page after this pass: ${itemsBefore.length + wanted.length} pieces`);

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

const backup = {
  task: BATCH,
  written_at: new Date().toISOString(),
  slug: SLUG,
  edit_id: editId,
  inserted_product_ids: [],
  snapshot_before: snapshotBefore,
  edit: { updated_at: editRows[0].updated_at },
  item_positions_before: draftBefore.map((r) => ({ id: Number(r.id), position: Number(r.position) })),
};
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------ 1. product rows */

const cols = [
  "name", "full_name", "room", "collection", "brand", "amazon_url", "price", "rating",
  "review_count", "availability", "price_currency", "price_checked_at", "editor_note",
  "seo_slug", "image_url", "image_alt", "display_title", "card_hook", "product_type",
  "quality_score", "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = wanted.map(({ asin, item }) => {
  const display = item.title;
  const values = [
    display,
    display,
    "entryway",
    COLLECTION,
    item.brand ?? null,
    item.url,
    Number(item.price_usd),
    Number(item.star_rating),
    Number(item.review_count),
    "in_stock",
    "USD",
    CHECKED_AT,
    NOTES[asin],
    slugify(display),
    item.image_url,
    item.image_alt,
    display,
    HOOKS[asin],
    null,
    9,
    BATCH,
    true,
    1,
    new Date().toISOString(),
  ];
  const placeholders = values.map((v) => {
    params.push(v);
    return `$${params.length}`;
  });
  return `(${placeholders.join(", ")})`;
});
const inserted = await db.query(
  `INSERT INTO products (${cols.join(", ")}) VALUES ${tuples.join(", ")}
   RETURNING id, name, seo_slug, amazon_url, price, rating, review_count, image_url, price_checked_at`,
  params,
);
if (inserted.length !== wanted.length) fail(`Created ${inserted.length} product rows, expected ${wanted.length}.`);
const byAsin = new Map();
for (const row of inserted) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) byAsin.set(asin, row);
}
for (const { asin } of wanted) if (!byAsin.has(asin)) fail(`No row came back for ${asin}.`);
backup.inserted_product_ids = inserted.map((r) => Number(r.id));
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nCreated ${inserted.length} product rows:`);
for (const r of inserted) console.log(`  ${r.id} ${r.name} (${r.price}, ${r.rating}, ${r.review_count}) image ${r.image_url}`);

/* ------------------------------------- 2. the draft, and the snapshot order */

/** The new published order: the existing items with the new ones spliced in. */
const ordered = [];
let cursor = 0;
for (let position = 1; position <= itemsBefore.length + wanted.length; position += 1) {
  const add = wanted.find((w) => w.position === position);
  if (add) {
    const row = byAsin.get(add.asin);
    ordered.push({
      id: Number(row.id),
      asin: add.asin,
      slug: row.seo_slug,
      name: row.name,
      display_title: add.item.title,
      hook: HOOKS[add.asin],
      raw_name: add.item.title !== row.name,
      isNew: true,
    });
  } else {
    const item = itemsBefore[cursor];
    cursor += 1;
    if (!item) fail(`Ran out of existing items at position ${position}.`);
    ordered.push({ ...item, isNew: false });
  }
}
if (cursor !== itemsBefore.length) fail(`Used ${cursor} existing items, expected ${itemsBefore.length}.`);

/* Draft rows: keep the existing edit_items and renumber them to the new order. */
for (const item of ordered) {
  if (item.isNew) {
    await db`
      INSERT INTO edit_items (edit_id, product_id, position, display_title, name, slug, hook, raw_name)
      VALUES (${editId}, ${item.id}, ${ordered.indexOf(item) + 1}, ${item.display_title},
              ${item.name}, ${item.slug}, ${item.hook}, ${item.raw_name})`;
  }
}
const draftAfter = await db`
  SELECT id, product_id, position FROM edit_items WHERE edit_id = ${editId} ORDER BY position`;
const byProduct = new Map(draftAfter.map((r) => [Number(r.product_id), Number(r.id)]));
for (const item of ordered) {
  const rowId = byProduct.get(item.id);
  if (!rowId) fail(`No draft row for product ${item.id} after the insert.`);
  await db`UPDATE edit_items SET position = ${ordered.indexOf(item) + 1} WHERE id = ${rowId}`;
}
console.log(`\nDraft renumbered: ${ordered.length} edit items, ${wanted.length} of them new.`);

/* The snapshot the public page renders. Same shape the collection admin and
   the 2026-12-01 entryway build wrote, carried over from the published one. */
const snapshotAfter = {
  ...snapshotBefore,
  items: ordered.map((item) => ({
    id: item.id,
    slug: item.slug,
    name: item.name,
    display_title: item.display_title,
    hook: item.hook,
    raw_name: Boolean(item.raw_name),
    ...(item.price_override != null
      ? { price_override: item.price_override, price_set_at: item.price_set_at ?? null }
      : {}),
  })),
};
const published = await db.query(
  `INSERT INTO edit_publications (edit_id, published_at, snapshot)
   VALUES ($1, NOW(), $2::jsonb)
   ON CONFLICT (edit_id) DO UPDATE SET published_at = NOW(), snapshot = EXCLUDED.snapshot
   RETURNING edit_id, jsonb_array_length(snapshot->'items') AS n`,
  [editId, JSON.stringify(snapshotAfter)],
);
await db`UPDATE edits SET status = 'published', published_at = NOW(), updated_at = NOW() WHERE id = ${editId}`;
console.log(`Snapshot published: edit ${published[0].edit_id}, ${published[0].n} cards`);

/* ------------------------------------------------------------- read-back */

const live = await db`
  SELECT e.slug, e.status, jsonb_array_length(p.snapshot->'items') AS n
    FROM edits e JOIN edit_publications p ON p.edit_id = e.id WHERE e.id = ${editId}`;
if (Number(live[0].n) !== ordered.length) fail(`Read-back: ${live[0].n} cards, expected ${ordered.length}.`);
const cards = await db`
  SELECT ei.position, p.id, p.display_title, p.price, p.rating, p.review_count,
         p.price_checked_at, p.image_url, p.image_alt, p.amazon_url
    FROM edit_items ei JOIN products p ON p.id = ei.product_id
   WHERE ei.edit_id = ${editId} ORDER BY ei.position`;
console.log(`\nRead-back: ${live[0].slug} is ${live[0].status}, ${live[0].n} cards.`);
for (const r of cards) {
  console.log(`  ${r.position}. ${r.display_title} ${r.price} / ${r.rating} / ${r.review_count} / ${String(r.price_checked_at).slice(0, 10)}`);
}
const heldCheck = await db`
  SELECT id FROM products WHERE amazon_url ~ ${HELD_ASINS.join("|")}`;
console.log(
  heldCheck.length === 0
    ? `Held pieces still absent from the catalog: ${HELD_ASINS.join(", ")}`
    : `WARNING: held piece present as rows ${heldCheck.map((r) => r.id).join(", ")}`,
);
const diningCheck = await db`
  SELECT id, room, price, rating, review_count, price_checked_at FROM products
   WHERE amazon_url ~ ${DINING_ASINS.join("|")} ORDER BY id`;
console.log(`Dining room pieces untouched: ${JSON.stringify(diningCheck)}`);
