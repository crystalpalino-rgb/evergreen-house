/**
 * Add the COMUHOME walnut drop leaf dining table (B0C717S4GW) to
 * /room/dining-room as the page's lead card.
 *
 * Source of every number: /home/team/shared/curation/intake-2026-11-30/
 * intake-verified-2026-11-30.csv, row 10, read live on 2026-11-30 (4.5 stars
 * from 295 ratings at $295.45, in stock). The title and the one-line hook are
 * marketing's, fixed in the brief. Nothing here is invented: the image URL is
 * the listing's own main photo, fetched from the live product page today.
 *
 * The room page orders by pin_rank first, then quality score, and then puts the
 * result through the lead gate (src/lib/lead-order.ts). The table costs $295.45
 * against a page median near $29, so the price gate would hold it back on its
 * own. pin_rank is the page's own order column, so the table takes rank 1 and
 * the four dining cards that already carry a rank move down one each, keeping
 * their relative order. Nothing is dropped and nothing else changes.
 *
 * One transaction, all or nothing:
 *   1. insert the table row if it is not already there (idempotent)
 *   2. renumber the four existing dining pin ranks 2 to 5
 *   3. assert the page order that comes out
 *
 * Usage:
 *   node scripts/apply-intake-2026-11-30-dining-table.mjs            # dry run
 *   node scripts/apply-intake-2026-11-30-dining-table.mjs --apply    # writes
 */
import { neon } from "@neondatabase/serverless";
import { readFileSync, existsSync } from "node:fs";

const APPLY = process.argv.includes("--apply");
const ASIN = "B0C717S4GW";
const CHECKED_AT = "2026-11-30";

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

const ROW = {
  name: "COMUHOME Walnut Drop Leaf Dining Table",
  full_name:
    "Drop Leaf Folding Dining Table with Storage, Wheels, Space Saving, Walnut",
  room: "dining-room",
  amazon_url: `https://www.amazon.com/dp/${ASIN}?tag=crystalcost09-20`,
  price: 295.45,
  rating: 4.5,
  review_count: 295,
  availability: "in_stock",
  price_currency: "USD",
  price_checked_at: CHECKED_AT,
  image_url: "https://m.media-amazon.com/images/I/61dqaH0kTSL._AC_SL1500_.jpg",
  image_alt: "Walnut drop leaf dining table with a drawer, a cupboard and wheels",
  brand: "COMUHOME",
  display_title: "COMUHOME Walnut Drop Leaf Dining Table",
  card_hook:
    "A walnut table that seats two on a weeknight and opens wide when the whole family arrives.",
  editor_note:
    "A walnut drop leaf table that closes down to two seats for a weeknight and opens out when the family arrives. The leaves fold against the frame, a drawer and a cupboard sit under the top for cloths and serving pieces, and the casters mean one person can move it out of the way.",
  seo_title: "COMUHOME Walnut Drop Leaf Dining Table | Evergreen House",
  seo_description:
    "A walnut drop leaf dining table with storage and wheels: two seats on a weeknight, a full table when the family arrives. 4.5 stars from 295 ratings, read November 30, 2026.",
  seo_slug: "comuhome-walnut-drop-leaf-dining-table",
  is_active: true,
  data_version: 1,
  import_batch: "intake-2026-11-30",
  pin_rank: 1,
};

/** The four dining cards that already hold a rank, in the order they hold it. */
const RENUMBER = [
  { id: 419, from: 1, to: 2 }, // NUPTIO walnut taper candle holders
  { id: 243, from: 2, to: 3 }, // Libbey stemless wine glasses
  { id: 28, from: 3, to: 4 }, // HOMESPHERE acacia cake stand
  { id: 90, from: 4, to: 5 }, // 24 pack clear votive holders
];

const existing = await sql`SELECT id, name, pin_rank FROM products WHERE amazon_url LIKE ${`%${ASIN}%`}`;
const ranked = await sql`SELECT id, pin_rank FROM products WHERE room = 'dining-room' AND pin_rank IS NOT NULL ORDER BY pin_rank`;
const before = await sql`SELECT id, name, pin_rank FROM products WHERE room = 'dining-room' AND is_active = true ORDER BY pin_rank NULLS LAST, quality_score DESC NULLS LAST, id DESC`;

console.log(`existing ${ASIN} row: ${existing.length === 0 ? "none" : JSON.stringify(existing[0])}`);
console.log(`dining rows with a rank now: ${JSON.stringify(ranked)}`);

if (existing.length > 1) throw new Error(`${ASIN} appears on more than one row, refusing`);

// The renumber only makes sense against the page as it stands today.
for (const step of RENUMBER) {
  const row = ranked.find((r) => Number(r.id) === step.id);
  if (!row) throw new Error(`dining row ${step.id} is missing, refusing`);
  if (Number(row.pin_rank) !== step.from) {
    throw new Error(
      `dining row ${step.id} holds pin_rank ${row.pin_rank}, expected ${step.from}, refusing`,
    );
  }
}

console.log("\nplan:");
console.log(
  existing.length === 0
    ? `  INSERT ${ROW.display_title} (${ASIN}) room=${ROW.room} pin_rank=1 $${ROW.price} ${ROW.rating} from ${ROW.review_count}`
    : `  UPDATE existing row ${existing[0].id} with today's figures, pin_rank=1`,
);
for (const step of RENUMBER) console.log(`  pin_rank ${step.id}: ${step.from} -> ${step.to}`);

if (!APPLY) {
  console.log("\ndry run. Re-run with --apply to write.");
  process.exit(0);
}

const queries = [];
if (existing.length === 0) {
  queries.push(sql`
    INSERT INTO products (
      name, full_name, room, amazon_url, price, rating, review_count,
      availability, price_currency, price_checked_at, image_url, image_alt,
      brand, display_title, card_hook, editor_note, seo_title, seo_description,
      seo_slug, is_active, data_version, import_batch, pin_rank
    ) VALUES (
      ${ROW.name}, ${ROW.full_name}, ${ROW.room}, ${ROW.amazon_url},
      ${ROW.price}, ${ROW.rating}, ${ROW.review_count},
      ${ROW.availability}, ${ROW.price_currency}, ${ROW.price_checked_at},
      ${ROW.image_url}, ${ROW.image_alt},
      ${ROW.brand}, ${ROW.display_title}, ${ROW.card_hook}, ${ROW.editor_note},
      ${ROW.seo_title}, ${ROW.seo_description},
      ${ROW.seo_slug}, ${ROW.is_active}, ${ROW.data_version},
      ${ROW.import_batch}, ${ROW.pin_rank}
    ) RETURNING id
  `);
} else {
  queries.push(sql`
    UPDATE products SET
      price = ${ROW.price}, rating = ${ROW.rating},
      review_count = ${ROW.review_count}, availability = ${ROW.availability},
      price_checked_at = ${ROW.price_checked_at}, image_url = ${ROW.image_url},
      image_alt = ${ROW.image_alt}, display_title = ${ROW.display_title},
      card_hook = ${ROW.card_hook}, seo_title = ${ROW.seo_title},
      seo_description = ${ROW.seo_description}, pin_rank = ${ROW.pin_rank},
      is_active = true, updated_at = now()
    WHERE id = ${existing[0].id}
    RETURNING id
  `);
}
for (const step of RENUMBER) {
  queries.push(sql`UPDATE products SET pin_rank = ${step.to}, updated_at = now() WHERE id = ${step.id} AND pin_rank = ${step.from} RETURNING id`);
}

const results = await sql.transaction(queries);
const written = results.map((r) => (r.length === 1 ? r[0].id : `${r.length} rows`));
console.log(`\nwritten: ${JSON.stringify(written)}`);

const after = await sql`SELECT id, name, pin_rank FROM products WHERE room = 'dining-room' AND is_active = true ORDER BY pin_rank NULLS LAST, quality_score DESC NULLS LAST, id DESC`;
const [lead] = after;
if (!String(lead.name).includes("COMUHOME")) {
  throw new Error(`lead card is ${lead.name}, expected the COMUHOME table`);
}
console.log(`\ndining-room page order now (${after.length} rows, lead first):`);
for (const r of after) console.log(`  pin_rank=${r.pin_rank ?? "-"} ${r.name}`);
console.log(`\nbefore the change: ${before.length} rows, lead was ${before[0].name}`);
