/**
 * Wire the three pieces that passed the 2026-12-16 live read.
 *
 *   B0DRVSRGMC  Bedsure PureWoven Cotton Quilt Set, White Checker, Queen  -> /room/bedroom
 *   B0D3KXCG66  Wonnitar Boho Washable Rug, Beige, 8x10                   -> /room/living-room
 *   B000OQGOEG  Zevro Indispensable Dry Food Dispenser, Dual Control      -> /room/pantry
 *
 * Figures are the live read of 2026-12-16 and nothing else
 * (curation/wiring-batch-2026-12-16/wiring-read-2026-12-16.csv). Crystal's own
 * reads were wrong on two of the three and are never used.
 *
 * Card lines are the batch JSON, keyed by ASIN, used verbatim
 * (content/wiring-lines-2026-12-16.json).
 *
 * The Humble Crew (B07Q7DXGW9) is held on its price and the VASGLE
 * (B08FJ12C96) failed with no buy box. Neither is written here, and the script
 * aborts if either ASIN appears in ROWS.
 *
 * Each row is a products row with its own seo_slug, so it gets a
 * self-canonical /product/<slug> page with one tagged crystalcost09-20 button,
 * the room card relinks to it through canonicalProductSlug, and the sitemap
 * generator picks it up from the table. price_checked_at is the read date, so
 * the room page's derived stamp names December.
 *
 * Usage:
 *   node scripts/apply-wire-three-2026-12-16.mjs --dry-run
 *   node scripts/apply-wire-three-2026-12-16.mjs --apply
 *   node scripts/apply-wire-three-2026-12-16.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const BACKUP =
  "/home/team/shared/curation/wiring-batch-2026-12-16/backup-wire-three-2026-12-16.json";
const READ_DATE = "2026-12-16";
const BATCH = "wire-three-2026-12-16";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

/** Held or failed on 2026-12-16. Never written, anywhere. */
const HELD_OR_FAILED = ["B07Q7DXGW9", "B08FJ12C96"];

/** Real listing photo and its measured pixel size, read off the file itself. */
const IMAGES = {
  B0DRVSRGMC: {
    url: "https://m.media-amazon.com/images/I/81RRehDs8qL._AC_SL1500_.jpg",
    w: 1500,
    h: 1495,
  },
  B0D3KXCG66: {
    url: "https://m.media-amazon.com/images/I/81tn8jfBnGL._AC_SL1500_.jpg",
    w: 1500,
    h: 1500,
  },
  B000OQGOEG: {
    url: "https://m.media-amazon.com/images/I/717eCiquobL._AC_SL1500_.jpg",
    w: 1147,
    h: 1500,
  },
};

/** products rows. Figures are the live read of 2026-12-16, nothing else. */
const ROWS = [
  {
    asin: "B0DRVSRGMC",
    title: "Bedsure PureWoven Cotton Quilt Set, White Checker, Queen",
    room: "bedroom",
    collection: "bedroom-look",
    product_type: "textile",
    price: 59.99,
    rating: 4.4,
    review_count: 833,
    hook: "A washed cotton quilt with a small checker that gives a plain white bed the quiet pattern it was missing.",
  },
  {
    asin: "B0D3KXCG66",
    title: "Wonnitar Boho Washable Rug, Beige, 8x10",
    room: "living-room",
    collection: "living-room-look",
    product_type: "rug",
    price: 119.99,
    rating: 4.7,
    review_count: 845,
    hook: "A beige floral rug that softens the whole floor and can go in the wash, so it suits a room people live in.",
  },
  {
    asin: "B000OQGOEG",
    title: "Zevro Indispensable Dry Food Dispenser, Dual Control, Silver",
    room: "pantry",
    collection: null,
    product_type: "storage",
    price: 24.49,
    rating: 4.6,
    review_count: 8010,
    hook: "A countertop dispenser that keeps cereal and oats dry and within reach, beside the other one in the pantry.",
  },
];

const LINES_JSON = "/home/team/shared/content/wiring-lines-2026-12-16.json";

const sql = neon(process.env.DATABASE_URL);

function die(msg) {
  console.log(`ABORT - nothing was written. ${msg}`);
  process.exit(1);
}

function check(cond, msg) {
  if (!cond) die(msg);
}

function slugOf(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90)
    .replace(/-+$/g, "");
}

async function main() {
  if (!DRY && !REVERT && !APPLY) die("pass --dry-run, --apply or --revert");

  /* ---- the card lines come from the batch JSON, verbatim ------------ */
  const lines = JSON.parse(readFileSync(LINES_JSON, "utf8")).lines;
  for (const r of ROWS) {
    check(Boolean(lines[r.asin]), `${r.asin} has no line in ${LINES_JSON}`);
    check(
      lines[r.asin].card_hook === r.hook,
      `${r.asin} hook does not match the batch JSON verbatim`,
    );
  }

  /* ---- static checks ------------------------------------------------ */
  for (const r of ROWS) {
    check(!HELD_OR_FAILED.includes(r.asin), `${r.asin} is held or failed and must not wire`);
    check(r.rating >= 4.3, `${r.asin} is under the 4.3 star gate`);
    check(r.price > 0, `${r.asin} has no price`);
    check(Number.isInteger(r.review_count) && r.review_count > 0, `${r.asin} has no review count`);
    check(!DASHES.test(r.title + r.hook), `${r.asin} carries an em-dash or en-dash`);
    check(!/best seller/i.test(r.title + r.hook), `${r.asin} carries Best Seller wording`);
    check(Boolean(IMAGES[r.asin]), `${r.asin} has no measured image`);
  }
  check(new Set(ROWS.map((r) => r.asin)).size === 3, "duplicate ASIN in ROWS");

  const urls = ROWS.map((r) => "%" + r.asin + "%");
  const existing = await sql`
    SELECT id, name, amazon_url, is_active FROM products
    WHERE amazon_url ILIKE ${urls[0]} OR amazon_url ILIKE ${urls[1]} OR amazon_url ILIKE ${urls[2]}`;
  check(existing.length === 0, `an ASIN is already a products row: ${JSON.stringify(existing)}`);

  /* A canonical slug must resolve to exactly one row, or the /product page
     answers with the wrong piece. */
  const all = await sql`SELECT id, name, seo_slug FROM products ORDER BY id`;
  for (const r of ROWS) {
    const slug = slugOf(r.title);
    const clash = all.filter((p) => (p.seo_slug || slugOf(String(p.name))) === slug);
    check(clash.length === 0, `${slug} already resolves to row ${clash.map((c) => c.id).join(",")}`);
  }

  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
    for (const row of backup.inserted) {
      await sql`DELETE FROM products WHERE id = ${row.id} AND amazon_url ILIKE ${"%" + row.asin + "%"}`;
    }
    console.log(`reverted: removed ${backup.inserted.length} rows`);
    return;
  }

  const plan = ROWS.map((r) => ({
    asin: r.asin,
    slug: slugOf(r.title),
    url: `/product/${slugOf(r.title)}`,
    room: r.room,
    figures: `${r.rating} stars, ${r.review_count.toLocaleString("en-US")} ratings, $${r.price}`,
  }));

  if (DRY) {
    console.log(JSON.stringify(plan, null, 1));
    console.log("dry run: 3 products rows. Nothing written.");
    return;
  }

  /* ---- apply -------------------------------------------------------- */
  writeFileSync(
    BACKUP,
    JSON.stringify({ batch: BATCH, read_date: READ_DATE, inserted: [] }, null, 2) + "\n",
  );

  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  for (const r of ROWS) {
    const img = IMAGES[r.asin];
    const slug = slugOf(r.title);
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, rating, review_count,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, availability, price_currency, quality_score,
        is_active, import_batch, data_version
      ) VALUES (
        ${r.title}, ${r.title}, ${r.room}, ${r.collection}, ${r.product_type}, ${r.price},
        ${r.rating}, ${r.review_count}, ${"https://www.amazon.com/dp/" + r.asin + TAG},
        ${img.url}, ${r.title + ", in the " + r.room.replace(/-/g, " ") + " at Evergreen House"},
        ${img.w}, ${img.h}, ${r.hook}, ${r.title}, ${r.hook}, ${slug},
        ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${9}, ${true}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: r.asin, id: rows[0].id, slug, room: r.room });
    console.log("products row", rows[0].id, r.asin, `/product/${slug}`);
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
  }
  console.log("applied");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
