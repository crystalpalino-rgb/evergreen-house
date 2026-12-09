/**
 * January Reset re-read, 2026-12-09.
 *
 * Brief: /home/team/shared/briefs/january-apply-2026-12-09.md
 * Source of truth: /home/team/shared/curation/january-reread-2026-12-09/
 *   products-verified-2026-12-09.csv (browser reads of the listings, 2026-12-09).
 *
 * Every figure this script writes is read out of that CSV at run time. Nothing
 * about a product is restated in this file. Where the CSV's card_* value and its
 * live_* value differ, live_* wins; the card_* value is only used as a
 * precondition, so the script refuses to run against a manifest that has already
 * moved instead of quietly overwriting a newer read.
 *
 * The four pages, their manifests and what changes:
 *   /new-year-organized-home      src/data/new-year-organized-home/list-manifest.json
 *   /meal-prep-kitchen-reset      src/data/meal-prep-kitchen-reset/list-manifest.json
 *   /small-space-home-fitness     src/data/small-space-home-fitness/list-manifest.json
 *   /wellness-at-home             src/data/wellness-at-home/list-manifest.json
 *
 * The LEUCHTTURM1917 notebook (B0095FFUM4) comes off /wellness-at-home: its only
 * offer is used stock, so it has no new-copy buy box. It is parked in the
 * manifest, never deleted, and no substitute is pulled in: that page ships at
 * seven pieces and its copy says so.
 *
 * Page totals and piece counts are summed at render time from the cards, and the
 * page stamps are derived from the cards (cardReadDate in src/lib/card-copy.ts),
 * so this script writes data only: the totals, the counts and the stamps follow
 * on their own, and reverting the data puts them back.
 *
 * Usage:
 *   node scripts/apply-january-reread-2026-12-09.mjs            # apply
 *   node scripts/apply-january-reread-2026-12-09.mjs --dry-run  # checks and plan only
 *   node scripts/apply-january-reread-2026-12-09.mjs --revert   # restore the backup
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const CSV =
  "/home/team/shared/curation/january-reread-2026-12-09/products-verified-2026-12-09.csv";
const BACKUP_DIR = "/home/team/shared/curation/january-reread-2026-12-09";
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-09.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const READ_DATE = "2026-12-09";
const SOURCE = "live Amazon product pages re-read on 2026-12-09 in a browser";
const PAGES = [
  "new-year-organized-home",
  "meal-prep-kitchen-reset",
  "small-space-home-fitness",
  "wellness-at-home",
];

/** The notebook: only used stock on the listing, so it has no new-copy buy box. */
const PARKED = {
  asin: "B0095FFUM4",
  reason: "fail_no_new_copy_buy_box",
  detail:
    "no new-copy buy box: the only offer on the listing is used stock, so the card is parked until new copies are back",
};

/** The count word on the wellness page's own copy and on its three siblings. */
const WELLNESS_COUNT_OLD =
  "Eight quiet pieces for the part of January that is not about doing more.";
const WELLNESS_COUNT_NEW =
  "Seven quiet pieces for the part of January that is not about doing more.";
const WELLNESS_INTRO_TAIL =
  " The dotted notebook that used to sit here is only sold used right now, so it comes off the list until new copies are back, and the page ships at seven.";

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

/* ---- files -------------------------------------------------------------- */

const files = new Map(); // repo-relative path -> current text
function read(rel) {
  if (!files.has(rel)) files.set(rel, readFileSync(`${ROOT}${rel}`, "utf8"));
  return files.get(rel);
}
const json = (rel) => JSON.parse(read(rel));
const write = (rel, text) => files.set(rel, text);
const asJson = (value) => `${JSON.stringify(value, null, 2)}\n`;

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
  console.log(
    `REVERTED - ${backup.files.length} files back to their pre-2026-12-09 values.`,
  );
  process.exit(0);
}

/* ---- read the re-read --------------------------------------------------- */

const rows = parseCsv(readFileSync(CSV, "utf8"));
if (rows.length !== 31) fail(`The CSV holds ${rows.length} rows, expected 31.`);
const byPage = new Map(PAGES.map((page) => [page, []]));
for (const row of rows) {
  if (!byPage.has(row.page)) fail(`Unknown page in the CSV: ${row.page}`);
  byPage.get(row.page).push(row);
}

/* ---- build the new manifests ------------------------------------------- */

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

const changes = [];
const totals = [];
const touched = new Set();

for (const page of PAGES) {
  const rel = `src/data/${page}/list-manifest.json`;
  touched.add(rel);
  const manifest = json(rel);
  const pageRows = byPage.get(page);
  const onPage = manifest.items.filter((item) => item.appears_on_page);
  if (pageRows.length !== onPage.length) {
    fail(
      `${page}: the CSV holds ${pageRows.length} cards and the page renders ${onPage.length}.`,
    );
  }
  const beforeTotal = totalOf(manifest.items);

  for (const row of pageRows) {
    const item = manifest.items.find((entry) => entry.asin === row.asin);
    if (!item) fail(`${page}: ${row.asin} is in the CSV and not in the manifest.`);

    if (row.asin === PARKED.asin) {
      if (item.appears_on_page === false) {
        fail(`${page}: ${row.asin} is already parked, so this pass has been applied.`);
      }
      item.buy_box = false;
      item.stock_note = row.stock;
      item.gate_status = PARKED.reason;
      item.flags = [PARKED.detail];
      item.appears_on_page = false;
      manifest.drops = manifest.drops ?? [];
      manifest.drops.push({
        asin: row.asin,
        title: row.card_title,
        reason: PARKED.reason,
        detail: PARKED.detail,
      });
      changes.push(
        `${page} ${row.asin} ${row.card_title}: off the page, parked (no new-copy buy box), figures left at the last new-copy read`,
      );
      continue;
    }

    const cardPrice = money(row.card_price);
    const cardCount = count(row.card_count);
    const cardRating = Number(row.card_rating);
    if (Math.round(item.price_usd * 100) !== Math.round(cardPrice * 100)) {
      fail(
        `${page}: ${row.asin} is $${item.price_usd.toFixed(2)} in the manifest, the CSV's card_price is $${cardPrice.toFixed(2)}.`,
      );
    }
    if (item.star_rating !== cardRating) {
      fail(
        `${page}: ${row.asin} is ${item.star_rating} stars in the manifest, the CSV's card_rating is ${cardRating}.`,
      );
    }
    if (item.review_count !== cardCount) {
      fail(
        `${page}: ${row.asin} has ${item.review_count} reviews in the manifest, the CSV's card_count is ${cardCount}.`,
      );
    }

    const livePrice = money(row.live_price);
    const liveCount = count(row.live_count);
    const liveRating = Number(row.live_rating);
    if (!Number.isFinite(livePrice) || !Number.isFinite(liveCount)) {
      fail(`${page}: ${row.asin} has no live price or count in the CSV.`);
    }
    if (liveRating < 4.3) {
      fail(`${page}: ${row.asin} reads ${liveRating} stars live, under the 4.3 floor.`);
    }
    if (row.buy_box !== "yes") {
      fail(`${page}: ${row.asin} has no buy box in the CSV.`);
    }

    if (Math.round(livePrice * 100) !== Math.round(item.price_usd * 100)) {
      changes.push(
        `${page} ${row.asin} ${row.card_title}: price $${item.price_usd.toFixed(2)} -> $${livePrice.toFixed(2)}`,
      );
      item.price_usd = livePrice;
      item.price = `$${livePrice.toFixed(2)}`;
    }
    if (liveRating !== item.star_rating) {
      changes.push(
        `${page} ${row.asin} ${row.card_title}: rating ${item.star_rating} -> ${liveRating}`,
      );
      item.star_rating = liveRating;
    }
    if (liveCount !== item.review_count) {
      changes.push(
        `${page} ${row.asin} ${row.card_title}: reviews ${item.review_count} -> ${liveCount}`,
      );
      item.review_count = liveCount;
    }
    item.verified = READ_DATE;
  }

  manifest.verified = READ_DATE;
  manifest.source = SOURCE;
  manifest.summary = summaryOf(manifest.items);
  const afterTotal = totalOf(manifest.items);
  totals.push({
    page,
    pieces: manifest.items.filter((item) => item.appears_on_page).length,
    before: beforeTotal / 100,
    after: afterTotal / 100,
  });
  write(rel, asJson(manifest));
}

/* ---- copy: wellness ships at seven ------------------------------------- */

const copyRel = "src/data/wellness-at-home/card-copy.json";
touched.add(copyRel);
const copy = json(copyRel);
if (!copy.intro.startsWith("Eight pieces for the part of January")) {
  fail(`wellness card copy intro no longer opens on "Eight pieces": ${copy.intro.slice(0, 60)}`);
}
if (!copy.intro.endsWith("every day.")) {
  fail(`wellness card copy intro no longer ends on "every day.": ${copy.intro.slice(-60)}`);
}
copy.intro = `Seven pieces for the part of January${copy.intro.slice(
  "Eight pieces for the part of January".length,
)}${WELLNESS_INTRO_TAIL}`;
if (!copy.seo_description.startsWith("Eight wellness pieces")) {
  fail("wellness seo_description no longer opens on \"Eight wellness pieces\".");
}
copy.seo_description = copy.seo_description.replace(
  "Eight wellness pieces",
  "Seven wellness pieces",
);
if (copy.list_card_line !== WELLNESS_COUNT_OLD) {
  fail(`wellness list_card_line reads "${copy.list_card_line}", expected the eight line.`);
}
copy.list_card_line = WELLNESS_COUNT_NEW;
write(copyRel, asJson(copy));

/** The wellness line in the related block of the other three January pages. */
for (const page of PAGES) {
  if (page === "wellness-at-home") continue;
  const rel = `src/routes/${page}.tsx`;
  const text = read(rel);
  const hits = text.split(WELLNESS_COUNT_OLD).length - 1;
  if (hits !== 1) fail(`${rel} holds ${hits} copies of the wellness related line, expected 1.`);
  write(rel, text.split(WELLNESS_COUNT_OLD).join(WELLNESS_COUNT_NEW));
}

/* ---- the plan ----------------------------------------------------------- */

console.log(`Re-read applied from ${CSV}`);
console.log(`${changes.length} card figures moved:`);
for (const line of changes) console.log(`  ${line}`);
console.log("Page totals, recomputed from the cards:");
for (const entry of totals) {
  console.log(
    `  ${entry.page}: ${entry.pieces} pieces, $${entry.after.toFixed(2)} (was ${entry.before.toFixed(2)})`,
  );
}

if (DRY) {
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}

/* ---- backup, then write ------------------------------------------------- */

const backup = {
  batch: "january-reread-2026-12-09",
  csv: CSV,
  files: [...touched].map((rel) => ({
    path: rel,
    before: readFileSync(`${ROOT}${rel}`, "utf8"),
    after: files.get(rel),
  })),
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, asJson(backup));

for (const rel of touched) {
  writeFileSync(`${ROOT}${rel}`, files.get(rel));
}

console.log(
  `APPLIED - ${touched.size} files written, backup at ${BACKUP}. The notebook is parked and the stamps now derive from the cards.`,
);
