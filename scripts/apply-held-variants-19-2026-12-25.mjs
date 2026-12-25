/**
 * Held variant rows, December 25: the 19 rows held from Home Office batch 11,
 * Kitchen batch 12 and Teen batch 14, loaded at the live listing variant and
 * the live price read today (owner call, 2026-12-25).
 *
 * Brief: /home/team/shared/briefs/held-variants-load-2026-12-25-engineer.md
 *
 * Live read of 2026-12-25 (19 ASINs, one mobile listing page each):
 *   /home/team/shared/curation/held-variants-19/read-2026-12-25.json
 *   raw pages beside it in raw/, parser in read.py.
 *
 * 14 rows become products rows (10 office, 4 kitchen). The 5 teen rows join
 * src/data/teen-rooms/list-manifest.json and card-copy.json, the way the other
 * 25 teen batch 14 pieces were loaded, and their image sizes join the teen
 * imageSize map in src/lib/list-products.ts.
 *
 * Kitchen #23 EarthenTones marble coasters also goes on the Dining Room page
 * through src/data/room-cross-list.json (named exception, decision 164).
 *
 * Every gate is checked before a single row or file is written
 * (all-or-nothing guard).
 *
 * Usage:
 *   node scripts/apply-held-variants-19-2026-12-25.mjs --dry-run
 *   node scripts/apply-held-variants-19-2026-12-25.mjs --apply
 *   node scripts/apply-held-variants-19-2026-12-25.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP_DIR = "/home/team/shared/curation/held-variants-19";
const BACKUP = `${BACKUP_DIR}/backup-held-variants-19-2026-12-25.json`;
const READ_FILE = `${BACKUP_DIR}/read-2026-12-25.json`;
const READ_DATE = "2026-12-25";
const BATCH = "held-variants-19-2026-12-25";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;
const ROOT = new URL("..", import.meta.url).pathname;
const FILES = {
  cross: ROOT + "src/data/room-cross-list.json",
  manifest: ROOT + "src/data/teen-rooms/list-manifest.json",
  cardCopy: ROOT + "src/data/teen-rooms/card-copy.json",
  listProducts: ROOT + "src/lib/list-products.ts",
  buckets: ROOT + "src/lib/room-buckets.ts",
};

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

/** Readable brand names: the read carries Amazon's brand field as returned. */
const BRAND_MAP = {
  Blu_Monaco: "BLU MONACO",
  "NIIMBOT\u00ae": "NIIMBOT",
  Earthentones: "EarthenTones",
};

/**
 * The 14 rows that become products rows: clean title, authored card line and
 * the room they sit in. Keyed by ASIN so the read stays the source for numbers.
 */
const DB_COPY = {
  /* Home Office batch 11, held rows. */
  B0G43RF12R: {
    room: "office",
    title: "TIITEAUS Hanging File Desk Organizer",
    hook: "A hanging file box with a handle that keeps letter size folders upright on a desk or a shelf, out in the open.",
  },
  B0H4LV5MZH: {
    room: "office",
    title: "Eaasty Leather Refillable Travel Journal, Light Brown, A5",
    hook: "A refillable leather travel journal in light brown, A5, with a cover that softens the more trips it takes.",
  },
  B0F3DK28DC: {
    room: "office",
    title: "BLU MONACO Padfolio, Peach Beige",
    hook: "A peach beige padfolio with a magnetic closure and a letter size pad slot, for interviews and meetings.",
  },
  B0H3KHYPNT: {
    room: "office",
    title: "SEUNKWANG Typewriter Keyboard and Mouse, Pink",
    hook: "A wired typewriter keyboard and mouse in pink with white backlighting and a soft clack under the fingers.",
  },
  B0CCY1D583: {
    room: "office",
    title: "NIIMBOT B21 Label Maker, White",
    hook: "A white label maker that prints inkless labels from a phone, for pantry jars, school folders and file tabs.",
  },
  B0BWRRNQPW: {
    room: "office",
    title: "Comfyable Puffy Laptop Sleeve, Sage",
    hook: "A quilted puffer sleeve in sage that cushions a 13 or 14 inch laptop and slips into a tote without the bulk.",
  },
  B0CTZQJ9NZ: {
    room: "office",
    title: "Lincia Landscape Legal Pads, Gradient Orange",
    hook: "Six landscape legal pads in a warm gradient, wide enough for a whole week of lists across one page.",
  },
  B0CZRGK82P: {
    room: "office",
    title: "TSFPapier Lined Journal Notebook, Khaki, B5",
    hook: "A khaki B5 lined journal with a PU leather cover and 160 pages, sized to fit a tote without weighing it down.",
  },
  B0919PZYC1: {
    room: "office",
    title: "Wolaile Leather Desk Pad, 36 x 17 in, Off-White",
    hook: "A 36 by 17 inch desk pad in off-white leather that gives a keyboard and mouse one clean, wipeable surface.",
  },
  B0BK1NQX1C: {
    room: "office",
    title: "BAYTORY 700 Sheets Transparent Sticky Notes",
    hook: "Seven hundred clear sticky notes that sit on a page without hiding the words under them, for marking a book.",
  },
  /* Kitchen batch 12, held rows. */
  B0GCD7W45X: {
    room: "kitchen",
    title: "Ultrean Paper Towel Holder with Spray Bottle, Gold",
    hook: "A gold paper towel holder with a spray bottle built into the base, so the counter keeps one piece of hardware.",
  },
  B0G49BRCL1: {
    room: "kitchen",
    title: "EarthenTones Marble Coasters, Set of 4, 4 in",
    hook: "Four marble coasters in white and oceanic stone, four inches across, each one cut a little differently.",
  },
  B0DRCQMPTC: {
    room: "kitchen",
    title: "JassmiPkwy 51.2 in Rolling Kitchen Island, Black",
    hook: "A 51 inch rolling island in black with a drop leaf top, two drawers and wheels, for the counter that ran out.",
  },
  B0DQGNWCNC: {
    room: "kitchen",
    title: "CAROTE Kitchen Knife Set, 6 Gold Knives, 6 Guards",
    hook: "Six gold kitchen knives with blade guards, a set that covers the daily cutting without a block on the counter.",
  },
};

/** The 5 teen rows: manifest title, card line and the flags the card carries. */
const TEEN_COPY = {
  B0861152SV: {
    title: "Bedsure Satin Pillowcases, Queen, Set of 2, Peach Pink",
    hook: "Two satin pillowcases in peach pink that slip over a queen pillow and go easy on the hair every night.",
    flags: ["Peach Pink Queen reads $11.99; the Pink Queen colourway did not resolve"],
  },
  B0H13V8R5G: {
    title: "Candle Warmer Lamp with Timer, Pink",
    hook: "A pink candle warmer lamp with a timer and a dimmer, so a jar candle melts without a flame in a teen room.",
    flags: ["colourway read Pink Silk Weave", "thin base: 56 reviews"],
  },
  B0F26C8H9W: {
    title: "Personalized Initial Makeup Bag, Beige",
    hook: "A beige makeup bag with a single initial on the front, for the teenager who takes her kit to a sleepover.",
    flags: ["colourway read Beige; live $23.99 against her $22.99"],
  },
  B0GXDZ1TBG: {
    title: "Wavy Full Length Mirror 63x24, Cream White",
    hook: "A 63 inch wavy full length mirror in a cream white wrapped frame that leans on a wall or hangs on one.",
    flags: ["Cream White colourway; the Black B0BV1HZ4ZZ is the other colourway on the same parent listing"],
  },
  B0GX4Y4LFW: {
    title: "Linen Decorative Books, Set of 3, Hidden Storage",
    hook: "Three linen bound decorative books that look like a stack and open into hidden storage for small things.",
    flags: ["colourway read Brown; live $24.99 against the $16.99 Crystal wrote"],
  },
};

const CROSS_ASIN = "B0G49BRCL1";
const CROSS_ROOM = "dining-room";
const TEEN_SECTION = "teen-girls-room";
const TEEN_ROOM_LABEL = "Teen Girls Room";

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
function money(n) {
  return "$" + Number(n).toFixed(2);
}
function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}
function writeJson(path, obj) {
  writeFileSync(path, JSON.stringify(obj, null, 2) + "\n");
}
function replaceOnce(text, from, to, label) {
  const parts = text.split(from);
  check(parts.length === 2, `${label}: anchor matched ${parts.length - 1} times, expected 1`);
  return parts.join(to);
}

const READ = readJson(READ_FILE);
const BY_ASIN = new Map(READ.map((r) => [r.asin, r]));

/* ── Gates on the read ─────────────────────────────────────────────────── */
check(READ.length === 19, `expected 19 read rows, found ${READ.length}`);
for (const asin of [...Object.keys(DB_COPY), ...Object.keys(TEEN_COPY)]) {
  const r = BY_ASIN.get(asin);
  check(r, `${asin} is in COPY but not in the read`);
  check(r.verified === READ_DATE, `${asin} was not read on ${READ_DATE}`);
  const rating = num(r.star_rating);
  check(rating !== null && rating >= 4.3, `${asin} is under the 4.3 star gate (${r.star_rating})`);
  check(r.buy_box === true && r.oos !== true, `${asin} has no live buy box`);
  check(num(r.price_usd) > 0, `${asin} has no price`);
  check(num(r.review_count) > 0, `${asin} has no review count`);
  check(r.image_url && r.image_url.startsWith("https://m.media-amazon.com/"), `${asin} has no image`);
  const copy = DB_COPY[asin] ?? TEEN_COPY[asin];
  check(copy.hook.length >= 60 && copy.hook.length <= 110, `${asin} card line is ${copy.hook.length} chars (60 to 110)`);
  check(!DASHES.test(copy.title + copy.hook + (r.title || "")), `${asin} carries an em-dash or en-dash`);
}
console.log("read gates passed: 19 rows, all 4.3+, buy box live, priced, dated " + READ_DATE);

const DB_ROWS = Object.entries(DB_COPY).map(([asin, c]) => {
  const r = BY_ASIN.get(asin);
  const price = num(r.price_usd);
  const list = num(r.list_price);
  const brand = BRAND_MAP[String(r.brand || "").trim()] ?? String(r.brand || "").replace(/^Brand:\s*/, "").trim();
  return {
    asin,
    room: c.room,
    title: c.title,
    hook: c.hook,
    listing_title: String(r.title || "").replace(/[\u2013\u2014]/g, "-").replace(/\s+/g, " ").trim(),
    brand,
    rating: num(r.star_rating),
    review_count: num(r.review_count),
    price,
    price_original: list !== null && price !== null && list > price ? list : null,
    image_url: String(r.image_url).trim(),
    source_no: null,
  };
});
for (const p of DB_ROWS) {
  check(p.title, `${p.asin} has no clean title`);
  check(p.brand, `${p.asin} has no brand`);
  check(p.listing_title, `${p.asin} has no listing title`);
  check(!DASHES.test(p.listing_title + p.brand), `${p.asin} listing title or brand carries a dash`);
}

const TEEN_ROWS = Object.entries(TEEN_COPY).map(([asin, c]) => {
  const r = BY_ASIN.get(asin);
  const price = num(r.price_usd);
  const list = num(r.list_price);
  return {
    asin,
    title: c.title,
    hook: c.hook,
    flags: c.flags,
    rating: num(r.star_rating),
    review_count: num(r.review_count),
    price,
    list_price_usd: list !== null && price !== null && list > price ? list : null,
    stock_note: String(r.stock_note || "In Stock").trim(),
    image_url: String(r.image_url).trim(),
  };
});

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
    const backup = readJson(BACKUP);
    for (const row of backup.inserted) {
      await sql`DELETE FROM products WHERE id = ${row.id} AND amazon_url ILIKE ${"%" + row.asin + "%"}`;
    }
    for (const [path, original] of Object.entries(backup.files)) {
      writeFileSync(path, original);
    }
    console.log(
      `reverted: removed ${backup.inserted.length} row(s), restored ${Object.keys(backup.files).length} file(s)`,
    );
    return;
  }

  /* ── Slugs against the live catalog and the existing teen cards ──────── */
  const existing = await sql`SELECT id, name, seo_slug, amazon_url, room, is_active FROM products ORDER BY id`;
  const byAsin = (asin) =>
    existing.filter((row) => String(row.amazon_url ?? "").toLowerCase().includes(asin.toLowerCase()));
  const slugTaken = new Map();
  for (const row of existing) {
    const s = (row.seo_slug && String(row.seo_slug).trim()) || slugOf(String(row.name ?? ""));
    if (s) slugTaken.set(s, row.id);
  }
  const manifest = readJson(FILES.manifest);
  const cardCopy = readJson(FILES.cardCopy);
  for (const item of manifest.items) {
    slugTaken.set(slugOf(item.title), "teen manifest " + item.asin);
  }

  const todo = [];
  for (const p of DB_ROWS) {
    const hit = byAsin(p.asin);
    if (hit.length) {
      console.log(`already a row: ${p.asin} -> id ${hit[0].id}, skipped`);
      continue;
    }
    const slug = slugOf(p.title);
    check(slug, `${p.asin} produced an empty slug`);
    check(!slugTaken.has(slug), `${slug} already resolves to ${slugTaken.get(slug)}`);
    slugTaken.set(slug, "new " + p.asin);
    todo.push({ ...p, slug });
  }
  const teenTodo = [];
  for (const p of TEEN_ROWS) {
    check(!manifest.items.some((it) => it.asin === p.asin), `${p.asin} is already in the teen manifest`);
    const slug = slugOf(p.title);
    check(slug, `${p.asin} produced an empty slug`);
    check(!slugTaken.has(slug), `${slug} already resolves to ${slugTaken.get(slug)}`);
    slugTaken.set(slug, "new teen " + p.asin);
    teenTodo.push({ ...p, slug });
  }
  console.log(`new products rows: ${todo.length}, new teen cards: ${teenTodo.length}`);
  check(todo.length === 14, `expected 14 new products rows, found ${todo.length}`);
  check(teenTodo.length === 5, `expected 5 new teen cards, found ${teenTodo.length}`);

  /* ── Planned file edits, checked before any write ─────────────────────── */
  const cross = readJson(FILES.cross);
  const crossDining = cross[CROSS_ROOM] ?? [];
  check(!crossDining.includes(CROSS_ASIN), `${CROSS_ASIN} is already on the ${CROSS_ROOM} cross-list`);

  const nextManifest = JSON.parse(JSON.stringify(manifest));
  const nextCardCopy = JSON.parse(JSON.stringify(cardCopy));
  const bucketText = readFileSync(FILES.buckets, "utf8");
  const listProductsText = readFileSync(FILES.listProducts, "utf8");

  const girlsSection = nextCardCopy.sections.find((s) => s.id === TEEN_SECTION);
  check(girlsSection, `no ${TEEN_SECTION} section in the teen card copy`);

  /* Bucket regex words, so each new kitchen card lands in its fitting section:
     the knife set in Cookware, the coasters in Dinnerware, the island in Storage.
     Dining Room already matches "coaster" (Tabletop & Serveware). */
  let nextBuckets = bucketText;
  nextBuckets = replaceOnce(
    nextBuckets,
    "bakeware(?!\\s*rack)|salt block/i,",
    "bakeware(?!\\s*rack)|salt block|knife set/i,",
    "cookware bucket",
  );
  nextBuckets = replaceOnce(
    nextBuckets,
    "chip and dip|ice stamp/i,",
    "chip and dip|ice stamp|coaster/i,",
    "kitchen dinnerware bucket",
  );
  nextBuckets = replaceOnce(
    nextBuckets,
    "bakeware rack|\\bbin\\b/i,",
    "bakeware rack|\\bbin\\b|island/i,",
    "kitchen storage bucket",
  );

  let nextListProducts = listProductsText;
  const sizes = new Map();

  if (DRY) {
    for (const p of todo) {
      console.log(
        "row",
        p.room,
        p.asin,
        p.rating,
        p.review_count,
        p.price,
        p.price_original ?? "-",
        p.brand,
        `hook ${p.hook.length}ch`,
        `/product/${p.slug}`,
      );
    }
    for (const p of teenTodo) {
      console.log("teen", p.asin, p.rating, p.review_count, p.price, p.list_price_usd ?? "-", `hook ${p.hook.length}ch`, `/product/${p.slug}`);
    }
    console.log("dry run: nothing written.");
    return;
  }

  /* Images load and clear the placeholder before any write. */
  for (const p of [...todo, ...teenTodo]) {
    const [w, h] = await imageSize(p.image_url);
    check(w > 0 && h > 0, `${p.asin} image has no dimensions`);
    sizes.set(p.asin, [w, h]);
  }
  console.log(`images checked: ${sizes.size}`);

  /* ── Teen file edits built in memory ──────────────────────────────────── */
  for (const p of teenTodo) {
    nextManifest.items.push({
      asin: p.asin,
      room: TEEN_ROOM_LABEL,
      title: p.title,
      star_rating: p.rating,
      review_count: p.review_count,
      price: money(p.price),
      price_usd: p.price,
      ...(p.list_price_usd ? { list_price_usd: p.list_price_usd } : {}),
      buy_box: true,
      stock_note: p.stock_note,
      verified: READ_DATE,
      url: "https://www.amazon.com/dp/" + p.asin + TAG,
      gate_status: "pass",
      flags: p.flags,
      appears_on_page: true,
      image_url: p.image_url,
      image_alt: p.title + ", from our " + TEEN_ROOM_LABEL + " list at Evergreen House",
    });
    nextCardCopy.cards[p.asin] = p.hook;
    girlsSection.asins.push(p.asin);
  }
  const girlsTotal = nextManifest.items
    .filter((it) => it.room === TEEN_ROOM_LABEL && it.appears_on_page && it.buy_box)
    .reduce((sum, it) => sum + Number(it.price_usd), 0);
  const girlsCount = nextManifest.items.filter(
    (it) => it.room === TEEN_ROOM_LABEL && it.appears_on_page && it.buy_box,
  ).length;
  check(girlsCount === 38, `Teen Girls Room should hold 38 cards, counted ${girlsCount}`);
  nextManifest.list_item_count = nextManifest.items.length;
  nextManifest.verified_totals[TEEN_ROOM_LABEL] = money(girlsTotal);
  nextManifest.source = replaceOnce(
    nextManifest.source,
    "the five whose colour or price did not match her list (source numbers 1, 5, 9, 23 and 28) are held and not in this file, and the two fails and two skips are not loaded.",
    "the five whose colour or price did not match her list (source numbers 1, 5, 9, 23 and 28) were held that day and loaded the same evening on her call, at the live listing variant and the live price read that day (/home/team/shared/curation/held-variants-19/read-2026-12-25.json); the two fails and two skips are not loaded.",
    "manifest source note",
  );
  nextCardCopy.seo_description = replaceOnce(
    nextCardCopy.seo_description,
    "seven pieces and thirty three pieces",
    "seven pieces and thirty eight pieces",
    "teen seo description",
  );
  nextCardCopy.intro = replaceOnce(
    nextCardCopy.intro,
    "the girls room has thirty three",
    "the girls room has thirty eight",
    "teen intro",
  );
  /* The Black mirror's flag pointed at a held row that is now live. */
  const blackMirror = nextManifest.items.find((it) => it.asin === "B0BV1HZ4ZZ");
  if (blackMirror) {
    blackMirror.flags = (blackMirror.flags ?? []).map((f) =>
      f.includes("held item 23")
        ? "Black colourway; Cream White B0GXDZ1TBG is the other colourway on the same parent listing"
        : f,
    );
  }
  const teenSizeLines = teenTodo
    .map((p) => {
      const [w, h] = sizes.get(p.asin);
      return `      ${p.asin}: [${w}, ${h}],`;
    })
    .join("\n");
  nextListProducts = replaceOnce(
    nextListProducts,
    "      B0H6MCPFMW: [894, 894],\n    },",
    "      B0H6MCPFMW: [894, 894],\n" +
      "      /* Five held teen batch 14 pieces, loaded 2026-12-25 at the live\n" +
      "         variant and price. Measured off the file each image_url points at. */\n" +
      teenSizeLines +
      "\n    },",
    "teen imageSize map",
  );

  const nextCross = JSON.parse(JSON.stringify(cross));
  nextCross[CROSS_ROOM] = [...crossDining, CROSS_ASIN];

  /* ── Backup, then write ───────────────────────────────────────────────── */
  mkdirSync(BACKUP_DIR, { recursive: true });
  writeFileSync(
    BACKUP,
    JSON.stringify(
      {
        batch: BATCH,
        read_date: READ_DATE,
        inserted: [],
        files: {
          [FILES.cross]: readFileSync(FILES.cross, "utf8"),
          [FILES.manifest]: readFileSync(FILES.manifest, "utf8"),
          [FILES.cardCopy]: readFileSync(FILES.cardCopy, "utf8"),
          [FILES.listProducts]: readFileSync(FILES.listProducts, "utf8"),
          [FILES.buckets]: readFileSync(FILES.buckets, "utf8"),
        },
      },
      null,
      2,
    ) + "\n",
  );
  const backup = readJson(BACKUP);

  for (const p of todo) {
    const [w, h] = sizes.get(p.asin);
    const alt =
      p.room === "office"
        ? p.title + ", in the home office at Evergreen House"
        : p.title + ", in the kitchen at Evergreen House";
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, price_original, price_currency,
        rating, review_count, brand, availability,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, quality_score, is_active, import_batch, data_version
      ) VALUES (
        ${p.title}, ${p.listing_title}, ${p.room}, ${p.room}, ${"decor"}, ${p.price}, ${p.price_original}, ${"USD"},
        ${p.rating}, ${p.review_count}, ${p.brand}, ${"in_stock"},
        ${"https://www.amazon.com/dp/" + p.asin + TAG}, ${p.image_url}, ${alt}, ${w}, ${h},
        ${p.hook}, ${p.title}, ${p.hook}, ${p.slug},
        ${READ_DATE}, ${9}, ${true}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: p.asin, id: rows[0].id, slug: p.slug, room: p.room });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, p.room, p.asin, `/product/${p.slug}`, `${w}x${h}`);
  }

  writeJson(FILES.manifest, nextManifest);
  writeJson(FILES.cardCopy, nextCardCopy);
  writeJson(FILES.cross, nextCross);
  writeFileSync(FILES.listProducts, nextListProducts);
  writeFileSync(FILES.buckets, nextBuckets);

  const counts = await sql`SELECT room, count(*)::int AS n FROM products WHERE is_active AND room IN ('office','kitchen','dining-room') GROUP BY room ORDER BY room`;
  console.log("read-back:", counts.map((c) => `${c.room} ${c.n}`).join(", "));
  console.log(`teen girls room: ${girlsCount} cards, total ${money(girlsTotal)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
