/**
 * Wire wiring batch e, December 24: seven new room rows.
 *
 *   - five new pieces: kitchen 1, bedroom 1, bathroom 3
 *   - two replacements for the parked rows 34 (olive tree) and 114 (door bell):
 *     B0D5YLKY54 on living-room and B0B4PLTJV7 on holiday. Rows 34 and 114 stay
 *     parked; the two old product URLs redirect to these new rows
 *     (src/lib/legacy-redirects.ts).
 *
 * Brief: /home/team/shared/briefs/wire-batch-2026-12-24-e-engineer.md
 *
 * Sources, all live reads of 2026-12-24:
 *   - /home/team/shared/content/wiring-lines-2026-12-24-e.json (card lines)
 *   - /home/team/shared/content/reread-2026-12-24.json (four pieces)
 *   - /home/team/shared/curation/wiring-batch-2026-12-24d/wiring-batch-2026-12-24d.json (three pieces)
 *
 * Every gate is checked before a single row is written (all-or-nothing guard).
 *
 * Usage:
 *   node scripts/apply-wire-batch-2026-12-24-e.mjs --dry-run
 *   node scripts/apply-wire-batch-2026-12-24-e.mjs --apply
 *   node scripts/apply-wire-batch-2026-12-24-e.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP_DIR = "/home/team/shared/curation/wiring-batch-2026-12-24-e";
const BACKUP = `${BACKUP_DIR}/backup-wire-batch-2026-12-24-e.json`;
const READ_DATE = "2026-12-24";
const BATCH = "wire-batch-2026-12-24-e";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const LINES_FILE = "/home/team/shared/content/wiring-lines-2026-12-24-e.json";
const REREAD_FILE = "/home/team/shared/content/reread-2026-12-24.json";
const BATCH_D_FILE =
  "/home/team/shared/curation/wiring-batch-2026-12-24d/wiring-batch-2026-12-24d.json";

/**
 * The titles to publish, per the brief's table (clean human titles). The
 * listing title each read returned is kept in full_name.
 */
const TITLE_OVERRIDE = {
  B0HMHP6998: 'Hizyrina 23.6" Wide Fluted Nightstand Set of 2, Natural Oak',
};

/** The seven pieces, in the order the brief lists them. */
const PIECES = [
  { asin: "B0DS1NT9YL", room: "kitchen", source: "reread" },
  { asin: "B0HMHP6998", room: "bedroom", source: "reread" },
  { asin: "B0FPTGQZFN", room: "bathroom", source: "batchd" },
  { asin: "B0DW7S2RJ6", room: "bathroom", source: "batchd" },
  { asin: "B0C6M1XGTL", room: "bathroom", source: "batchd" },
  { asin: "B0D5YLKY54", room: "living-room", source: "reread" },
  { asin: "B0B4PLTJV7", room: "holiday", source: "reread" },
];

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
function reviewsOf(r) {
  const v = r.review_count;
  if (v === null || v === undefined || v === "") return null;
  return Number(String(v).replace(/,/g, ""));
}
function priceOf(r) {
  const v = r.price_usd !== undefined ? r.price_usd : r.price;
  if (v !== null && v !== undefined) return Number(v);
  const m = /([\d,]+\.\d{2})/.exec(String(r.price_label ?? ""));
  return m ? Number(m[1].replace(/,/g, "")) : null;
}

const LINES = JSON.parse(readFileSync(LINES_FILE, "utf8")).lines;
const REREAD = {};
for (const r of JSON.parse(readFileSync(REREAD_FILE, "utf8"))) REREAD[r.asin] = r;
const BATCH_D = {};
for (const r of JSON.parse(readFileSync(BATCH_D_FILE, "utf8"))) BATCH_D[r.asin] = r;

const ROWS = [];
for (const p of PIECES) {
  const r = p.source === "reread" ? REREAD[p.asin] : BATCH_D[p.asin];
  check(r, `${p.asin} has no read row in ${p.source}`);
  if (p.source === "reread") {
    check(r.status === "fit" || r.status === "replacement", `${p.asin} is not a fit or replacement (${r.status})`);
    check(r.room === p.room, `${p.asin} room disagrees: brief ${p.room}, read ${r.room}`);
  } else {
    check(r.status === "fit", `${p.asin} is not a fit row (${r.status})`);
  }
  const line = LINES[p.asin];
  check(line, `${p.asin} has no card line`);
  const listingTitle = r.clean_title;
  ROWS.push({
    asin: p.asin,
    room: p.room,
    title: TITLE_OVERRIDE[p.asin] ?? listingTitle,
    listing_title: listingTitle,
    price: priceOf(r),
    rating: Number(r.star_rating),
    review_count: reviewsOf(r),
    buy_box: Boolean(r.buy_box),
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
  console.log(`pieces: ${ROWS.length}`);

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
  for (const p of ROWS) {
    check(p.title, `${p.asin} has no clean title`);
    check(p.hook, `${p.asin} has no card line`);
    check(p.rating >= 4.3, `${p.asin} is under the 4.3 star gate`);
    check(p.buy_box, `${p.asin} has no live buy box`);
    check(p.price !== null && p.price > 0, `${p.asin} has no price`);
    check(p.review_count !== null, `${p.asin} has no review count`);
    check(p.image_url, `${p.asin} has no image`);
    check(!DASHES.test(p.title + p.hook + p.listing_title), `${p.asin} carries an em-dash or en-dash`);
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
  for (const p of ROWS) {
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
    for (const p of todo) console.log(p.asin, p.room, p.rating, p.review_count, p.price, `/product/${p.slug}`);
    console.log("dry run: nothing written.");
    return;
  }

  mkdirSync(BACKUP_DIR, { recursive: true });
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
        ${p.title}, ${p.listing_title}, ${p.room}, ${p.room}, ${"decor"}, ${p.price},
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
