/**
 * The four held finds onto their pages, 2026-12-09: the owner's additions-only call.
 *
 * Brief: /home/team/shared/briefs/wire-four-finds-2026-12-09.md
 * Figures: /home/team/shared/curation/wiring-batch-2026-12-09/list-manifest.json,
 * read live 2026-12-09. Every title, rating, review count and price printed by
 * this script is read out of that file at run time. Nothing is re-read from
 * Amazon, nothing is rounded, and no figure is restated in this file.
 *
 * The manifest carries no image fields, so the two photo columns come from the
 * same batch's own verified sheet beside it,
 * curation/wiring-batch-2026-12-09/products-verified-2026-12-09.csv, columns
 * main_image and image_alt, read the same day. Each image is downloaded and
 * size-checked before anything is written.
 *
 *   B0CBRBVL61  BORNOON Shoe Cabinet, 3 Flip Drawers, White   -> /collections/entryway-edit
 *   B0G3FC19DC  OLANLY Front Door Mat, outside entrance, black -> /collections/entryway-edit
 *   B0BS6C9CMG  Devoko 6 Person Acacia Wood Dining Table       -> /room/dining-room
 *   B0B7W9R4LH  Tribesigns Dining Table for 8, 70.87 inch      -> /room/dining-room
 *
 * Additions, no swaps (owner, 2026-12-09). Both pages were told they pass the
 * 8 to 12 gate and she said going above it is fine: 12 -> 14 and 13 -> 15 are
 * named exceptions, so nothing is cut to get back to twelve.
 *
 * Nothing here types a page count, a page total or a stamp. The entryway edit
 * prints `{products.length} pieces`, the room page prints
 * `{products.length} products curated for your ...`, and both verified stamps
 * derive from the price_checked_at of the cards actually on the page. Adding
 * these rows moves all of them by themselves.
 *
 * Usage:
 *   node scripts/wire-four-finds-2026-12-09.mjs            # apply
 *   node scripts/wire-four-finds-2026-12-09.mjs --dry-run  # checks only
 *   node scripts/wire-four-finds-2026-12-09.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const MANIFEST = "/home/team/shared/curation/wiring-batch-2026-12-09/list-manifest.json";
const VERIFIED_CSV = "/home/team/shared/curation/wiring-batch-2026-12-09/products-verified-2026-12-09.csv";
const BACKUP_DIR = "/home/team/shared/curation/wire-four-finds-2026-12-09";
const BACKUP = `${BACKUP_DIR}/backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const READ_DATE = "2026-12-09";
const TAG = "tag=crystalcost09-20";
const BATCH = "wire-four-finds-2026-12-09";
const EDIT_SLUG = "entryway-edit";
const ROOM = "dining-room";
const DASHES = /[\u2013\u2014]/;

/** Pieces already on the two pages that this task must not touch. */
const BUGANDA_ASIN = "B08ZYC549T"; // the indoor mat already on the entryway edit

/**
 * The four pieces. `title` is the clean human title the card prints, authored
 * here from what the manifest says the listing is. `hook` is the one authored
 * card line, 60 to 110 characters. `note` is the product-page note, 160 max.
 */
const PIECES = [
  {
    asin: "B0CBRBVL61",
    page: "entryway",
    position: 13,
    title: "BORNOON Shoe Cabinet with 3 Flip Drawers, White",
    product_type: "storage",
    hook: "A white shoe cabinet with three flip drawers, so a hallway of shoes hides behind one flat front.",
    note: "A white freestanding shoe cabinet, 47.2 inches tall, with three flip drawers that hide the shoes behind one flat front.",
  },
  {
    asin: "B0G3FC19DC",
    page: "entryway",
    position: 14,
    title: "OLANLY Front Door Mat, Outside Entrance, Black Diamond, 29.5 x 17",
    product_type: "rug",
    hook: "The mat for outside the door: black diamond rubber, heavy duty, so grit stops before the threshold.",
    note: "A black diamond-pattern front door mat for outside the entrance, 29.5 by 17 inches, waterproof and heavy duty.",
  },
  {
    asin: "B0BS6C9CMG",
    page: "dining",
    title: "Devoko 6 Person Acacia Wood Dining Table",
    product_type: "furniture",
    hook: "The six person anchor: solid acacia with a natural finish, for the room that eats in every night.",
    note: "A solid acacia dining table for six in a natural finish, the everyday anchor of the room.",
  },
  {
    asin: "B0B7W9R4LH",
    page: "dining",
    title: "Tribesigns Dining Table for 8, 70.87 inch, Brown and Black",
    product_type: "furniture",
    hook: "The hosting option: 70.87 inches of rustic brown and black metal, seating eight without a squeeze.",
    note: "A 70.87 inch rustic brown and black table on a metal frame, seating eight for the big family dinners.",
  },
];

/* ------------------------------------------------------------ the plumbing */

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
  throw new Error("DATABASE_URL is not set and site/.env has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());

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

const num = (value) => Number(String(value ?? "").replace(/[^0-9.]/g, ""));

/** Minimal RFC 4180 reader: the batch sheet has quoted fields with commas and newlines. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") field += c;
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift();
  return rows
    .filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), r[i]])));
}

/* ------------------------------------------------------------- the figures */

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
const figures = new Map();
for (const row of manifest.rows) figures.set(row.asin, row);

const sheet = new Map();
for (const row of parseCsv(readFileSync(VERIFIED_CSV, "utf8"))) {
  if (row.asin && !sheet.has(row.asin)) sheet.set(row.asin, row);
}

const wanted = PIECES.map((piece) => {
  const row = figures.get(piece.asin);
  const photo = sheet.get(piece.asin);
  if (!row) fail(`${piece.asin} is not in ${MANIFEST}: the card has no figures to print.`);
  if (!photo) fail(`${piece.asin} is not in ${VERIFIED_CSV}: the card has no photo to print.`);
  return {
    ...piece,
    rating: Number(row.rating_live),
    review_count: num(row.review_count_live),
    price: num(row.price_live),
    price_live: row.price_live,
    buy_box: row.buy_box_new === "yes",
    in_stock: row.out_of_stock === "no",
    verdict: row.verdict,
    listing_title: row.clean_title,
    image_url: photo.main_image,
    image_alt: photo.image_alt,
    url: `https://www.amazon.com/dp/${piece.asin}?${TAG}`,
  };
});

const entrywayPieces = wanted.filter((p) => p.page === "entryway");
const diningPieces = wanted.filter((p) => p.page === "dining");

/* ------------------------------------------------------------ revert path */

const editRowNow = async () => {
  const rows = await db`SELECT id, status, updated_at FROM edits WHERE slug = ${EDIT_SLUG}`;
  if (rows.length !== 1) fail(`Expected one edit row for ${EDIT_SLUG}, found ${rows.length}.`);
  return { id: Number(rows[0].id), status: rows[0].status, updated_at: rows[0].updated_at };
};

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No back-up at ${BACKUP}: nothing to revert.`);
  const back = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (back.revertedAt) fail(`${BACKUP} is already marked reverted, refusing to run twice.`);
  const ids = back.inserted_product_ids || [];
  if (!ids.length) fail(`${BACKUP} records no inserted ids, refusing.`);

  const editId = back.edit_id;
  const rows = await db`
    SELECT id, room, amazon_url FROM products WHERE id = ANY(${ids}::int[]) ORDER BY id`;
  if (rows.length !== ids.length) fail(`Expected ${ids.length} inserted rows, found ${rows.length}: stop and look.`);
  for (const row of rows) {
    const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
    if (!back.asins.includes(asin)) fail(`Row ${row.id} carries ${asin}, not one of this task's pieces: refusing.`);
  }

  await db`DELETE FROM edit_items WHERE edit_id = ${editId} AND product_id = ANY(${ids}::int[])`;
  await db.query(`UPDATE edit_publications SET snapshot = $1::jsonb WHERE edit_id = $2`, [
    JSON.stringify(back.snapshot_before),
    editId,
  ]);
  await db`UPDATE edits SET updated_at = ${back.edit.updated_at}::timestamptz WHERE id = ${editId}`;
  const deleted = await db`DELETE FROM products WHERE id = ANY(${ids}::int[]) RETURNING id`;
  back.revertedAt = new Date().toISOString();
  writeFileSync(BACKUP, JSON.stringify(back, null, 2));

  const cards = await db`
    SELECT count(*)::int AS n FROM edit_items ei WHERE ei.edit_id = ${editId}`;
  const roomRows = await db`
    SELECT count(*)::int AS n FROM products WHERE room = ${ROOM} AND is_active = true`;
  console.log(`Reverted: ${deleted.length} product rows removed, snapshot restored.`);
  console.log(`  ${EDIT_SLUG}: ${cards[0].n} cards. /room/${ROOM}: ${roomRows[0].n} active cards.`);
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];
const edit = await editRowNow();

for (const piece of wanted) {
  const where = piece.asin;
  if (!/^[A-Z0-9]{10}$/.test(piece.asin)) problems.push(`${where}: not an ASIN shape.`);
  if (piece.verdict !== "PASS") problems.push(`${where}: manifest verdict is ${piece.verdict}, not PASS.`);
  if (!piece.buy_box) problems.push(`${where}: no live buy box.`);
  if (!piece.in_stock) problems.push(`${where}: out of stock on the live read.`);
  if (!(piece.price > 0)) problems.push(`${where}: no price on the live read.`);
  if (!(piece.rating >= 4.3)) problems.push(`${where}: rating ${piece.rating} is under the 4.3 bar.`);
  if (!(piece.review_count > 0)) problems.push(`${where}: no positive review count.`);
  if (piece.hook.length < 60 || piece.hook.length > 110) {
    problems.push(`${where}: card line is ${piece.hook.length} chars, outside the 60 to 110 window.`);
  }
  if (DASHES.test(`${piece.hook} ${piece.note} ${piece.title}`)) {
    problems.push(`${where}: an em-dash or en-dash is in the authored copy.`);
  }
  if (piece.note.length > 160) problems.push(`${where}: product note is ${piece.note.length} chars, over 160.`);
  if (!/^https:\/\//.test(String(piece.image_url || ""))) problems.push(`${where}: no https image_url.`);
  if (!String(piece.image_alt || "").trim()) problems.push(`${where}: no image_alt.`);
}

/* The entryway edit: draft and published snapshot must agree before the pass. */
const publication = await db`
  SELECT published_at, snapshot FROM edit_publications WHERE edit_id = ${edit.id}`;
if (publication.length !== 1) fail(`${EDIT_SLUG} has no single published snapshot.`);
const snapshotBefore = publication[0].snapshot;
const itemsBefore = Array.isArray(snapshotBefore.items) ? snapshotBefore.items : [];
const draftBefore = await db`
  SELECT id, product_id, position FROM edit_items WHERE edit_id = ${edit.id} ORDER BY position`;
if (itemsBefore.length !== 12) problems.push(`The entryway snapshot carries ${itemsBefore.length} cards, expected 12 before this pass.`);
if (draftBefore.length !== 12) problems.push(`The entryway draft carries ${draftBefore.length} edit items, expected 12 before this pass.`);
const draftIds = new Set(draftBefore.map((r) => Number(r.product_id)));
const snapshotIds = new Set(itemsBefore.map((i) => Number(i.id)));
for (const id of draftIds) if (!snapshotIds.has(id)) problems.push(`Draft product ${id} is not in the published snapshot.`);
if (new Set(entrywayPieces.map((p) => p.position)).size !== entrywayPieces.length) {
  problems.push("Two entryway cards claim the same position.");
}
for (const piece of entrywayPieces) {
  if (piece.position <= itemsBefore.length) problems.push(`${piece.asin}: position ${piece.position} is inside the existing grid.`);
}

/* The dining room: thirteen active cards before the pass. */
const diningBefore = await db`
  SELECT id, name, price, rating, review_count, price_checked_at, is_active, amazon_url
    FROM products WHERE room = ${ROOM} AND is_active = true ORDER BY id`;
if (diningBefore.length !== 13) problems.push(`/room/${ROOM} carries ${diningBefore.length} active cards, expected 13 before this pass.`);

/* Neither piece may already exist as a row, and no slug may already be taken. */
const asins = wanted.map((p) => p.asin);
const existing = await db`
  SELECT id, name, room, seo_slug, amazon_url FROM products WHERE amazon_url ~ ${asins.join("|")} ORDER BY id`;
for (const row of existing) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  problems.push(`${asin} already exists as product row ${row.id} (${row.name}, ${row.room}).`);
}

const wantedSlugs = wanted.map((p) => slugify(p.title));
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
const clashes = await db`
  SELECT id, name, seo_slug FROM products
   WHERE seo_slug = ANY(${wantedSlugs}) OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
if (clashes.length > 0) {
  problems.push(`Slug clash: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
}

/* The pieces that must not move: the Buganda indoor mat stays carded exactly as
   it is, and her held OLANLY indoor washable mat stays off the catalog. */
const bugandaBefore = await db`
  SELECT p.id, p.display_title, p.price, p.rating, p.review_count, ei.position, ei.hook
    FROM products p LEFT JOIN edit_items ei ON ei.product_id = p.id AND ei.edit_id = ${edit.id}
   WHERE p.amazon_url ~ ${BUGANDA_ASIN}`;
if (bugandaBefore.length !== 1) problems.push(`The Buganda mat is not exactly one row: found ${bugandaBefore.length}.`);
else if (bugandaBefore[0].position == null) problems.push("The Buganda mat is not carded on the entryway edit before this pass.");
const olanlyRowsBefore = await db`
  SELECT id, amazon_url FROM products
   WHERE amazon_url ILIKE ${"%OLANLY%"} OR name ILIKE ${"%OLANLY%"} OR display_title ILIKE ${"%OLANLY%"} OR brand ILIKE ${"%OLANLY%"}`;
if (olanlyRowsBefore.length > 0) {
  problems.push(`An OLANLY row already exists (${olanlyRowsBefore.map((r) => r.id).join(", ")}): the held indoor mat must stay off this pass.`);
}

/* Every card image must be a real photo: download it before anything is written. */
const imageSizes = new Map();
for (const piece of wanted) {
  const res = await fetch(piece.image_url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get("content-type") || "";
  if (res.status !== 200 || !type.startsWith("image/") || buf.length < 5000) {
    problems.push(`${piece.asin}: image check failed (${res.status}, ${type}, ${buf.length} bytes).`);
  }
  imageSizes.set(piece.asin, buf.length);
}

if (problems.length) fail(`The apply will not pass its gates:\n  ${problems.join("\n  ")}`);

/* ------------------------------------------------------------- the plan */

const diningTotalBefore = diningBefore.reduce((sum, r) => sum + Number(r.price || 0), 0);
const diningTotalAfter = diningTotalBefore + diningPieces.reduce((sum, p) => sum + p.price, 0);
const editTotalBefore = await db`
  SELECT sum(p.price)::numeric AS total FROM edit_items ei JOIN products p ON p.id = ei.product_id
   WHERE ei.edit_id = ${edit.id}`;
const entrywayTotalBefore = Number(editTotalBefore[0].total || 0);
const entrywayTotalAfter = entrywayTotalBefore + entrywayPieces.reduce((sum, p) => sum + p.price, 0);

console.log(`Checks passed: 4 cards, every figure read ${READ_DATE}.`);
for (const piece of wanted) {
  const page = piece.page === "entryway" ? `/collections/${EDIT_SLUG}` : `/room/${ROOM}`;
  console.log(`  ${piece.asin} -> ${page}: ${piece.title}`);
  console.log(`     ${piece.price_live} / ${piece.rating} stars / ${piece.review_count} ratings, buy box ${piece.buy_box ? "live" : "MISSING"}, image ${imageSizes.get(piece.asin)} bytes`);
  console.log(`     line (${piece.hook.length}): ${piece.hook}`);
}
console.log(`\n/collections/${EDIT_SLUG}: 12 -> ${12 + entrywayPieces.length} pieces, $${entrywayTotalBefore.toFixed(2)} -> $${entrywayTotalAfter.toFixed(2)}`);
console.log(`/room/${ROOM}: 13 -> ${13 + diningPieces.length} pieces, $${diningTotalBefore.toFixed(2)} -> $${diningTotalAfter.toFixed(2)}`);

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

mkdirSync(BACKUP_DIR, { recursive: true });
const backup = {
  task: BATCH,
  brief: "/home/team/shared/briefs/wire-four-finds-2026-12-09.md",
  manifest: MANIFEST,
  photo_source: VERIFIED_CSV,
  written_at: new Date().toISOString(),
  edit_id: edit.id,
  asins,
  inserted_product_ids: [],
  snapshot_before: snapshotBefore,
  edit: { updated_at: edit.updated_at },
  item_positions_before: draftBefore.map((r) => ({ id: Number(r.id), position: Number(r.position) })),
  before: {
    entryway: { cards: itemsBefore.length, total: Number(entrywayTotalBefore.toFixed(2)) },
    dining: { cards: diningBefore.length, total: Number(diningTotalBefore.toFixed(2)) },
    buganda: bugandaBefore[0] ?? null,
  },
};
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------ 1. product rows */

const cols = [
  "name", "full_name", "display_title", "room", "collection", "brand", "amazon_url",
  "price", "rating", "review_count", "availability", "price_currency", "price_checked_at",
  "editor_note", "seo_slug", "image_url", "image_alt", "card_hook", "product_type",
  "quality_score", "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = wanted.map((piece) => {
  const values = [
    piece.title,
    piece.title,
    piece.title,
    piece.page === "entryway" ? "entryway" : ROOM,
    piece.page === "entryway" ? "entryway-look" : "dining-room-look",
    null,
    piece.url,
    piece.price,
    piece.rating,
    piece.review_count,
    "in_stock",
    "USD",
    READ_DATE,
    piece.note,
    slugify(piece.title),
    piece.image_url,
    piece.image_alt,
    piece.hook,
    piece.product_type,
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
/* One statement for all four rows: either every card lands or none does. */
const inserted = await db.query(
  `INSERT INTO products (${cols.join(", ")}) VALUES ${tuples.join(", ")}
   RETURNING id, name, display_title, room, price, rating, review_count, price_checked_at,
             image_url, image_alt, card_hook, amazon_url`,
  params,
);
if (inserted.length !== wanted.length) fail(`Created ${inserted.length} product rows, expected ${wanted.length}.`);
const byAsin = new Map();
for (const row of inserted) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) byAsin.set(asin, row);
}
for (const piece of wanted) if (!byAsin.has(piece.asin)) fail(`No row came back for ${piece.asin}.`);
backup.inserted_product_ids = inserted.map((r) => Number(r.id));
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nCreated ${inserted.length} product rows:`);
for (const r of inserted) console.log(`  ${r.id} ${r.name} ($${r.price}, ${r.rating}, ${r.review_count}) ${r.room}`);

/* ------------------------------------- 2. the entryway draft and snapshot */

for (const piece of entrywayPieces) {
  const row = byAsin.get(piece.asin);
  const wrote = await db`
    INSERT INTO edit_items (edit_id, product_id, position, display_title, name, slug, hook, raw_name)
    VALUES (${edit.id}, ${Number(row.id)}, ${piece.position}, ${piece.title},
            ${piece.title}, ${slugify(piece.title)}, ${piece.hook}, false)
    RETURNING id, position`;
  if (wrote.length !== 1) fail(`The edit item for ${piece.asin} was not written.`);
}
const draftAfter = await db`
  SELECT id, product_id, position FROM edit_items WHERE edit_id = ${edit.id} ORDER BY position`;
if (draftAfter.length !== 14) fail(`Read-back: the draft carries ${draftAfter.length} edit items, expected 14.`);

const hookByProduct = new Map(entrywayPieces.map((p) => [Number(byAsin.get(p.asin).id), p.hook]));
const titleByProduct = new Map(entrywayPieces.map((p) => [Number(byAsin.get(p.asin).id), p.title]));
const snapshotAfter = {
  ...snapshotBefore,
  items: draftAfter.map((row) => {
    const existingItem = itemsBefore.find((i) => Number(i.id) === Number(row.product_id));
    if (existingItem) return existingItem;
    const product = inserted.find((r) => Number(r.id) === Number(row.product_id));
    if (!product) fail(`Draft product ${row.product_id} has no row and no snapshot entry.`);
    return {
      id: Number(row.product_id),
      slug: slugify(titleByProduct.get(Number(row.product_id))),
      name: product.name,
      display_title: titleByProduct.get(Number(row.product_id)),
      hook: hookByProduct.get(Number(row.product_id)),
      raw_name: false,
    };
  }),
};
const published = await db.query(
  `INSERT INTO edit_publications (edit_id, published_at, snapshot)
   VALUES ($1, NOW(), $2::jsonb)
   ON CONFLICT (edit_id) DO UPDATE SET published_at = NOW(), snapshot = EXCLUDED.snapshot
   RETURNING edit_id, jsonb_array_length(snapshot->'items') AS n`,
  [edit.id, JSON.stringify(snapshotAfter)],
);
if (Number(published[0].n) !== 14) fail(`Read-back: the snapshot carries ${published[0].n} cards, expected 14.`);
await db`UPDATE edits SET published_at = NOW(), updated_at = NOW() WHERE id = ${edit.id}`;
console.log(`Snapshot published: edit ${published[0].edit_id}, ${published[0].n} cards.`);

/* ------------------------------------------------------------- read-back */

const editCards = await db`
  SELECT ei.position, p.display_title, p.price, p.rating, p.review_count, p.price_checked_at,
         p.image_url, p.image_alt, p.amazon_url
    FROM edit_items ei JOIN products p ON p.id = ei.product_id
   WHERE ei.edit_id = ${edit.id} ORDER BY ei.position`;
const entrywayTotal = editCards.reduce((sum, r) => sum + Number(r.price || 0), 0);
if (Math.abs(entrywayTotal - entrywayTotalAfter) > 0.005) {
  fail(`Read-back: the entryway cards total $${entrywayTotal.toFixed(2)}, expected $${entrywayTotalAfter.toFixed(2)}.`);
}

const diningAfter = await db`
  SELECT id, display_title, name, price, rating, review_count, price_checked_at, image_url, image_alt, card_hook
    FROM products WHERE room = ${ROOM} AND is_active = true ORDER BY id`;
const diningTotalAfterRead = diningAfter.reduce((sum, r) => sum + Number(r.price || 0), 0);
if (diningAfter.length !== 15) fail(`Read-back: /room/${ROOM} carries ${diningAfter.length} active cards, expected 15.`);
if (Math.abs(diningTotalAfterRead - diningTotalAfter) > 0.005) {
  fail(`Read-back: the dining cards total $${diningTotalAfterRead.toFixed(2)}, expected $${diningTotalAfter.toFixed(2)}.`);
}

const stamp = (rows) => {
  const months = new Map();
  for (const r of rows) {
    if (!r.price_checked_at) continue;
    const d = new Date(r.price_checked_at);
    months.set(`${d.getUTCFullYear()}-${d.getUTCMonth()}`, { y: d.getUTCFullYear(), m: d.getUTCMonth() });
  }
  const points = [...months.values()].sort((a, b) => a.y - b.y || a.m - b.m);
  const name = (m) => new Date(Date.UTC(2026, m, 1)).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  const years = new Set(points.map((p) => p.y));
  if (years.size === 1) return `${points.map((p) => name(p.m)).join(" and ")} ${points[0].y}`;
  return points.map((p) => `${name(p.m)} ${p.y}`).join(" and ");
};

console.log(`\nRead-back: /collections/${EDIT_SLUG} ${editCards.length} pieces, $${entrywayTotal.toFixed(2)} total, stamp ${stamp(editCards)}`);
console.log(`Read-back: /room/${ROOM} ${diningAfter.length} pieces, $${diningTotalAfterRead.toFixed(2)} total, stamp ${stamp(diningAfter)}`);

const bugandaAfter = await db`
  SELECT p.id, p.display_title, p.price, p.rating, p.review_count, ei.position, ei.hook
    FROM products p LEFT JOIN edit_items ei ON ei.product_id = p.id AND ei.edit_id = ${edit.id}
   WHERE p.amazon_url ~ ${BUGANDA_ASIN}`;
const bugandaSame =
  JSON.stringify(bugandaBefore[0]) === JSON.stringify(bugandaAfter[0]);
console.log(
  bugandaSame
    ? `Buganda mat untouched: position ${bugandaAfter[0].position}, ${bugandaAfter[0].display_title}.`
    : `WARNING: the Buganda mat changed: ${JSON.stringify(bugandaAfter[0])}`,
);
const olanlyAfter = await db`
  SELECT id, amazon_url FROM products
   WHERE amazon_url ILIKE ${"%OLANLY%"} OR name ILIKE ${"%OLANLY%"} OR display_title ILIKE ${"%OLANLY%"} OR brand ILIKE ${"%OLANLY%"} ORDER BY id`;
console.log(`OLANLY rows now: ${olanlyAfter.length} (the held indoor mat is still absent if this is 1).`);

for (const r of editCards.slice(-2)) {
  console.log(`  ${r.position}. ${r.display_title} $${r.price} / ${r.rating} / ${r.review_count} / ${String(r.price_checked_at).slice(0, 10)}`);
  console.log(`     image ${r.image_url}`);
  console.log(`     alt   ${r.image_alt}`);
}
for (const r of diningAfter.slice(-2)) {
  console.log(`  ${r.id} ${r.display_title} $${r.price} / ${r.rating} / ${r.review_count} / ${String(r.price_checked_at).slice(0, 10)}`);
  console.log(`     image ${r.image_url}`);
  console.log(`     alt   ${r.image_alt}`);
  console.log(`     hook  ${r.card_hook}`);
}
console.log("\nDone. Regenerate the statics (sitemaps, merchant feed, products CSV) before the PR.");
