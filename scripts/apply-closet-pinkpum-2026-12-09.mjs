/**
 * Wire the Pinkpum hard shoe storage boxes onto /closet-organization
 * (owner, 2026-12-09). One card, nothing else.
 *
 * The piece: B0F848C7CM, Pinkpum Upgraded Hard Shoe Storage Box, 12 Pack
 * X-Large, Clear with Magnetic Doors. Read live 2026-12-09 by the merchandiser:
 * 4.5 stars, 797 reviews, $69.99 for the 12 pack, in stock with a live buy box.
 * Every figure below is read out of that read, never typed here:
 *
 *   /home/team/shared/curation/wiring-batch-2-2026-12-09/wiring-batch-2-reads-2026-12-09.csv
 *
 * Crystal's note said $66.48; the shelf price read live is $69.99 and that is
 * what prints. Her note also read the listing's "12" as a pack count, which is
 * right for the pack, but the listing's "Fit Size 12" is a shoe size, so the
 * card title carries the pack count and nothing about a shoe size.
 *
 * The page is a manifest page: src/data/closet-organization/list-manifest.json
 * holds every product fact, card-copy.json holds the lines and the page copy.
 * Piece counts, the page total and the verified stamps are all derived at render
 * time from the cards, so this script writes data only and reverting the data
 * puts the counts, the total and the stamps back.
 *
 * The page copy says "Ten" in five places because the page carried ten pieces.
 * An eleventh card makes that copy disagree with the page, so the same script
 * moves those five words to "Eleven" (Site Standard rule 5: cards and pages
 * never disagree). Nothing else in the copy changes.
 *
 * Usage:
 *   node scripts/apply-closet-pinkpum-2026-12-09.mjs            # apply
 *   node scripts/apply-closet-pinkpum-2026-12-09.mjs --dry-run  # checks and plan only
 *   node scripts/apply-closet-pinkpum-2026-12-09.mjs --revert   # restore the backup
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const CSV =
  "/home/team/shared/curation/wiring-batch-2-2026-12-09/wiring-batch-2-reads-2026-12-09.csv";
const BACKUP_DIR = "/home/team/shared/curation/wiring-pinkpum-2026-12-09";
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-09.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const ASIN = "B0F848C7CM";
const READ_DATE = "2026-12-09";
const MANIFEST_REL = "src/data/closet-organization/list-manifest.json";
const COPY_REL = "src/data/closet-organization/card-copy.json";
const PANTRY_REL = "src/routes/pantry-organization.tsx";

/** Clean human title: the pack count is honest, the shoe size stays off it. */
const CARD_TITLE = "Clear Hard Shoe Storage Boxes, 12 Pack";
const IMAGE_URL =
  "https://m.media-amazon.com/images/I/91FSw-t31QL._AC_SL1500_.jpg";
const IMAGE_ALT = `${CARD_TITLE}, from our Closet Organization Ideas list at Evergreen House`;

/** The card line: hard-sided, clear front, magnetic door, against a fabric bin. */
const CARD_LINE =
  "Hard-sided boxes with clear fronts and magnetic doors: you can see every pair and the stack holds its shape.";

const COUNT_FROM = "Ten";
const COUNT_TO = "Eleven";

function fail(message) {
  console.error(`ABORT - nothing was written. ${message}`);
  process.exit(1);
}

/* ---- helpers ------------------------------------------------------------ */

const files = new Map();
const read = (rel) => {
  if (!files.has(rel)) files.set(rel, readFileSync(`${ROOT}${rel}`, "utf8"));
  return files.get(rel);
};
const write = (rel, text) => files.set(rel, text);
const json = (rel) => JSON.parse(read(rel));
const asJson = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** One CSV row, quotes and all: the notes columns hold commas. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift().map((name) => name.trim());
  return rows
    .filter((cells) => cells.some((cell) => cell.trim().length))
    .map((cells) => {
      const entry = {};
      header.forEach((name, index) => {
        entry[name] = (cells[index] ?? "").trim();
      });
      return entry;
    });
}

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (!backup.files?.length) fail(`Backup at ${BACKUP} holds no files.`);
  for (const saved of backup.files) {
    const now = readFileSync(`${ROOT}${saved.path}`, "utf8");
    if (now !== saved.after) {
      fail(
        `${saved.path} is not the 2026-12-09 version this backup was taken from, so reverting it would drop a later change. Restore it by hand and run --revert again.`,
      );
    }
  }
  for (const saved of backup.files) {
    writeFileSync(`${ROOT}${saved.path}`, saved.before);
    console.log(`restored ${saved.path}`);
  }
  console.log(`REVERTED - ${backup.files.length} files back to their pre-2026-12-09 values.`);
  process.exit(0);
}

/* ---- the read ----------------------------------------------------------- */

const rows = parseCsv(readFileSync(CSV, "utf8"));
const row = rows.find((entry) => entry.ASIN === ASIN);
if (!row) fail(`${ASIN} is not in ${CSV}.`);
if (row.Page !== "closet organization (/closet-organization)") {
  fail(`${ASIN} is read for "${row.Page}", not the closet page.`);
}
if (row["Read Date"] !== READ_DATE) {
  fail(`${ASIN} was read on ${row["Read Date"]}, not ${READ_DATE}.`);
}
if (!/^PASS$/.test(row.Verdict)) fail(`${ASIN} verdict is "${row.Verdict}", not PASS.`);
if (row["Buy Box"] !== "Yes") fail(`${ASIN} has no live buy box ("${row["Buy Box"]}").`);

const rating = Number(row.Rating);
const reviews = Number(row["Review Count"]);
const priceText = row.Price;
if (!Number.isFinite(rating) || rating < 4.3) fail(`${ASIN} rating reads ${row.Rating}.`);
if (!Number.isFinite(reviews) || reviews < 100) fail(`${ASIN} reviews read ${row["Review Count"]}.`);
if (!/^\$[0-9]+\.[0-9]{2}$/.test(priceText)) fail(`${ASIN} price reads "${priceText}".`);
if (row["Card Figure To Print"] !== `${rating} stars, ${reviews.toLocaleString("en-US")} reviews, ${priceText}`) {
  fail(`The card figure "${row["Card Figure To Print"]}" does not match the read columns.`);
}
if (!/Size 12 pcs selected/.test(row["Set / Variant Note"])) {
  fail(`The read no longer names the 12 pack variant: ${row["Set / Variant Note"]}`);
}

/* ---- the card line ------------------------------------------------------ */

if (/[\u2013\u2014]/.test(CARD_LINE)) fail("The card line carries a dash.");
if (CARD_LINE.length < 60 || CARD_LINE.length > 110) {
  fail(`The card line is ${CARD_LINE.length} characters, outside 60 to 110.`);
}
for (const word of ["Hard-sided", "clear fronts", "magnetic doors"]) {
  if (!CARD_LINE.includes(word)) fail(`The card line does not say "${word}".`);
}

/* ---- the manifest ------------------------------------------------------- */

const manifest = json(MANIFEST_REL);
if (!Array.isArray(manifest.items)) fail("The closet manifest holds no items array.");
if (manifest.items.some((item) => item.asin === ASIN)) {
  fail(`${ASIN} is already in the closet manifest.`);
}
const onPageBefore = manifest.items.filter((item) => item.appears_on_page);
if (onPageBefore.length !== 10) {
  fail(`The closet page carries ${onPageBefore.length} cards, expected 10.`);
}

const summaryOf = (items) => ({
  verified: items.length,
  meets_star_and_buy_box_gates: items.filter(
    (item) => item.buy_box && item.star_rating !== null && item.star_rating >= 4.3,
  ).length,
  usable_on_page: items.filter((item) => item.appears_on_page).length,
  no_rating_on_listing: items.filter((item) => item.star_rating === null).length,
  below_4_3_stars: items.filter(
    (item) => item.star_rating !== null && item.star_rating < 4.3,
  ).length,
  no_buy_box: items.filter((item) => !item.buy_box).length,
  under_100_reviews: items.filter(
    (item) => item.review_count !== null && item.review_count < 100,
  ).length,
  dropped: items.filter((item) => !item.appears_on_page).length,
});
const totalOf = (items) =>
  items
    .filter((item) => item.appears_on_page)
    .reduce((cents, item) => cents + Math.round(item.price_usd * 100), 0);

const beforeTotal = totalOf(manifest.items);

manifest.items.push({
  asin: ASIN,
  title: CARD_TITLE,
  title_length: CARD_TITLE.length,
  listing_title: row["Listing Title"],
  star_rating: rating,
  review_count: reviews,
  price: priceText,
  price_usd: Number(priceText.slice(1)),
  currency: "USD",
  buy_box: true,
  stock_note: "In Stock",
  verified: READ_DATE,
  url: `https://www.amazon.com/dp/${ASIN}?tag=crystalcost09-20`,
  gate_status: "pass",
  flags: [
    "look: clear hard plastic with a magnetic door, so a shelf reads as rows of single pairs rather than one long bin; it holds its shape where a fabric bin slumps",
    "title: the listing's Fit Size 12 is a shoe size, not the pack count; the pack is 12 boxes, and the page prints $5.83 per count only as the listing's unit price",
  ],
  appears_on_page: true,
  image_url: IMAGE_URL,
  image_alt: IMAGE_ALT,
});

manifest.verified = READ_DATE;
manifest.source = `${manifest.source}; 1 further piece added on ${READ_DATE} from curation/wiring-batch-2-2026-12-09 (Pinkpum Clear Hard Shoe Storage Boxes, 12 Pack), read live that day`;
manifest.summary = summaryOf(manifest.items);
write(MANIFEST_REL, asJson(manifest));

const afterTotal = totalOf(manifest.items);

/* ---- the copy ----------------------------------------------------------- */

const copy = json(COPY_REL);
if (!copy.cards || typeof copy.cards !== "object") fail("The closet card copy holds no cards map.");
if (copy.cards[ASIN]) fail(`${ASIN} already has a card line.`);
if (Object.keys(copy.cards).length !== 10) {
  fail(`The card copy holds ${Object.keys(copy.cards).length} lines, expected 10.`);
}
copy.cards[ASIN] = CARD_LINE;

const copyFields = ["h1", "intro", "seo_title", "seo_description", "list_card_line"];
const moved = [];
for (const field of copyFields) {
  const text = copy[field];
  if (typeof text !== "string") fail(`The closet copy has no ${field}.`);
  const hits = text.split(COUNT_FROM).length - 1;
  if (hits !== 1) fail(`${COPY_REL} ${field} holds ${hits} copies of "${COUNT_FROM}", expected 1.`);
  copy[field] = text.replace(COUNT_FROM, COUNT_TO);
  moved.push(field);
}
write(COPY_REL, asJson(copy));

/** The related line on the pantry page describes this page's count. */
const pantry = read(PANTRY_REL);
const PANTRY_OLD =
  "Ten closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5 and 9, 2026.";
const PANTRY_NEW =
  "Eleven closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5 and 9, 2026.";
if (pantry.split(PANTRY_OLD).length - 1 !== 1) {
  fail(`${PANTRY_REL} does not hold the ten-piece closet related line exactly once.`);
}
write(PANTRY_REL, pantry.replace(PANTRY_OLD, PANTRY_NEW));

/* ---- the plan ----------------------------------------------------------- */

console.log(`Wiring ${ASIN} onto /closet-organization from ${CSV}`);
console.log(`  card: ${rating} stars, ${reviews} reviews, ${priceText}, in stock, live buy box`);
console.log(`  line (${CARD_LINE.length} chars): ${CARD_LINE}`);
console.log(
  `  pieces: ${onPageBefore.length} -> ${onPageBefore.length + 1}, total $${(beforeTotal / 100).toFixed(2)} -> $${(afterTotal / 100).toFixed(2)}`,
);
console.log(`  copy moved ${COUNT_FROM} -> ${COUNT_TO} in: ${moved.join(", ")}`);
console.log(`  files: ${[...files.keys()].join(", ")}`);

if (DRY) {
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}

/* ---- backup, then write ------------------------------------------------- */

const backup = {
  batch: "wiring-pinkpum-2026-12-09",
  csv: CSV,
  files: [...files.keys()].map((rel) => ({
    path: rel,
    before: readFileSync(`${ROOT}${rel}`, "utf8"),
    after: files.get(rel),
  })),
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, asJson(backup));

for (const [rel, text] of files) {
  writeFileSync(`${ROOT}${rel}`, text);
}

console.log(
  `APPLIED - ${files.size} files written, backup at ${BACKUP}. The page now derives ${onPageBefore.length + 1} pieces, $${(afterTotal / 100).toFixed(2)} and its stamps from the cards.`,
);
