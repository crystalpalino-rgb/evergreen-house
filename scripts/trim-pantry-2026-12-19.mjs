/**
 * Trim the Wildone container set off /pantry-organization, back to twelve.
 *
 * Brief: /home/team/shared/briefs/pantry-trim-and-post-fixes-2026-12-19.md
 * ASIN: B089LL8PTJ (Wildone Airtight Food Storage Containers with Lids, 14 Piece Set)
 *
 * The page carried 13 pieces against the 8 to 12 rule, and Crystal's own post
 * already said "twelve" and "the three container sets are clear plastic". The
 * merchandiser's pick is the fourth container set on the page: the CHEFSTORY
 * set is the same 14-piece format at a lower price with more reviews (owner
 * decision 119), this one is not pinned, and cutting it restores both of her
 * sentences. The piece itself is healthy (4.6 stars, live buy box), so this is
 * a reversible page trim, not a defect hold: its full record is parked in the
 * backup and --revert puts it back.
 *
 * What it writes:
 *   1. src/data/pantry-organization/list-manifest.json: the record comes out
 *      of `items`; the header count, the verified date and the summary counts
 *      are re-derived from the twelve that remain; the source note records
 *      the trim.
 *   2. src/data/pantry-organization/card-copy.json: the ASIN's line comes out
 *      of `cards`; the typed date list in seo_description and list_card_line
 *      drops the 17th, which was the trimmed card's read date.
 *   3. src/lib/list-products.ts: the ASIN's imageSize entry and its comment
 *      come out, so the product page goes with the card and no sitemap entry
 *      404s.
 *   4. public/sitemap-products.xml and public/sitemap-images.xml: the product
 *      page's <url> block comes out of each.
 *
 * Usage:
 *   node scripts/trim-pantry-2026-12-19.mjs --dry-run
 *   node scripts/trim-pantry-2026-12-19.mjs --apply
 *   node scripts/trim-pantry-2026-12-19.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const BACKUP_DIR = `${ROOT}curation/pantry-organization-2026-12`;
const BACKUP = `${BACKUP_DIR}/trim-pantry-backup-2026-12-19.json`;

const MANIFEST_REL = "src/data/pantry-organization/list-manifest.json";
const COPY_REL = "src/data/pantry-organization/card-copy.json";
const LIST_PRODUCTS_REL = "src/lib/list-products.ts";
const SITEMAPS = ["public/sitemap-products.xml", "public/sitemap-images.xml"];

const ASIN = "B089LL8PTJ";
const SLUG = "wildone-airtight-food-storage-containers-with-lids-14-piece-set";
const EXPECT_COUNT = 12;
const EXPECT_TOTAL = 369.92;
const EXPECT_MIN = 8.99;
const EXPECT_MAX = 112.95;
const EXPECT_LATEST_STAMP = "2026-12-16";

const IMAGE_SIZE_LINES = [
  "      /* The Wildone containers wired on 2026-12-17. */\n",
  `      ${ASIN}: [806, 1187],\n`,
];

const SOURCE_SUFFIX =
  "; the Wildone Airtight Food Storage Containers with Lids, 14 Piece Set (B089LL8PTJ) trimmed off the page on 2026-12-19 to hold the page at twelve, its record parked in curation/pantry-organization-2026-12/trim-pantry-backup-2026-12-19.json";

const DATE_FROM = "December 5, 9, 12, 16 and 17, 2026";
const DATE_TO = "December 5, 9, 12 and 16, 2026";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const read = (rel) => readFileSync(`${ROOT}${rel}`, "utf8");
const write = (rel, text) => writeFileSync(`${ROOT}${rel}`, text);
const json = (obj) => `${JSON.stringify(obj, null, 2)}\n`;

function abort(reasons) {
  for (const r of reasons) console.error(`  FAIL: ${r}`);
  console.error("ABORT - nothing was written");
  process.exit(1);
}

const failures = [];

/** The one <url> block holding the trimmed product page, cut out of a sitemap. */
function cutUrlBlock(text, slug) {
  const at = text.indexOf(slug);
  if (at === -1) return null;
  if (text.indexOf(slug, at + slug.length) !== -1) return { error: "slug appears twice" };
  const start = text.lastIndexOf("  <url>\n", at);
  const end = text.indexOf("  </url>\n", at);
  if (start === -1 || end === -1) return { error: "no enclosing <url> block" };
  const stop = end + "  </url>\n".length;
  return {
    start,
    block: text.slice(start, stop),
    rest: text.slice(0, start) + text.slice(stop),
  };
}

/* ---------- revert ---------- */
if (REVERT) {
  if (!existsSync(BACKUP)) abort([`no backup at ${BACKUP}`]);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  write(MANIFEST_REL, backup.files[MANIFEST_REL]);
  write(COPY_REL, backup.files[COPY_REL]);
  write(LIST_PRODUCTS_REL, backup.files[LIST_PRODUCTS_REL]);
  for (const rel of SITEMAPS) {
    const cut = backup.sitemaps?.[rel];
    if (!cut) continue;
    const text = read(rel);
    if (text.includes(SLUG)) continue;
    write(rel, text.slice(0, cut.start) + cut.block + text.slice(cut.start));
  }
  console.log(`REVERTED: ${ASIN} is back on /pantry-organization (13 pieces).`);
  console.log(`  restored ${MANIFEST_REL}, ${COPY_REL}, ${LIST_PRODUCTS_REL} from ${BACKUP}`);
  console.log(`  restored the product page entries in ${SITEMAPS.join(", ")}`);
  process.exit(0);
}

/* ---------- checks: everything before the first write ---------- */
const manifestText = read(MANIFEST_REL);
const copyText = read(COPY_REL);
const listProductsText = read(LIST_PRODUCTS_REL);

const manifest = JSON.parse(manifestText);
const copy = JSON.parse(copyText);

const manifestHits = manifest.items.filter((i) => i.asin === ASIN);
if (manifestHits.length !== 1)
  failures.push(`manifest should carry ${ASIN} once, found ${manifestHits.length}`);
if (manifest.items.length !== 13)
  failures.push(`manifest items should be 13, found ${manifest.items.length}`);
if (Object.prototype.hasOwnProperty.call(copy.cards, ASIN) !== true)
  failures.push(`card-copy should carry a line for ${ASIN}`);
if (Object.keys(copy.cards).length !== 13)
  failures.push(`card-copy cards should be 13, found ${Object.keys(copy.cards).length}`);

for (const line of IMAGE_SIZE_LINES) {
  const hits = listProductsText.split(line).length - 1;
  if (hits !== 1) failures.push(`list-products.ts should carry ${JSON.stringify(line.trim())} once, found ${hits}`);
}

/* The piece must not be pinned, and no other page may hardcode it. */
for (const ref of [
  "src/data/pins/manifest.json",
  "src/data/edits/manifest.json",
  "src/data/holiday-sets.json",
  "src/data/holiday-hidden-products.json",
]) {
  if (!existsSync(`${ROOT}${ref}`)) continue;
  if (read(ref).includes(ASIN)) failures.push(`${ref} references ${ASIN}`);
}
const blogDir = `${ROOT}src/routes/blog`;
if (existsSync(blogDir)) {
  for (const f of readdirSync(blogDir)) {
    const text = read(`src/routes/blog/${f}`);
    if (text.includes(ASIN) || text.includes(SLUG))
      failures.push(`src/routes/blog/${f} references ${ASIN} or its product slug`);
  }
}

/* The twelve that remain: count, total, range, latest stamp. */
const remaining = manifest.items.filter((i) => i.asin !== ASIN);
const total = Math.round(remaining.reduce((s, i) => s + i.price_usd, 0) * 100) / 100;
const prices = remaining.map((i) => i.price_usd);
const latestStamp = remaining.map((i) => i.verified).sort().at(-1);
if (remaining.length !== EXPECT_COUNT)
  failures.push(`remaining count should be ${EXPECT_COUNT}, got ${remaining.length}`);
if (total !== EXPECT_TOTAL) failures.push(`remaining total should be ${EXPECT_TOTAL}, got ${total}`);
if (Math.min(...prices) !== EXPECT_MIN || Math.max(...prices) !== EXPECT_MAX)
  failures.push(
    `remaining range should be ${EXPECT_MIN} to ${EXPECT_MAX}, got ${Math.min(...prices)} to ${Math.max(...prices)}`,
  );
if (latestStamp !== EXPECT_LATEST_STAMP)
  failures.push(`latest remaining stamp should be ${EXPECT_LATEST_STAMP}, got ${latestStamp}`);
for (const i of remaining) {
  if (!i.appears_on_page || !i.buy_box)
    failures.push(`${i.asin} would not print (appears_on_page/buy_box)`);
  if (i.star_rating !== null && i.star_rating < 4.3) failures.push(`${i.asin} is under 4.3 stars`);
  if (!copy.cards[i.asin]) failures.push(`card-copy has no line for ${i.asin}`);
}

/* The copy edits must apply cleanly. */
if (!copy.seo_description.includes(DATE_FROM))
  failures.push(`seo_description does not carry "${DATE_FROM}"`);
if (!copy.list_card_line.includes(DATE_FROM))
  failures.push(`list_card_line does not carry "${DATE_FROM}"`);
if (/[\u2014\u2013]/.test(SOURCE_SUFFIX)) failures.push("source note carries an em-dash or en-dash");
if (existsSync(BACKUP)) failures.push(`backup already exists at ${BACKUP} (revert first, or inspect it)`);

/* The product page's entry in each sitemap, to cut out and to restore. */
const sitemapCuts = {};
for (const rel of SITEMAPS) {
  const cut = cutUrlBlock(read(rel), SLUG);
  if (!cut || cut.error) failures.push(`${rel}: ${cut?.error ?? `no ${SLUG} entry to remove`}`);
  else sitemapCuts[rel] = cut;
}

if (failures.length) abort(failures);

/* ---------- the plan ---------- */
const trimmedRecord = manifest.items.find((i) => i.asin === ASIN);

/* The manifest is edited as text, so the records that stay keep the exact
   bytes they had (JSON.stringify would reflow the one-line flags arrays). */
function dropRecordBlock(text, asin) {
  const marker = `    {\n      "asin": "${asin}",`;
  const starts = text.split(marker).length - 1;
  if (starts !== 1) abort([`manifest record block for ${asin} found ${starts} times`]);
  const start = text.indexOf(marker);
  const endComma = text.indexOf("\n    },\n", start);
  const endPlain = text.indexOf("\n    }\n", start);
  if (endComma !== -1 && (endPlain === -1 || endComma < endPlain)) {
    return text.slice(0, start) + text.slice(endComma + "\n    },\n".length);
  }
  if (endPlain === -1) abort([`manifest record block for ${asin} has no closing brace`]);
  /* Last record in the array: the comma after the record before it goes too. */
  const before = text.slice(0, start).replace(/,\n$/, "\n");
  return before + text.slice(endPlain + "\n    }\n".length);
}
function replaceLine(text, indent, key, newLine) {
  const re = new RegExp(`^${indent}${JSON.stringify(key)}: .*$`, "m");
  const hits = text.match(new RegExp(re.source, "gm")) || [];
  if (hits.length !== 1)
    abort([`manifest line for ${key} at indent ${indent.length} found ${hits.length} times`]);
  return text.replace(re, () => newLine);
}

const nextManifestText = (() => {
  let t = dropRecordBlock(manifestText, ASIN);
  t = replaceLine(t, "  ", "list_item_count", `  "list_item_count": ${remaining.length},`);
  t = replaceLine(t, "  ", "verified", `  "verified": ${JSON.stringify(latestStamp)},`);
  t = replaceLine(t, "  ", "source", `  "source": ${JSON.stringify(manifest.source + SOURCE_SUFFIX)},`);
  t = replaceLine(t, "    ", "verified", `    "verified": ${remaining.length},`);
  t = replaceLine(
    t,
    "    ",
    "meets_star_and_buy_box_gates",
    `    "meets_star_and_buy_box_gates": ${remaining.length},`,
  );
  t = replaceLine(t, "    ", "usable_on_page", `    "usable_on_page": ${remaining.length},`);
  return t;
})();

/* The text edit must parse to exactly the object the checks described. */
const nextManifest = JSON.parse(nextManifestText);
if (
  nextManifest.items.length !== EXPECT_COUNT ||
  nextManifest.list_item_count !== EXPECT_COUNT ||
  nextManifest.verified !== EXPECT_LATEST_STAMP ||
  nextManifest.summary.verified !== EXPECT_COUNT ||
  nextManifest.summary.meets_star_and_buy_box_gates !== EXPECT_COUNT ||
  nextManifest.summary.usable_on_page !== EXPECT_COUNT ||
  nextManifest.items.some((i) => i.asin === ASIN)
) {
  abort(["the manifest edit did not land on the brief's 12 pieces"]);
}
if (JSON.stringify(nextManifest.items) !== JSON.stringify(remaining))
  abort(["the manifest items changed in a way the brief did not ask for"]);

/* The card-copy cards object is edited as text too, so the lines that stay
   keep their exact bytes and key order. */
const nextCopyText = (() => {
  const marker = `    "${ASIN}": `;
  const hits = copyText.split(marker).length - 1;
  if (hits !== 1) abort([`card-copy line for ${ASIN} found ${hits} times`]);
  const at = copyText.indexOf(marker);
  const lineEnd = copyText.indexOf("\n", at);
  let t;
  if (copyText[lineEnd - 1] === ",") {
    /* Not the last key: drop the whole line. */
    t = copyText.slice(0, at) + copyText.slice(lineEnd + 1);
  } else {
    /* Last key: the previous line's trailing comma comes off with it. */
    const prevComma = copyText.lastIndexOf(",\n", at);
    t = copyText.slice(0, prevComma) + "\n" + copyText.slice(lineEnd + 1);
  }
  return t.split(DATE_FROM).join(DATE_TO);
})();

const nextCopy = JSON.parse(nextCopyText);
if (
  nextCopy.cards[ASIN] !== undefined ||
  Object.keys(nextCopy.cards).length !== EXPECT_COUNT ||
  nextCopy.seo_description.includes("17, 2026") ||
  !nextCopy.seo_description.includes(DATE_TO) ||
  !nextCopy.list_card_line.includes(DATE_TO)
) {
  abort(["the card-copy edit did not land on the brief's 12 cards and dates"]);
}

const nextListProductsText = IMAGE_SIZE_LINES.reduce(
  (t, line) => t.replace(line, ""),
  listProductsText,
);

console.log(`${DRY ? "DRY RUN" : "APPLY"}: trim ${ASIN} off /pantry-organization`);
console.log(`  manifest: 13 -> ${nextManifest.items.length} items, header ${nextManifest.list_item_count} / $${EXPECT_TOTAL}`);
console.log(`  card-copy: 13 -> ${Object.keys(nextCopy.cards).length} cards, dates "${DATE_TO}"`);
console.log(`  list-products.ts: imageSize entry ${ASIN} removed`);
console.log(`  sitemaps: the product page entry removed from ${SITEMAPS.join(", ")}`);
console.log(`  parked record: ${trimmedRecord.title} (${trimmedRecord.price})`);
console.log(`  backup: ${BACKUP}`);

if (DRY) {
  console.log("DRY RUN complete - nothing was written");
  process.exit(0);
}

/* ---------- write: backup first, then the files ---------- */
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(
  BACKUP,
  json({
    trimmed_on: "2026-12-19",
    asin: ASIN,
    slug: SLUG,
    reason:
      "Page carried 13 pieces against the 8 to 12 rule; fourth container set on the page, not pinned, CHEFSTORY (owner decision 119) stays. Piece itself healthy, trimmed reversibly.",
    rollback: "node scripts/trim-pantry-2026-12-19.mjs --revert",
    parked_record: trimmedRecord,
    files: {
      [MANIFEST_REL]: manifestText,
      [COPY_REL]: copyText,
      [LIST_PRODUCTS_REL]: listProductsText,
    },
    sitemaps: Object.fromEntries(
      Object.entries(sitemapCuts).map(([rel, cut]) => [rel, { start: cut.start, block: cut.block }]),
    ),
  }),
);

write(MANIFEST_REL, nextManifestText);
write(COPY_REL, nextCopyText);
write(LIST_PRODUCTS_REL, nextListProductsText);
for (const rel of SITEMAPS) write(rel, sitemapCuts[rel].rest);

console.log("APPLIED. Revert with --revert.");
