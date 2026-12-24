/**
 * Wire the December 23 batch: the entryway piece is a products row.
 *
 * Brief: /home/team/shared/briefs/wire-batch-1-2026-12-23-engineer.md
 *
 * The FATORRI console table goes on /room/entryway, whose grid is a products
 * query, so it is a products row. The other three pieces in the batch (Veken,
 * Command, ProKeeper) live on list pages and are wired in their manifests and
 * card copy, not here.
 *
 * Every figure is the live read of 2026-12-23 in
 * /home/team/shared/curation/wiring-batch-2026-12-23/wiring-read-2026-12-23.csv.
 * The card line is the batch JSON verbatim. The image is the listing's own
 * hiRes photo, measured at 1500 x 1500.
 *
 * Usage:
 *   node scripts/apply-wire-batch-2026-12-23.mjs --dry-run
 *   node scripts/apply-wire-batch-2026-12-23.mjs --apply
 *   node scripts/apply-wire-batch-2026-12-23.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const BACKUP =
  "/home/team/shared/curation/wiring-batch-2026-12-23/backup-wire-batch-2026-12-23.json";
const READ_DATE = "2026-12-23";
const BATCH = "wire-batch-2026-12-23";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const LINES_JSON = "/home/team/shared/content/wiring-lines-2026-12-23.json";
const ASIN = "B09M7XQ4FC";
const TITLE = "FATORRI Industrial Console Table, 55 Inch, 3 Tier, Walnut Brown";
const IMAGE = {
  url: "https://m.media-amazon.com/images/I/71EQbYjEfJL._AC_SL1500_.jpg",
  w: 1500,
  h: 1500,
};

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
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const lines = JSON.parse(readFileSync(LINES_JSON, "utf8")).lines;
const ROW = {
  asin: ASIN,
  title: TITLE,
  room: "entryway",
  collection: "entryway",
  product_type: "furniture",
  price: 157.68,
  rating: 4.8,
  review_count: 1566,
  hook: lines[ASIN]?.card_hook,
};

async function main() {
  if (!DRY && !REVERT && !APPLY) die("pass --dry-run, --apply or --revert");
  check(Boolean(ROW.hook), `${ASIN} has no line in ${LINES_JSON}`);
  check(ROW.rating >= 4.3, `${ASIN} is under the 4.3 star gate`);
  check(ROW.price > 0, `${ASIN} has no price`);
  check(!DASHES.test(ROW.title + ROW.hook), `${ASIN} carries an em-dash or en-dash`);

  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
    for (const row of backup.inserted) {
      await sql`DELETE FROM products WHERE id = ${row.id} AND amazon_url ILIKE ${"%" + row.asin + "%"}`;
    }
    console.log(`reverted: removed ${backup.inserted.length} row(s)`);
    return;
  }

  const existing = await sql`
    SELECT id, name, amazon_url FROM products WHERE amazon_url ILIKE ${"%" + ASIN + "%"}`;
  check(existing.length === 0, `${ASIN} is already a products row: ${JSON.stringify(existing)}`);

  const slug = slugOf(TITLE);
  const all = await sql`SELECT id, name, seo_slug FROM products ORDER BY id`;
  const clash = all.filter((p) => (p.seo_slug || slugOf(String(p.name))) === slug);
  check(clash.length === 0, `${slug} already resolves to row ${clash.map((c) => c.id).join(",")}`);

  const plan = {
    asin: ASIN,
    slug,
    url: `/product/${slug}`,
    room: ROW.room,
    figures: `${ROW.rating} stars, ${ROW.review_count.toLocaleString("en-US")} ratings, $${ROW.price}`,
    hook: ROW.hook,
  };
  if (DRY) {
    console.log(JSON.stringify(plan, null, 1));
    console.log("dry run: 1 products row. Nothing written.");
    return;
  }

  writeFileSync(BACKUP, JSON.stringify({ batch: BATCH, read_date: READ_DATE, inserted: [] }, null, 2) + "\n");
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));

  const rows = await sql`
    INSERT INTO products (
      name, full_name, room, collection, product_type, price, rating, review_count,
      amazon_url, image_url, image_alt, image_width, image_height,
      editor_note, display_title, card_hook, seo_slug,
      price_checked_at, availability, price_currency, quality_score,
      is_active, import_batch, data_version
    ) VALUES (
      ${ROW.title}, ${ROW.title}, ${ROW.room}, ${ROW.collection}, ${ROW.product_type}, ${ROW.price},
      ${ROW.rating}, ${ROW.review_count}, ${"https://www.amazon.com/dp/" + ASIN + TAG},
      ${IMAGE.url}, ${ROW.title + ", in the entryway at Evergreen House"},
      ${IMAGE.w}, ${IMAGE.h}, ${ROW.hook}, ${ROW.title}, ${ROW.hook}, ${slug},
      ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${9}, ${true}, ${BATCH}, ${1}
    ) RETURNING id
  `;
  backup.inserted.push({ asin: ASIN, id: rows[0].id, slug, room: ROW.room });
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
  console.log("products row", rows[0].id, ASIN, `/product/${slug}`);

  const after = await sql`
    SELECT id, display_title, price, rating, review_count, price_checked_at, is_active
      FROM products WHERE id = ${rows[0].id}`;
  console.log("read-back:", JSON.stringify(after[0]));
  const room = await sql`SELECT count(*)::int AS n FROM products WHERE room = ${ROW.room} AND is_active`;
  console.log(`read-back: /room/${ROW.room} now carries ${room[0].n} active cards.`);
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
