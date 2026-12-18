/**
 * Laundry Room re-read, 2026-12-18.
 *
 * Brief: /home/team/shared/briefs/laundry-room-apply-2026-12-18.md
 * Source of truth: /home/team/shared/curation/laundry-room-reread-2026-12-18.csv
 *   (ten rows, read live on 2026-12-18, every row clean = yes).
 *
 * Target: src/data/laundry-room/list-manifest.json only. The post draft and
 * page-copy.json are not touched.
 *
 * What it writes:
 *   1. For each of the ten records: price, rating and review count from the
 *      CSV, and the record's own verified date set to 2026-12-18. Nothing else
 *      on a record changes.
 *   2. Price basis is the buy box price for all ten, as the brief says. The two
 *      Prime-member reads (BAGAIL $7.59, SpaceAid $109.98) stay on the basis
 *      they already had; Ulif (B0C7PVQ2N2) moves to its $109.99 buy box price.
 *   3. Header: page_item_count 9 -> 10, page_total_usd 468.60 -> 504.09 (the
 *      header was written before the tenth piece existed), and the header's own
 *      verified date and source line brought to today's read.
 *   4. The stale listing_title on B06Y3WVSFB: White -> Chrome, matching the live
 *      listing and the card.
 *
 * The page's count, total and verified stamp are summed and derived from the
 * cards at render time (src/routes/laundry-room.tsx), so reverting the data
 * puts all three back.
 *
 * Usage:
 *   node scripts/apply-laundry-reread-2026-12-18.mjs            # apply
 *   node scripts/apply-laundry-reread-2026-12-18.mjs --dry-run  # checks and plan only
 *   node scripts/apply-laundry-reread-2026-12-18.mjs --revert   # restore the backup
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const CSV = "/home/team/shared/curation/laundry-room-reread-2026-12-18.csv";
const BACKUP_DIR = "/home/team/shared/curation/laundry-room-reread-2026-12-18";
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-18.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const READ_DATE = "2026-12-18";
const REL = "src/data/laundry-room/list-manifest.json";
const SOURCE =
  "/home/team/shared/curation/laundry-room-reread-2026-12-18.csv (live read of 2026-12-18, mobile and desktop product pages, buy box price)";
const LIST_STATUS =
  "Crystal's ten piece pool, every piece read live on Amazon on 2026-12-18";

/** The one listing_title that is stale: the live listing opens on Chrome. */
const TITLE_FIX = {
  asin: "B06Y3WVSFB",
  from: "mDesign Wall Mount Ironing Board Holder with Basket, White",
  to: "mDesign Wall Mount Ironing Board Holder with Basket, Chrome",
};

/** The header the brief names: 9 and 468.60, written before the tenth piece. */
const HEADER_FROM = { count: 9, total: 468.6 };
const HEADER_TO = { count: 10, total: 504.09 };

function fail(message) {
  console.error(`ABORT - nothing was written. ${message}`);
  process.exit(1);
}

/* ---- CSV ---------------------------------------------------------------- */

/** One CSV row, quotes and all: the notes column holds commas. */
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
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.some((cell) => cell !== ""));
  return body.map((cells) =>
    Object.fromEntries(header.map((name, index) => [name, cells[index] ?? ""])),
  );
}

const money = (value) => Number(String(value).replace(/[$,]/g, ""));
const count = (value) => Number(String(value).replace(/,/g, ""));
/** Pretty JSON with short string arrays kept on one line, the file's own shape. */
const asJson = (value) =>
  `${JSON.stringify(value, null, 2)
    .replace(/\[\n\s+("[^"\n]*"(?:,\n\s+"[^"\n]*")*)\n\s+\]/g, (_, inner) => {
      const items = inner
        .split(/,\n\s+/)
        .map((part) => part.trim())
        .join(", ");
      return `[${items}]`;
    })}\n`;

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (!backup.files?.length) fail(`Backup at ${BACKUP} holds no files.`);
  for (const saved of backup.files) {
    const now = readFileSync(`${ROOT}${saved.path}`, "utf8");
    if (now !== saved.after) {
      fail(
        `${saved.path} is not the 2026-12-18 version this backup was taken from, so reverting it would drop a later change. Restore it by hand and run --revert again.`,
      );
    }
  }
  for (const saved of backup.files) {
    writeFileSync(`${ROOT}${saved.path}`, saved.before);
    console.log(`restored ${saved.path}`);
  }
  console.log(
    `REVERTED - ${backup.files.length} file back to its pre-2026-12-18 values.`,
  );
  process.exit(0);
}

/* ---- read the re-read --------------------------------------------------- */

const rows = parseCsv(readFileSync(CSV, "utf8"));
if (rows.length !== 10) fail(`The CSV holds ${rows.length} rows, expected 10.`);

const manifestText = readFileSync(`${ROOT}${REL}`, "utf8");
const manifest = JSON.parse(manifestText);
if (manifest.items.length !== 10) {
  fail(`The manifest holds ${manifest.items.length} records, expected 10.`);
}

if (
  manifest.page_item_count !== HEADER_FROM.count ||
  Math.round(manifest.page_total_usd * 100) !== Math.round(HEADER_FROM.total * 100)
) {
  fail(
    `The manifest header reads ${manifest.page_item_count} / $${manifest.page_total_usd}, not the 9 / $468.60 this pass replaces. It may already have been applied.`,
  );
}

/* ---- apply the ten reads ------------------------------------------------ */

const changes = [];

for (const row of rows) {
  const asin = row.asin;
  const item = manifest.items.find((entry) => entry.asin === asin);
  if (!item) fail(`${asin} is in the CSV and not in the manifest.`);
  if (row.clean !== "yes") fail(`${asin} is not clean in the CSV (clean = ${row.clean}).`);
  if (row.buy_box !== "yes") fail(`${asin} has no buy box in the CSV.`);

  const oldPrice = money(row.old_price);
  const newPrice = money(row.new_price);
  const oldRating = Number(row.old_rating);
  const newRating = Number(row.new_rating);
  const oldReviews = count(row.old_reviews);
  const newReviews = count(row.new_reviews);

  if (!Number.isFinite(newPrice) || !Number.isFinite(newRating) || !Number.isFinite(newReviews)) {
    fail(`${asin} has a missing new price, rating or review count in the CSV.`);
  }
  if (newRating < 4.3) fail(`${asin} reads ${newRating} stars, under the 4.3 floor.`);

  /* Preconditions: the manifest must still hold the figures the CSV read from. */
  if (Math.round(item.price_usd * 100) !== Math.round(oldPrice * 100)) {
    fail(
      `${asin} is $${item.price_usd.toFixed(2)} in the manifest, the CSV's old_price is $${oldPrice.toFixed(2)}.`,
    );
  }
  if (item.star_rating !== oldRating) {
    fail(`${asin} is ${item.star_rating} stars in the manifest, the CSV's old_rating is ${oldRating}.`);
  }
  if (item.review_count !== oldReviews) {
    fail(
      `${asin} has ${item.review_count} reviews in the manifest, the CSV's old_reviews is ${oldReviews}.`,
    );
  }
  if (item.verified === READ_DATE) {
    fail(`${asin} already carries ${READ_DATE}, so this pass has been applied.`);
  }

  if (Math.round(newPrice * 100) !== Math.round(item.price_usd * 100)) {
    changes.push(`${asin} ${row.card_title}: price $${item.price_usd.toFixed(2)} -> $${newPrice.toFixed(2)}`);
    item.price_usd = newPrice;
    item.price = `$${newPrice.toFixed(2)}`;
  }
  if (newRating !== item.star_rating) {
    changes.push(`${asin} ${row.card_title}: rating ${item.star_rating} -> ${newRating}`);
    item.star_rating = newRating;
  }
  if (newReviews !== item.review_count) {
    changes.push(`${asin} ${row.card_title}: reviews ${item.review_count} -> ${newReviews}`);
    item.review_count = newReviews;
  }
  item.verified = READ_DATE;
}

/* ---- the stale listing title ------------------------------------------- */

const titleItem = manifest.items.find((entry) => entry.asin === TITLE_FIX.asin);
if (!titleItem) fail(`${TITLE_FIX.asin} is not in the manifest.`);
if (titleItem.listing_title !== TITLE_FIX.from) {
  fail(
    `${TITLE_FIX.asin} listing_title reads "${titleItem.listing_title}", not the stale White title this pass replaces.`,
  );
}
titleItem.listing_title = TITLE_FIX.to;
changes.push(`${TITLE_FIX.asin} listing_title: White -> Chrome`);

/* ---- the header --------------------------------------------------------- */

const onPage = manifest.items.filter((item) => item.appears_on_page);
const totalCents = onPage.reduce(
  (cents, item) => cents + Math.round(item.price_usd * 100),
  0,
);
const total = totalCents / 100;
if (onPage.length !== HEADER_TO.count || Math.round(total * 100) !== Math.round(HEADER_TO.total * 100)) {
  fail(
    `The cards sum to ${onPage.length} pieces / $${total.toFixed(2)}, not the 10 / $504.09 the brief expects.`,
  );
}
manifest.page_item_count = HEADER_TO.count;
manifest.page_total_usd = HEADER_TO.total;
manifest.verified = READ_DATE;
manifest.list_status = LIST_STATUS;
manifest.source = SOURCE;

/* ---- the plan ----------------------------------------------------------- */

console.log(`Re-read applied from ${CSV}`);
console.log(`${changes.length} changes:`);
for (const line of changes) console.log(`  ${line}`);
console.log(
  `Header: page_item_count ${HEADER_FROM.count} -> ${manifest.page_item_count}, page_total_usd ${HEADER_FROM.total.toFixed(2)} -> ${manifest.page_total_usd.toFixed(2)}`,
);
console.log(
  `Cards: ${onPage.length} pieces, $${total.toFixed(2)} together, every record dated ${READ_DATE}.`,
);

if (DRY) {
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}

/* ---- backup, then write ------------------------------------------------- */

const after = asJson(manifest);
const backup = {
  batch: "laundry-room-reread-2026-12-18",
  csv: CSV,
  files: [{ path: REL, before: manifestText, after }],
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, asJson(backup));
writeFileSync(`${ROOT}${REL}`, after);

console.log(
  `APPLIED - ${REL} written, backup at ${BACKUP}. The page's count, total and stamp derive from the cards.`,
);
