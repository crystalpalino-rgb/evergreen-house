/**
 * The Kitchen Organization Edit, 2026-12-01.
 *
 * Spec: /home/team/shared/curation/collections-january-2026-11-30/KITCHEN-ORGANIZATION-BUILD-SPEC.md
 * Figures, from three sheets, every one read live 2026-11-30:
 *   - kitchen-divider-replacement-2026-11-30.csv  -> row 1 (B08BFHBR6M), the owner's divider swap
 *   - kitchen-organization-build-sheet-2026-11-30.csv -> rows 2 to 10 (order 1 is the dead
 *     B0DGXPS7XB listing and order 11 is the alternate; neither is wired)
 *   - curation/intake-2026-11-30/intake-verified-2026-11-30.csv -> B0BPNK9D83 at position 9
 * Copy: kitchen-organization-copy-2026-11-30.md (display titles, card hooks, intro, kicker)
 * Hero: /home/team/shared/design/kitchen-organization-2026-11-30/kitchen-organization-hero-a-bamboo-drawer.jpg
 *       copied into public/images under a new base name (immutable-cached directory).
 *
 * Two things happen, in this order, all reversible:
 *   1. the eleven pieces are imported as products: active, room kitchen, collection
 *      kitchen-look, carrying the sheets' verified figures and the 2026-11-30 read date;
 *   2. the collection is created and published: `edits`, `edit_items` (the draft) and
 *      `edit_publications` (the snapshot the public page renders), eleven pieces in the
 *      copy file's order, the bamboo drawer dividers first.
 *
 * Every figure printed on a card comes from a sheet at run time: the script reads the
 * CSVs and the copy file, it does not restate either.
 *
 * Usage:
 *   node scripts/build-kitchen-organization-edit-2026-12-01.mjs            # apply
 *   node scripts/build-kitchen-organization-edit-2026-12-01.mjs --dry-run  # checks only
 *   node scripts/build-kitchen-organization-edit-2026-12-01.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const DIR = "/home/team/shared/curation/collections-january-2026-11-30";
const DIVIDER_SHEET = `${DIR}/kitchen-divider-replacement-2026-11-30.csv`;
const BUILD_SHEET = `${DIR}/kitchen-organization-build-sheet-2026-11-30.csv`;
const INTAKE_SHEET = "/home/team/shared/curation/intake-2026-11-30/intake-verified-2026-11-30.csv";
const COPY = `${DIR}/kitchen-organization-copy-2026-11-30.md`;
const BACKUP = `${DIR}/kitchen-organization-build-2026-12-01-backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const SLUG = "kitchen-organization-edit";
const TITLE = "The Kitchen Organization Edit";
/** One line, used by the page template as the meta description tail. */
const HEADLINE =
  "bamboo drawer dividers, airtight containers, a bakeware rack and the pieces that hold a cabinet together";
const HERO = "/images/edit-kitchen-organization-hero-bamboo-drawer";
const CHECKED_AT = "2026-11-30";
const BATCH = "kitchen-organization-2026-12-01";
const TAG = "tag=crystalcost09-20";
const SORT_ORDER = 11;
const ART_NOTE =
  "An open kitchen drawer lined in bamboo, spring loaded dividers holding cutlery and utensils in tidy rows, a second drawer of spice jars lying flat, a warm neutral counter above with a stoneware jar and folded linen, natural daylight from a window at the side, editorial home photography, no people, no text.";

/** Product-page notes for the eleven rows this build creates. 160 chars max. */
const NOTES = {
  B08BFHBR6M:
    "Spring loaded bamboo dividers that press to fit a drawer 16.65 to 22 inches wide, so cutlery and utensils stop sliding into one pile.",
  B08ZK5WDWN:
    "Twenty four airtight containers sharing one lid shape, so the pantry shelves stack square instead of leaning on each other.",
  B00VG7VZ7I:
    "A bakeware rack with adjustable dividers that stands sheet pans and muffin tins on edge, so nothing has to be unstacked to reach one.",
  B09NY7S1DH:
    "A stainless roll up rack that sits over the sink to dry and rolls flat away, giving the counter back between washes.",
  B07RGGYLGY:
    "Two stackable cabinet shelves that expand to the cupboard's width, turning one tall space into two useful levels for small things.",
  B0B6H2354G:
    "Two baskets on a rail that slide out from under the sink, so the bottles at the back of the cabinet come to you instead of hiding.",
  B0BVVHGQNN:
    "Four non skid turntables that bring the back of a shelf around to the front in one turn, for oils, jars and condiments.",
  B0DGF3Q6XL:
    "A three tier bamboo spice rack that steps up and expands, so the jars read at a glance instead of disappearing into a row.",
  B0BPNK9D83:
    "A bamboo spice drawer insert that expands to the drawer and lays jars flat and labeled, so the counter loses one more thing.",
  B0BNQ56MH5:
    "Two under sink tiers with movable dividers, shaped for the awkward space around the pipes where nothing else fits.",
  B0FC6NQJ4H:
    "Ten dividers that hold pans on edge under the cabinet, so lifting one out no longer means moving everything else.",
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
  throw new Error("DATABASE_URL is not set and site/.env.local has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());

function fail(msg) {
  console.log("\nABORT - nothing was written.");
  console.log(msg);
  process.exit(1);
}

const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
const count = (v) => (v === null || v === undefined || v === "" ? null : Number(String(v).replace(/,/g, "")));
const DASHES = /[\u2013\u2014]/;

/* ------------------------------------------------------------- the inputs */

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
      continue;
    }
    if (c === '"') {
      quoted = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift().map((h) => h.trim());
  return rows
    .filter((r) => r.some((v) => v.trim() !== ""))
    .map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}

/** The copy file: header block plus one block per ASIN, in the order to wire. */
function parseCopy(text) {
  const out = { display: {}, hooks: {}, order: [] };
  let pendingDisplay = null;
  let pendingHook = null;
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    const grab = (label) => {
      const prefix = `**${label}:**`;
      if (trimmed.startsWith(prefix)) return trimmed.slice(prefix.length).trim();
      return null;
    };
    for (const [key, label] of [
      ["kicker", "Hero kicker"],
      ["intro", "Intro line"],
      ["seo_title", "SEO title"],
      ["seo_description", "SEO description"],
    ]) {
      const value = grab(label);
      if (value !== null) out[key] = value;
    }
    const display = grab("Display title");
    if (display !== null) pendingDisplay = display;
    const hook = grab("card_hook");
    if (hook !== null) pendingHook = hook;
    const heading = trimmed.match(/^###\s+\d+\.\s+([A-Z0-9]{10})\s*$/);
    if (heading) {
      out.order.push(heading[1]);
      out.display[heading[1]] = null;
      out.hooks[heading[1]] = null;
      out.current = heading[1];
    }
    if (out.current && out.display[out.current] === null && pendingDisplay) {
      out.display[out.current] = pendingDisplay;
      pendingDisplay = null;
    }
    if (out.current && out.hooks[out.current] === null && pendingHook) {
      out.hooks[out.current] = pendingHook;
      pendingHook = null;
    }
  }
  return out;
}

/** The three sheets, read into one figure per ASIN. Nothing here is restated. */
const buildRows = parseCsv(readFileSync(BUILD_SHEET, "utf8"));
const dividerRows = parseCsv(readFileSync(DIVIDER_SHEET, "utf8"));
const intakeRows = parseCsv(readFileSync(INTAKE_SHEET, "utf8"));
const copy = parseCopy(readFileSync(COPY, "utf8"));

const figures = new Map();
const note = (asin, entry) => {
  if (figures.has(asin)) fail(`ASIN ${asin} appears in two sheets: the build would print two figures.`);
  figures.set(asin, entry);
};

/* Row one: the owner's spring loaded divider swap. */
for (const row of dividerRows) {
  if (row.ASIN === "B08BFHBR6M") {
    note(row.ASIN, {
      asin: row.ASIN,
      dp_url: `https://www.amazon.com/dp/${row.ASIN}?${TAG}`,
      variant: row.variant,
      price: num(row.price),
      rating: num(row.stars),
      review_count: count(row.reviews),
      read_date: row.read_date,
      source: "kitchen-divider-replacement-2026-11-30.csv",
    });
  }
}

/* Rows two to eleven: build sheet order 2 to 10. Order 1 is the dead anchor and
   order 11 is the alternate, so both stay out. */
for (const row of buildRows) {
  const order = Number(row.order);
  if (order < 2 || order > 10) continue;
  note(row.asin, {
    asin: row.asin,
    dp_url: row.dp_url,
    variant: row.variant,
    price: num(row.price),
    rating: num(row.rating),
    review_count: count(row.review_count),
    read_date: row.read_date,
    source: "kitchen-organization-build-sheet-2026-11-30.csv",
  });
}

/* Position nine: the SpaceAid spice drawer organizer from the intake sheet. */
for (const row of intakeRows) {
  if (row.asin === "B0BPNK9D83") {
    note(row.asin, {
      asin: row.asin,
      dp_url: row.dp_url,
      variant: row.variant,
      price: num(row.price),
      rating: num(row.rating),
      review_count: count(row.review_count),
      read_date: row.read_date,
      source: "intake-verified-2026-11-30.csv",
    });
  }
}

/* ---------------------------------------------------------- revert path */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No back-up at ${BACKUP}: nothing to revert.`);
  const back = JSON.parse(readFileSync(BACKUP, "utf8"));

  const editRow = await db`SELECT id FROM edits WHERE slug = ${SLUG}`;
  if (editRow.length === 1) {
    await db`DELETE FROM edit_publications WHERE edit_id = ${editRow[0].id}`;
    await db`DELETE FROM edit_items WHERE edit_id = ${editRow[0].id}`;
    await db`DELETE FROM edits WHERE id = ${editRow[0].id}`;
    console.log(`Removed the collection (edits id ${editRow[0].id}, items, snapshot).`);
  } else {
    console.log("No collection row to remove.");
  }

  if (back.inserted_product_ids.length > 0) {
    const del = await db`DELETE FROM products WHERE id = ANY(${back.inserted_product_ids}::int[])
                          RETURNING id`;
    console.log(`Removed ${del.length} imported product(s): ${del.map((r) => r.id).join(", ")}`);
  }

  console.log("\nRevert done.");
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];
const order = copy.order;

if (order.length !== 11) problems.push(`The copy file names ${order.length} pieces, expected 11.`);
if (new Set(order).size !== order.length) problems.push("The copy file names an ASIN twice.");
if (figures.size !== 11) problems.push(`The three sheets carry ${figures.size} figures, expected 11.`);
if (order[0] !== "B08BFHBR6M") problems.push(`Position one is ${order[0]}, expected the bamboo dividers B08BFHBR6M.`);
if (order[8] !== "B0BPNK9D83") problems.push(`Position nine is ${order[8]}, expected the spice drawer organizer B0BPNK9D83.`);
if (order.includes("B0DGXPS7XB")) problems.push("The dead anchor B0DGXPS7XB is in the order: it has no buy box and no price.");
if (order.includes("B0C1N9SWDZ")) problems.push("The alternate pan rack B0C1N9SWDZ is in the order: it is not one of the eleven.");
for (const asin of order) {
  if (!figures.has(asin)) problems.push(`${asin} has a card in the copy file but no figure in any sheet.`);
}

const kicker = (copy.kicker || "").trim();
const intro = (copy.intro || "").trim();
if (!kicker) problems.push("The copy file has no hero kicker.");
if (!intro) problems.push("The copy file has no intro line.");
if (kicker !== "KITCHEN ORGANIZATION") problems.push(`Kicker reads "${kicker}", expected KITCHEN ORGANIZATION.`);
if (HEADLINE.length > 120) problems.push(`Headline is ${HEADLINE.length} chars, over the 120 that keeps the meta description whole.`);

for (const asin of order) {
  const fig = figures.get(asin);
  const where = `${asin}`;
  const display = copy.display[asin];
  const hook = copy.hooks[asin];
  if (!fig) continue;
  if (!display) problems.push(`${where}: no display title in the copy file.`);
  if (!hook) problems.push(`${where}: no card_hook in the copy file.`);
  if (!/^[A-Z0-9]{10}$/.test(asin)) problems.push(`${where}: ASIN does not look like an ASIN.`);
  if (!fig.dp_url.includes(TAG)) problems.push(`${where}: dp_url carries no ${TAG}.`);
  if (fig.price === null || fig.price <= 0) problems.push(`${where}: no price.`);
  const rating = fig.rating;
  if (rating === null) problems.push(`${where}: no rating.`);
  if (rating !== null && rating < 4.3) problems.push(`${where}: rating ${rating} is below the 4.3 bar with no logged exception.`);
  if (fig.review_count === null || fig.review_count <= 0) problems.push(`${where}: no positive review count.`);
  if (fig.read_date !== CHECKED_AT) problems.push(`${where}: read date is ${fig.read_date}, expected ${CHECKED_AT}.`);
  const text = [display, hook, fig.variant, NOTES[asin]].filter(Boolean).join(" ");
  if (DASHES.test(text)) problems.push(`${where}: contains an em-dash or en-dash.`);
  if (!NOTES[asin]) problems.push(`${where}: no product-page note.`);
  else if (NOTES[asin].length > 160) problems.push(`${where}: note is ${NOTES[asin].length} chars, over 160.`);
}
for (const text of [TITLE, HEADLINE, intro, kicker, ART_NOTE]) {
  if (DASHES.test(text)) problems.push(`Page copy contains an em-dash or en-dash: ${text.slice(0, 40)}`);
}

const existingEdit = await db`SELECT id FROM edits WHERE slug = ${SLUG}`;
if (existingEdit.length > 0) problems.push(`An edit with slug ${SLUG} already exists (id ${existingEdit[0].id}).`);

const asins = order;
const found = await db`
  SELECT id, name, room, is_active, seo_slug, amazon_url
    FROM products
   WHERE amazon_url ~ ${asins.join("|")}
   ORDER BY id`;
if (found.length > 0) {
  problems.push(`These rows already exist, so the build would double them: ${found.map((r) => r.id).join(", ")}.`);
}

/* The card link is the product's canonical slug, and a slug that already belongs
   to another row would send two products to one page. */
const slugify = (name) =>
  (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
const wantedSlugs = order.map((asin) => slugify(copy.display[asin]));
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
const clashes = await db`
  SELECT id, name, seo_slug FROM products
   WHERE seo_slug = ANY(${wantedSlugs}) OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
if (clashes.length > 0) {
  problems.push(`Slug clash with existing rows: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
}

if (problems.length) fail(`The build will not pass its gates:\n  ${problems.join("\n  ")}`);

console.log(`Checks passed: ${order.length} pieces in copy order, all eleven new, no dashes, every figure read ${CHECKED_AT}.`);
console.log(`  kicker: ${kicker}`);
console.log(`  intro: ${intro}`);
for (const asin of order) {
  const fig = figures.get(asin);
  console.log(`  ${order.indexOf(asin) + 1}. ${copy.display[asin]} (${asin}) ${fig.price} / ${fig.rating} / ${fig.review_count} <- ${fig.source}`);
}

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  console.log(`Would publish ${SLUG} with ${order.length} pieces at sort_order ${SORT_ORDER}.`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

const backup = { collection: BATCH, written_at: new Date().toISOString(), slug: SLUG, inserted_product_ids: [] };
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------ 1. create products */

const cols = [
  "name", "full_name", "room", "collection", "amazon_url", "price", "rating", "review_count",
  "availability", "price_currency", "price_checked_at", "editor_note", "seo_slug",
  "image_alt", "display_title", "card_hook", "product_type", "quality_score",
  "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = order.map((asin) => {
  const fig = figures.get(asin);
  const display = copy.display[asin];
  const values = [
    display,
    display,
    "kitchen",
    "kitchen-look",
    fig.dp_url,
    fig.price,
    fig.rating,
    fig.review_count,
    "in_stock",
    "USD",
    CHECKED_AT,
    NOTES[asin],
    slugify(display),
    `${display} in a kitchen at Evergreen House`,
    display,
    copy.hooks[asin],
    null,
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
   RETURNING id, name, seo_slug, amazon_url, price, rating, review_count, is_active, room`,
  params,
);
if (inserted.length !== order.length) fail(`Created ${inserted.length} products, expected ${order.length}.`);
console.log(`\nCreated ${inserted.length} products:`);
for (const r of inserted) console.log(`  ${r.id} ${r.name} (${r.price}, ${r.rating}, ${r.review_count})`);
backup.inserted_product_ids = inserted.map((r) => Number(r.id));
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));

const byAsin = new Map();
for (const r of inserted) {
  const asin = (String(r.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) byAsin.set(asin, r);
}

/* ------------------------------------------------- 2. the collection itself */

const editInsert = await db`
  INSERT INTO edits (slug, title, headline, intro, art_note, hero_image, card_image, related, status, sort_order, updated_at)
  VALUES (${SLUG}, ${TITLE}, ${HEADLINE}, ${intro}, ${ART_NOTE}, ${HERO}, ${HERO}, NULL, 'published', ${SORT_ORDER}, now())
  RETURNING id, slug, status, sort_order`;
if (editInsert.length !== 1) fail("The collection row was not written.");
const editId = Number(editInsert[0].id);
console.log(`Collection row written: id ${editId}, slug ${editInsert[0].slug}, status ${editInsert[0].status}, sort_order ${editInsert[0].sort_order}`);

const resolved = order.map((asin, i) => {
  const live = byAsin.get(asin);
  const stored = (live.seo_slug || "").trim();
  return {
    asin,
    position: i + 1,
    productId: Number(live.id),
    slug: stored || slugify(live.name),
    name: live.name,
    display: copy.display[asin],
    hook: copy.hooks[asin],
  };
});
const missingSlug = resolved.filter((r) => !r.slug);
if (missingSlug.length) fail(`No canonical slug for ${missingSlug.map((r) => r.asin).join(", ")}.`);

const itemParams = [];
const itemTuples = resolved.map((item) => {
  const values = [
    editId,
    item.productId,
    item.position,
    item.display,
    item.name,
    item.slug,
    item.hook,
    item.display !== item.name,
  ];
  const placeholders = values.map((v) => {
    itemParams.push(v);
    return `$${itemParams.length}`;
  });
  return `(${placeholders.join(", ")})`;
});
const itemRows = await db.query(
  `INSERT INTO edit_items (edit_id, product_id, position, display_title, name, slug, hook, raw_name)
   VALUES ${itemTuples.join(", ")}
   RETURNING id, product_id, position, display_title, slug`,
  itemParams,
);
if (itemRows.length !== resolved.length) fail(`Wrote ${itemRows.length} edit items, expected ${resolved.length}.`);
console.log(`Edit items written: ${itemRows.length}`);
for (const r of itemRows.slice().sort((a, b) => a.position - b.position)) {
  console.log(`  ${r.position}. ${r.display_title} -> product ${r.product_id} (${r.slug})`);
}

/* The snapshot the public page renders. Same shape `setEditPublication` writes
   in src/lib/admin-edits.ts, plus the kicker the hero eyebrow reads. */
const snapshot = {
  slug: SLUG,
  title: TITLE,
  headline: HEADLINE,
  intro,
  art_note: ART_NOTE,
  hero_image: HERO,
  card_image: HERO,
  kicker,
  items: resolved.map((item) => ({
    id: item.productId,
    slug: item.slug,
    name: item.name,
    display_title: item.display,
    hook: item.hook,
    raw_name: item.display !== item.name,
  })),
};
const published = await db.query(
  `INSERT INTO edit_publications (edit_id, published_at, snapshot)
   VALUES ($1, NOW(), $2::jsonb)
   ON CONFLICT (edit_id) DO UPDATE SET published_at = NOW(), snapshot = EXCLUDED.snapshot
   RETURNING edit_id, jsonb_array_length(snapshot->'items') AS n`,
  [editId, JSON.stringify(snapshot)],
);
console.log(`Snapshot published: edit ${published[0].edit_id}, ${published[0].n} cards`);

/* ------------------------------------------------------------- read-back */

const live = await db`
  SELECT e.slug, e.status, e.hero_image, e.card_image, e.sort_order,
         p.snapshot->>'kicker' AS kicker,
         jsonb_array_length(p.snapshot->'items') AS n
    FROM edits e JOIN edit_publications p ON p.edit_id = e.id
   WHERE e.id = ${editId}`;
if (live.length !== 1 || live[0].status !== "published") fail("Read-back: the collection is not published.");
if (Number(live[0].n) !== order.length) fail(`Read-back: ${live[0].n} cards, expected ${order.length}.`);
console.log(`\nRead-back: ${live[0].slug} is ${live[0].status}, ${live[0].n} cards, kicker ${live[0].kicker}, hero ${live[0].hero_image}, sort_order ${live[0].sort_order}`);

const noImage = await db`
  SELECT id, name FROM products
   WHERE id = ANY(${[...resolved.map((r) => r.productId)]}::int[])
     AND (image_url IS NULL OR image_url = '')
   ORDER BY id`;
console.log(
  noImage.length === 0
    ? "Every card has an Amazon image."
    : `Cards with no image yet (run scripts/fetch-amazon-images.ts --batch=${BATCH}): ${noImage.map((r) => `${r.id} ${r.name}`).join("; ")}`,
);
