/**
 * The Lahome rug, 2026-12-17.
 *
 * Brief: /home/team/shared/briefs/wire-four-2026-12-17.md
 *
 * One piece of the December 17 batch is a products row rather than a list page
 * card: the Lahome Margot Vintage Distressed Washable Rug, Beige, 8 x 10 goes on
 * /room/living-room, whose grid is a products query. The row is what puts the
 * card on that page, what gives the piece its own self-canonical /product page
 * with the one tagged crystalcost09-20 button, and what the sitemap generator
 * reads.
 *
 * Every figure is the live read of 2026-12-17 in
 * /home/team/shared/curation/wiring-batch-2026-12-17/wiring-read-2026-12-17.csv.
 * The card line is the batch JSON verbatim. The image is the listing's own
 * hiRes photo from that read's saved page, measured at 1500 x 1500.
 *
 * The NTBAY blanket (B08JTRZZJ4 / B07YWM7XKM) is NOT touched: it waits on
 * Crystal's word.
 *
 * Usage:
 *   node scripts/apply-wire-rug-2026-12-17.mjs --dry-run
 *   node scripts/apply-wire-rug-2026-12-17.mjs --apply
 *   node scripts/apply-wire-rug-2026-12-17.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const BACKUP =
  "/home/team/shared/curation/wiring-batch-2026-12-17/backup-wire-rug-2026-12-17.json";
const READ_DATE = "2026-12-17";
const BATCH = "wire-four-2026-12-17";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

/** The read, as the merchandiser recorded it. Nothing re-read here. */
const READ_CSV =
  "/home/team/shared/curation/wiring-batch-2026-12-17/wiring-read-2026-12-17.csv";
const LINES_JSON = "/home/team/shared/content/wiring-lines-2026-12-17.json";

const ASIN = "B0CPDKWQ7J";
const TITLE = "Lahome Margot Vintage Distressed Washable Rug, Beige, 8 x 10";
const IMAGE = {
  url: "https://m.media-amazon.com/images/I/81lGC9tK7xL._AC_SL1500_.jpg",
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
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The row's figures, read out of the batch CSV by ASIN. */
function readRow() {
  const text = readFileSync(READ_CSV, "utf8");
  const lines = text.trim().split("\n");
  const head = lines[0].split(",");
  for (const line of lines.slice(1)) {
    if (!line.includes(ASIN)) continue;
    /* the fields this file needs never carry a comma inside quotes except the
       free text columns at the end, so a simple split on the first 12 is safe */
    const cells = line.match(/("([^"]|"")*"|[^,]*)/g).filter((c) => c !== "");
    const rec = {};
    head.forEach((key, i) => {
      rec[key] = (cells[i] ?? "").replace(/^"|"$/g, "");
    });
    return rec;
  }
  die(`${ASIN} is not in ${READ_CSV}`);
}

const lines = JSON.parse(readFileSync(LINES_JSON, "utf8")).lines;
const read = readRow();

const ROW = {
  asin: ASIN,
  title: TITLE,
  room: "living-room",
  collection: "living-room-look",
  product_type: "rug",
  price: Number(read.price_usd),
  rating: Number(read.star_rating),
  review_count: Number(read.review_count),
  hook: lines[ASIN].card_hook,
};

async function main() {
  if (!DRY && !REVERT && !APPLY) die("pass --dry-run, --apply or --revert");

  /* ---- the figures are the read, not a retyped copy ------------------- */
  check(Boolean(lines[ASIN]), `${ASIN} has no line in ${LINES_JSON}`);
  check(read.result === "PASS", `${ASIN} did not pass the read`);
  check(read.read_date === READ_DATE, `${ASIN} read date is not ${READ_DATE}`);
  check(read.buy_box === "yes", `${ASIN} has no buy box`);
  check(ROW.rating >= 4.3, `${ASIN} is under the 4.3 star gate`);
  check(ROW.price > 0, `${ASIN} has no price`);
  check(Number.isInteger(ROW.review_count) && ROW.review_count > 0, `${ASIN} has no review count`);
  check(!DASHES.test(ROW.title + ROW.hook), `${ASIN} carries an em-dash or en-dash`);
  check(!/best seller/i.test(ROW.title + ROW.hook), `${ASIN} carries Best Seller wording`);

  const existing = await sql`
    SELECT id, name, amazon_url FROM products WHERE amazon_url ILIKE ${"%" + ASIN + "%"}`;
  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
    for (const row of backup.inserted) {
      await sql`DELETE FROM products WHERE id = ${row.id} AND amazon_url ILIKE ${"%" + row.asin + "%"}`;
    }
    console.log(`reverted: removed ${backup.inserted.length} row(s)`);
    return;
  }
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

  writeFileSync(
    BACKUP,
    JSON.stringify({ batch: BATCH, read_date: READ_DATE, inserted: [] }, null, 2) + "\n",
  );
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
      ${IMAGE.url}, ${ROW.title + ", in the living room at Evergreen House"},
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
  const room = await sql`
    SELECT count(*)::int AS n FROM products WHERE room = ${ROW.room} AND is_active`;
  console.log(`read-back: /room/${ROW.room} now carries ${room[0].n} active cards.`);
  console.log("applied. Regenerate the statics (sitemaps, merchant feed, csv) before committing.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
