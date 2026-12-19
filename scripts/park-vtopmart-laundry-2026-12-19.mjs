/**
 * Park the Vtopmart laundry pod and dryer sheet holder set off /laundry-room.
 *
 * Brief: /home/team/shared/briefs/laundry-room-vtopmart-hold-2026-12-19.md
 * ASIN: B0FYNJR4CV (Vtopmart Laundry Pod and Dryer Sheet Holder Set, 4 Piece)
 *
 * On 2026-12-19 the Amazon listing read "Currently unavailable. We don't know
 * when or if this item will be back in stock." with no Add to Cart. No buy box
 * comes off the public pages, parked and reversible (owner standing rule).
 * The piece is not pinned and /laundry-room is not a pin page.
 *
 * What it writes:
 *   1. src/data/laundry-room/list-manifest.json: the record comes out of
 *      `items`; the header count and total are re-derived from the nine that
 *      remain (9 / $476.59); the summary note states the shortfall.
 *   2. src/data/laundry-room/page-copy.json: the record comes out of `items`,
 *      the shortfall line is added, and "a pod holder" comes out of
 *      seo_description so the meta line matches the nine cards.
 *   3. src/lib/list-products.ts: the ASIN's imageSize entry comes out, so the
 *      product page goes with the card and no sitemap entry 404s.
 *
 * The original record is parked in the backup, never deleted: --revert puts
 * all three files back exactly as they were in one command.
 *
 * Usage:
 *   node scripts/park-vtopmart-laundry-2026-12-19.mjs --dry-run
 *   node scripts/park-vtopmart-laundry-2026-12-19.mjs --apply
 *   node scripts/park-vtopmart-laundry-2026-12-19.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const BACKUP_DIR = `${ROOT}curation/laundry-room-2026-12`;
const BACKUP = `${BACKUP_DIR}/park-vtopmart-backup-2026-12-19.json`;

const MANIFEST_REL = "src/data/laundry-room/list-manifest.json";
const COPY_REL = "src/data/laundry-room/page-copy.json";
const LIST_PRODUCTS_REL = "src/lib/list-products.ts";
/* The product page leaves with the card (list-products.ts builds it from the
   manifest), so its sitemap entry leaves too: a sitemap never lists a 404. */
const SITEMAPS = ["public/sitemap-products.xml", "public/sitemap-images.xml"];

const ASIN = "B0FYNJR4CV";
const SLUG = "vtopmart-laundry-pod-and-dryer-sheet-holder-set-4-piece";
const EXPECT_COUNT = 9;
const EXPECT_TOTAL = 476.59;
const EXPECT_MIN = 7.59;
const EXPECT_MAX = 109.99;
const EXPECT_STAMP = "2026-12-18";
const EXPECT_TOTAL_LABEL = "$476.59";

const IMAGE_SIZE_LINE = `      ${ASIN}: [1500, 1311],\n`;

const SHORTFALL_LINE =
  "This list is at nine pieces today. The Vtopmart pod and dryer sheet holder set went out of stock on Amazon on December 19, and it comes off the list until it returns.";

const LIST_STATUS =
  "Crystal's ten piece pool, nine on the page today: every piece on the page read live on Amazon on 2026-12-18, the Vtopmart pod set parked 2026-12-19 when it lost its buy box";

const SHORTFALL_NOTE = `The page ships at nine. The Vtopmart Laundry Pod and Dryer Sheet Holder Set (${ASIN}) lost its buy box on Amazon on 2026-12-19 and is parked off the page until it returns; its full record is in curation/laundry-room-2026-12/park-vtopmart-backup-2026-12-19.json.`;

const SEO_DESC_FROM = "mesh wash bags, a pod holder, a fabric shaver";
const SEO_DESC_TO = "mesh wash bags, a fabric shaver";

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

/** The one <url> block holding the parked product page, cut out of a sitemap. */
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
  console.log(`REVERTED: ${ASIN} is back on /laundry-room (10 pieces, $504.09).`);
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
if (manifest.items.length !== 10)
  failures.push(`manifest items should be 10, found ${manifest.items.length}`);
const copyHits = copy.items.filter((i) => i.asin === ASIN);
if (copyHits.length !== 1)
  failures.push(`page-copy items should carry ${ASIN} once, found ${copyHits.length}`);
if (copy.items.length !== 10)
  failures.push(`page-copy items should be 10, found ${copy.items.length}`);

const sizeHits = listProductsText.split(IMAGE_SIZE_LINE).length - 1;
if (sizeHits !== 1)
  failures.push(`list-products.ts should carry the ${ASIN} imageSize line once, found ${sizeHits}`);

/* The piece must not be pinned, and no other page may hardcode it. */
for (const ref of [
  "src/data/pins/manifest.json",
  "src/data/edits/manifest.json",
  "src/data/holiday-sets.json",
  "src/data/holiday-hidden-products.json",
]) {
  if (!existsSync(`${ROOT}${ref}`)) continue;
  const text = read(ref);
  if (text.includes(ASIN)) failures.push(`${ref} references ${ASIN}`);
}
const blogDir = `${ROOT}src/routes/blog`;
if (existsSync(blogDir)) {
  const { readdirSync } = await import("node:fs");
  for (const f of readdirSync(blogDir)) {
    const text = read(`src/routes/blog/${f}`);
    if (text.includes(ASIN) || text.includes(SLUG))
      failures.push(`src/routes/blog/${f} references ${ASIN} or its product slug`);
  }
}

/* The nine that remain must be the brief's nine: count, total, range, stamp. */
const remaining = manifest.items.filter((i) => i.asin !== ASIN);
const remainingCopy = copy.items.filter((i) => i.asin !== ASIN);
const total = Math.round(remaining.reduce((s, i) => s + i.price_usd, 0) * 100) / 100;
const prices = remaining.map((i) => i.price_usd);
const stamps = [...new Set(remaining.map((i) => i.verified))];
if (remaining.length !== EXPECT_COUNT)
  failures.push(`remaining count should be ${EXPECT_COUNT}, got ${remaining.length}`);
if (remainingCopy.length !== EXPECT_COUNT)
  failures.push(`remaining copy count should be ${EXPECT_COUNT}, got ${remainingCopy.length}`);
if (total !== EXPECT_TOTAL)
  failures.push(`remaining total should be ${EXPECT_TOTAL}, got ${total}`);
if (Math.min(...prices) !== EXPECT_MIN || Math.max(...prices) !== EXPECT_MAX)
  failures.push(
    `remaining range should be ${EXPECT_MIN} to ${EXPECT_MAX}, got ${Math.min(...prices)} to ${Math.max(...prices)}`,
  );
if (stamps.length !== 1 || stamps[0] !== EXPECT_STAMP)
  failures.push(`remaining cards should all be stamped ${EXPECT_STAMP}, got ${stamps.join(", ")}`);
for (const i of remaining) {
  if (!i.appears_on_page || !i.buy_box)
    failures.push(`${i.asin} would not print (appears_on_page/buy_box)`);
  if (i.star_rating !== null && i.star_rating < 4.3)
    failures.push(`${i.asin} is under 4.3 stars`);
}
for (const i of remainingCopy) {
  if (!remaining.some((m) => m.asin === i.asin))
    failures.push(`page-copy has ${i.asin} with no manifest record`);
  if (!i.editorial_line || !i.title)
    failures.push(`page-copy ${i.asin} is missing its title or editorial line`);
}

/* The copy edits must apply cleanly. */
if (!copy.seo_description.includes(SEO_DESC_FROM))
  failures.push(`seo_description does not carry "${SEO_DESC_FROM}"`);
if (typeof copy.shortfall_line === "string")
  failures.push("page-copy.json already carries shortfall_line");
if (/[\u2014\u2013]/.test(SHORTFALL_LINE))
  failures.push("shortfall line carries an em-dash or en-dash");
if (existsSync(BACKUP))
  failures.push(`backup already exists at ${BACKUP} (revert first, or inspect it)`);

/* The parked product page's entry in each sitemap, to cut out and to restore. */
const sitemapCuts = {};
for (const rel of SITEMAPS) {
  const cut = cutUrlBlock(read(rel), SLUG);
  if (!cut || cut.error) {
    failures.push(`${rel}: ${cut?.error ?? `no ${SLUG} entry to remove`}`);
  } else {
    sitemapCuts[rel] = cut;
  }
}

if (failures.length) abort(failures);

/* ---------- the plan ---------- */
const parkedRecord = manifest.items.find((i) => i.asin === ASIN);

/* The manifest is edited as text, so the records that stay keep the exact
   bytes they had (JSON.stringify would reflow the one-line flags arrays). */
function dropRecordBlock(text, asin) {
  const marker = `    {\n      "asin": "${asin}",`;
  const starts = text.split(marker).length - 1;
  if (starts !== 1) abort([`manifest record block for ${asin} found ${starts} times`]);
  const start = text.indexOf(marker);
  const end = text.indexOf("\n    },\n", start);
  if (end === -1) abort([`manifest record block for ${asin} has no closing brace`]);
  return text.slice(0, start) + text.slice(end + "\n    },\n".length);
}
function replaceLine(text, indent, key, newLine) {
  const re = new RegExp(`^${indent}${JSON.stringify(key)}: .*$`, "m");
  const hits = text.match(new RegExp(re.source, "gm")) || [];
  if (hits.length !== 1) abort([`manifest line for ${key} at indent ${indent.length} found ${hits.length} times`]);
  return text.replace(re, () => newLine);
}

const nextManifestText = (() => {
  let t = dropRecordBlock(manifestText, ASIN);
  t = replaceLine(t, "  ", "list_status", `  "list_status": ${JSON.stringify(LIST_STATUS)},`);
  t = replaceLine(t, "  ", "page_item_count", `  "page_item_count": ${remaining.length},`);
  t = replaceLine(t, "  ", "page_total_usd", `  "page_total_usd": ${total},`);
  t = replaceLine(t, "    ", "verified", `    "verified": ${remaining.length},`);
  t = replaceLine(
    t,
    "    ",
    "meets_star_and_buy_box_gates",
    `    "meets_star_and_buy_box_gates": ${remaining.length},`,
  );
  t = replaceLine(t, "    ", "usable_on_page", `    "usable_on_page": ${remaining.length},`);
  t = replaceLine(t, "    ", "held", `    "held": ${manifest.items.length - remaining.length},`);
  t = replaceLine(t, "    ", "shortfall_note", `    "shortfall_note": ${JSON.stringify(SHORTFALL_NOTE)}`);
  return t;
})();

/* The text edit must parse to exactly the object the checks described. */
const nextManifest = JSON.parse(nextManifestText);
if (
  nextManifest.items.length !== EXPECT_COUNT ||
  nextManifest.page_item_count !== EXPECT_COUNT ||
  nextManifest.page_total_usd !== EXPECT_TOTAL ||
  nextManifest.summary.verified !== EXPECT_COUNT ||
  nextManifest.summary.held !== 1 ||
  nextManifest.items.some((i) => i.asin === ASIN)
) {
  abort(["the manifest edit did not land on the brief's 9 pieces / $476.59"]);
}
const expectedItems = remaining;
if (JSON.stringify(nextManifest.items) !== JSON.stringify(expectedItems))
  abort(["the manifest items changed in a way the brief did not ask for"]);

const nextCopy = JSON.parse(copyText);
nextCopy.items = nextCopy.items.filter((i) => i.asin !== ASIN);
nextCopy.seo_description = nextCopy.seo_description.replace(SEO_DESC_FROM, SEO_DESC_TO);
/* Keep the key next to grid_line, where the route prints it. */
const ordered = {};
for (const [k, v] of Object.entries(nextCopy)) {
  ordered[k] = v;
  if (k === "grid_line") ordered.shortfall_line = SHORTFALL_LINE;
}
const nextListProductsText = listProductsText.replace(IMAGE_SIZE_LINE, "");

console.log(`${DRY ? "DRY RUN" : "APPLY"}: park ${ASIN} off /laundry-room`);
console.log(`  manifest: 10 -> ${nextManifest.items.length} items, header ${nextManifest.page_item_count} / ${EXPECT_TOTAL_LABEL}`);
console.log(`  page-copy: 10 -> ${nextCopy.items.length} items, shortfall_line added, seo_description drops "a pod holder"`);
console.log(`  list-products.ts: imageSize entry ${ASIN} removed`);
console.log(`  sitemaps: the product page entry removed from ${SITEMAPS.join(", ")}`);
console.log(`  parked record: ${parkedRecord.title} (${parkedRecord.price})`);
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
    parked_on: "2026-12-19",
    asin: ASIN,
    slug: SLUG,
    reason:
      'Amazon listing read "Currently unavailable. We don\'t know when or if this item will be back in stock." with no Add to Cart on 2026-12-19.',
    rollback: "node scripts/park-vtopmart-laundry-2026-12-19.mjs --revert",
    parked_record: parkedRecord,
    files: {
      [MANIFEST_REL]: manifestText,
      [COPY_REL]: copyText,
      [LIST_PRODUCTS_REL]: listProductsText,
    },
    sitemaps: Object.fromEntries(
      Object.entries(sitemapCuts).map(([rel, cut]) => [
        rel,
        { start: cut.start, block: cut.block },
      ]),
    ),
  }),
);

write(MANIFEST_REL, nextManifestText);
write(COPY_REL, json(ordered));
write(LIST_PRODUCTS_REL, nextListProductsText);
for (const rel of SITEMAPS) write(rel, sitemapCuts[rel].rest);

console.log("APPLIED. Revert with --revert.");
