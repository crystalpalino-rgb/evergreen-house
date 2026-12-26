#!/usr/bin/env bun
/**
 * Lynnoland 6-Light Farmhouse Chandelier, Matte Black (B0BXL7FM6X): the tenth
 * fixture in the dining-room Lighting set.
 *
 * Owner call 185 (2026-12-26): the matte black chandelier joins the dining-room
 * Lighting set as the matte black option; the KCO brass linear chandelier
 * (products.id 729) stays the statement fixture.
 *
 * Spec (the db_row block is the row):
 *   /home/team/shared/curation/dining-lighting-lynnoland-2026-12-26.json
 * Live read 2026-12-26 (merchandiser, mobile listing page): 4.6 stars, 1,742
 * reviews, $52.99, In Stock, live buy box (ships from Amazon, sold by
 * Lynnoland, Inc), 6-Light Matte Black, image 61ajSzgH-WL._AC_SL1500_.jpg.
 *
 * The products table has no ASIN column, so the row is matched on amazon_url.
 * This is an INSERT, not an edit: the script refuses when any row already
 * carries B0BXL7FM6X, the same name or the same canonical slug.
 *
 * Every check runs before the write (all-or-nothing guard). The write is one
 * INSERT statement, so it lands whole or not at all. Read back after the
 * write: the row matches the spec, the dining-room Lighting bucket holds ten
 * fixtures and the other nine rows are exactly as they were.
 *
 * Statics follow from the catalog: after --apply run
 *   bun run scripts/generate-products-csv.mjs
 *   bun run scripts/generate-merchant-feed.ts
 *   bun run scripts/generate-sitemaps.ts
 *
 * Usage:
 *   bun scripts/apply-dining-lighting-lynnoland-2026-12-26.mjs --dry-run
 *   bun scripts/apply-dining-lighting-lynnoland-2026-12-26.mjs --apply
 *   bun scripts/apply-dining-lighting-lynnoland-2026-12-26.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { neon } from "@neondatabase/serverless";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { roomBucketId, roomBucketTitle } from "../src/lib/room-buckets.ts";
import { productNameToSlug } from "../src/lib/product-slug.ts";

const SPEC_PATH =
  "/home/team/shared/curation/dining-lighting-lynnoland-2026-12-26.json";
const BACKUP_DIR = "/home/team/shared/curation/dining-lighting-2026-12-26";
const BACKUP = `${BACKUP_DIR}/backup-lynnoland-2026-12-26.json`;

const ASIN = "B0BXL7FM6X";
const ROOM = "dining-room";
/** Anchor id of the Lighting set in src/lib/room-buckets.ts (DINING_ROOM). */
const BUCKET = "lighting";
const BATCH = "dining-lighting-lynnoland-2026-12-26";
const READ_DATE = "2026-12-26";
const TAG = "crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

if ([DRY, APPLY, REVERT].filter(Boolean).length !== 1) {
  console.error("pass exactly one of --dry-run, --apply or --revert");
  process.exit(1);
}

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    if (!existsSync(name)) continue;
    const line = readFileSync(name, "utf8")
      .split("\n")
      .find((l) => l.startsWith("DATABASE_URL="));
    if (line) {
      return line
        .slice("DATABASE_URL=".length)
        .trim()
        .replace(/^["']|["']$/g, "");
    }
  }
  throw new Error("DATABASE_URL is not set");
}

const sql = neon(resolveDatabaseUrl());

function fail(message) {
  console.log("\nABORT - nothing was written.");
  console.log(message);
  process.exit(1);
}

const day = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};
const num = (value) =>
  value === null || value === undefined ? null : Number(value);
const cents = (value) => Math.round(Number(value ?? 0) * 100);

/* ---- the row, verbatim from the spec's db_row block --------------------- */

const ROW = {
  name: "Lynnoland 6-Light Farmhouse Chandelier, Matte Black",
  display_title: "Lynnoland 6-Light Farmhouse Chandelier, Matte Black",
  full_name:
    "Black Chandelier, 6-Light Farmhouse Chandelier for Dining Room Lighting Fixtures Hanging,UL Listed Industrial Modern Chandelier for Bedroom, Kitchen, Living Room, Entryway (No Assembly Required)",
  brand: "Lynnoland",
  room: "dining-room",
  product_type: "lighting",
  collection: "dining-room",
  amazon_url: "https://www.amazon.com/dp/B0BXL7FM6X?tag=crystalcost09-20",
  canonical_url: "https://www.amazon.com/dp/B0BXL7FM6X?tag=crystalcost09-20",
  price: 52.99,
  rating: 4.6,
  review_count: 1742,
  availability: "in_stock",
  is_active: true,
  image_url: "https://m.media-amazon.com/images/I/61ajSzgH-WL._AC_SL1500_.jpg",
  image_alt: "Lynnoland 6-Light Farmhouse Chandelier, Matte Black",
  card_hook:
    "Six matte black arms on an open frame, the quieter modern option beside the room's brass fixture.",
  editor_note:
    "A six light farmhouse chandelier in matte black, the matte black option in the dining room's Lighting set beside the brass statement fixture.",
  price_checked_at: "2026-12-26",
  import_batch: "dining-lighting-lynnoland-2026-12-26",
};

const COLUMNS = Object.keys(ROW);
/** The other nine fixtures in the dining-room Lighting set, expected today. */
const OTHER_NINE = [
  667, // JONATHAN Y Pagoda 4-Light Lantern Pendant, Antique Gold
  670, // MAXvolador Industrial Semi-Flush Ceiling Light, Brushed Nickel
  678, // HMVPL 5-Light Rattan Farmhouse Chandelier
  679, // RUIYEY 12-Light Sputnik Chandelier, Black and Gold
  680, // VINLUZ 1-Light Farmhouse Pendant, Black Cage with Glass Shade
  686, // DEWENWILS Farmhouse Pendant Light, 2 Pack, Wood Grain Bronze
  729, // KCO Lighting Modern Brass Linear Chandelier, 7 Light (stays, decision 185)
  811, // ELYCCUPA 42" Boho Chandelier Brass and White Hand Woven Rattan Pendant Light
  813, // TACDANDM 8-Lights Gold Glass Chandelier
];
/** Columns compared before and after to prove the other nine did not move. */
const WATCH = [
  "id",
  "name",
  "display_title",
  "room",
  "product_type",
  "collection",
  "amazon_url",
  "canonical_url",
  "price",
  "rating",
  "review_count",
  "availability",
  "is_active",
  "image_url",
  "image_alt",
  "card_hook",
  "editor_note",
  "price_checked_at",
  "import_batch",
  "seo_slug",
  "pin_rank",
  "quality_score",
];

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) {
    fail(`no backup at ${BACKUP}, refusing to guess a row`);
  }
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (backup.revertedAt) fail(`${BACKUP} is already marked reverted, refusing`);
  if (!backup.insertedId) fail(`${BACKUP} records no inserted id, refusing`);

  const rows = await sql`SELECT * FROM products WHERE id = ${backup.insertedId}`;
  if (rows.length !== 1) fail(`row ${backup.insertedId} is gone, nothing to revert`);
  const row = rows[0];
  if (!String(row.amazon_url).includes(ASIN) || row.import_batch !== BATCH) {
    fail(`row ${row.id} is not the ${BATCH} row for ${ASIN}, refusing`);
  }

  console.log(`reverting row ${row.id} ${row.display_title || row.name}`);
  const [deleted] = await sql`DELETE FROM products WHERE id = ${backup.insertedId} RETURNING id`;
  if (!deleted) fail(`delete of row ${backup.insertedId} matched nothing`);
  backup.revertedAt = new Date().toISOString();
  writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);
  console.log(`deleted row ${deleted.id}. Re-run the catalog statics after a revert.`);
  process.exit(0);
}

/* ---- checks (all before any write) -------------------------------------- */

if (!existsSync(SPEC_PATH)) fail(`no spec at ${SPEC_PATH}`);
const SPEC = JSON.parse(readFileSync(SPEC_PATH, "utf8"));
if (SPEC.asin !== ASIN) fail(`spec asin is ${SPEC.asin}, expected ${ASIN}`);
if (SPEC.verified !== READ_DATE) fail(`spec verified is ${SPEC.verified}, expected ${READ_DATE}`);
if (!SPEC.db_row) fail("spec carries no db_row block");

/* The embedded ROW must be the spec's db_row, key for key, value for value. */
for (const key of COLUMNS) {
  const a = JSON.stringify(ROW[key]);
  const b = JSON.stringify(SPEC.db_row[key] ?? null);
  if (a !== b) fail(`ROW.${key} differs from the spec db_row.\n  script: ${a}\n  spec:   ${b}`);
}
for (const key of Object.keys(SPEC.db_row)) {
  if (!(key in ROW)) fail(`spec db_row carries key "${key}" the script does not write`);
}

/* The read figures at the top of the spec must agree with the row. */
const CROSS = [
  ["name", SPEC.name, ROW.name],
  ["display_title", SPEC.display_title, ROW.display_title],
  ["clean_title", SPEC.clean_title, ROW.name],
  ["full_name", SPEC.listing_title, ROW.full_name],
  ["brand", SPEC.brand, ROW.brand],
  ["card_hook", SPEC.card_hook, ROW.card_hook],
  ["editor_note", SPEC.editor_note, ROW.editor_note],
  ["amazon_url", SPEC.amazon_url, ROW.amazon_url],
  ["canonical_url", SPEC.canonical_url, ROW.canonical_url],
  ["image_url", SPEC.image_url, ROW.image_url],
  ["image_alt", SPEC.image_alt, ROW.image_alt],
  ["price", SPEC.price_usd, ROW.price],
  ["rating", SPEC.rating, ROW.rating],
  ["review_count", SPEC.review_count, ROW.review_count],
  ["availability", SPEC.availability, ROW.availability],
  ["room", SPEC.room, ROW.room],
  ["product_type", SPEC.product_type, ROW.product_type],
  ["collection", SPEC.collection, ROW.collection],
  ["is_active", SPEC.is_active, ROW.is_active],
  ["price_checked_at", SPEC.price_checked_at, ROW.price_checked_at],
  ["import_batch", SPEC.import_batch, ROW.import_batch],
];
for (const [label, read, row] of CROSS) {
  if (JSON.stringify(read ?? null) !== JSON.stringify(row ?? null)) {
    fail(`spec ${label} (${JSON.stringify(read)}) disagrees with the db_row (${JSON.stringify(row)})`);
  }
}

/* Collection build gates: 4.3 stars or better, live buy box, in stock. */
if (Number(ROW.rating) < 4.3) fail(`rating ${ROW.rating} is under the 4.3 line`);
if (SPEC.gates?.passes_rating !== true) fail("spec gates do not pass the rating");
if (SPEC.gates?.live_buy_box !== true || SPEC.buy_box !== true) fail("spec records no live buy box");
if (SPEC.gates?.in_stock !== true || ROW.availability !== "in_stock") fail("spec does not record In Stock");
if (!String(ROW.amazon_url).includes(`/dp/${ASIN}?tag=${TAG}`)) {
  fail(`amazon_url ${ROW.amazon_url} is not the ${ASIN} link with tag ${TAG}`);
}
if (ROW.room !== ROOM || ROW.product_type !== "lighting") {
  fail(`row is ${ROW.room}/${ROW.product_type}, expected ${ROOM}/lighting`);
}
if (ROW.is_active !== true) fail("row must be active to show on the room page");
for (const key of COLUMNS) {
  const v = ROW[key];
  if (typeof v === "string" && DASHES.test(v)) fail(`ROW.${key} carries an em or en dash`);
}

/* The bucket the room page will put it in, through the site's own module. */
const newBucket = roomBucketId(ROOM, roomBucketTitle(ROW));
if (newBucket !== BUCKET) {
  fail(`room-buckets puts "${ROW.display_title}" in "${newBucket}", expected "${BUCKET}"`);
}

/* No twin: no row on this ASIN, this name or this canonical slug. */
const slug = productNameToSlug(ROW.name);
const sameAsin = await sql`SELECT id, name FROM products WHERE amazon_url LIKE ${`%${ASIN}%`}`;
if (sameAsin.length > 0) {
  fail(`${ASIN} already has row ${sameAsin[0].id} (${sameAsin[0].name}), refusing to insert a twin`);
}
const sameName = await sql`SELECT id, name FROM products WHERE name = ${ROW.name}`;
if (sameName.length > 0) {
  fail(`a row already carries this title (id ${sameName[0].id}), refusing`);
}
const allRows = await sql`SELECT id, name, seo_slug, amazon_url FROM products ORDER BY id`;
const slugClash = allRows.filter(
  (r) => (String(r.seo_slug || "").trim() || productNameToSlug(r.name)) === slug,
);
if (slugClash.length > 0) {
  fail(`slug ${slug} is already taken by row ${slugClash[0].id}, refusing`);
}

/* The dining-room page as it stands: the Lighting set holds the nine fixtures. */
const diningBefore = await sql`
  SELECT * FROM products WHERE room = ${ROOM} AND is_active = true ORDER BY id`;
const lightingBefore = diningBefore.filter(
  (r) => roomBucketId(ROOM, roomBucketTitle(r)) === BUCKET,
);
const lightingIds = lightingBefore.map((r) => Number(r.id)).sort((a, b) => a - b);
if (JSON.stringify(lightingIds) !== JSON.stringify([...OTHER_NINE].sort((a, b) => a - b))) {
  fail(
    `dining-room Lighting set holds ${JSON.stringify(lightingIds)}, expected the nine ${JSON.stringify([...OTHER_NINE].sort((a, b) => a - b))}`,
  );
}
const beforeByid = new Map(
  lightingBefore.map((r) => [
    Number(r.id),
    Object.fromEntries(WATCH.map((c) => [c, r[c] ?? null])),
  ]),
);

console.log(`Lynnoland B0BXL7FM6X -> ${ROOM} / ${BUCKET} (decision 185)`);
console.log(`ASIN ${ASIN}: no existing row, no name clash, slug /product/${slug} is free`);
console.log(`dining-room before: ${diningBefore.length} active cards, Lighting set ${lightingBefore.length}`);
console.log(`room-buckets: "${ROW.display_title}" lands in ${newBucket}`);
console.log("\nplan: INSERT one row");
for (const key of COLUMNS) console.log(`  ${key.padEnd(18)} ${JSON.stringify(ROW[key])}`);

if (DRY) {
  console.log("\ndry run, nothing written. Re-run with --apply to write.");
  process.exit(0);
}

/* ---- backup, then the single INSERT -------------------------------------- */

mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(
  BACKUP,
  `${JSON.stringify(
    {
      script: "scripts/apply-dining-lighting-lynnoland-2026-12-26.mjs",
      spec: SPEC_PATH,
      owner_call: 185,
      asin: ASIN,
      batch: BATCH,
      appliedAt: new Date().toISOString(),
      insertedId: null,
      before: {
        diningRoomActive: diningBefore.length,
        lighting: lightingBefore.map((r) => beforeByid.get(Number(r.id))),
      },
    },
    null,
    2,
  )}\n`,
);

const [inserted] = await sql`
  INSERT INTO products (
    name, display_title, full_name, brand, room, product_type, collection,
    amazon_url, canonical_url, price, rating, review_count, availability,
    is_active, image_url, image_alt, card_hook, editor_note,
    price_checked_at, import_batch
  ) VALUES (
    ${ROW.name}, ${ROW.display_title}, ${ROW.full_name}, ${ROW.brand},
    ${ROW.room}, ${ROW.product_type}, ${ROW.collection},
    ${ROW.amazon_url}, ${ROW.canonical_url}, ${ROW.price}, ${ROW.rating},
    ${ROW.review_count}, ${ROW.availability}, ${ROW.is_active},
    ${ROW.image_url}, ${ROW.image_alt}, ${ROW.card_hook}, ${ROW.editor_note},
    ${ROW.price_checked_at}, ${ROW.import_batch}
  ) RETURNING id`;
if (!inserted?.id) fail("INSERT returned no id");
console.log(`\ninserted row ${inserted.id}`);

const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
backup.insertedId = inserted.id;
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

/* ---- read back ----------------------------------------------------------- */

const after = (await sql`SELECT * FROM products WHERE id = ${inserted.id}`)[0];
let wrong = 0;
for (const key of COLUMNS) {
  const actual = after[key] ?? null;
  const expected = ROW[key];
  let ok;
  if (key === "price") ok = cents(actual) === cents(expected);
  else if (key === "rating" || key === "review_count") ok = num(actual) === num(expected);
  else if (key === "price_checked_at") ok = day(actual) === day(expected);
  else ok = actual === expected;
  if (!ok) {
    wrong += 1;
    console.log(`  MISMATCH ${key}: wrote ${JSON.stringify(expected)}, reads ${JSON.stringify(actual)}`);
  }
}
const afterBucket = roomBucketId(ROOM, roomBucketTitle(after));
if (afterBucket !== BUCKET) {
  wrong += 1;
  console.log(`  MISMATCH bucket: reads ${afterBucket}, expected ${BUCKET}`);
}

const diningAfter = await sql`
  SELECT * FROM products WHERE room = ${ROOM} AND is_active = true ORDER BY id`;
const lightingAfter = diningAfter.filter(
  (r) => roomBucketId(ROOM, roomBucketTitle(r)) === BUCKET,
);
if (lightingAfter.length !== OTHER_NINE.length + 1) {
  wrong += 1;
  console.log(`  MISMATCH Lighting set holds ${lightingAfter.length}, expected ${OTHER_NINE.length + 1}`);
}
if (diningAfter.length !== diningBefore.length + 1) {
  wrong += 1;
  console.log(`  MISMATCH dining-room active cards ${diningAfter.length}, expected ${diningBefore.length + 1}`);
}
const afterIds = lightingAfter.map((r) => Number(r.id)).sort((a, b) => a - b);
const wantIds = [...OTHER_NINE, Number(inserted.id)].sort((a, b) => a - b);
if (JSON.stringify(afterIds) !== JSON.stringify(wantIds)) {
  wrong += 1;
  console.log(`  MISMATCH Lighting set ids ${JSON.stringify(afterIds)}, expected ${JSON.stringify(wantIds)}`);
}
for (const row of lightingAfter) {
  const id = Number(row.id);
  if (id === Number(inserted.id)) continue;
  const before = beforeByid.get(id);
  if (!before) {
    wrong += 1;
    console.log(`  MISMATCH row ${id} was not in the Lighting set before`);
    continue;
  }
  for (const c of WATCH) {
    const a = row[c] ?? null;
    const b = before[c] ?? null;
    const same =
      c === "price"
        ? cents(a) === cents(b)
        : c === "rating" || c === "review_count" || c === "quality_score"
          ? num(a) === num(b)
          : c === "price_checked_at"
            ? day(a) === day(b)
            : a === b;
    if (!same) {
      wrong += 1;
      console.log(`  MISMATCH row ${id} column ${c} changed: ${JSON.stringify(b)} -> ${JSON.stringify(a)}`);
    }
  }
}

console.log(`\ndining-room Lighting set now ${lightingAfter.length} fixtures:`);
for (const row of lightingAfter) {
  const mark = Number(row.id) === Number(inserted.id) ? "  <- new" : "";
  console.log(
    `  ${row.id}  ${row.display_title || row.name}  $${Number(row.price).toFixed(2)}  ${row.rating} stars  ${row.review_count} reviews  checked ${day(row.price_checked_at)}${mark}`,
  );
}
console.log(`\npage /product/${slug}`);
console.log(
  wrong === 0
    ? `APPLIED - row ${inserted.id} written, Lighting set 10 fixtures, the other nine untouched. Backup at ${BACKUP}.`
    : `APPLIED WITH ${wrong} MISMATCHES - inspect above before shipping. Backup at ${BACKUP}.`,
);
if (wrong > 0) process.exit(1);
