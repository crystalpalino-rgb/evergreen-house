/**
 * Kitchen batch 12, December 25: 23 verified pieces onto the Kitchen page.
 *
 * Brief: /home/team/shared/briefs/kitchen-batch-12-load-2026-12-25-engineer.md
 *
 * Source, a live read of 2026-12-25:
 *   /home/team/shared/curation/kitchen-batch-12/kitchen-read-2026-12-25-part1.json
 *   /home/team/shared/curation/kitchen-batch-12/kitchen-read-2026-12-25-part2.json
 *   (34 rows read; 27 pass, 7 fail. Of the 27 passes, 23 load here and 4 are
 *   held for Crystal's call on the colour or price she sent.)
 *
 * Six of the 23 loaded pieces are the serving pieces Crystal wants on the
 * Dining Room page too. They stay ONE products row each (room = kitchen); the
 * Dining Room cards come from src/data/room-cross-list.json, which the Dining
 * Room loader reads. That cross-list is the named exception to the one-room
 * rule (Crystal, 2026-12-25).
 *
 * Every gate is checked before a single row is written (all-or-nothing guard).
 *
 * Usage:
 *   node scripts/apply-kitchen-batch-12-2026-12-25.mjs --dry-run
 *   node scripts/apply-kitchen-batch-12-2026-12-25.mjs --apply
 *   node scripts/apply-kitchen-batch-12-2026-12-25.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP_DIR = "/home/team/shared/curation/kitchen-batch-12";
const BACKUP = `${BACKUP_DIR}/backup-kitchen-batch-12-2026-12-25.json`;
const CROSS_LIST = new URL("../src/data/room-cross-list.json", import.meta.url).pathname;
const READ_FILES = [
  `${BACKUP_DIR}/kitchen-read-2026-12-25-part1.json`,
  `${BACKUP_DIR}/kitchen-read-2026-12-25-part2.json`,
];
const READ_DATE = "2026-12-25";
const BATCH = "kitchen-batch-12-2026-12-25";
const ROOM = "kitchen";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

/**
 * HOLD: 4 passing rows NOT loaded. Crystal's colour or price did not match
 * what she sent. Left here so they can be loaded once she picks the variant.
 *   B0GCD7W45X  #5   her colour bronze; listing colourways are Black, Gold, Silver
 *   B0G49BRCL1  #23  her "checker"; listing reads White & Oceanic, and her
 *                    $29.85 was the list price, live $20.85. One of the seven
 *                    serving pieces she wants on Dining Room: it joins the
 *                    cross-list when she picks its variant.
 *   B0DRCQMPTC  #28  her $219.99, live $199.99
 *   B0DQGNWCNC  #31  her "white handles"; the listing carries no colour variant,
 *                    reads the gold-handled CAROTE 6-knife set
 */
const HOLD = ["B0GCD7W45X", "B0G49BRCL1", "B0DRCQMPTC", "B0DQGNWCNC"];

/** Readable brand names: the read carries Amazon's brand field as returned. */
const BRAND_MAP = {
  "Brand: Leinuosen": "Leinuosen",
  ChefPreserve: "Chef Preserve",
  OurPlace: "Our Place",
  AshHarbor: "Ash Harbor",
  CountryKitchen: "Country Kitchen",
  "Brand: Blooming Paradise": "Blooming Paradise",
  PampaBay: "Pampa Bay",
  GaHOMEFAVORInc: "G.a HOMEFAVOR",
  CookwithColor: "COOK WITH COLOR",
  "LEAVES+AND+TREES+Y": "LEAVES AND TREES Y",
};

/**
 * The 23 loaded rows: clean title as published and the authored card line.
 * Keyed by ASIN so the read stays the one source for numbers.
 */
const COPY = {
  B0H1C8QKG8: {
    title: "Leinuosen 2 Tier Bamboo Spice Rack, Paper Towel Holder",
    hook: "A two tier bamboo rack that holds the spice jars on one shelf and the paper towels on the other.",
  },
  B0FRSCYL28: {
    title: "Redbaker Reusable Paper Towels, Flowers, 50 Pcs",
    hook: "Fifty reusable paper towels in a soft floral print, for the spills that used to take a whole roll.",
  },
  B0FR4MMC2F: {
    title: "WARMSIMPLE 2 Pack Glass Pitcher with Lid, 68 oz",
    hook: "Two glass pitchers with lids, 68 ounces each, for the iced tea that goes from fridge to table.",
  },
  B0D3ZBFMW6: {
    title: "Chef Preserve Compact Vacuum Sealer, 30 Bags",
    hook: "A compact vacuum sealer that pulls the air out and keeps the leftovers and freezer portions tight.",
  },
  B0CV5R2Z7F: {
    title: "Our Place Bakeware Set, 5-Piece, Sage",
    hook: "A five piece bakeware set in sage that goes from the oven to the table without a second dish.",
  },
  B0GT1S96D4: {
    title: "Ninja SLUSHi XL Smart Frozen Drink Maker, Green",
    hook: "A frozen drink maker that turns ice and juice into slushies at the counter, in a green that earns its space.",
  },
  B0H27F6QKP: {
    title: "Ninja Crispi DualZone Glass Air Fryer, Bone",
    hook: "A glass air fryer with two zones, so the fries and the chicken finish at the same time in a bone finish.",
  },
  B0HFT4P1GG: {
    title: "Ninja PREPi 5-in-1 Prep & Store System, Black",
    hook: "A prep station that chops, slices and stores in the same container, so dinner cleanup is one less pile.",
  },
  B0BN167YLZ: {
    title: "Ash Harbor Ice Stamp Tray, 8 Patterns",
    hook: "An ice tray that stamps eight patterns into the cubes, for the whiskey glass that deserves a moment.",
  },
  B0GN3B6B51: {
    title: "Ninja BlendBOSS Personal Blender, 26 oz Tumbler",
    hook: "A personal blender in pink peppercorn that blends in the cup you carry out the door, lid on.",
  },
  B0796N2GN4: {
    title: "NexTrend Garlic Twister 4th Gen, Clear",
    hook: "A clear garlic twister that minces cloves in a few twists and rinses clean without the sticky fingers.",
  },
  B07BB6HWT6: {
    title: "UMAID Himalayan Salt Block Cooking Plate, 12x8x1.5",
    hook: "A pink salt block for searing, chilling and serving, with a steel tray to carry it to the table.",
  },
  B0D9W58553: {
    title: "Country Kitchen Stackable Bakeware Set, Cream, 13 Pcs",
    hook: "Thirteen cream pieces that stack into one neat column in the cabinet, for the baking that comes in waves.",
  },
  B0GYQTWF3H: {
    title: "FancyPlus Nandina Berry Stems, 35 in, 3 Pcs",
    hook: "Three burgundy nandina stems, 35 inches tall, for the vase that needs height through the winter.",
  },
  B08SLZ8WLZ: {
    title: "Blooming Paradise 20 in Brown Silk Hydrangea, 2 Bouquets",
    hook: "Two bouquets of brown silk hydrangea, twenty inches tall, for a centerpiece that never drops a petal.",
  },
  B0H8T68F6J: {
    title: "SiliFine 6 Pcs Wine Appetizer Plates, Rectangle Wave",
    hook: "Six wine appetizer plates with a wave edge, for the cheese and olives that come out before dinner.",
  },
  B08YKBNN2V: {
    title: "Pampa Bay Thin & Simple Round Chip and Dip",
    hook: "A round chip and dip server, thin and simple, that holds the chips and the dip in one piece on the table.",
  },
  B0BVBGLLTG: {
    title: "G.a HOMEFAVOR 3-Tier Acacia Wood Fruit Basket",
    hook: "A three tier acacia wood fruit basket that lifts the fruit off the counter and keeps it in view.",
  },
  B0FPCTVSXV: {
    title: "COOK WITH COLOR Glass Olive Oil Dispenser, 2 Pack",
    hook: "Two fluted blue glass dispensers for the olive oil and the vinegar, out on the counter where you reach.",
  },
  B08F4TFFK4: {
    title: "LEAVES AND TREES Y Glass Jars, 93 fl oz, Set of 2",
    hook: "Two large glass jars, 93 ounces each, for the flour, the oats and the pasta that lived in bags.",
  },
  B0B39JNFQ7: {
    title: "BIDFUL Magnetic Measuring Spoons, Gold, 8 Piece",
    hook: "Eight gold measuring spoons that snap together and stick to the fridge or the side of the stove.",
  },
  B091MH8S1H: {
    title: "Muchtolove Measuring Cups and Spoons Set of 8, Gold",
    hook: "Eight gold cups and spoons with wooden handles, hung on a hook where the baking starts.",
  },
  B0CC82BG32: {
    title: "LifHap Ice Cream Scoop, 7 in, Gold",
    hook: "A gold ice cream scoop with a nonstick bowl that releases the scoop clean, straight from the carton.",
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

const READ = READ_FILES.flatMap((f) => JSON.parse(readFileSync(f, "utf8")));
const ROWS = [];
for (const r of READ) {
  const asin = String(r.asin || "").trim();
  if (HOLD.includes(asin)) continue;
  if (r.status !== "pass") continue;
  const c = COPY[asin];
  check(c, `${asin} is a pass row with no title and card line entry`);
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
console.log(`pass rows loaded: ${ROWS.length}`);
check(ROWS.length === 23, `expected 23 pass rows to load, found ${ROWS.length}`);
check(Object.keys(COPY).length === 23, "COPY must hold exactly 23 entries");
for (const asin of Object.keys(COPY)) {
  check(ROWS.some((r) => r.asin === asin), `${asin} is in COPY but not among the loaded pass rows`);
}
for (const asin of HOLD) {
  check(!ROWS.some((r) => r.asin === asin), `${asin} is held but landed in the loaded rows`);
}

/* The Dining Room cross-list names ASINs only, and every one of them must be
   a row this script loads, so the map can never point at a piece with no card. */
const CROSS = JSON.parse(readFileSync(CROSS_LIST, "utf8"));
const CROSS_DINING = CROSS["dining-room"] ?? [];
console.log(`dining-room cross-list: ${CROSS_DINING.length} piece(s)`);
for (const asin of CROSS_DINING) {
  check(
    ROWS.some((r) => r.asin === asin),
    `${asin} is on the dining-room cross-list but is not among the loaded rows`,
  );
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

  /* Image check before any write: every image must load and clear the placeholder. */
  const sizes = new Map();
  for (const p of todo) {
    const [w, h] = await imageSize(p.image_url);
    check(w > 0 && h > 0, `${p.asin} image has no dimensions`);
    sizes.set(p.asin, [w, h]);
  }
  console.log(`images checked: ${sizes.size}`);

  mkdirSync(BACKUP_DIR, { recursive: true });
  writeFileSync(BACKUP, JSON.stringify({ batch: BATCH, read_date: READ_DATE, inserted: [] }, null, 2) + "\n");
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));

  for (const p of todo) {
    const [w, h] = sizes.get(p.asin);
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
        ${p.title + ", in the kitchen at Evergreen House"}, ${w}, ${h},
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
  console.log(`read-back: kitchen now has ${room[0].n} active cards.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
