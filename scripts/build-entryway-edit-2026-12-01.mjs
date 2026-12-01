/**
 * The Entryway Edit, 2026-12-01.
 *
 * Spec: /home/team/shared/curation/collections-january-2026-11-30/ENTRYWAY-EDIT-BUILD-SPEC.md
 * Figures: entryway-edit-build-sheet-2026-11-30.csv rows 2 to 10 plus the
 * INDRESSME row (B0BZCNDWR8) from curation/intake-2026-11-30/intake-verified-2026-11-30.csv
 * at position seven. Every figure was read live 2026-11-30.
 * Copy: entryway-edit-copy-2026-11-30.md (display titles, card hooks, intro, kicker)
 * Hero: /home/team/shared/design/entryway-2026-12-01/entryway-edit-hero-wide.jpg,
 *       copied into public/images under a new base name (immutable-cached directory).
 * Card: her own portrait upload, cropped to 4:5 and copied in as
 *       public/images/edit-entryway-edit-card-bench.jpg/.webp.
 *
 * The HOMEKOKO hall tree B07RBPWCMJ stays out: no buy box on 2026-11-30.
 *
 * Three of the ten pieces already exist as product rows (Umbra hooks, the
 * striped rug, the seagrass baskets: they were the room page's live stock). Those
 * rows are updated to the 2026-11-30 read and reused, never duplicated; the other
 * seven are imported. Then the collection is created and published: `edits`,
 * `edit_items` (the draft) and `edit_publications` (the snapshot the public page
 * renders), ten pieces in the copy file's order.
 *
 * Every figure printed on a card comes from a sheet at run time: the script reads
 * the CSVs and the copy file, it does not restate either.
 *
 * Usage:
 *   node scripts/build-entryway-edit-2026-12-01.mjs            # apply
 *   node scripts/build-entryway-edit-2026-12-01.mjs --dry-run  # checks only
 *   node scripts/build-entryway-edit-2026-12-01.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const DIR = "/home/team/shared/curation/collections-january-2026-11-30";
const BUILD_SHEET = `${DIR}/entryway-edit-build-sheet-2026-11-30.csv`;
const INTAKE_SHEET = "/home/team/shared/curation/intake-2026-11-30/intake-verified-2026-11-30.csv";
const COPY = `${DIR}/entryway-edit-copy-2026-11-30.md`;
const BACKUP = `${DIR}/entryway-edit-build-2026-12-01-backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const SLUG = "entryway-edit";
const TITLE = "The Entryway Edit";
/** One line, used by the page template as the meta description tail. */
const HEADLINE = "a hall tree, a shoe bench, a narrow console, a round mirror and woven baskets for the smallest room";
const HERO = "/images/edit-entryway-edit-hero-hallway";
const CARD = "/images/edit-entryway-edit-card-bench";
const CHECKED_AT = "2026-11-30";
const BATCH = "entryway-2026-12-01";
const TAG = "tag=crystalcost09-20";
const SORT_ORDER = 12;
const ART_NOTE =
  "A bright entryway seen wide: a light wood bench with woven baskets beneath it, cream and olive pillows and a fringed throw, brass hooks holding a sherpa coat, an olive jacket and a canvas tote, an arched mirror and a black front door at the far end, a stoneware jug of greenery and a lit candle on the bench, a jute rug on pale wood floor, warm daylight, editorial home photography, no people, no text.";

/** Product-page notes for the ten rows this build wires. 160 chars max. */
const NOTES = {
  B0786BN4WY:
    "Bench, nine hooks and a shoe shelf in one narrow footprint, so a small hall gets a seat, a coat hook and a place for shoes at once.",
  B0CPB13YJH:
    "A long blonde console at 46 inches that gives the keys, the mail and a lamp a proper landing without crowding the walkway.",
  B00EV5AT6A:
    "A 37 inch round mirror in a black frame, generous enough to check a whole coat and to bounce light back down a dim hallway.",
  B015828YO8:
    "A padded black shoe bench with three tiers of shelf underneath, so boots come off at the door and the shoes stay out of sight.",
  B086KZ833Q:
    "A 47 inch console that is only 7.9 inches deep, so a lamp and a bowl sit against the wall and the hallway stays walkable.",
  B0HMJ29TC3:
    "Three flip drawers behind one flat gray front, hiding a hallway's worth of shoes in the footprint of a slim cabinet.",
  B0BZCNDWR8:
    "A 90L jute basket deep enough to swallow the shoes by the door, and warm enough to soften a hallway of hard surfaces.",
  B077L7PD74:
    "Four handwoven seagrass baskets that nest when empty: shoes under the bench, gloves and hats up on the shelf above.",
  B005M8YWOK:
    "Five retractable hooks that fold flat against the wall, so the hall opens back up once the coats come off.",
  B0CZ13RB6P:
    "A low pile striped rug that is machine washable, sized 3 by 5 for the first step inside the front door.",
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
  let current = null;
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
      current = heading[1];
      out.order.push(current);
      out.display[current] = null;
      out.hooks[current] = null;
    }
    if (current && out.display[current] === null && pendingDisplay) {
      out.display[current] = pendingDisplay;
      pendingDisplay = null;
    }
    if (current && out.hooks[current] === null && pendingHook) {
      out.hooks[current] = pendingHook;
      pendingHook = null;
    }
  }
  return out;
}

/** The two sheets, read into one figure per ASIN. Nothing here is restated. */
const buildRows = parseCsv(readFileSync(BUILD_SHEET, "utf8"));
const intakeRows = parseCsv(readFileSync(INTAKE_SHEET, "utf8"));
const copy = parseCopy(readFileSync(COPY, "utf8"));

const figures = new Map();
const note = (asin, entry) => {
  if (figures.has(asin)) fail(`ASIN ${asin} appears in two sheets: the build would print two figures.`);
  figures.set(asin, entry);
};

/* Build sheet rows 2 to 10. Row 1 is the HOMEKOKO hall tree with no buy box. */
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
    source: "entryway-edit-build-sheet-2026-11-30.csv",
  });
}

/* Position seven: the owner's INDRESSME basket from the intake sheet. */
for (const row of intakeRows) {
  if (row.asin === "B0BZCNDWR8") {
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

  for (const row of back.updated_products || []) {
    await db`UPDATE products SET price = ${row.price}, rating = ${row.rating},
                review_count = ${row.review_count}, price_checked_at = ${row.price_checked_at},
                display_title = ${row.display_title}, card_hook = ${row.card_hook},
                editor_note = ${row.editor_note}, updated_at = now()
              WHERE id = ${row.id}`;
  }
  console.log(`Restored ${(back.updated_products || []).length} existing product row(s).`);

  console.log("\nRevert done.");
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];
const order = copy.order;

if (order.length !== 10) problems.push(`The copy file names ${order.length} pieces, expected 10.`);
if (new Set(order).size !== order.length) problems.push("The copy file names an ASIN twice.");
if (figures.size !== 10) problems.push(`The two sheets carry ${figures.size} figures, expected 10.`);
if (order[0] !== "B0786BN4WY") problems.push(`Position one is ${order[0]}, expected the hall tree B0786BN4WY.`);
if (order[6] !== "B0BZCNDWR8") problems.push(`Position seven is ${order[6]}, expected the INDRESSME basket B0BZCNDWR8.`);
if (order.includes("B07RBPWCMJ")) problems.push("The HOMEKOKO hall tree B07RBPWCMJ is in the order: it has no buy box.");
for (const asin of order) {
  if (!figures.has(asin)) problems.push(`${asin} has a card in the copy file but no figure in any sheet.`);
}

const kicker = (copy.kicker || "").trim();
const intro = (copy.intro || "").trim();
if (!kicker) problems.push("The copy file has no hero kicker.");
if (!intro) problems.push("The copy file has no intro line.");
if (kicker !== "THE ENTRYWAY EDIT") problems.push(`Kicker reads "${kicker}", expected THE ENTRYWAY EDIT.`);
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
  SELECT id, name, room, is_active, seo_slug, amazon_url, price, rating, review_count,
         price_checked_at, display_title, card_hook, editor_note
    FROM products
   WHERE amazon_url ~ ${asins.join("|")}
   ORDER BY id`;
const existing = new Map();
for (const row of found) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin && asins.includes(asin)) existing.set(asin, row);
}
for (const [asin, row] of existing) {
  if (row.room !== "entryway") problems.push(`Existing row ${row.id} (${asin}) is in room ${row.room}, not entryway.`);
  if (!row.is_active) problems.push(`Existing row ${row.id} (${asin}) is not active.`);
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
const newAsins = order.filter((asin) => !existing.has(asin));
const wantedSlugs = newAsins.map((asin) => slugify(copy.display[asin]));
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
if (wantedSlugs.length > 0) {
  const clashes = await db`
    SELECT id, name, seo_slug FROM products
     WHERE seo_slug = ANY(${wantedSlugs}) OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
  if (clashes.length > 0) {
    problems.push(`Slug clash with existing rows: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
  }
}

if (problems.length) fail(`The build will not pass its gates:\n  ${problems.join("\n  ")}`);

console.log(`Checks passed: ${order.length} pieces in copy order, ${newAsins.length} new and ${existing.size} existing, no dashes, every figure read ${CHECKED_AT}.`);
console.log(`  kicker: ${kicker}`);
console.log(`  intro: ${intro}`);
for (const asin of order) {
  const fig = figures.get(asin);
  const state = existing.has(asin) ? `reuse id ${existing.get(asin).id}` : "new row";
  console.log(`  ${order.indexOf(asin) + 1}. ${copy.display[asin]} (${asin}) ${fig.price} / ${fig.rating} / ${fig.review_count} [${state}] <- ${fig.source}`);
}

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  console.log(`Would publish ${SLUG} with ${order.length} pieces at sort_order ${SORT_ORDER}.`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

const backup = {
  collection: BATCH,
  written_at: new Date().toISOString(),
  slug: SLUG,
  inserted_product_ids: [],
  updated_products: [],
};
for (const [, row] of existing) {
  backup.updated_products.push({
    id: Number(row.id),
    price: row.price,
    rating: row.rating,
    review_count: row.review_count,
    price_checked_at: row.price_checked_at ? String(row.price_checked_at).slice(0, 10) : null,
    display_title: row.display_title,
    card_hook: row.card_hook,
    editor_note: row.editor_note,
  });
}
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------- 1. update the existing rows */

for (const asin of order) {
  if (!existing.has(asin)) continue;
  const fig = figures.get(asin);
  const row = existing.get(asin);
  await db`
    UPDATE products SET
      price = ${fig.price},
      rating = ${fig.rating},
      review_count = ${fig.review_count},
      availability = 'in_stock',
      price_currency = 'USD',
      price_checked_at = ${CHECKED_AT},
      editor_note = ${NOTES[asin]},
      display_title = ${copy.display[asin]},
      card_hook = ${copy.hooks[asin]},
      updated_at = now()
    WHERE id = ${row.id}`;
  console.log(`Updated ${row.id} ${asin} to the ${CHECKED_AT} read: ${fig.price} / ${fig.rating} / ${fig.review_count}`);
}

/* ------------------------------------------------------ 2. create products */

const cols = [
  "name", "full_name", "room", "collection", "amazon_url", "price", "rating", "review_count",
  "availability", "price_currency", "price_checked_at", "editor_note", "seo_slug",
  "image_alt", "display_title", "card_hook", "product_type", "quality_score",
  "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = newAsins.map((asin) => {
  const fig = figures.get(asin);
  const display = copy.display[asin];
  const values = [
    display,
    display,
    "entryway",
    "entryway-look",
    fig.dp_url,
    fig.price,
    fig.rating,
    fig.review_count,
    "in_stock",
    "USD",
    CHECKED_AT,
    NOTES[asin],
    slugify(display),
    `${display} in an entryway at Evergreen House`,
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
const inserted =
  newAsins.length === 0
    ? []
    : await db.query(
        `INSERT INTO products (${cols.join(", ")}) VALUES ${tuples.join(", ")}
         RETURNING id, name, seo_slug, amazon_url, price, rating, review_count, is_active, room`,
        params,
      );
if (inserted.length !== newAsins.length) fail(`Created ${inserted.length} products, expected ${newAsins.length}.`);
if (inserted.length > 0) {
  console.log(`\nCreated ${inserted.length} products:`);
  for (const r of inserted) console.log(`  ${r.id} ${r.name} (${r.price}, ${r.rating}, ${r.review_count})`);
}
backup.inserted_product_ids = inserted.map((r) => Number(r.id));
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));

const byAsin = new Map();
for (const r of inserted) {
  const asin = (String(r.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) byAsin.set(asin, r);
}
for (const [asin, row] of existing) byAsin.set(asin, row);

/* ------------------------------------------------- 3. the collection itself */

const editInsert = await db`
  INSERT INTO edits (slug, title, headline, intro, art_note, hero_image, card_image, related, status, sort_order, updated_at)
  VALUES (${SLUG}, ${TITLE}, ${HEADLINE}, ${intro}, ${ART_NOTE}, ${HERO}, ${CARD}, NULL, 'published', ${SORT_ORDER}, now())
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
  card_image: CARD,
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
console.log(`\nRead-back: ${live[0].slug} is ${live[0].status}, ${live[0].n} cards, kicker ${live[0].kicker}, hero ${live[0].hero_image}, card ${live[0].card_image}, sort_order ${live[0].sort_order}`);

const noImage = await db`
  SELECT id, name FROM products
   WHERE id = ANY(${[...resolved.map((r) => r.productId)]}::int[])
     AND (image_url IS NULL OR image_url = '')
   ORDER BY id`;
console.log(
  noImage.length === 0
    ? "Every card has an Amazon image."
    : `Cards with no image yet (run scripts/fill-entryway-images-2026-12-01.mjs): ${noImage.map((r) => `${r.id} ${r.name}`).join("; ")}`,
);
