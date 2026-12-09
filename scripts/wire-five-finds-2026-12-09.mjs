/**
 * Wire the five conflict-free finds from the December 8 batch, 2026-12-09.
 *
 * Brief: /home/team/shared/briefs/wire-five-finds-2026-12-09.md
 * Figures: /home/team/shared/curation/wiring-batch-2026-12-09/list-manifest.json,
 * read live 2026-12-09. Every title, rating, review count and price printed here
 * is read out of that file at run time. Nothing is re-read from Amazon, nothing
 * is rounded, and no figure is restated in this file.
 *
 *   B0D7ZVY57R  Criusia Drawer Organizer Clothes, 12 pack   -> /closet-organization
 *   B0C7X9HGQM  Homemaid Living Bamboo Drawer Dividers, 8pk -> /closet-organization
 *   B07TBBL1C2  OXO Good Grips POP Container Set, 10 piece  -> /pantry-organization
 *                                                              and /collections/kitchen-organization-edit
 *   B0B2P4P2R4  Socomi Cheesecloth Table Runner, Dusty Pink -> /galentines-day-gifts
 *   B014E2D6BY  grace & stella Under Eye Mask, gold, 24 prs -> /galentines-day-gifts
 *
 * The Homemaid dividers carry 95 ratings. The owner has ruled there is no hard
 * 100 review floor, so the card prints 95, not a rounded number.
 *
 * The four held pieces (Devoko and Tribesigns on the dining room, BORNOON and
 * the OLANLY mat on the entryway edit) are NOT touched by this script.
 *
 * Three of the pages are static: their cards come from src/data/<page>/
 * list-manifest.json and their lines from card-copy.json beside it. The kitchen
 * edit is a published collection: this script adds one products row, one
 * edit_items row and republishes the snapshot the public page renders.
 *
 * Usage:
 *   node scripts/wire-five-finds-2026-12-09.mjs            # apply
 *   node scripts/wire-five-finds-2026-12-09.mjs --dry-run  # checks only
 *   node scripts/wire-five-finds-2026-12-09.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const MANIFEST = "/home/team/shared/curation/wiring-batch-2026-12-09/list-manifest.json";
const BACKUP_DIR = "/home/team/shared/curation/wiring-five-finds-2026-12-09";
const BACKUP = `${BACKUP_DIR}/backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const READ_DATE = "2026-12-09";
const TAG = "crystalcost09-20";
const BATCH = "wiring-five-finds-2026-12-09";
const EDIT_SLUG = "kitchen-organization-edit";
const DASHES = /[\u2013\u2014]/;

const FILES = {
  closetManifest: "src/data/closet-organization/list-manifest.json",
  closetCopy: "src/data/closet-organization/card-copy.json",
  pantryManifest: "src/data/pantry-organization/list-manifest.json",
  pantryCopy: "src/data/pantry-organization/card-copy.json",
  galentinesManifest: "src/data/galentines-day-gifts/list-manifest.json",
  galentinesCopy: "src/data/galentines-day-gifts/card-copy.json",
  closetRoute: "src/routes/closet-organization.tsx",
  pantryRoute: "src/routes/pantry-organization.tsx",
  galentinesRoute: "src/routes/galentines-day-gifts.tsx",
};

/**
 * The five pieces. `title` is the clean human title the card prints, authored
 * here from what the manifest says the listing is. `listing_title` is the
 * manifest's own title, kept verbatim. `image` is the listing's own main image
 * (the page's data-old-hires value), read 2026-12-09 and downloaded by this
 * script at run time before anything is written.
 */
const PIECES = [
  {
    asin: "B0D7ZVY57R",
    page: "closet",
    title: "Drawer Organizer Bins for Clothes, 12 Pack, Gray",
    hook: "Twelve gray bins that sort a drawer into rows, so the folded stack stops being a heap.",
    alt: "Drawer Organizer Bins for Clothes, 12 Pack, Gray, from our Closet Organization Ideas list at Evergreen House",
    image: "https://m.media-amazon.com/images/I/71xlENOi2oL._AC_SL1500_.jpg",
  },
  {
    asin: "B0C7X9HGQM",
    page: "closet",
    title: "Homemaid Living Bamboo Drawer Dividers, 8 Pack",
    hook: "Eight bamboo dividers that press to fit a drawer, so cutlery and utensils each keep their lane.",
    alt: "Homemaid Living Bamboo Drawer Dividers, 8 Pack, from our Closet Organization Ideas list at Evergreen House",
    image: "https://m.media-amazon.com/images/I/81y7AO5e9uL._AC_SL1500_.jpg",
  },
  {
    asin: "B07TBBL1C2",
    page: "pantry",
    edit: true,
    title: "OXO Good Grips POP Container Set, 10 Piece",
    hook: "Ten containers that seal on a press and stack square, for the shelf that keeps losing its rice.",
    alt: "OXO Good Grips POP Container Set, 10 Piece, from our Pantry Organization Ideas list at Evergreen House",
    image: "https://m.media-amazon.com/images/I/91AeTpXpYNL._AC_SL1500_.jpg",
    /** Product-page note, 160 characters max, for the row the kitchen edit needs. */
    note: "Ten POP containers on one push button seal, so flour, sugar and cereal stack square and come out one scoop at a time.",
    product_type: "storage",
    seo_slug: "oxo-good-grips-pop-container-set-10-piece",
  },
  {
    asin: "B0B2P4P2R4",
    page: "galentines",
    title: "Socomi Cheesecloth Table Runner, Dusty Pink, 10 ft",
    hook: "A gauzy dusty pink runner, ten feet of it, that softens a bare table in about a minute.",
    alt: "Socomi Cheesecloth Table Runner in dusty pink, 10 ft, from our Galentine's Day Gifts list at Evergreen House",
    image: "https://m.media-amazon.com/images/I/61rnDkuAHzL._AC_SL1200_.jpg",
  },
  {
    asin: "B014E2D6BY",
    page: "galentines",
    title: "grace & stella Under Eye Mask, Gold, 24 Pairs",
    hook: "Twenty four pairs of gold under eye patches, a gift that gets used the same week it is opened.",
    alt: "grace & stella Under Eye Mask in gold, 24 pairs, from our Galentine's Day Gifts list at Evergreen House",
    image: "https://m.media-amazon.com/images/I/71Pn4o9BvUL._SL1403_.jpg",
  },
];

/**
 * Copy that states a piece count or a read date on a page that now carries a
 * later card. Only the number and the date move; the sentence stays hers.
 * Each replacement must match exactly once or the run aborts.
 */
const TEXT_EDITS = [
  {
    file: FILES.closetCopy,
    from: "Closet Organization Ideas: Eight Finds That Hold Up",
    to: "Closet Organization Ideas: Ten Finds That Hold Up",
    times: 2,
  },
  {
    file: FILES.closetCopy,
    from: "Eight pieces from my own closet list",
    to: "Ten pieces from my own closet list",
    times: 1,
  },
  {
    file: FILES.closetCopy,
    from: "Eight closet organizers read live on December 5, 2026:",
    to: "Ten closet organizers read live on December 5 and 9, 2026:",
    times: 1,
  },
  {
    file: FILES.closetCopy,
    from: "Eight closet organizers chosen to keep a closet visible and easy to put back, all read and dated on December 5, 2026.",
    to: "Ten closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5 and 9, 2026.",
    times: 1,
  },
  {
    file: FILES.pantryCopy,
    from: "Pantry Organization Ideas: Eight Finds for a Shelf You Can Read",
    to: "Pantry Organization Ideas: Nine Finds for a Shelf You Can Read",
    times: 1,
  },
  {
    file: FILES.pantryCopy,
    from: "Eight pieces from my own pantry list",
    to: "Nine pieces from my own pantry list",
    times: 1,
  },
  {
    file: FILES.pantryCopy,
    from: "Pantry Organization Ideas: Eight Finds That Stay Tidy",
    to: "Pantry Organization Ideas: Nine Finds That Stay Tidy",
    times: 1,
  },
  {
    file: FILES.pantryCopy,
    from: "Eight pantry organizers read live on December 5, 2026:",
    to: "Nine pantry organizers read live on December 5 and 9, 2026:",
    times: 1,
  },
  {
    file: FILES.pantryCopy,
    from: "Eight pantry organizers chosen to make a shelf legible, read and dated December 5, 2026.",
    to: "Nine pantry organizers chosen to make a shelf legible, read and dated December 5 and 9, 2026.",
    times: 1,
  },
  {
    file: FILES.galentinesCopy,
    from: "Galentine's Day Gifts: Nine Pieces for a Table of Friends",
    to: "Galentine's Day Gifts: Eleven Pieces for a Table of Friends",
    times: 1,
  },
  {
    file: FILES.galentinesCopy,
    from: "Nine pieces from my own Galentine's list",
    to: "Eleven pieces from my own Galentine's list",
    times: 1,
  },
  {
    file: FILES.galentinesCopy,
    from: "Galentine's Day Gifts: Nine Ideas for a Table of Friends",
    to: "Galentine's Day Gifts: Eleven Ideas for a Table of Friends",
    times: 1,
  },
  {
    file: FILES.galentinesCopy,
    from: "Nine Galentine's Day gifts read live on November 23, 2026:",
    to: "Eleven Galentine's Day gifts read live in November and December 2026:",
    times: 1,
  },
  {
    file: FILES.galentinesCopy,
    from: "Nine Galentine's Day gifts for a table of friends, every rating and price read and dated on November 23, 2026.",
    to: "Eleven Galentine's Day gifts for a table of friends, every rating and price read and dated in November and December 2026.",
    times: 1,
  },
  /* The onward path on each January page names the other page's count. */
  {
    file: FILES.closetRoute,
    from: 'line: "Eight pantry organizers chosen to make a shelf legible, read and dated December 5, 2026.",',
    to: 'line: "Nine pantry organizers chosen to make a shelf legible, read and dated December 5 and 9, 2026.",',
    times: 1,
  },
  {
    file: FILES.pantryRoute,
    from: 'line: "Eight closet organizers chosen to keep a closet visible and easy to put back, read and dated the same day.",',
    to: 'line: "Ten closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5 and 9, 2026.",',
    times: 1,
  },
  /* The page's own build notes state the count the page prints. */
  {
    file: FILES.pantryRoute,
    from: " * Eight pieces, and eight is the number the page states everywhere: the copy",
    to: " * Nine pieces, and nine is the number the page states everywhere: the copy",
    times: 1,
  },
  {
    file: FILES.galentinesRoute,
    from: ' * Valentine-season list page: "Galentine\'s Day Gifts", nine pieces (owner',
    to: ' * Valentine-season list page: "Galentine\'s Day Gifts", eleven pieces (owner',
    times: 1,
  },
];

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
  throw new Error("DATABASE_URL is not set and site/.env.local has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());

function fail(msg) {
  console.log("\nABORT - nothing was written.");
  console.log(msg);
  process.exit(1);
}

const path = (rel) => `${SITE}${rel}`;
const read = (rel) => readFileSync(path(rel), "utf8");
const write = (rel, text) => writeFileSync(path(rel), text);
const num = (v) => Number(String(v).replace(/,/g, ""));

/* ------------------------------------------------------------ the figures */

const batch = JSON.parse(readFileSync(MANIFEST, "utf8"));
const rowsByAsin = new Map(batch.rows.map((row) => [row.asin, row]));

for (const piece of PIECES) {
  if (!rowsByAsin.has(piece.asin)) fail(`${piece.asin} is not in ${MANIFEST}.`);
}

/** The card row a static page reads, built only from the manifest and the piece. */
function cardRow(piece) {
  const row = rowsByAsin.get(piece.asin);
  const price = row.price_live;
  return {
    asin: row.asin,
    title: piece.title,
    title_length: piece.title.length,
    listing_title: row.clean_title,
    star_rating: Number(row.rating_live),
    review_count: num(row.review_count_live),
    price,
    price_usd: Number(String(price).replace("$", "")),
    currency: "USD",
    buy_box: row.buy_box_new === "yes",
    stock_note: row.stock_line.replace(/\s*\{.*$/, "").trim(),
    verified: READ_DATE,
    url: `https://www.amazon.com/dp/${row.asin}?tag=${TAG}`,
    gate_status: "pass",
    flags: [],
    appears_on_page: true,
    image_url: piece.image,
    image_alt: piece.alt,
  };
}

/* ------------------------------------------------------------- revert path */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No back-up at ${BACKUP}: nothing to revert.`);
  const back = JSON.parse(readFileSync(BACKUP, "utf8"));

  for (const [rel, text] of Object.entries(back.files)) write(rel, text);
  console.log(`Restored ${Object.keys(back.files).length} files from the back-up.`);

  const item = await db`SELECT id FROM edit_items WHERE id = ${back.db.edit_item_id}`;
  if (item.length === 1) {
    await db`DELETE FROM edit_items WHERE id = ${back.db.edit_item_id}`;
    console.log(`Removed edit item ${back.db.edit_item_id}.`);
  }
  const prod = await db`SELECT id FROM products WHERE id = ${back.db.product_id}`;
  if (prod.length === 1) {
    await db`DELETE FROM products WHERE id = ${back.db.product_id}`;
    console.log(`Removed product ${back.db.product_id}.`);
  }
  await db.query(
    `UPDATE edit_publications SET published_at = $1, snapshot = $2::jsonb WHERE edit_id = $3`,
    [back.db.published_at, JSON.stringify(back.db.snapshot), back.db.edit_id],
  );
  console.log(`Restored the published snapshot on edit ${back.db.edit_id} (${back.db.snapshot.items.length} cards).`);

  console.log("\nRevert done.");
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];
const added = [];
const manifests = {
  closet: JSON.parse(read(FILES.closetManifest)),
  pantry: JSON.parse(read(FILES.pantryManifest)),
  galentines: JSON.parse(read(FILES.galentinesManifest)),
};
const copies = {
  closet: JSON.parse(read(FILES.closetCopy)),
  pantry: JSON.parse(read(FILES.pantryCopy)),
  galentines: JSON.parse(read(FILES.galentinesCopy)),
};

for (const piece of PIECES) {
  const row = rowsByAsin.get(piece.asin);
  const where = piece.asin;
  if (row.verdict !== "PASS") problems.push(`${where}: manifest verdict is ${row.verdict}, not PASS.`);
  if (row.buy_box_new !== "yes") problems.push(`${where}: no buy box on the live read.`);
  if (row.out_of_stock !== "no") problems.push(`${where}: out of stock on the live read.`);
  if (!row.price_live) problems.push(`${where}: no price on the live read.`);
  const rating = Number(row.rating_live);
  if (!(rating >= 4.3)) problems.push(`${where}: rating ${rating} is under the 4.3 bar with no logged exception.`);
  if (!(num(row.review_count_live) > 0)) problems.push(`${where}: no positive review count.`);
  if (piece.hook.length < 60 || piece.hook.length > 110) {
    problems.push(`${where}: card line is ${piece.hook.length} chars, outside the 60 to 110 window.`);
  }
  if (DASHES.test(`${piece.hook} ${piece.alt} ${piece.title} ${piece.note || ""}`)) {
    problems.push(`${where}: an em-dash or en-dash is in the authored copy.`);
  }
  if (piece.note && piece.note.length > 160) problems.push(`${where}: product note is over 160 chars.`);
  if (manifests[piece.page].items.some((i) => i.asin === piece.asin)) {
    problems.push(`${where}: already a card on the ${piece.page} manifest, so this would double it.`);
  }
  if (copies[piece.page].cards[piece.asin]) {
    problems.push(`${where}: already has a line in the ${piece.page} card copy.`);
  }
}

for (const edit of TEXT_EDITS) {
  const text = read(edit.file);
  const hits = text.split(edit.from).length - 1;
  if (hits !== edit.times) {
    problems.push(`${edit.file}: "${edit.from.slice(0, 60)}" appears ${hits} times, expected ${edit.times}.`);
  }
}

/* The kitchen edit: the OXO row does not exist yet, its slug is free, and the
   edit is live with eleven cards, so the new card lands at position twelve. */
const editRow = await db`SELECT id, slug, status FROM edits WHERE slug = ${EDIT_SLUG}`;
if (editRow.length !== 1) fail(`The edit ${EDIT_SLUG} was not found exactly once.`);
const editId = Number(editRow[0].id);
if (editRow[0].status !== "published") problems.push(`${EDIT_SLUG} is ${editRow[0].status}, not published.`);

const oxo = PIECES.find((p) => p.edit);
const existingProduct = await db`SELECT id FROM products WHERE amazon_url ILIKE ${"%" + oxo.asin + "%"}`;
if (existingProduct.length > 0) problems.push(`The OXO row already exists as product ${existingProduct[0].id}.`);
const slugTaken = await db`SELECT id FROM products WHERE seo_slug = ${oxo.seo_slug}`;
if (slugTaken.length > 0) problems.push(`The slug ${oxo.seo_slug} already belongs to product ${slugTaken[0].id}.`);

const items = await db`SELECT id, position FROM edit_items WHERE edit_id = ${editId} ORDER BY position`;
const publication = await db`SELECT published_at, snapshot FROM edit_publications WHERE edit_id = ${editId}`;
if (items.length !== 11) problems.push(`The kitchen edit has ${items.length} edit items, expected 11.`);
if (publication.length !== 1) problems.push("The kitchen edit has no published snapshot.");
if (publication.length === 1 && publication[0].snapshot.items.length !== 11) {
  problems.push(`The published snapshot has ${publication[0].snapshot.items.length} cards, expected 11.`);
}

/* Every card image must be a real photo: download it before anything is written. */
const imageSizes = new Map();
for (const piece of PIECES) {
  const res = await fetch(piece.image, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  const buf = Buffer.from(await res.arrayBuffer());
  const type = res.headers.get("content-type") || "";
  if (res.status !== 200 || !type.startsWith("image/") || buf.length < 5000) {
    problems.push(`${piece.asin}: image check failed (${res.status}, ${type}, ${buf.length} bytes).`);
  }
  imageSizes.set(piece.asin, buf.length);
}

if (problems.length) fail(`The run will not pass its gates:\n  ${problems.join("\n  ")}`);

/* ------------------------------------------------------------- the plan */

for (const piece of PIECES) {
  const row = rowsByAsin.get(piece.asin);
  added.push({ piece, row });
  console.log(
    `${piece.asin} -> ${piece.page}${piece.edit ? " + " + EDIT_SLUG : ""}: ${piece.title} | ` +
      `${row.rating_live} stars, ${row.review_count_live} ratings, ${row.price_live} | ` +
      `image ${imageSizes.get(piece.asin)} bytes`,
  );
}
for (const piece of PIECES) {
  console.log(`  line (${piece.hook.length}): ${piece.hook}`);
}
const counts = {
  closet: [manifests.closet.items.length, manifests.closet.items.length + 2],
  pantry: [manifests.pantry.items.length, manifests.pantry.items.length + 1],
  galentines: [manifests.galentines.items.length, manifests.galentines.items.length + 2],
  kitchen: [11, 12],
};
console.log(
  `\nCounts: /closet-organization ${counts.closet[0]} -> ${counts.closet[1]}, ` +
    `/pantry-organization ${counts.pantry[0]} -> ${counts.pantry[1]}, ` +
    `/galentines-day-gifts ${counts.galentines[0]} -> ${counts.galentines[1]}, ` +
    `/${EDIT_SLUG} ${counts.kitchen[0]} -> ${counts.kitchen[1]}`,
);
console.log(`Text edits: ${TEXT_EDITS.length} replacements across ${new Set(TEXT_EDITS.map((e) => e.file)).size} files.`);

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

const backupFiles = {};
for (const rel of new Set([...Object.values(FILES)])) backupFiles[rel] = read(rel);
mkdirSync(BACKUP_DIR, { recursive: true });
const backup = {
  batch: BATCH,
  written_at: new Date().toISOString(),
  files: backupFiles,
  db: {
    edit_id: editId,
    published_at: publication[0].published_at,
    snapshot: publication[0].snapshot,
    product_id: null,
    edit_item_id: null,
  },
};
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------- 1. static pages */

for (const key of ["closet", "pantry", "galentines"]) {
  const manifest = manifests[key];
  const fresh = PIECES.filter((p) => p.page === key).map(cardRow);
  for (const row of fresh) {
    if (!manifest.items.some((i) => i.asin === row.asin)) manifest.items.push(row);
  }
  /* The list itself has not changed; the page now carries later cards on top
     of it, so the summary counts the manifest's own rows and the source line
     says where the extra pieces came from. */
  manifest.summary.verified = manifest.items.length;
  manifest.summary.meets_star_and_buy_box_gates = manifest.items.filter(
    (i) => i.buy_box && (i.star_rating === null || i.star_rating >= 4.3),
  ).length;
  manifest.summary.usable_on_page = manifest.items.filter((i) => i.appears_on_page).length;
  manifest.summary.under_100_reviews = manifest.items.filter((i) => i.review_count < 100).length;
  const note = `; ${fresh.length} further piece${fresh.length === 1 ? "" : "s"} added on ${READ_DATE} from curation/wiring-batch-2026-12-09 (${fresh
    .map((r) => r.title)
    .join(", ")}), read live that day`;
  if (!manifest.source.includes("wiring-batch-2026-12-09")) manifest.source += note;
}

for (const key of ["closet", "pantry", "galentines"]) {
  const copy = copies[key];
  for (const row of PIECES.filter((p) => p.page === key)) copy.cards[row.asin] = row.hook;
}

write(FILES.closetManifest, JSON.stringify(manifests.closet, null, 2) + "\n");
write(FILES.pantryManifest, JSON.stringify(manifests.pantry, null, 2) + "\n");
write(FILES.galentinesManifest, JSON.stringify(manifests.galentines, null, 2) + "\n");
write(FILES.closetCopy, JSON.stringify(copies.closet, null, 2) + "\n");
write(FILES.pantryCopy, JSON.stringify(copies.pantry, null, 2) + "\n");
write(FILES.galentinesCopy, JSON.stringify(copies.galentines, null, 2) + "\n");
console.log("Static page data written: 3 manifests, 3 card-copy files.");

for (const edit of TEXT_EDITS) {
  const text = read(edit.file);
  write(edit.file, text.split(edit.from).join(edit.to));
}
console.log(`Copy and onward paths updated: ${TEXT_EDITS.length} replacements.`);

/* ------------------------------------------------------ 2. the kitchen edit */

const row = rowsByAsin.get(oxo.asin);
const productInsert = await db`
  INSERT INTO products (
    name, full_name, room, collection, amazon_url, price, rating, review_count,
    availability, price_currency, price_checked_at, editor_note, seo_slug,
    image_url, image_alt, display_title, card_hook, product_type, quality_score,
    import_batch, is_active, data_version, updated_at
  ) VALUES (
    ${oxo.title}, ${oxo.title}, 'kitchen', 'kitchen-look',
    ${`https://www.amazon.com/dp/${oxo.asin}?tag=${TAG}`},
    ${Number(String(row.price_live).replace("$", ""))},
    ${Number(row.rating_live)},
    ${num(row.review_count_live)},
    'in_stock', 'USD', ${READ_DATE}, ${oxo.note}, ${oxo.seo_slug},
    ${oxo.image}, ${oxo.alt}, ${oxo.title}, ${oxo.hook}, ${oxo.product_type}, 9,
    ${BATCH}, true, 1, now()
  )
  RETURNING id, name, seo_slug, price, rating, review_count, image_url`;
if (productInsert.length !== 1) fail("The OXO product row was not written.");
const productId = Number(productInsert[0].id);
backup.db.product_id = productId;
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(
  `\nProduct written: ${productId} ${productInsert[0].name} (${productInsert[0].price}, ` +
    `${productInsert[0].rating}, ${productInsert[0].review_count})`,
);

const position = Number(items[items.length - 1].position) + 1;
const itemInsert = await db`
  INSERT INTO edit_items (edit_id, product_id, position, display_title, name, slug, hook, raw_name)
  VALUES (${editId}, ${productId}, ${position}, ${oxo.title}, ${oxo.title}, ${oxo.seo_slug}, ${oxo.hook}, false)
  RETURNING id, position`;
if (itemInsert.length !== 1) fail("The edit item was not written.");
backup.db.edit_item_id = Number(itemInsert[0].id);
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`Edit item written: ${itemInsert[0].id} at position ${itemInsert[0].position}.`);

const snapshot = publication[0].snapshot;
snapshot.items.push({
  id: productId,
  slug: oxo.seo_slug,
  name: oxo.title,
  display_title: oxo.title,
  hook: oxo.hook,
  raw_name: false,
});
const republished = await db.query(
  `UPDATE edit_publications SET published_at = NOW(), snapshot = $1::jsonb
    WHERE edit_id = $2
    RETURNING edit_id, jsonb_array_length(snapshot->'items') AS n`,
  [JSON.stringify(snapshot), editId],
);
console.log(`Snapshot republished: edit ${republished[0].edit_id}, ${republished[0].n} cards.`);

/* ------------------------------------------------------------- read-back */

const readBack = await db`
  SELECT p.id, p.name, p.rating, p.review_count, p.price, p.image_url, p.price_checked_at,
         ei.position, ei.display_title, ei.hook
    FROM edit_items ei JOIN products p ON p.id = ei.product_id
   WHERE ei.edit_id = ${editId}
   ORDER BY ei.position DESC
   LIMIT 1`;
if (readBack.length !== 1) fail("Read-back: the new card is not on the edit.");
const last = readBack[0];
console.log(
  `Read-back: position ${last.position}, ${last.display_title}, ${last.rating} stars, ` +
    `${last.review_count} ratings, ${last.price}, image ${last.image_url ? "present" : "MISSING"}, read ${last.price_checked_at}`,
);
console.log(`  hook: ${last.hook}`);

console.log("\nDone. Regenerate the statics (sitemaps, merchant feed, products CSV) before the PR.");
