/**
 * The Spring Garden Edit, 2026-12-19.
 *
 * Spec: /home/team/shared/briefs/spring-garden-edit-build-2026-12-19.md
 * Copy: spring-garden-edit-copy-2026-12-19.md (header fields, 17 cards in build
 *       order: display title, card_hook)
 * Figures: verification-2026-12-19.csv, live reads of 2026-12-19 in the owner's
 *       order. Every number printed on a card comes from that CSV at run time;
 *       nothing is restated here.
 * Hero: /home/team/shared/design/spring-garden-2026-12/spring-garden-hero.jpg/.webp
 *       (1600x900), copied unchanged into public/images as
 *       edit-spring-garden-edit-hero-garden.jpg/.webp. The art note is read from
 *       the designer's spring-garden-art-note.md.
 * Card: spring-garden-card.jpg/.webp (1080x1350), copied unchanged into
 *       public/images as edit-spring-garden-edit-card-herbs.jpg/.webp.
 *
 * The Rain Bird LNDDRIPKIT B07QNM7575 stays out: gate_status = fail in the CSV
 * (no buy box on the variant the listing opens on). Any row with gate_status
 * fail is skipped by this script and must not carry a card in the copy file.
 *
 * Grenebo B09F9C3KFS already exists as two inactive duplicates: id 23 (room
 * patio, slug gardening-tools-9-piece-heavy-duty) and id 227 (room spring, slug
 * gardening-tools-9-piece-heavy-duty-spring). This build reuses id 227: flips it
 * active and updates every field from the CSV and the copy file, keeping its
 * existing seo_slug so its product URL does not move. Its stale seo_title is
 * cleared to NULL, as the other 16 rows carry none, so the browser title comes
 * from the new display title. Id 23 is left untouched
 * and its row is recorded in the back-up as the duplicate. The other 16 ASINs
 * are new rows.
 *
 * Then the collection is created and published: `edits`, `edit_items` (the
 * draft) and `edit_publications` (the snapshot the public page renders), 17
 * cards in the copy file's order.
 *
 * Dropping a card later is a one-line change: add its ASIN to DROPPED_ASINS
 * below and run --revert then apply. The card, its product row and its snapshot
 * entry all leave together.
 *
 * Usage:
 *   node scripts/build-spring-garden-edit-2026-12-19.mjs            # apply
 *   node scripts/build-spring-garden-edit-2026-12-19.mjs --dry-run  # checks only
 *   node scripts/build-spring-garden-edit-2026-12-19.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const DIR = "/home/team/shared/curation/spring-garden-2026-12";
const CSV_PATH = `${DIR}/verification-2026-12-19.csv`;
const COPY = `${DIR}/spring-garden-edit-copy-2026-12-19.md`;
const ART_NOTE_FILE =
  "/home/team/shared/design/spring-garden-2026-12/spring-garden-art-note.md";
const BACKUP = `${DIR}/spring-garden-edit-build-2026-12-19-backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const SLUG = "spring-garden-edit";
const TITLE = "The Spring Garden Edit";
const KICKER_EXPECTED = "THE SPRING GARDEN EDIT";
const HERO = "/images/edit-spring-garden-edit-hero-garden";
const CARD = "/images/edit-spring-garden-edit-card-herbs";
const CHECKED_AT = "2026-12-19";
const BATCH = "spring-garden-2026-12-19";
const TAG = "tag=crystalcost09-20";
const SORT_ORDER = 13;
const ROOM = "spring";
const COLLECTION = "spring-look";
const COPY_CARD_COUNT = 17;
const FAIL_ASIN = "B07QNM7575";

/** The Grenebo row reused, and the duplicate row left untouched. */
const REUSE_ASIN = "B09F9C3KFS";
const REUSE_ROW_ID = 227;
const DUPLICATE_ROW_ID = 23;

/**
 * Cards held off the page, one ASIN per line. Empty for this build. Adding an
 * ASIN here drops its card, its product row and its snapshot entry together.
 */
const DROPPED_ASINS = [];

/**
 * Optional editorial-line rewrites for a card whose CSV line contradicts the
 * final display title. Keyed by ASIN. Empty for this build: every CSV
 * editorial_line reads true against its card title.
 */
const EDITOR_NOTE_OVERRIDES = {};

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
const slugify = (name) =>
  (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);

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
      ["headline", "Headline"],
      ["seo_title", "SEO title"],
      ["seo_description", "SEO description"],
      ["list_line", "List card line"],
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

/** The hero art note, read from the designer's own file. */
function parseArtNote(text) {
  let inHero = false;
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) {
      inHero = /spring-garden-hero/.test(trimmed);
      continue;
    }
    if (inHero && trimmed.startsWith("- Art note:")) {
      return trimmed.slice("- Art note:".length).trim();
    }
  }
  return "";
}

const csvRows = parseCsv(readFileSync(CSV_PATH, "utf8"));
const copy = parseCopy(readFileSync(COPY, "utf8"));
const artNote = parseArtNote(readFileSync(ART_NOTE_FILE, "utf8"));

/** One figure per ASIN, straight from the CSV. Nothing here is restated. */
const csvByAsin = new Map();
for (const row of csvRows) {
  if (!row.asin) continue;
  if (csvByAsin.has(row.asin)) fail(`ASIN ${row.asin} appears twice in the CSV: the build would print two figures.`);
  csvByAsin.set(row.asin, row);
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
    await db`
      UPDATE products SET
        name = ${row.name},
        full_name = ${row.full_name},
        room = ${row.room},
        collection = ${row.collection},
        amazon_url = ${row.amazon_url},
        price = ${row.price},
        rating = ${row.rating},
        review_count = ${row.review_count},
        availability = ${row.availability},
        price_currency = ${row.price_currency},
        price_checked_at = ${row.price_checked_at},
        image_url = ${row.image_url},
        image_alt = ${row.image_alt},
        display_title = ${row.display_title},
        card_hook = ${row.card_hook},
        editor_note = ${row.editor_note},
        import_batch = ${row.import_batch},
        is_active = ${row.is_active},
        seo_title = ${row.seo_title ?? null},
        updated_at = ${row.updated_at}
      WHERE id = ${row.id}`;
  }
  console.log(`Restored ${(back.updated_products || []).length} existing product row(s).`);

  const [st] = await db`
    SELECT (SELECT count(*)::int FROM edits) AS edits,
           (SELECT count(*)::int FROM products WHERE room = 'spring') AS room_spring,
           (SELECT count(*)::int FROM products WHERE collection = 'spring-look') AS coll_spring,
           (SELECT count(*)::int FROM products WHERE amazon_url ~ 'B09F9C3KFS') AS grenebo`;
  console.log(
    `Read-back after revert: edits ${st.edits} (baseline 13), room spring ${st.room_spring} (baseline 9), collection spring-look ${st.coll_spring} (baseline 5), Grenebo rows ${st.grenebo} (baseline 2).`,
  );
  console.log("\nRevert done.");
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];
const notes = [];
const copyOrder = copy.order;

if (copyOrder.length !== COPY_CARD_COUNT) {
  problems.push(`The copy file names ${copyOrder.length} pieces, expected ${COPY_CARD_COUNT}.`);
}
if (new Set(copyOrder).size !== copyOrder.length) problems.push("The copy file names an ASIN twice.");
if (copyOrder.includes(FAIL_ASIN)) {
  problems.push(`The Rain Bird drip kit ${FAIL_ASIN} is in the order: it failed the live buy box gate.`);
}
const failedRows = csvRows.filter((r) => r.gate_status === "fail");
for (const row of failedRows) {
  if (copyOrder.includes(row.asin)) problems.push(`${row.asin} has gate_status fail but carries a card in the copy file.`);
}
for (const asin of DROPPED_ASINS) {
  if (!copyOrder.includes(asin)) problems.push(`DROPPED_ASINS names ${asin}, which is not in the copy file.`);
}
const order = copyOrder.filter((asin) => !DROPPED_ASINS.includes(asin));
const expectedCount = COPY_CARD_COUNT - DROPPED_ASINS.length;
if (order.length !== expectedCount) {
  problems.push(`The page would carry ${order.length} cards, expected ${expectedCount}.`);
}

const kicker = (copy.kicker || "").trim();
const intro = (copy.intro || "").trim();
const headline = (copy.headline || "").trim();
if (!kicker) problems.push("The copy file has no hero kicker.");
if (!intro) problems.push("The copy file has no intro line.");
if (!headline) problems.push("The copy file has no headline.");
if (!copy.seo_title) problems.push("The copy file has no SEO title.");
if (!copy.seo_description) problems.push("The copy file has no SEO description.");
if (!copy.list_line) problems.push("The copy file has no list card line.");
if (kicker !== KICKER_EXPECTED) problems.push(`Kicker reads "${kicker}", expected ${KICKER_EXPECTED}.`);
if (headline.length > 120) problems.push(`Headline is ${headline.length} chars, over the 120 that keeps the meta description whole.`);
if (!artNote) problems.push("Could not read the hero art note from the designer's art note file.");
if (artNote.length > 400) problems.push(`Art note is ${artNote.length} chars, over 400.`);

function editorNoteFor(asin) {
  if (EDITOR_NOTE_OVERRIDES[asin]) return EDITOR_NOTE_OVERRIDES[asin];
  return (csvByAsin.get(asin)?.editorial_line || "").trim();
}

for (const asin of order) {
  const row = csvByAsin.get(asin);
  const display = copy.display[asin];
  const hook = copy.hooks[asin];
  if (!row) {
    problems.push(`${asin} has a card in the copy file but no row in the CSV.`);
    continue;
  }
  if (!/^[A-Z0-9]{10}$/.test(asin)) problems.push(`${asin}: ASIN does not look like an ASIN.`);
  if (row.gate_status !== "pass" && row.gate_status !== "flag") {
    problems.push(`${asin}: gate_status is "${row.gate_status}", expected pass or flag.`);
  }
  if (!display) problems.push(`${asin}: no display title in the copy file.`);
  if (!hook) problems.push(`${asin}: no card_hook in the copy file.`);
  const hookLen = (hook || "").length;
  if (hook && (hookLen < 60 || hookLen > 110)) {
    problems.push(`${asin}: card_hook is ${hookLen} chars, outside the 60 to 110 range.`);
  }
  const expectedUrl = `https://www.amazon.com/dp/${asin}?tag=crystalcost09-20`;
  if (row.dp_url !== expectedUrl) {
    problems.push(`${asin}: dp_url is "${row.dp_url}", expected "${expectedUrl}".`);
  }
  const price = num(row.price_usd);
  const rating = num(row.star_rating);
  const reviews = count(row.review_count);
  if (price === null || price <= 0) problems.push(`${asin}: no price.`);
  if (rating === null) problems.push(`${asin}: no rating.`);
  if (rating !== null && rating < 4.3) {
    problems.push(`${asin}: rating ${rating} is below the 4.3 bar with no logged exception.`);
  }
  if (reviews === null || reviews <= 0) problems.push(`${asin}: no positive review count.`);
  if (row.read_date !== CHECKED_AT) problems.push(`${asin}: read date is ${row.read_date}, expected ${CHECKED_AT}.`);
  if (!row.image_url || !/^https:\/\//.test(row.image_url)) problems.push(`${asin}: no image_url in the CSV.`);
  if (row.gate_status === "flag") {
    notes.push(`${asin}: flagged in the CSV (${row.flags || "flag"}) and stays in.`);
  }
  const editorNote = editorNoteFor(asin);
  if (!editorNote) problems.push(`${asin}: no editorial_line in the CSV.`);
  else if (editorNote.length > 160) problems.push(`${asin}: editor_note is ${editorNote.length} chars, over 160.`);
  const alt = `${display} at Evergreen House`;
  const text = [display, hook, editorNote, alt, row.clean_title, row.why_in_room].filter(Boolean).join(" ");
  if (DASHES.test(text)) problems.push(`${asin}: contains an em-dash or en-dash.`);
}

for (const text of [TITLE, headline, intro, kicker, artNote, copy.seo_title || "", copy.seo_description || "", copy.list_line || ""]) {
  if (DASHES.test(text)) problems.push(`Page copy contains an em-dash or en-dash: ${text.slice(0, 40)}`);
}

const existingEdit = await db`SELECT id FROM edits WHERE slug = ${SLUG}`;
if (existingEdit.length > 0) problems.push(`An edit with slug ${SLUG} already exists (id ${existingEdit[0].id}).`);

/* Which of the 17 ASINs already sit on a product row, and which rows those are. */
const found = await db`
  SELECT id, name, full_name, room, collection, is_active, seo_slug, seo_title, amazon_url,
         price, rating, review_count, availability, price_currency, price_checked_at,
         image_url, image_alt, display_title, card_hook, editor_note, import_batch,
         updated_at
    FROM products
   WHERE amazon_url ~ ${order.join("|")}
   ORDER BY id`;
const existingByAsin = new Map();
for (const row of found) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (!asin || !order.includes(asin)) continue;
  if (!existingByAsin.has(asin)) existingByAsin.set(asin, []);
  existingByAsin.get(asin).push(row);
}
const reuseRow = existingByAsin.get(REUSE_ASIN) || [];
if (reuseRow.length !== 2) {
  problems.push(`Grenebo ${REUSE_ASIN} should sit on two existing rows (ids ${DUPLICATE_ROW_ID} and ${REUSE_ROW_ID}), found ${reuseRow.length}.`);
} else {
  const ids = reuseRow.map((r) => Number(r.id)).sort((a, b) => a - b);
  if (ids[0] !== DUPLICATE_ROW_ID || ids[1] !== REUSE_ROW_ID) {
    problems.push(`Grenebo rows are ids ${ids.join(", ")}, expected ${DUPLICATE_ROW_ID} and ${REUSE_ROW_ID}.`);
  }
  const reuse = reuseRow.find((r) => Number(r.id) === REUSE_ROW_ID);
  const dup = reuseRow.find((r) => Number(r.id) === DUPLICATE_ROW_ID);
  if (!reuse) problems.push(`Grenebo row ${REUSE_ROW_ID} not found.`);
  if (!dup) problems.push(`Grenebo duplicate row ${DUPLICATE_ROW_ID} not found.`);
  if (reuse) {
    if (reuse.room !== ROOM) problems.push(`Grenebo row ${REUSE_ROW_ID} is in room ${reuse.room}, expected ${ROOM}.`);
    if (reuse.collection !== COLLECTION) problems.push(`Grenebo row ${REUSE_ROW_ID} is in collection ${reuse.collection}, expected ${COLLECTION}.`);
    if (!reuse.seo_slug) problems.push(`Grenebo row ${REUSE_ROW_ID} carries no seo_slug to keep.`);
    /* products.amazon_url is unique, and the clean CSV URL already sits on the
       untouched duplicate row 23, so row 227 keeps its own tagged URL. It must
       still be this ASIN and carry the site tag. */
    const reuseUrl = String(reuse.amazon_url || "");
    if (!reuseUrl.includes(`/dp/${REUSE_ASIN}`) || !reuseUrl.includes(TAG)) {
      problems.push(`Grenebo row ${REUSE_ROW_ID} amazon_url "${reuseUrl}" is not this ASIN with ${TAG}.`);
    }
    if (dup && dup.amazon_url === reuseUrl) {
      problems.push(`Grenebo rows ${DUPLICATE_ROW_ID} and ${REUSE_ROW_ID} share one amazon_url; the update would collide.`);
    }
  }
}
for (const asin of order) {
  if (asin === REUSE_ASIN) continue;
  const rows = existingByAsin.get(asin) || [];
  if (rows.length > 0) {
    problems.push(`${asin} already sits on product row(s) ${rows.map((r) => r.id).join(", ")}; expected a new row.`);
  }
}

/* The card link is the product's canonical slug. A slug that already belongs to
   another row would send two products to one page. */
const newAsins = order.filter((asin) => asin !== REUSE_ASIN);
const wantedSlugs = newAsins.map((asin) => slugify(copy.display[asin]));
if (wantedSlugs.some((s) => !s)) problems.push("A new card resolves to an empty product slug.");
if (new Set(wantedSlugs).size !== wantedSlugs.length) problems.push("Two cards resolve to the same product slug.");
if (wantedSlugs.length > 0) {
  const clashes = await db`
    SELECT id, name, seo_slug FROM products
     WHERE seo_slug = ANY(${wantedSlugs})
        OR lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g')) = ANY(${wantedSlugs})`;
  if (clashes.length > 0) {
    problems.push(`Slug clash with existing rows: ${clashes.map((r) => `${r.id} ${r.seo_slug || r.name}`).join("; ")}.`);
  }
}

if (problems.length) fail(`The build will not pass its gates:\n  ${problems.join("\n  ")}`);

console.log(
  `Checks passed: ${order.length} cards in copy order, ${newAsins.length} new and 1 reused (Grenebo row ${REUSE_ROW_ID}), no dashes, every figure read ${CHECKED_AT}.`,
);
console.log(`  kicker: ${kicker}`);
console.log(`  intro: ${intro}`);
console.log(`  art note: ${artNote}`);
for (const n of notes) console.log(`  note: ${n}`);
for (const asin of order) {
  const row = csvByAsin.get(asin);
  const state = asin === REUSE_ASIN ? `reuse id ${REUSE_ROW_ID}, slug ${reuseRow.find((r) => Number(r.id) === REUSE_ROW_ID)?.seo_slug}` : "new row";
  console.log(
    `  ${order.indexOf(asin) + 1}. ${copy.display[asin]} (${asin}) ${row.price_usd} / ${row.star_rating} / ${row.review_count} [${state}]`,
  );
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
  duplicate_left_untouched: null,
};
for (const asin of order) {
  if (asin !== REUSE_ASIN) continue;
  const reuse = reuseRow.find((r) => Number(r.id) === REUSE_ROW_ID);
  const dup = reuseRow.find((r) => Number(r.id) === DUPLICATE_ROW_ID);
  backup.updated_products.push({
    id: Number(reuse.id),
    name: reuse.name,
    full_name: reuse.full_name,
    room: reuse.room,
    collection: reuse.collection,
    seo_slug: reuse.seo_slug,
    amazon_url: reuse.amazon_url,
    price: reuse.price,
    rating: reuse.rating,
    review_count: reuse.review_count,
    availability: reuse.availability,
    price_currency: reuse.price_currency,
    price_checked_at: reuse.price_checked_at ? String(reuse.price_checked_at).slice(0, 10) : null,
    image_url: reuse.image_url,
    image_alt: reuse.image_alt,
    display_title: reuse.display_title,
    card_hook: reuse.card_hook,
    editor_note: reuse.editor_note,
    import_batch: reuse.import_batch,
    is_active: reuse.is_active,
    seo_title: reuse.seo_title ?? null,
    updated_at: reuse.updated_at ? new Date(reuse.updated_at).toISOString() : null,
  });
  backup.duplicate_left_untouched = {
    id: Number(dup.id),
    name: dup.name,
    room: dup.room,
    seo_slug: dup.seo_slug,
    is_active: dup.is_active,
    amazon_url: dup.amazon_url,
    note: "Second Grenebo B09F9C3KFS row. Left untouched by this build.",
  };
}
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------ 1. reuse the Grenebo row (id 227) */

for (const asin of order) {
  if (asin !== REUSE_ASIN) continue;
  const fig = csvByAsin.get(asin);
  const display = copy.display[asin];
  const reuse = reuseRow.find((r) => Number(r.id) === REUSE_ROW_ID);
  await db`
    UPDATE products SET
      name = ${display},
      full_name = ${display},
      room = ${ROOM},
      collection = ${COLLECTION},
      price = ${num(fig.price_usd)},
      rating = ${num(fig.star_rating)},
      review_count = ${count(fig.review_count)},
      availability = 'in_stock',
      price_currency = 'USD',
      price_checked_at = ${CHECKED_AT},
      image_url = ${fig.image_url},
      image_alt = ${`${display} at Evergreen House`},
      display_title = ${display},
      card_hook = ${copy.hooks[asin]},
      editor_note = ${editorNoteFor(asin)},
      import_batch = ${BATCH},
      is_active = true,
      seo_title = NULL,
      updated_at = now()
    WHERE id = ${reuse.id}`;
  console.log(
    `Updated Grenebo row ${reuse.id} ${asin} to the ${CHECKED_AT} read: ${num(fig.price_usd)} / ${num(fig.star_rating)} / ${count(fig.review_count)} (seo_slug kept: ${reuse.seo_slug})`,
  );
}

/* ------------------------------------------------------ 2. create products */

const cols = [
  "name", "full_name", "room", "collection", "amazon_url", "price", "rating", "review_count",
  "availability", "price_currency", "price_checked_at", "image_url", "editor_note", "seo_slug",
  "image_alt", "display_title", "card_hook", "product_type", "quality_score",
  "import_batch", "is_active", "data_version", "updated_at",
];
const params = [];
const tuples = newAsins.map((asin) => {
  const fig = csvByAsin.get(asin);
  const display = copy.display[asin];
  const values = [
    display,
    display,
    ROOM,
    COLLECTION,
    `https://www.amazon.com/dp/${asin}?tag=crystalcost09-20`,
    num(fig.price_usd),
    num(fig.star_rating),
    count(fig.review_count),
    "in_stock",
    "USD",
    CHECKED_AT,
    fig.image_url,
    editorNoteFor(asin),
    slugify(display),
    `${display} at Evergreen House`,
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
for (const asin of order) {
  if (asin !== REUSE_ASIN) continue;
  const reuse = reuseRow.find((r) => Number(r.id) === REUSE_ROW_ID);
  byAsin.set(asin, reuse);
}

/* ------------------------------------------------- 3. the collection itself */

const editInsert = await db`
  INSERT INTO edits (slug, title, headline, intro, art_note, hero_image, card_image, related, status, sort_order, updated_at)
  VALUES (${SLUG}, ${TITLE}, ${headline}, ${intro}, ${artNote}, ${HERO}, ${CARD}, NULL, 'published', ${SORT_ORDER}, now())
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
  headline,
  intro,
  art_note: artNote,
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
if (DASHES.test(JSON.stringify(snapshot))) fail("The snapshot contains an em-dash or en-dash.");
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
  SELECT e.slug, e.status, e.hero_image, e.card_image, e.sort_order, e.headline,
         p.snapshot->>'kicker' AS kicker,
         jsonb_array_length(p.snapshot->'items') AS n
    FROM edits e JOIN edit_publications p ON p.edit_id = e.id
   WHERE e.id = ${editId}`;
if (live.length !== 1 || live[0].status !== "published") fail("Read-back: the collection is not published.");
if (Number(live[0].n) !== order.length) fail(`Read-back: ${live[0].n} cards, expected ${order.length}.`);
if (live[0].sort_order !== SORT_ORDER) fail(`Read-back: sort_order ${live[0].sort_order}, expected ${SORT_ORDER}.`);
console.log(`\nRead-back: ${live[0].slug} is ${live[0].status}, ${live[0].n} cards, kicker ${live[0].kicker}, hero ${live[0].hero_image}, card ${live[0].card_image}, sort_order ${live[0].sort_order}`);

const noImage = await db`
  SELECT id, name FROM products
   WHERE id = ANY(${[...resolved.map((r) => r.productId)]}::int[])
     AND (image_url IS NULL OR image_url = '')
   ORDER BY id`;
console.log(
  noImage.length === 0
    ? "Every card has an Amazon image."
    : `Cards with no image yet: ${noImage.map((r) => `${r.id} ${r.name}`).join("; ")}`,
);
