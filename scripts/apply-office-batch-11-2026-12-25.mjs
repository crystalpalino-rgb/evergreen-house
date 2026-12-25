/**
 * Home Office batch 11, December 25: 23 verified pieces onto the Office page.
 *
 * Brief: /home/team/shared/briefs/office-batch-11-load-2026-12-25-engineer.md
 *
 * Source, a live read of 2026-12-25:
 *   /home/team/shared/curation/office-batch-11/office-read-2026-12-25-part1.json
 *   /home/team/shared/curation/office-batch-11/office-read-2026-12-25-part2.json
 *   (43 rows read; 33 pass, 7 fail, 3 skip. Of the 33 passes, 23 load here and
 *   10 are held for Crystal's call on the colour or price she sent.)
 *
 * Every gate is checked before a single row is written (all-or-nothing guard).
 *
 * Usage:
 *   node scripts/apply-office-batch-11-2026-12-25.mjs --dry-run
 *   node scripts/apply-office-batch-11-2026-12-25.mjs --apply
 *   node scripts/apply-office-batch-11-2026-12-25.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP_DIR = "/home/team/shared/curation/office-batch-11";
const BACKUP = `${BACKUP_DIR}/backup-office-batch-11-2026-12-25.json`;
const READ_FILES = [
  `${BACKUP_DIR}/office-read-2026-12-25-part1.json`,
  `${BACKUP_DIR}/office-read-2026-12-25-part2.json`,
];
const READ_DATE = "2026-12-25";
const BATCH = "office-batch-11-2026-12-25";
const ROOM = "office";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

/**
 * HOLD: 10 passing rows NOT loaded. Crystal's colour or price did not match
 * what she sent. Left here so they can be loaded once she picks the variant.
 *   B0G43RF12R  #5   her colour seagrass; listing colourways are Option 1 / Option 2
 *   B0H4LV5MZH  #14  her $47.99, live $46.99
 *   B0F3DK28DC  #17  her "blush"; listing reads Peach Beige
 *   B0H3KHYPNT  #20  her $67.99, live $69.99
 *   B0CCY1D583  #21  her "cream"; listing reads White
 *   B0BWRRNQPW  #23  her "white"; listing has no White, reads Sage
 *   B0CTZQJ9NZ  #34  her "Gradient (pink)"; listing reads Gradient Orange
 *   B0CZRGK82P  #35  her "tan"; listing reads Khaki
 *   B0919PZYC1  #40  her "beige"; listing reads Off-white
 *   B0BK1NQX1C  #42  her $8.52, live $9.97
 */
const HOLD = [
  "B0G43RF12R",
  "B0H4LV5MZH",
  "B0F3DK28DC",
  "B0H3KHYPNT",
  "B0CCY1D583",
  "B0BWRRNQPW",
  "B0CTZQJ9NZ",
  "B0CZRGK82P",
  "B0919PZYC1",
  "B0BK1NQX1C",
];

/** Readable brand names: the read carries Amazon's brand field as returned. */
const BRAND_MAP = {
  "Brand: Biutcase": "Biutcase",
  "Brand: HEAGEERO": "HEAGEERO",
  "Smartish-PhoneCasesandStuff": "Smartish",
  IntelligentChange: "Intelligent Change",
  DECKLIT: "Decklit",
  STORI: "STORi",
  MG: "M&G",
  ZenFlow: "Zen & Flow",
  LGElectronics: "LG",
  Stylishworkspaceeffortlessorganization: "LEKETREE",
};

/**
 * The 23 loaded rows: clean title as published and the authored card line.
 * Keyed by ASIN so the read stays the one source for numbers.
 */
const COPY = {
  B08KQLKWP6: {
    title: "Smartish Magnetic Cord Holder, Cable Wrangler, Pink",
    hook: "A magnetic clip that holds the charging cable where you drop it, so it never slides behind the desk.",
  },
  B0DT7MJFH3: {
    title: "KIBAGA Modern Desk Accessories Set of 3, Pink Concrete",
    hook: "Three pink concrete desk pieces that corral pens, clips and notes without adding another plastic tray.",
  },
  B0GCFBDRF5: {
    title: "UPAFEXXI Laminated Planner Monthly Tabs, 72 Stickers, Cappuccino",
    hook: "Seventy two laminated monthly tabs in cappuccino that mark the month and hold up to daily flipping.",
  },
  B0GLMQS35L: {
    title: "Biutcase 2027 Vision Board Sticker Book, 20 Sheets",
    hook: "Twenty sheets of vision board stickers for laying out the 2027 board before a single photo gets glued down.",
  },
  B08P59XWJ8: {
    title: "Nokingo Daily Planner Notepad, 8.5 x 11 in, 50 Sheets",
    hook: "A tear off daily planner pad with room for the to do list, the schedule and the appointments on one page.",
  },
  B0993GHV6X: {
    title: "Zonon Gold Slim Ballpoint Pens, 15 Pack",
    hook: "Fifteen slim gold ballpoint pens with black ink, thin enough for a planner loop and smart enough for a desk.",
  },
  B0C7BZC8X3: {
    title: "Nulaxy Dual Folding Phone Stand, Gold",
    hook: "A folding aluminum phone stand in gold that holds a phone upright for a call and folds flat after.",
  },
  "0991846206": {
    title: "The Five Minute Journal, Original Linen",
    hook: "Five minutes in the morning and at night, in an undated linen cover that lives on the nightstand or desk.",
  },
  B0DR8DKV6Y: {
    title: "ZCZN A5 Kraft Notebooks, 5 Pack",
    hook: "Five kraft cover A5 notebooks with 60 lined pages each, for lists, drafts and ideas that arrive mid task.",
  },
  B08C9L9N65: {
    title: "WRITECH Retractable Highlighters, Vintage Colors, 6 Pack",
    hook: "Six retractable highlighters in vintage tones, no caps to lose and a chisel tip for notes and planner blocks.",
  },
  B0F8MHPVPH: {
    title: "FEZIBO Standing Desk, 48 x 24 in, Maple",
    hook: "A 48 by 24 inch maple standing desk that lifts the laptop to standing height and comes back down for a chair.",
  },
  B0F3CV88XN: {
    title: "SEUNKWANG Typewriter Keyboard and Mouse, Green",
    hook: "A wired typewriter keyboard and mouse in green with white backlighting and a soft clack under the fingers.",
  },
  B0BWD5QCN2: {
    title: "Decklit Mechanical Calculator, Pink",
    hook: "A pink desk calculator with big buttons and a 12 digit display that tilts so the numbers read at a glance.",
  },
  B0BB923VLL: {
    title: "STORi SimpleSort Drawer Organizers, 18 Piece",
    hook: "Eighteen clear stackable trays that sort a desk drawer into clips, cords, pens and the small things.",
  },
  B0CWKNH1RK: {
    title: "TSFPapier Lined Journal Notebook, Pink, B5",
    hook: "A pink B5 lined journal with a PU leather cover and 160 pages, sized to fit a tote without weighing it down.",
  },
  B0C8MWRWS3: {
    title: "LEKETREE 5-Tier Paper Tray, White",
    hook: "Five white paper trays stacked on a file holder, so the pile on the desk becomes one tidy vertical stack.",
  },
  B0CVVS23WD: {
    title: "M&G Rotating Desk Organizer, 4 Slot, White",
    hook: "A four slot desk cup that spins all the way around, keeping pens and brushes in reach without taking space.",
  },
  B0F914XMGH: {
    title: "TSFPapier Lined Journal Notebook, Brown, B5",
    hook: "The same B5 lined journal in brown, 160 pages with a PU leather cover, for the desk that leans warm.",
  },
  B0CT47K8B6: {
    title: "Zen & Flow Undated Weekly Planner Desk Pad",
    hook: "An undated weekly desk pad with a to do list and a habit tracker, so the week stays in view at the desk.",
  },
  B0BC9W3HS5: {
    title: "LG StanbyMe 27 Inch Portable Touch Screen",
    hook: "A 27 inch touch screen on a rolling stand, so the screen goes where the room needs it and away after.",
  },
  B0951YXJJ7: {
    title: "HEAGEERO 16 in Picture Light, Gold",
    hook: "A 16 inch gold picture light with a rechargeable battery, lighting a print without an outlet behind it.",
  },
  B0D2WG1728: {
    title: "ZICOTO Undated Daily Planner, Camel",
    hook: "An undated daily planner in camel with an hourly schedule and a spiral spine that lies flat on the desk.",
  },
  B08B51DQCZ: {
    title: "RYVE Affirmation Cards for Women, 52 Cards",
    hook: "Fifty two affirmation cards, one to pull each morning, for a desk drawer that gives something back.",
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
        ${p.title + ", in the home office at Evergreen House"}, ${w}, ${h},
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
  console.log(`read-back: office now has ${room[0].n} active cards.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
