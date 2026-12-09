/**
 * Two cards onto /room/dining-room, 2026-12-09: the owner's thirteen piece call.
 *
 * Brief: /home/team/shared/briefs/dining-two-cards-2026-12-09.md
 *
 * The owner was told the page sits at eleven pieces and that both additions take
 * it to thirteen, past the 8 to 12 gate. She said let 13 ride. This is a named
 * exception: nothing is cut to get back to twelve.
 *
 *   B09N3K8KZW  MAXvolador Industrial Semi-Flush Ceiling Light, Brushed Nickel
 *   B0CHMDRN9C  Artoid Mode Plaid Heart Placemats, Set of 4
 *
 * Every figure, title, image_url and image_alt is read out of
 * /home/team/shared/curation/entryway-dining-2026-12-07/list-manifest.json at
 * run time (read live 2026-12-07). Nothing is re-read from Amazon, nothing is
 * rounded, and no figure is restated in this file. The only authored copy here
 * is the card line and the product-page note, both marked as such.
 *
 * The page's stated total is not typed anywhere: /room/dining-room prints
 * `{products.length} products curated for your ...`, the meta description
 * prints `{productCount} editor-approved finds`, and the verified stamp is
 * derived from the price_checked_at of the cards on the page. Adding these two
 * rows moves all three by themselves.
 *
 * Usage:
 *   node scripts/apply-dining-two-cards-2026-12-09.mjs            # apply
 *   node scripts/apply-dining-two-cards-2026-12-09.mjs --dry-run  # checks only
 *   node scripts/apply-dining-two-cards-2026-12-09.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const MANIFEST = "/home/team/shared/curation/entryway-dining-2026-12-07/list-manifest.json";
const BACKUP_DIR = "/home/team/shared/curation/dining-two-cards-2026-12-09";
const BACKUP = `${BACKUP_DIR}/backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const ROOM = "dining-room";
const CHECKED_AT = "2026-12-07";
const TAG = "tag=crystalcost09-20";
const BATCH = "dining-two-cards-2026-12-09";
/** The page's only other fixture, so the light's line can name it honestly. */
const OTHER_LIGHT_ASIN = "B07GYLZZV1";
const WANTED = [
  { asin: "B09N3K8KZW", product_type: "lighting" },
  { asin: "B0CHMDRN9C", product_type: "table-linen" },
];

/** Authored card lines, 60 to 110 characters, house voice. */
const HOOKS = {
  B09N3K8KZW:
    "A close-to-ceiling semi-flush light, the second fixture on this page beside the gold pendant.",
  B0CHMDRN9C:
    "Pink buffalo plaid and hearts for the Valentine table, four placemats that dress the season.",
};
/** Authored product-page notes, 160 characters max. */
const NOTES = {
  B09N3K8KZW:
    "A brushed nickel semi-flush light with a clear glass shade, the close-to-ceiling option beside the Pagoda pendant on this page.",
  B0CHMDRN9C:
    "Four 12 by 18 placemats in pink buffalo plaid with hearts, for the Valentine table rather than year round.",
};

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
const DASHES = /[\u2013\u2014]/;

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

/* ------------------------------------------------------------- the figures */

const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
const figures = new Map();
for (const item of manifest.items) figures.set(item.asin, item);

const wanted = WANTED.map((entry) => {
  const item = figures.get(entry.asin);
  if (!item) fail(`${entry.asin} is not in ${MANIFEST}: the card has no figures to print.`);
  return { ...entry, item };
});

const diningRows = async () =>
  db`SELECT id, name, price, rating, review_count, price_checked_at, is_active, amazon_url
       FROM products WHERE room = ${ROOM} ORDER BY id`;

/* ------------------------------------------------------------ revert path */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No back-up at ${BACKUP}: nothing to revert.`);
  const back = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (back.revertedAt) fail(`${BACKUP} is already marked reverted, refusing to run twice.`);
  if (!back.inserted_product_ids?.length) fail(`${BACKUP} records no inserted ids, refusing.`);

  const rows = await db`
    SELECT id, name, room, amazon_url FROM products
     WHERE id = ANY(${back.inserted_product_ids}::int[])`;
  if (rows.length !== back.inserted_product_ids.length) {
    fail(`Expected ${back.inserted_product_ids.length} inserted rows, found ${rows.length}: stop and look.`);
  }
  for (const row of rows) {
    if (row.room !== ROOM) fail(`Row ${row.id} is in ${row.room}, not ${ROOM}: refusing.`);
    const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
    if (!back.asins.includes(asin)) fail(`Row ${row.id} carries ${asin}, not one of this task's pieces: refusing.`);
  }
  const deleted = await db`
    DELETE FROM products WHERE id = ANY(${back.inserted_product_ids}::int[]) RETURNING id`;
  back.revertedAt = new Date().toISOString();
  writeFileSync(BACKUP, JSON.stringify(back, null, 2));
  console.log(`Reverted: removed rows ${deleted.map((r) => r.id).join(", ")}.`);
  console.log(`dining-room rows now: ${(await diningRows()).length}`);
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];

for (const { asin, item } of wanted) {
  const where = asin;
  if (!/^[A-Z0-9]{10}$/.test(asin)) problems.push(`${where}: not an ASIN shape.`);
  if (item.verified !== CHECKED_AT) problems.push(`${where}: verified ${item.verified}, expected ${CHECKED_AT}.`);
  if (!(Number(item.star_rating) >= 4.3)) problems.push(`${where}: rating ${item.star_rating} is under the 4.3 bar.`);
  if (item.buy_box !== true) problems.push(`${where}: no live buy box.`);
  if (!(Number(item.price_usd) > 0)) problems.push(`${where}: no price.`);
  if (!String(item.url || "").includes(TAG)) problems.push(`${where}: url carries no ${TAG}.`);
  if (!/^https:\/\//.test(String(item.image_url || ""))) problems.push(`${where}: no https image_url.`);
  if (!String(item.image_alt || "").trim()) problems.push(`${where}: no image_alt.`);
  if (!String(item.title || "").trim()) problems.push(`${where}: no title.`);
  const hook = HOOKS[asin] || "";
  if (hook.length < 60 || hook.length > 110) problems.push(`${where}: card line is ${hook.length} chars, outside 60 to 110.`);
  if (DASHES.test(hook)) problems.push(`${where}: card line carries an em-dash or en-dash.`);
  if (!NOTES[asin]) problems.push(`${where}: no product-page note.`);
  else if (NOTES[asin].length > 160) problems.push(`${where}: note is ${NOTES[asin].length} chars, over 160.`);
  else if (DASHES.test(NOTES[asin])) problems.push(`${where}: note carries an em-dash or en-dash.`);
}

const before = await diningRows();
const activeBefore = before.filter((r) => r.is_active);
if (activeBefore.length !== 11) {
  problems.push(`dining-room carries ${activeBefore.length} active cards, expected 11 before this pass.`);
}

/* Neither piece may already exist as a row, and no slug may already be taken. */
const asins = WANTED.map((w) => w.asin);
const existing = await db`
  SELECT id, name, room, seo_slug, amazon_url FROM products
   WHERE amazon_url ~ ${asins.join("|")} ORDER BY id`;
for (const row of existing) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  problems.push(`${asin} already exists as product row ${row.id} (${row.name}, ${row.room}).`);
}

const wantedSlugs = wanted.map((w) => slugify(w.item.title));
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
const clashes = await db`
  SELECT id, name, seo_slug FROM products
   WHERE seo_slug = ANY(${wantedSlugs}) OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
if (clashes.length > 0) {
  problems.push(`Slug clash: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
}

/* The page already carries one fixture, so the new light's line can say so. */
const otherLight = before.find((r) => String(r.amazon_url).includes(OTHER_LIGHT_ASIN) && r.is_active);
if (!otherLight) {
  problems.push(`${OTHER_LIGHT_ASIN} is not an active dining-room card: the second light claim has nothing to stand beside.`);
}

if (problems.length) fail(`The apply will not pass its gates:\n  ${problems.join("\n  ")}`);

const totalBefore = activeBefore.reduce((sum, r) => sum + Number(r.price || 0), 0);
const totalAfter = totalBefore + wanted.reduce((sum, w) => sum + Number(w.item.price_usd), 0);

console.log(`Checks passed: ${wanted.length} cards into /room/${ROOM}, every figure read ${CHECKED_AT}.`);
for (const { asin, item } of wanted) {
  console.log(`  ${item.title} (${asin}) ${item.price} / ${item.star_rating} / ${item.review_count}`);
  console.log(`     line (${HOOKS[asin].length}): ${HOOKS[asin]}`);
  console.log(`     image: ${item.image_url}`);
  console.log(`     alt:   ${item.image_alt}`);
}
console.log(`  second fixture stands beside: ${otherLight.name}`);
console.log(`  page after this pass: ${activeBefore.length + wanted.length} cards`);
console.log(`  price total: $${totalBefore.toFixed(2)} before, $${totalAfter.toFixed(2)} after`);

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

mkdirSync(BACKUP_DIR, { recursive: true });
const backup = {
  task: BATCH,
  brief: "/home/team/shared/briefs/dining-two-cards-2026-12-09.md",
  manifest: MANIFEST,
  written_at: new Date().toISOString(),
  room: ROOM,
  asins,
  inserted_product_ids: [],
  before: { active_cards: activeBefore.length, price_total: Number(totalBefore.toFixed(2)), rows: before },
};
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------ the product rows */

const cols = [
  "name", "full_name", "display_title", "room", "product_type", "brand", "amazon_url",
  "price", "rating", "review_count", "availability", "price_currency", "price_checked_at",
  "editor_note", "seo_slug", "image_url", "image_alt", "card_hook", "quality_score",
  "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = wanted.map(({ asin, product_type, item }) => {
  const title = item.title;
  const values = [
    title,
    title,
    title,
    ROOM,
    product_type,
    item.brand ?? null,
    item.url,
    Number(item.price_usd),
    Number(item.star_rating),
    Number(item.review_count),
    "in_stock",
    "USD",
    CHECKED_AT,
    NOTES[asin],
    slugify(title),
    item.image_url,
    item.image_alt,
    HOOKS[asin],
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
/* One statement for both rows: either both cards land or neither does. */
const inserted = await db.query(
  `INSERT INTO products (${cols.join(", ")}) VALUES ${tuples.join(", ")}
   RETURNING id, name, display_title, room, price, rating, review_count, price_checked_at,
             image_url, image_alt, card_hook, amazon_url`,
  params,
);
if (inserted.length !== wanted.length) fail(`Created ${inserted.length} product rows, expected ${wanted.length}.`);
backup.inserted_product_ids = inserted.map((r) => Number(r.id));
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nCreated ${inserted.length} product rows:`);
for (const r of inserted) console.log(`  ${r.id} ${r.name} ($${r.price}, ${r.rating}, ${r.review_count})`);

/* ------------------------------------------------------------- read-back */

const after = (await diningRows()).filter((r) => r.is_active);
const expected = activeBefore.length + wanted.length;
if (after.length !== expected) fail(`Read-back: ${after.length} active cards, expected ${expected}.`);

const totalAfterRead = after.reduce((sum, r) => sum + Number(r.price || 0), 0);
if (Math.abs(totalAfterRead - totalAfter) > 0.005) {
  fail(`Read-back: the cards total $${totalAfterRead.toFixed(2)}, expected $${totalAfter.toFixed(2)}.`);
}

const months = [
  ...new Set(
    after
      .map((r) => (r.price_checked_at ? new Date(r.price_checked_at) : null))
      .filter(Boolean)
      .map((d) => d.toLocaleString("en-US", { month: "long", timeZone: "UTC" })),
  ),
];
const years = [
  ...new Set(
    after
      .map((r) => (r.price_checked_at ? new Date(r.price_checked_at) : null))
      .filter(Boolean)
      .map((d) => d.getUTCFullYear()),
  ),
];

console.log(`\nRead-back: /room/${ROOM} carries ${after.length} active cards, $${totalAfterRead.toFixed(2)} total.`);
console.log(`  stamp derives to: ${months.join(" and ")} ${years.join(" and ")}`);
for (const r of inserted) {
  console.log(`  ${r.id} ${r.display_title} | $${r.price} | ${r.rating} | ${r.review_count} | ${String(r.price_checked_at).slice(0, 10)}`);
  console.log(`     image ${r.image_url}`);
  console.log(`     alt   ${r.image_alt}`);
  console.log(`     hook  ${r.card_hook}`);
}
console.log("\nDone. Regenerate the statics (sitemaps, merchant feed, csv) before committing.");
