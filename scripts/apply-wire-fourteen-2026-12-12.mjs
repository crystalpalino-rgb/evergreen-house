/**
 * The fourteen verified pieces, 2026-12-12.
 *
 * Brief: /home/team/shared/briefs/wire-fourteen-2026-12-12.md
 *
 * Fourteen of the seventeen candidates in wiring batches 3, 4 and 5 passed a
 * live read on 2026-12-12 (twice each, in a real browser). The three that
 * failed are not touched and get no rows: B0C2PG2GXQ (YITAHOME table),
 * B00CA26HGW (Whitmor organizer) and B07CN8TBHH (VASAGLE ULNT80X console), all
 * three out of stock with no buy box and no readable price.
 *
 * Every figure, title and date below is read at run time out of the batch CSVs
 * in /home/team/shared/curation/wiring-batches-3-4-5-2026-12/, which are the
 * live read. Nothing is re-read from Amazon and no figure is restated in this
 * file. The image URLs come from images.json in the same folder, each one the
 * listing's own data-old-hires photo read in the same browser on the same day.
 * The only authored copy here is the card line, the product-page note and the
 * page counts, and each of those is marked.
 *
 * Where each piece lands:
 *   /room/dining-room      products rows, room = dining-room (4 pieces)
 *   /collections/entryway-edit   edit_items + published snapshot (3 pieces)
 *   /collections/kitchen-organization-edit  edit_items + snapshot (2 pieces)
 *   /pantry-organization   src/data/pantry-organization/list-manifest.json (2)
 *   /closet-organization   src/data/closet-organization/list-manifest.json (1)
 *   /valentine-decor       src/data/valentine-decor/list-manifest.json (2)
 *   /galentines-day-gifts  src/data/galentines-day-gifts/list-manifest.json (1)
 *   /new-year-organized-home  src/data/new-year-organized-home/list-manifest.json (3)
 * The ComSaf jars and the Lifewit tray sit on more than one page, one card per
 * page. The Lifewit card prints the $18.99 list price, not the $15.19 Prime
 * member price in the buy box, and says so on the card.
 *
 * Usage:
 *   node scripts/apply-wire-fourteen-2026-12-12.mjs            # apply
 *   node scripts/apply-wire-fourteen-2026-12-12.mjs --dry-run  # checks only
 *   node scripts/apply-wire-fourteen-2026-12-12.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const DIR = "/home/team/shared/curation/wiring-batches-3-4-5-2026-12";
const SITE = "/home/team/shared/site";
const BACKUP = `${DIR}/backup-wire-fourteen-2026-12-12.json`;
const IMAGES = `${DIR}/images.json`;
const CSV_FILES = [
  `${DIR}/wiring-batch-3-2026-12-10.csv`,
  `${DIR}/wiring-batch-4-2026-12-11.csv`,
  `${DIR}/wiring-batch-5-2026-12-12.csv`,
];

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const READ_DATE = "2026-12-12";
const TAG = "tag=crystalcost09-20";
const BATCH = "wire-fourteen-2026-12-12";
const DASHES = /[\u2013\u2014]/;

/** The three that failed the gate. Named so nothing can write them by accident. */
const FAILED = ["B0C2PG2GXQ", "B00CA26HGW", "B07CN8TBHH"];

/** products rows, by the room page each piece belongs to (Rule 10). */
const DB_TARGETS = [
  { asin: "B0D8NSXYQ6", room: "dining-room", collection: "dining-room-look", product_type: "furniture" },
  { asin: "B0CJPNH4YR", room: "dining-room", collection: "dining-room-look", product_type: "lighting" },
  { asin: "B09XMLJ29P", room: "dining-room", collection: "dining-room-look", product_type: "lighting" },
  { asin: "B07TV1S254", room: "dining-room", collection: "dining-room-look", product_type: "lighting" },
  { asin: "B07NS5NSPV", room: "entryway", collection: "entryway-look", product_type: "table" },
  { asin: "B01NAWARK3", room: "entryway", collection: "entryway-look", product_type: "storage" },
  { asin: "B07PBSP1R5", room: "entryway", collection: "entryway-look", product_type: "storage" },
  { asin: "B07QXC72NK", room: "kitchen", collection: "kitchen-look", product_type: "storage" },
  { asin: "B0B6N7CR8C", room: "kitchen", collection: "kitchen-look", product_type: "storage" },
];

/** The two published edits that take pieces, with the cards in print order. */
const EDITS = [
  { slug: "entryway-edit", asins: ["B07NS5NSPV", "B01NAWARK3", "B07PBSP1R5"], expectedBefore: 13 },
  { slug: "kitchen-organization-edit", asins: ["B07QXC72NK", "B0B6N7CR8C"], expectedBefore: 12 },
];

/** The checked-in manifests that take pieces. `after` inserts below a card. */
const MANIFESTS = [
  {
    dir: "pantry-organization",
    expectedBefore: 9,
    add: [
      { asin: "B07QXC72NK", after: null },
      { asin: "B08NDJNDNY", after: null },
    ],
  },
  {
    dir: "closet-organization",
    expectedBefore: 11,
    add: [{ asin: "B0FQ1LS1F3", after: "B00FXNAAW2" }],
  },
  {
    dir: "valentine-decor",
    expectedBefore: 9,
    add: [
      { asin: "B08SLW3Z1J", after: null },
      { asin: "B0CR6FFKMX", after: null },
    ],
  },
  {
    dir: "galentines-day-gifts",
    expectedBefore: 11,
    add: [{ asin: "B00GSO1D9O", after: null }],
  },
  {
    dir: "new-year-organized-home",
    expectedBefore: 8,
    add: [
      { asin: "B0FQ1LS1F3", after: null },
      { asin: "B0B6N7CR8C", after: null },
      { asin: "B07QXC72NK", after: null },
    ],
  },
];

/** The $18.99 list price the card prints, read on the same page as the buy box. */
const LIST_PRICE = { B0B6N7CR8C: 18.99 };

/** Authored card lines, 60 to 110 characters, house voice. */
const HOOKS = {
  B0D8NSXYQ6:
    "A round table for six that softens a rectangular room, and the first one here with no corners.",
  B0CJPNH4YR:
    "Five rattan shades on one frame, the warmest light in the room and the one a pin stops on.",
  B09XMLJ29P:
    "Twelve arms in black and gold, for the dining room that wants a fixture with a little occasion.",
  B07TV1S254:
    "A single black cage with a glass shade, the least expensive way to change the light over the table.",
  B07NS5NSPV:
    "Three open tiers at forty inches, so keys and baskets land without hiding the wall behind it.",
  B01NAWARK3:
    "Two oval racks with six hooks each, so a whole family's coats stop landing on the bench.",
  B07PBSP1R5:
    "Ten tri hooks on a white rail, pale enough to sit quietly above a bench and hold the lot.",
  B0FQ1LS1F3:
    "Four five tier hangers that stack trousers in the rail space one pair used to take up alone.",
  B07QXC72NK:
    "Three glass jars with clamp lids, for the flour and the oats you want to see before you buy more.",
  B0B6N7CR8C:
    "An expandable tray with a lane for every fork. Prime members see $15.19 on the listing.",
  B08NDJNDNY:
    "Fourteen containers with twenty four labels, the set that makes a shelf of dry goods look chosen.",
  B08SLW3Z1J:
    "Six pink hobnail glasses, the first stemware on this page and the piece that sets the table.",
  B00GSO1D9O:
    "A shaped silk mask that blocks the light without pressing on the eyes, and it is under ten dollars.",
  B0CR6FFKMX:
    "Two rustic wooden hearts for the center of the table, a quiet piece beside the white wood set.",
};

/** Authored product-page notes, 160 characters max. */
const NOTES = {
  B0D8NSXYQ6:
    "A 47 inch round dining table in rustic brown, on a pedestal base with no corners, the only round table on this page.",
  B0CJPNH4YR:
    "A five light chandelier with woven rattan shades on a black frame, the warmest fixture on this page.",
  B09XMLJ29P:
    "A twelve light sputnik chandelier in black and gold, for a dining room that wants a fixture with some occasion.",
  B07TV1S254:
    "A one light pendant in a black cage with a glass shade, the simplest fixture on this page and the least expensive.",
  B07NS5NSPV:
    "A forty inch console with three open tiers in rustic brown and black, narrow enough for a hallway that has to stay walkable.",
  B01NAWARK3:
    "Two oval wall racks with six hooks each in black, for the coats and hats that never had a place at the door.",
  B07PBSP1R5:
    "A thirty eight inch white wall rack with ten tri hooks, for the hall where the coats outnumber the hooks.",
  B0FQ1LS1F3:
    "Four five tier pants hangers in black, so trousers hang stacked in the rail space one pair used to take.",
  B07QXC72NK:
    "Three half gallon glass jars with airtight clamp lids, for the flour, oats and rice you want kept in sight.",
  B0B6N7CR8C:
    "An expandable black cutlery tray that widens to fit the drawer, so forks and knives each keep a lane. Prime members see 15.19, the list price is 18.99.",
  B08NDJNDNY:
    "Fourteen airtight containers with twenty four labels, for the dry goods that outgrow their bags.",
  B08SLW3Z1J:
    "Six ten ounce pink hobnail wine glasses, the first stemware on this page and the piece that sets the table.",
  B00GSO1D9O:
    "A shaped silk sleep mask that blocks the light without pressing on the eyes, small enough for a gift under ten dollars.",
  B0CR6FFKMX:
    "Two rustic wooden heart centerpieces for the table, under sixteen dollars and small enough to pack away after February.",
};

/**
 * The page copy that states a count, restated from the cards (owner decision
 * 113). Each pair is an exact substring of the file it belongs to, so a file
 * that has drifted fails the run instead of being edited blind.
 */
const COPY_EDITS = {
  "pantry-organization": [
    ["Pantry Organization Ideas: Nine Finds for a Shelf You Can Read", "Pantry Organization Ideas: Eleven Finds for a Shelf You Can Read"],
    ["Nine pieces from my own pantry list", "Eleven pieces from my own pantry list"],
    ["Pantry Organization Ideas: Nine Finds That Stay Tidy", "Pantry Organization Ideas: Eleven Finds That Stay Tidy"],
    [
      "Nine pantry organizers read live on December 5 and 9, 2026: a door rack, can dispenser, risers, turntables, airtight containers, jars and labels.",
      "Eleven pantry organizers read live on December 5, 9 and 12, 2026: a door rack, can dispenser, risers, turntables, glass jars, airtight containers and labels.",
    ],
    [
      "Nine pantry organizers chosen to make a shelf legible, read and dated December 5 and 9, 2026.",
      "Eleven pantry organizers chosen to make a shelf legible, read and dated December 5, 9 and 12, 2026.",
    ],
  ],
  "closet-organization": [
    ["Closet Organization Ideas: Eleven Finds That Hold Up", "Closet Organization Ideas: Twelve Finds That Hold Up"],
    ["Eleven pieces from my own closet list", "Twelve pieces from my own closet list"],
    [
      "Eleven closet organizers read live on December 5 and 9, 2026: dividers, slim hangers, drawer bins, an over the door shoe organizer.",
      "Twelve closet organizers read live on December 5, 9 and 12, 2026: dividers, slim hangers, pants hangers, drawer bins, an over the door shoe organizer.",
    ],
    [
      "Eleven closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5 and 9, 2026.",
      "Twelve closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5, 9 and 12, 2026.",
    ],
  ],
  "valentine-decor": [
    ["Valentine Decor: Nine Pieces for a Blush and Cream Mantel", "Valentine Decor: Eleven Pieces for a Blush and Cream Mantel"],
    ["Nine pieces from my own Valentine list", "Eleven pieces from my own Valentine list"],
    ["Valentine Decor: Nine Pieces for a Warm Blush Mantel", "Valentine Decor: Eleven Pieces for a Warm Blush Mantel"],
    [
      "Nine Valentine decor pieces, every rating, count and price read live in November and December 2026: blush tapers, gold votive holders, a rose garland, a wreath.",
      "Eleven Valentine decor pieces, every rating, count and price read live in November and December 2026: blush tapers, gold votive holders, a rose garland, a wreath, pink hobnail glasses.",
    ],
    [
      "Nine Valentine decor pieces for a warm blush room, every rating and price read and dated in November and December 2026.",
      "Eleven Valentine decor pieces for a warm blush room, every rating and price read and dated in November and December 2026.",
    ],
  ],
  "galentines-day-gifts": [
    ["Galentine's Day Gifts: Eleven Pieces for a Table of Friends", "Galentine's Day Gifts: Twelve Pieces for a Table of Friends"],
    ["Eleven pieces from my own Galentine's list", "Twelve pieces from my own Galentine's list"],
    ["Galentine's Day Gifts: Eleven Ideas for a Table of Friends", "Galentine's Day Gifts: Twelve Ideas for a Table of Friends"],
    [
      "Eleven Galentine's Day gifts read live in November and December 2026: hand cream, a journal, a necklace, a wine opener, a lip mask.",
      "Twelve Galentine's Day gifts read live in November and December 2026: hand cream, a journal, a necklace, a wine opener, a lip mask, a silk sleep mask.",
    ],
    [
      "Eleven Galentine's Day gifts for a table of friends, every rating and price read and dated in November and December 2026.",
      "Twelve Galentine's Day gifts for a table of friends, every rating and price read and dated in November and December 2026.",
    ],
  ],
  "new-year-organized-home": [
    ["New Year, Organized Home: Eight Finds for a Fresh Start", "New Year, Organized Home: Eleven Finds for a Fresh Start"],
    ["Eight pieces that do the unglamorous work", "Eleven pieces that do the unglamorous work"],
    ["New Year, Organized Home: 8 Finds for a Fresh Start", "New Year, Organized Home: 11 Finds for a Fresh Start"],
    [
      "Eight organizing pieces for a fresh start in January: containers, labels, drawer trays and a turntable, all verified editor picks from Evergreen House.",
      "Eleven organizing pieces for a fresh start in January: containers, labels, drawer trays, a turntable and pants hangers, all verified editor picks from Evergreen House.",
    ],
    [
      "Eight pieces for the January reset: containers, labels and drawers that make the shelves finally make sense.",
      "Eleven pieces for the January reset: containers, labels, drawers and hangers that make the shelves finally make sense.",
    ],
  ],
};

const NUMBER_WORD = { 8: "Eight", 9: "Nine", 10: "Ten", 11: "Eleven", 12: "Twelve", 13: "Thirteen", 14: "Fourteen" };

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  for (const name of ["../.env.local", "../.env"]) {
    try {
      const raw = readFileSync(new URL(name, import.meta.url), "utf8");
      const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    } catch {
      /* next file */
    }
  }
  throw new Error("DATABASE_URL is not set and site/.env has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());

function fail(msg) {
  console.log("\nABORT - nothing was written.");
  console.log(msg);
  process.exit(1);
}

const slugify = (name) =>
  (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);

const money = (n) => `$${Number(n).toFixed(2)}`;

/* ------------------------------------------------------------- the figures */

/** Minimal RFC4180 reader: quoted fields, doubled quotes, commas inside quotes. */
function parseCsv(text) {
  const rows = [];
  let field = "";
  let row = [];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
      } else {
        field += c;
      }
    } else if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += c;
    }
  }
  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const figures = new Map();
for (const file of CSV_FILES) {
  for (const row of parseCsv(readFileSync(file, "utf8"))) {
    if (row.pass_fail !== "PASS") continue;
    figures.set(row.asin, {
      asin: row.asin,
      title: row.clean_human_title,
      rating: Number(row.live_rating),
      reviewCount: Number(String(row.live_review_count).replace(/,/g, "")),
      price: LIST_PRICE[row.asin] ?? Number(row.live_price_usd),
      readDate: row.read_date,
      url: `https://www.amazon.com/dp/${row.asin}?${TAG}`,
      source: file,
    });
  }
}

const images = JSON.parse(readFileSync(IMAGES, "utf8"));

const ALL_ASINS = [
  ...new Set([
    ...DB_TARGETS.map((t) => t.asin),
    ...MANIFESTS.flatMap((m) => m.add.map((a) => a.asin)),
  ]),
];

const fig = (asin) => {
  const f = figures.get(asin);
  if (!f) fail(`${asin} has no PASS row in the batch CSVs: the card has no figures to print.`);
  return f;
};

const imageFor = (asin) => {
  const url = images[asin];
  if (!/^https:\/\/m\.media-amazon\.com\/images\//.test(String(url || ""))) {
    fail(`${asin} has no validated Amazon image in ${IMAGES}.`);
  }
  return url;
};

/* ------------------------------------------------------------ revert path */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No back-up at ${BACKUP}: nothing to revert.`);
  const back = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (back.revertedAt) fail(`${BACKUP} is already marked reverted, refusing to run twice.`);

  for (const file of back.files || []) {
    writeFileSync(file.path, file.text);
    console.log(`Restored ${file.path}`);
  }

  for (const edit of back.edits || []) {
    await db.query(`UPDATE edit_publications SET snapshot = $2::jsonb WHERE edit_id = $1`, [
      edit.editId,
      JSON.stringify(edit.snapshot_before),
    ]);
    await db`DELETE FROM edit_items WHERE edit_id = ${edit.editId} AND product_id = ANY(${edit.productIds}::int[])`;
    await db`UPDATE edits SET updated_at = ${edit.updated_at}::timestamptz WHERE id = ${edit.editId}`;
    console.log(`Reverted edit ${edit.slug}: snapshot restored, ${edit.productIds.length} new card(s) removed.`);
  }

  if (back.inserted_product_ids?.length) {
    const rows = await db`
      SELECT id, room FROM products WHERE id = ANY(${back.inserted_product_ids}::int[])`;
    for (const row of rows) {
      if (!DB_TARGETS.some((t) => t.room === row.room)) {
        fail(`Row ${row.id} sits in ${row.room}, not one of this task's rooms: refusing.`);
      }
    }
    const del = await db`
      DELETE FROM products WHERE id = ANY(${back.inserted_product_ids}::int[]) RETURNING id`;
    console.log(`Removed ${del.length} product row(s).`);
  }
  back.revertedAt = new Date().toISOString();
  writeFileSync(BACKUP, JSON.stringify(back, null, 2));
  console.log("Reverted.");
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];

for (const asin of ALL_ASINS) {
  const f = fig(asin);
  const where = asin;
  if (!/^[A-Z0-9]{10}$/.test(asin)) problems.push(`${where}: not an ASIN shape.`);
  if (f.readDate !== READ_DATE) problems.push(`${where}: read ${f.readDate}, expected ${READ_DATE}.`);
  if (!(f.rating >= 4.3)) problems.push(`${where}: rating ${f.rating} is under the 4.3 bar.`);
  if (!(f.reviewCount > 0)) problems.push(`${where}: no review count.`);
  if (!(f.price > 0)) problems.push(`${where}: no price.`);
  if (!f.title) problems.push(`${where}: no clean title.`);
  if (DASHES.test(f.title)) problems.push(`${where}: title carries an em-dash or en-dash.`);
  imageFor(asin);
  const hook = HOOKS[asin] || "";
  if (hook.length < 60 || hook.length > 110) problems.push(`${where}: card line is ${hook.length} chars, outside 60 to 110.`);
  if (DASHES.test(hook)) problems.push(`${where}: card line carries an em-dash or en-dash.`);
  if (!NOTES[asin]) problems.push(`${where}: no product-page note.`);
  else if (NOTES[asin].length > 160) problems.push(`${where}: note is ${NOTES[asin].length} chars, over 160.`);
  else if (DASHES.test(NOTES[asin])) problems.push(`${where}: note carries an em-dash or en-dash.`);
}
for (const asin of FAILED) {
  if (ALL_ASINS.includes(asin)) problems.push(`${asin} failed the gate and must not be written.`);
}
if (new Set(ALL_ASINS).size !== ALL_ASINS.length) problems.push("An ASIN is carded twice inside one page's target list.");

/* Nothing may already exist, on either side. */
const existingRows = await db`
  SELECT id, name, room, seo_slug, amazon_url FROM products
   WHERE amazon_url ~ ${ALL_ASINS.join("|")} ORDER BY id`;
for (const row of existingRows) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  problems.push(`${asin} already exists as product row ${row.id} (${row.room}).`);
}

const wantedSlugs = ALL_ASINS.map((asin) => slugify(fig(asin).title));
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
const clashes = await db`
  SELECT id, name, seo_slug FROM products
   WHERE seo_slug = ANY(${wantedSlugs}) OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
if (clashes.length > 0) {
  problems.push(`Slug clash: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
}

/* The dining room page, before and after. */
const diningBefore = await db`
  SELECT id, name, price, price_checked_at, amazon_url FROM products
   WHERE room = 'dining-room' AND is_active ORDER BY id`;
if (diningBefore.length !== 14) {
  problems.push(`dining-room carries ${diningBefore.length} active cards, expected 14 before this pass.`);
}

/* The two edits: draft and published snapshot, before. */
const editState = [];
for (const edit of EDITS) {
  const rows = await db`SELECT id, slug, updated_at FROM edits WHERE slug = ${edit.slug}`;
  if (rows.length !== 1) fail(`Expected one edit row for ${edit.slug}, found ${rows.length}.`);
  const editId = Number(rows[0].id);
  const pub = await db`SELECT snapshot FROM edit_publications WHERE edit_id = ${editId}`;
  if (pub.length !== 1) fail(`Expected one published snapshot for ${edit.slug}, found ${pub.length}.`);
  const snapshot = pub[0].snapshot;
  const items = Array.isArray(snapshot.items) ? snapshot.items : [];
  if (items.length !== edit.expectedBefore) {
    problems.push(`${edit.slug} snapshot carries ${items.length} cards, expected ${edit.expectedBefore} before this pass.`);
  }
  const draft = await db`SELECT id, product_id, position FROM edit_items WHERE edit_id = ${editId} ORDER BY position`;
  const draftAsins = await db`
    SELECT p.amazon_url FROM edit_items ei JOIN products p ON p.id = ei.product_id
     WHERE ei.edit_id = ${editId}`;
  for (const row of draftAsins) {
    const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
    if (edit.asins.includes(asin)) problems.push(`${asin} is already a card on ${edit.slug}.`);
  }
  const maxPosition = draft.reduce((max, r) => Math.max(max, Number(r.position)), 0);
  editState.push({ ...edit, editId, snapshot, items, draft, maxPosition, updated_at: rows[0].updated_at });
}

/* The manifests: each one at its expected size, and no piece already on it. */
const manifestState = [];
for (const target of MANIFESTS) {
  const manifestPath = `${SITE}/src/data/${target.dir}/list-manifest.json`;
  const copyPath = `${SITE}/src/data/${target.dir}/card-copy.json`;
  const manifestText = readFileSync(manifestPath, "utf8");
  const copyText = readFileSync(copyPath, "utf8");
  const manifest = JSON.parse(manifestText);
  const copy = JSON.parse(copyText);
  const pageCards = manifest.items.filter((i) => i.appears_on_page);
  if (pageCards.length !== target.expectedBefore) {
    problems.push(`${target.dir} carries ${pageCards.length} page cards, expected ${target.expectedBefore} before this pass.`);
  }
  for (const add of target.add) {
    if (manifest.items.some((i) => i.asin === add.asin)) problems.push(`${add.asin} is already on ${target.dir}.`);
    if (add.after && !manifest.items.some((i) => i.asin === add.after)) {
      problems.push(`${target.dir}: the card ${add.asin} anchors below (${add.after}) is not on the manifest.`);
    }
  }
  for (const [from, to] of COPY_EDITS[target.dir] || []) {
    if (!copyText.includes(from)) problems.push(`${target.dir}/card-copy.json no longer carries: ${from.slice(0, 60)}`);
    if (DASHES.test(to)) problems.push(`${target.dir}: new copy carries an em-dash or en-dash.`);
  }
  manifestState.push({ ...target, manifestPath, copyPath, manifestText, copyText, manifest, copy });
}

/* The restated count has to be the count the page will print. */
for (const state of manifestState) {
  const after = state.expectedBefore + state.add.length;
  const word = NUMBER_WORD[after];
  if (!word) fail(`No number word for ${after}.`);
  const edited = (COPY_EDITS[state.dir] || []).reduce((text, [from, to]) => text.replaceAll(from, to), state.copyText);
  const copy = JSON.parse(edited);
  for (const field of ["h1", "intro", "seo_title", "seo_description", "list_card_line"]) {
    if (!String(copy[field]).includes(word) && !String(copy[field]).includes(String(after))) {
      problems.push(`${state.dir}: ${field} does not state ${word} after the restatement.`);
    }
  }
}

if (problems.length) fail(`The apply will not pass its gates:\n  ${problems.join("\n  ")}`);

console.log(`Checks passed: ${ALL_ASINS.length} pieces, every figure read ${READ_DATE}.`);
for (const asin of ALL_ASINS) {
  const f = fig(asin);
  console.log(`  ${f.title} (${asin}) ${money(f.price)} / ${f.rating} / ${f.reviewCount}`);
  console.log(`     line (${HOOKS[asin].length}): ${HOOKS[asin]}`);
  console.log(`     image: ${images[asin]}`);
}
console.log(`  dining-room: ${diningBefore.length} -> ${diningBefore.length + 4} cards`);
for (const e of editState) console.log(`  ${e.slug}: ${e.items.length} -> ${e.items.length + e.asins.length} cards`);
for (const m of manifestState) console.log(`  ${m.dir}: ${m.expectedBefore} -> ${m.expectedBefore + m.add.length} cards`);
console.log(`  the three that failed stay out: ${FAILED.join(", ")}`);

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

const backup = {
  task: BATCH,
  brief: "/home/team/shared/briefs/wire-fourteen-2026-12-12.md",
  written_at: new Date().toISOString(),
  inserted_product_ids: [],
  files: manifestState.flatMap((m) => [
    { path: m.manifestPath, text: m.manifestText },
    { path: m.copyPath, text: m.copyText },
  ]),
  edits: editState.map((e) => ({
    slug: e.slug,
    editId: e.editId,
    updated_at: e.updated_at,
    snapshot_before: e.snapshot,
    productIds: [],
  })),
  before: {
    dining_active: diningBefore.length,
    edits: editState.map((e) => ({ slug: e.slug, cards: e.items.length })),
    manifests: manifestState.map((m) => ({ dir: m.dir, cards: m.expectedBefore })),
  },
};
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------ 1. product rows */

const cols = [
  "name", "full_name", "room", "collection", "amazon_url", "price", "rating", "review_count",
  "availability", "price_currency", "price_checked_at", "editor_note", "seo_slug",
  "image_url", "image_alt", "display_title", "card_hook", "product_type",
  "quality_score", "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = DB_TARGETS.map(({ asin, room, collection, product_type }) => {
  const f = fig(asin);
  const values = [
    f.title,
    f.title,
    room,
    collection,
    f.url,
    f.price,
    f.rating,
    f.reviewCount,
    "in_stock",
    "USD",
    READ_DATE,
    NOTES[asin],
    slugify(f.title),
    imageFor(asin),
    `${f.title}, in the ${room.replace("-", " ")} at Evergreen House`,
    f.title,
    HOOKS[asin],
    product_type,
    9,
    BATCH,
    true,
    1,
    new Date().toISOString(),
  ];
  const placeholders = values.map((v) => {
    params.push(v);
    return `$${params.length}`;
  });
  return `(${placeholders.join(", ")})`;
});
const inserted = await db.query(
  `INSERT INTO products (${cols.join(", ")}) VALUES ${tuples.join(", ")}
   RETURNING id, name, room, seo_slug, amazon_url, price, rating, review_count, price_checked_at, image_url`,
  params,
);
if (inserted.length !== DB_TARGETS.length) fail(`Created ${inserted.length} product rows, expected ${DB_TARGETS.length}.`);
const rowByAsin = new Map();
for (const row of inserted) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) rowByAsin.set(asin, row);
}
for (const t of DB_TARGETS) if (!rowByAsin.has(t.asin)) fail(`No row came back for ${t.asin}.`);
backup.inserted_product_ids = inserted.map((r) => Number(r.id));
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nCreated ${inserted.length} product rows:`);
for (const r of inserted) console.log(`  ${r.id} ${r.name} ($${r.price}, ${r.rating}, ${r.review_count})`);

/* ------------------------------------------- 2. the two published edits */

for (const state of editState) {
  const newItems = state.asins.map((asin, index) => {
    const row = rowByAsin.get(asin);
    return {
      id: Number(row.id),
      slug: row.seo_slug,
      name: row.name,
      display_title: fig(asin).title,
      hook: HOOKS[asin],
      raw_name: false,
      position: state.maxPosition + index + 1,
    };
  });
  const values = [];
  const itemTuples = newItems.map((item) => {
    const v = [state.editId, item.id, item.position, item.display_title, item.name, item.slug, item.hook, false];
    const ph = v.map((x) => {
      values.push(x);
      return `$${values.length}`;
    });
    return `(${ph.join(", ")})`;
  });
  const written = await db.query(
    `INSERT INTO edit_items (edit_id, product_id, position, display_title, name, slug, hook, raw_name)
     VALUES ${itemTuples.join(", ")} RETURNING id, product_id, position`,
    values,
  );
  if (written.length !== newItems.length) fail(`${state.slug}: wrote ${written.length} draft rows, expected ${newItems.length}.`);

  const snapshotAfter = {
    ...state.snapshot,
    items: [
      ...state.items,
      ...newItems.map((item) => ({
        id: item.id,
        slug: item.slug,
        name: item.name,
        display_title: item.display_title,
        hook: item.hook,
        raw_name: false,
      })),
    ],
  };
  const published = await db.query(
    `INSERT INTO edit_publications (edit_id, published_at, snapshot)
     VALUES ($1, NOW(), $2::jsonb)
     ON CONFLICT (edit_id) DO UPDATE SET published_at = NOW(), snapshot = EXCLUDED.snapshot
     RETURNING edit_id, jsonb_array_length(snapshot->'items') AS n`,
    [state.editId, JSON.stringify(snapshotAfter)],
  );
  await db`UPDATE edits SET status = 'published', published_at = NOW(), updated_at = NOW() WHERE id = ${state.editId}`;
  const back = backup.edits.find((e) => e.editId === state.editId);
  back.productIds = newItems.map((i) => i.id);
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
  console.log(`\n${state.slug}: ${newItems.length} cards added at positions ${newItems.map((i) => i.position).join(", ")}, snapshot now ${published[0].n} cards.`);
}

/* --------------------------------------------------- 3. the five manifests */

for (const state of manifestState) {
  const items = [...state.manifest.items];
  for (const add of state.add) {
    const f = fig(add.asin);
    const item = {
      asin: add.asin,
      title: f.title,
      title_length: f.title.length,
      star_rating: f.rating,
      review_count: f.reviewCount,
      price: money(f.price),
      price_usd: f.price,
      currency: "USD",
      buy_box: true,
      stock_note: "In Stock",
      verified: READ_DATE,
      url: f.url,
      gate_status: "pass",
      flags:
        add.asin === "B0B6N7CR8C"
          ? ["the buy box shows a Prime member price of $15.19; the card prints the $18.99 list price a non member pays"]
          : [],
      appears_on_page: true,
      image_url: imageFor(add.asin),
      image_alt: `${f.title}, from our ${state.manifest.list_name} list at Evergreen House`,
    };
    if (add.after) {
      const at = items.findIndex((i) => i.asin === add.after);
      if (at < 0) fail(`${state.dir}: no card to insert below (${add.after}).`);
      items.splice(at + 1, 0, item);
    } else {
      items.push(item);
    }
  }
  const pageCards = items.filter((i) => i.appears_on_page && i.buy_box && (i.star_rating === null || i.star_rating >= 4.3));
  const manifest = {
    ...state.manifest,
    list_item_count: pageCards.length,
    verified: READ_DATE,
    source: `${state.manifest.source}; ${state.add.length} further piece(s) added on ${READ_DATE} from curation/wiring-batches-3-4-5-2026-12, read live in a browser that day`,
    summary: {
      ...state.manifest.summary,
      verified: pageCards.length,
      meets_star_and_buy_box_gates: pageCards.length,
      usable_on_page: pageCards.length,
    },
    items,
  };
  writeFileSync(state.manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);

  const copyText = (COPY_EDITS[state.dir] || []).reduce((text, [from, to]) => text.replaceAll(from, to), state.copyText);
  const copy = JSON.parse(copyText);
  for (const add of state.add) copy.cards[add.asin] = HOOKS[add.asin];
  writeFileSync(state.copyPath, `${JSON.stringify(copy, null, 2)}\n`);
  console.log(`\n${state.dir}: ${state.expectedBefore} -> ${pageCards.length} cards, copy restated.`);
}

/* ------------------------------------------------------------- read-back */

const diningAfter = await db`
  SELECT id, name, price, rating, review_count, price_checked_at FROM products
   WHERE room = 'dining-room' AND is_active ORDER BY id`;
if (diningAfter.length !== diningBefore.length + 4) {
  fail(`Read-back: dining-room carries ${diningAfter.length} active cards, expected ${diningBefore.length + 4}.`);
}
const diningMonths = [...new Set(diningAfter.filter((r) => r.price_checked_at).map((r) => new Date(r.price_checked_at).toLocaleString("en-US", { month: "long", timeZone: "UTC" })))];
console.log(`\nRead-back: /room/dining-room ${diningAfter.length} active cards, stamp derives to ${diningMonths.join(" and ")} 2026.`);

for (const state of editState) {
  const live = await db`
    SELECT e.slug, jsonb_array_length(p.snapshot->'items') AS n
      FROM edits e JOIN edit_publications p ON p.edit_id = e.id WHERE e.id = ${state.editId}`;
  const expected = state.items.length + state.asins.length;
  if (Number(live[0].n) !== expected) fail(`Read-back: ${state.slug} snapshot has ${live[0].n} cards, expected ${expected}.`);
  const cards = await db`
    SELECT ei.position, p.display_title, p.price, p.rating, p.review_count, p.price_checked_at
      FROM edit_items ei JOIN products p ON p.id = ei.product_id
     WHERE ei.edit_id = ${state.editId} ORDER BY ei.position`;
  console.log(`Read-back: ${state.slug} ${live[0].n} cards published.`);
  for (const r of cards.slice(-state.asins.length)) {
    console.log(`  ${r.position}. ${r.display_title} $${r.price} / ${r.rating} / ${r.review_count} / ${String(r.price_checked_at).slice(0, 10)}`);
  }
}

for (const state of manifestState) {
  const manifest = JSON.parse(readFileSync(state.manifestPath, "utf8"));
  const copy = JSON.parse(readFileSync(state.copyPath, "utf8"));
  const pageCards = manifest.items.filter((i) => i.appears_on_page && i.buy_box && (i.star_rating === null || i.star_rating >= 4.3));
  const dates = [...new Set(pageCards.map((i) => i.verified))];
  console.log(`Read-back: ${state.dir} ${pageCards.length} cards, h1 states it, card dates ${dates.join(", ")}.`);
  console.log(`  ${copy.h1}`);
  for (const add of state.add) {
    const item = manifest.items.find((i) => i.asin === add.asin);
    console.log(`  ${item.asin} ${item.title} ${item.price} / ${item.star_rating} / ${item.review_count}`);
  }
}
console.log("\nDone. Regenerate the statics (edits manifest, sitemaps, merchant feed, csv) before committing.");
