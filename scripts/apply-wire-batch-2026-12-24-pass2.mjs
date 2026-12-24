/**
 * Wire wiring pass 2, December 24: the last 48 pieces of the December 24 batch
 * are products rows on their room pages. Chunks C (25) and D (23) of the card lines.
 *
 * Brief: /home/team/shared/briefs/wire-batch-2-pass2-2026-12-24-engineer.md
 *
 * Sources, all live reads of 2026-12-24:
 *   - /home/team/shared/content/wiring-lines-2026-12-24-c.json (25 card lines)
 *   - /home/team/shared/content/wiring-lines-2026-12-24-d.json (23 card lines)
 *   - /home/team/shared/curation/wiring-batch-2026-12-24b/wiring-batch-2026-12-24b.json
 *
 * Every piece is a room row. No list manifest and no blog post is touched here.
 * Pass 1 (PR #298, f4fc736) wired the room rows from chunks A and B.
 *
 * B0GCZX5KWC publishes the brand name Plusinthebox with the batch clean title
 * ("Checkered Cutting Board Set of 3 with Holder"), per the brief.
 *
 * Usage:
 *   node scripts/apply-wire-batch-2026-12-24-pass2.mjs --dry-run
 *   node scripts/apply-wire-batch-2026-12-24-pass2.mjs --apply
 *   node scripts/apply-wire-batch-2026-12-24-pass2.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/wiring-batch-2026-12-24/backup-wire-batch-2026-12-24-pass2.json";
const READ_DATE = "2026-12-24";
const BATCH = "wire-batch-2026-12-24-pass2";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const LINES_FILES = [
  "/home/team/shared/content/wiring-lines-2026-12-24-c.json",
  "/home/team/shared/content/wiring-lines-2026-12-24-d.json",
];
const BATCH_FILES = [
  "/home/team/shared/curation/wiring-batch-2026-12-24b/wiring-batch-2026-12-24b.json",
];

/** The brief names the brand for this one piece; the batch clean title omits it. */
const TITLE_OVERRIDE = {
  B0GCZX5KWC: "Plusinthebox Checkered Cutting Board Set of 3 with Holder",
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
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
function priceOf(r) {
  if (r.price_usd !== null && r.price_usd !== undefined) return Number(r.price_usd);
  const m = /([\d,]+\.\d{2})/.exec(String(r.price_label ?? ""));
  return m ? Number(m[1].replace(/,/g, "")) : null;
}
function reviewsOf(r) {
  const v = r.review_count;
  if (v === null || v === undefined || v === "") return null;
  return Number(String(v).replace(/,/g, ""));
}

const LINES = {};
for (const f of LINES_FILES) Object.assign(LINES, JSON.parse(readFileSync(f, "utf8")).lines);
const ROWS = {};
for (const f of BATCH_FILES) {
  for (const r of JSON.parse(readFileSync(f, "utf8"))) ROWS[r.asin] = r;
}

/** The pieces whose line file places them on a /room/<slug> page. */
const PIECES = [];
for (const [asin, line] of Object.entries(LINES)) {
  const m = /\/room\/([a-z-]+)/.exec(line.page);
  if (!m) die(`${asin} is not on a room page (${line.page})`);
  const r = ROWS[asin];
  if (!r) die(`${asin} has no read row in the batch JSON`);
  if (r.status !== "fit") die(`${asin} is not a fit row (status ${r.status})`);
  if (r.room !== m[1]) die(`${asin} room disagrees: line ${m[1]}, read ${r.room}`);
  PIECES.push({
    asin,
    room: m[1],
    title: TITLE_OVERRIDE[asin] ?? r.clean_title,
    price: priceOf(r),
    rating: r.star_rating,
    review_count: reviewsOf(r),
    buy_box: Boolean(r.buy_box),
    stock_note: r.stock_note,
    image_url: r.image_url,
    verified: r.verified ?? READ_DATE,
    hook: line.card_hook,
  });
}

async function imageSize(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    },
  });
  check(res.status === 200, `image ${url} returned ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  check(buf.length > 1000, `image ${url} is a ${buf.length} byte placeholder`);
  const meta = await sharp(buf).metadata();
  return [meta.width, meta.height];
}

async function main() {
  if (!DRY && !REVERT && !APPLY) die("pass --dry-run, --apply or --revert");
  console.log(`pieces on room pages: ${PIECES.length}`);

  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
    for (const row of backup.inserted) {
      await sql`DELETE FROM products WHERE id = ${row.id} AND amazon_url ILIKE ${"%" + row.asin + "%"}`;
    }
    console.log(`reverted: removed ${backup.inserted.length} row(s)`);
    return;
  }

  /* Gates, read off the live read of the day. */
  for (const p of PIECES) {
    check(p.title, `${p.asin} has no clean title`);
    check(p.hook, `${p.asin} has no card line`);
    check(p.rating !== null && p.rating >= 4.3, `${p.asin} is under the 4.3 star gate`);
    check(p.buy_box, `${p.asin} has no live buy box`);
    check(p.price !== null && p.price > 0, `${p.asin} has no price`);
    check(p.review_count !== null, `${p.asin} has no review count`);
    check(p.image_url, `${p.asin} has no image`);
    check(!DASHES.test(p.title + p.hook), `${p.asin} carries an em-dash or en-dash`);
    check(p.verified === READ_DATE, `${p.asin} was not read on ${READ_DATE}`);
  }

  const existing = await sql`SELECT id, name, seo_slug, amazon_url, room, is_active FROM products ORDER BY id`;
  const byAsin = (asin) =>
    existing.filter((row) => String(row.amazon_url ?? "").toLowerCase().includes(asin.toLowerCase()));
  const slugTaken = new Map();
  for (const row of existing) {
    const s = (row.seo_slug && String(row.seo_slug).trim()) || slugOf(String(row.name ?? ""));
    slugTaken.set(s, row.id);
  }

  const todo = [];
  for (const p of PIECES) {
    const hit = byAsin(p.asin);
    if (hit.length) {
      console.log(`already a row: ${p.asin} -> id ${hit[0].id} (${hit[0].room}, active=${hit[0].is_active})`);
      continue;
    }
    const slug = slugOf(p.title);
    check(!slugTaken.has(slug), `${slug} already resolves to row ${slugTaken.get(slug)}`);
    slugTaken.set(slug, "new");
    todo.push({ ...p, slug });
  }
  console.log(`new rows: ${todo.length}`);

  const rooms = {};
  for (const p of todo) rooms[p.room] = (rooms[p.room] ?? 0) + 1;
  console.log("by room:", JSON.stringify(rooms));

  if (DRY) {
    for (const p of todo.slice(0, 3)) console.log(JSON.stringify(p, null, 1));
    console.log("dry run: nothing written.");
    return;
  }

  writeFileSync(
    BACKUP,
    JSON.stringify({ batch: BATCH, read_date: READ_DATE, inserted: [] }, null, 2) + "\n",
  );
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));

  for (const p of todo) {
    const [w, h] = await imageSize(p.image_url);
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, rating, review_count,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, availability, price_currency, quality_score,
        is_active, import_batch, data_version
      ) VALUES (
        ${p.title}, ${p.title}, ${p.room}, ${p.room}, ${"decor"}, ${p.price},
        ${p.rating}, ${p.review_count}, ${"https://www.amazon.com/dp/" + p.asin + TAG},
        ${p.image_url}, ${p.title + ", in the " + p.room.replace("-", " ") + " at Evergreen House"},
        ${w}, ${h}, ${p.hook}, ${p.title}, ${p.hook}, ${p.slug},
        ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${9}, ${true}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: p.asin, id: rows[0].id, slug: p.slug, room: p.room, w, h });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, p.asin, p.room, `/product/${p.slug}`, `${w}x${h}`);
  }

  const counts = await sql`
    SELECT room, count(*)::int AS n FROM products WHERE is_active AND import_batch = ${BATCH}
      GROUP BY room ORDER BY room`;
  console.log("read-back by room:", JSON.stringify(counts));
  const total = await sql`SELECT count(*)::int AS n FROM products WHERE is_active`;
  console.log(`read-back: ${total[0].n} active products.`);
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
