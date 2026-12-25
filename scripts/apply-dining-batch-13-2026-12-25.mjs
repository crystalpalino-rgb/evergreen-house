/**
 * Dining batch 13, December 25: ten verified pieces onto the Dining Room page.
 *
 * Brief: /home/team/shared/briefs/dining-batch-13-load-2026-12-25-engineer.md
 *
 * Source, a live read of 2026-12-25:
 *   /home/team/shared/curation/dining-batch-13/dining13-read-2026-12-25.json
 *   (11 rows, 10 pass; item 7 Kate and Laurel Cluso is a skip with no ASIN and
 *   is not loaded)
 *
 * Titles and card lines are decided from the read: item 5 reads as the barrel
 * alone (the listing mentions no scoop), item 9 carries the size read, item 11
 * reads Grey (there is no cream colourway for the 3-piece set), and item 3
 * never mentions the seller.
 *
 * Every gate is checked before a single row is written (all-or-nothing guard).
 *
 * Usage:
 *   node scripts/apply-dining-batch-13-2026-12-25.mjs --dry-run
 *   node scripts/apply-dining-batch-13-2026-12-25.mjs --apply
 *   node scripts/apply-dining-batch-13-2026-12-25.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP_DIR = "/home/team/shared/curation/dining-batch-13";
const BACKUP = `${BACKUP_DIR}/backup-dining-batch-13-2026-12-25.json`;
const READ_FILE = `${BACKUP_DIR}/dining13-read-2026-12-25.json`;
const READ_DATE = "2026-12-25";
const BATCH = "dining-batch-13-2026-12-25";
const ROOM = "dining-room";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

/** Readable brand names: the read carries Amazon's brand field as returned. */
const BRAND_MAP = {
  "Brand: Soxylax": "Soxylax",
  "Brand: Tiangrid": "Tiangrid",
  SolinoHome: "Solino Home",
  MarthaStewart: "Martha Stewart",
};

/**
 * The ten passing rows: clean title as published and the authored card line.
 * Keyed by ASIN so the read stays the one source for numbers.
 */
const COPY = {
  B0GT4NBWYR: {
    title: "AstrivixDD Ribbed Plastic Martini Glasses, Set of 12",
    hook: "Twelve ribbed plastic martini glasses for a party bar, so the cocktails pour and the washing up stays small.",
  },
  B0D3C9BK3X: {
    title: "FZMEHL Wood Wine Glass Charcuterie Toppers, Set of 6",
    hook: "Six wood toppers that rest on a wine glass rim and turn it into a small plate for appetizers.",
  },
  B0DJKPHVZT: {
    title: "Cyrelwing Brown Hand Blown Wine Glasses, Set of 6",
    hook: "Six hand blown brown wine glasses, 18 ounces each, that bring a warm, earthy tone to the fall table.",
  },
  B0H6W2HD7B: {
    title: "RimCereal Book Coasters with Mini Bookshelf, Set of 8",
    hook: "A set of eight book coasters with a mini wooden bookshelf holder that keeps them together between dinners.",
  },
  B0GM1KGDWX: {
    title: "Soxylax Stainless Steel Champagne Barrel, 15.7 Inch",
    hook: "A 15.7 inch stainless steel champagne barrel that holds ten bottles on ice and lifts off its base to serve.",
  },
  B0CS51KDQP: {
    title: "Oojami Ribbed Gold Rim Plastic Wine Glasses, 40 Pack",
    hook: "Forty ribbed plastic wine glasses with a gold rim, 12 ounces each, for a toast without borrowing glassware.",
  },
  B0H8X2ZMHB: {
    title: "JOVGANK Glass Drink Dispensers, 1.3 Gallon, Set of 2",
    hook: "Two 1.3 gallon glass drink dispensers for a party drink station, one for lemonade and one for punch.",
  },
  B078GJDRFY: {
    title: "Solino Home 100% Linen Natural Tablecloth, 60 x 108 in",
    hook: "A 100 percent linen tablecloth in natural, 60 by 108 inches, for a rectangular table with quiet texture.",
  },
  B0G39VJLTN: {
    title: "Tiangrid Round Rattan Placemats, Set of 6, 15 Inch",
    hook: "Six round rattan placemats, 15 inches across, that layer a woven brown texture under every plate.",
  },
  B0BS8L67M4: {
    title: "Martha Stewart Oven to Table Stoneware Bakeware, 3-Piece (Grey)",
    hook: "A three piece stoneware baking set in grey, sized 9, 11 and 13 inches, from the oven straight to the table.",
  },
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
function num(v) {
  const s = String(v ?? "").replace(/,/g, "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const READ = JSON.parse(readFileSync(READ_FILE, "utf8"));
const ROWS = [];
for (const r of READ) {
  if (r.status !== "pass") continue;
  const asin = String(r.asin || "").trim();
  const c = COPY[asin];
  check(c, `${asin} has no title and card line entry`);
  const price = num(r.price_usd);
  const listPrice = num(r.list_price);
  const brand = BRAND_MAP[String(r.brand || "").trim()] ?? String(r.brand || "").replace(/^Brand:\s*/, "").trim();
  ROWS.push({
    asin,
    title: c.title,
    hook: c.hook,
    /* The listing title is the Amazon original, kept in full_name; dashes are
       swept to plain hyphens the way the site's dash sweep swept every row. */
    listing_title: String(r.listing_title || "")
      .replace(/[\u2013\u2014]/g, "-")
      .replace(/\s+/g, " ")
      .trim(),
    brand,
    rating: num(r.star_rating),
    review_count: num(r.review_count),
    price,
    price_original: listPrice !== null && price !== null && listPrice > price ? listPrice : null,
    buy_box: r.buy_box === true || String(r.buy_box).trim().toLowerCase() === "true",
    image_url: String(r.image_url || "").trim(),
    verified: String(r.verified || "").trim(),
    source_no: r.source_no,
  });
}
console.log(`pass rows: ${ROWS.length}`);
check(ROWS.length === 10, `expected 10 pass rows, found ${ROWS.length}`);
check(Object.keys(COPY).length === 10, "COPY must hold exactly 10 entries");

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
    check(p.hook.length >= 60 && p.hook.length <= 110, `${p.asin} card line is ${p.hook.length} chars (60 to 110)`);
    check(p.rating >= 4.3, `${p.asin} is under the 4.3 star gate (${p.rating})`);
    check(p.buy_box, `${p.asin} has no live buy box`);
    check(p.price !== null && p.price > 0, `${p.asin} has no price`);
    check(p.review_count !== null && p.review_count > 0, `${p.asin} has no review count`);
    check(p.image_url, `${p.asin} has no image`);
    check(p.brand, `${p.asin} has no brand`);
    check(!DASHES.test(p.title + p.hook + p.listing_title + p.brand), `${p.asin} carries an em-dash or en-dash`);
    check(p.verified === READ_DATE, `${p.asin} was not read on ${READ_DATE}`);
  }

  const existing = await sql`SELECT id, name, seo_slug, amazon_url, room, is_active FROM products ORDER BY id`;
  const byAsin = (asin) =>
    existing.filter((row) => String(row.amazon_url ?? "").toLowerCase().includes(asin.toLowerCase()));
  const slugTaken = new Map();
  for (const row of existing) {
    const s = (row.seo_slug && String(row.seo_slug).trim()) || slugOf(String(row.name ?? ""));
    if (s) slugTaken.set(s, row.id);
  }

  const todo = [];
  for (const p of ROWS) {
    const hit = byAsin(p.asin);
    if (hit.length) {
      console.log(`already a row: ${p.asin} -> id ${hit[0].id} (${hit[0].room}, active=${hit[0].is_active}), skipped`);
      continue;
    }
    const slug = slugOf(p.title);
    check(slug, `${p.asin} produced an empty slug`);
    check(!slugTaken.has(slug), `${slug} already resolves to row ${slugTaken.get(slug)}`);
    slugTaken.set(slug, "new");
    todo.push({ ...p, slug });
  }
  console.log(`new rows: ${todo.length}`);

  if (DRY) {
    for (const p of todo) {
      console.log(
        p.asin,
        `#${p.source_no}`,
        p.rating,
        p.review_count,
        p.price,
        p.price_original ?? "-",
        p.brand,
        `hook ${p.hook.length}ch`,
        `/product/${p.slug}`,
      );
    }
    console.log("dry run: nothing written.");
    return;
  }

  mkdirSync(BACKUP_DIR, { recursive: true });
  writeFileSync(BACKUP, JSON.stringify({ batch: BATCH, read_date: READ_DATE, inserted: [] }, null, 2) + "\n");
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));

  for (const p of todo) {
    const [w, h] = await imageSize(p.image_url);
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, price_original, price_currency,
        rating, review_count, brand, availability,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, quality_score, is_active, import_batch, data_version
      ) VALUES (
        ${p.title}, ${p.listing_title}, ${ROOM}, ${ROOM}, ${"decor"}, ${p.price}, ${p.price_original}, ${"USD"},
        ${p.rating}, ${p.review_count}, ${p.brand}, ${"in_stock"},
        ${"https://www.amazon.com/dp/" + p.asin + TAG}, ${p.image_url},
        ${p.title + ", in the dining room at Evergreen House"}, ${w}, ${h},
        ${p.hook}, ${p.title}, ${p.hook}, ${p.slug},
        ${READ_DATE}, ${9}, ${true}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: p.asin, id: rows[0].id, slug: p.slug, source_no: p.source_no });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, p.asin, `/product/${p.slug}`, `${w}x${h}`);
  }

  const counts = await sql`
    SELECT count(*)::int AS n FROM products WHERE is_active AND import_batch = ${BATCH}`;
  console.log(`read-back: ${counts[0].n} active rows from ${BATCH}.`);
  const room = await sql`
    SELECT count(*)::int AS n FROM products WHERE is_active AND room = ${ROOM}`;
  console.log(`read-back: dining-room now has ${room[0].n} active cards.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
