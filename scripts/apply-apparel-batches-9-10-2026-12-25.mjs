/**
 * Apparel batches 9 and 10, December 25: 67 verified pieces onto /apparel.
 *
 * Brief: /home/team/shared/briefs/apparel-page-build-2026-12-25-engineer.md
 *
 * Sources, all live reads of 2026-12-25:
 *   - /home/team/shared/curation/apparel-batch-9/wiring-read-2026-12-25-apparel1.csv (28 pass)
 *   - /home/team/shared/curation/apparel-batch-9/wiring-read-2026-12-25-apparel2.csv (25 pass)
 *   - /home/team/shared/curation/apparel-batch-9/wiring-read-2026-12-25-apparel-batch10.csv (14 pass)
 *   - /home/team/shared/content/apparel-card-copy-2026-12-25.json (display_title + card_hook)
 *
 * Rows land the way the 15 active apparel rows already look: product_type
 * 'apparel', is_active true, room 'loungewear' (not a public room, so no new
 * /room page appears). Every gate is checked before a single row is written
 * (all-or-nothing guard).
 *
 * Usage:
 *   node scripts/apply-apparel-batches-9-10-2026-12-25.mjs --dry-run
 *   node scripts/apply-apparel-batches-9-10-2026-12-25.mjs --apply
 *   node scripts/apply-apparel-batches-9-10-2026-12-25.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const BACKUP_DIR = "/home/team/shared/curation/apparel-batch-9";
const BACKUP = `${BACKUP_DIR}/backup-apparel-batches-9-10-2026-12-25.json`;
const READ_DATE = "2026-12-25";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const CSV_DIR = "/home/team/shared/curation/apparel-batch-9";
const COPY_FILE = "/home/team/shared/content/apparel-card-copy-2026-12-25.json";

/** Source CSVs, keyed by the batch name the copy JSON uses. */
const SOURCES = [
  { key: "apparel1", file: "wiring-read-2026-12-25-apparel1.csv", importBatch: "apparel-batch9-2026-12-25" },
  { key: "apparel2", file: "wiring-read-2026-12-25-apparel2.csv", importBatch: "apparel-batch9-2026-12-25" },
  { key: "batch10", file: "wiring-read-2026-12-25-apparel-batch10.csv", importBatch: "apparel-batch10-2026-12-25" },
];

/**
 * Readable brand names. The CSV carries Amazon's brand field as returned by the
 * page ("AmazonEssentials", "Brand: MOVYRA", a stray newline), which reads as
 * one run of capitals on the product page. Each value below is the same brand
 * spelled the way the listing title spells it; nothing is reassigned.
 */
const BRAND_MAP = {
  AmazonEssentials: "Amazon Essentials",
  TrendyQueen: "Trendy Queen",
  CicyBell: "Cicy Bell",
  "Brand: Maohao": "Maohao",
  FryeCo: "FRYE AND CO.",
  LoveeCosee: "Lovee Cosee",
  TAPATA: "Tapata",
  LUCKYSTEP: "LUCKY STEP",
  "Brand: MOVYRA": "MOVYRA",
  LosAngelesBaseball: "47 Brand",
  "Brand: Solyinne": "Solyinne",
  DREAMPAIRS: "DREAM PAIRS",
  "Brand: Ymapinc": "Ymapinc",
  RTPRTPflagship: "RTPRTP",
  MarcJosephNewYork: "Marc Joseph New York",
  FrigotineJewelry: "Frigotine Jewelry",
  TANKANEO: "Tankaneo",
  CONRANKREMIX: "CONRAN KREMIX",
  FocusingonReliableBlazerJackets: "Mina Self",
  Exlura: "EXLURA",
  "Brand: Hedovan": "Hedovan",
};

function die(msg) {
  console.error(`STOP: ${msg}`);
  process.exit(1);
}
function check(ok, msg) {
  if (!ok) die(msg);
}

function slugOf(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

/** Minimal RFC 4180 reader (quoted fields carry commas and newlines here). */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (c !== "\r") cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function num(v) {
  const s = String(v ?? "").replace(/,/g, "").trim();
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const sql = neon(process.env.DATABASE_URL);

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

  /* Copy: 67 entries keyed by batch + source_no + asin. */
  const copy = JSON.parse(readFileSync(COPY_FILE, "utf8"));
  const copyMap = new Map(copy.map((c) => [`${c.batch}|${c.source_no}|${c.asin}`, c]));

  const ROWS = [];
  for (const src of SOURCES) {
    const [head, ...body] = parseCsv(readFileSync(`${CSV_DIR}/${src.file}`, "utf8"));
    const H = Object.fromEntries(head.map((h, i) => [h, i]));
    for (const r of body) {
      if (r.length < 3) continue;
      if (r[H.status] !== "pass") continue;
      const asin = r[H.asin].trim();
      const sourceNo = r[H.source_no].trim();
      const c = copyMap.get(`${src.key}|${sourceNo}|${asin}`);
      check(c, `${asin} has no card copy entry (${src.key} ${sourceNo})`);
      const brand = BRAND_MAP[r[H.brand].trim()] ?? r[H.brand].replace(/\s+/g, " ").trim();
      const price = num(r[H.price_usd]);
      const listPrice = num(r[H.list_price]);
      ROWS.push({
        asin,
        source: `${src.key} ${sourceNo}`,
        importBatch: src.importBatch,
        name: String(c.display_title).trim(),
        display_title: String(c.display_title).trim(),
        card_hook: String(c.card_hook).trim(),
        listing_title: r[H.listing_title].replace(/\s+/g, " ").trim(),
        brand,
        rating: num(r[H.star_rating]),
        review_count: num(r[H.review_count]),
        price,
        price_original: listPrice !== null && price !== null && listPrice > price ? listPrice : null,
        buy_box: r[H.buy_box].trim(),
        image_url: r[H.image_url].trim(),
        verified: r[H.verified].trim(),
      });
    }
  }
  console.log(`pass rows: ${ROWS.length}`);
  check(ROWS.length === 67, `expected 67 pass rows, found ${ROWS.length}`);

  /* Gates, read off the live read of the day. */
  for (const p of ROWS) {
    check(p.name, `${p.asin} has no clean title`);
    check(p.card_hook, `${p.asin} has no card line`);
    check(p.rating >= 4.3, `${p.asin} is under the 4.3 star gate (${p.rating})`);
    check(p.buy_box === "True", `${p.asin} has no live buy box`);
    check(p.price !== null && p.price > 0, `${p.asin} has no price`);
    check(p.review_count !== null && p.review_count > 0, `${p.asin} has no review count`);
    check(p.image_url, `${p.asin} has no image`);
    check(p.brand, `${p.asin} has no brand`);
    check(!DASHES.test(p.name + p.card_hook + p.listing_title + p.brand), `${p.asin} carries an em-dash or en-dash`);
    check(p.verified === READ_DATE, `${p.asin} was not read on ${READ_DATE}`);
  }

  const existing = await sql`SELECT id, name, seo_slug, amazon_url, room, is_active, product_type FROM products ORDER BY id`;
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
    const slug = slugOf(p.name);
    check(slug, `${p.asin} produced an empty slug`);
    check(!slugTaken.has(slug), `${slug} already resolves to row ${slugTaken.get(slug)}`);
    slugTaken.set(slug, "new");
    todo.push({ ...p, slug });
  }
  console.log(`new rows: ${todo.length}`);

  if (DRY) {
    for (const p of todo) {
      console.log(p.asin, p.source, p.rating, p.review_count, p.price, p.price_original ?? "-", p.brand, `/product/${p.slug}`);
    }
    console.log("dry run: nothing written.");
    return;
  }

  mkdirSync(BACKUP_DIR, { recursive: true });
  writeFileSync(BACKUP, JSON.stringify({ batch: "apparel-batches-9-10", read_date: READ_DATE, inserted: [] }, null, 2) + "\n");
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));

  for (const p of todo) {
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, product_type, price, price_original, price_currency,
        rating, review_count, brand, availability,
        amazon_url, image_url, image_alt,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, quality_score, is_active, import_batch, data_version
      ) VALUES (
        ${p.name}, ${p.listing_title}, ${"loungewear"}, ${"apparel"}, ${p.price}, ${p.price_original}, ${"USD"},
        ${p.rating}, ${p.review_count}, ${p.brand}, ${"in_stock"},
        ${"https://www.amazon.com/dp/" + p.asin + TAG}, ${p.image_url}, ${p.brand + " " + p.name},
        ${p.card_hook}, ${p.display_title}, ${p.card_hook}, ${p.slug},
        ${READ_DATE}, ${0}, ${true}, ${p.importBatch}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: p.asin, id: rows[0].id, slug: p.slug, source: p.source });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, p.asin, `/product/${p.slug}`);
  }

  const counts = await sql`
    SELECT import_batch, count(*)::int AS n FROM products WHERE is_active AND product_type = 'apparel'
      GROUP BY import_batch ORDER BY import_batch`;
  console.log("read-back apparel by batch:", JSON.stringify(counts));
  const total = await sql`SELECT count(*)::int AS n FROM products WHERE is_active AND product_type = 'apparel'`;
  console.log(`read-back: ${total[0].n} active apparel products.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
