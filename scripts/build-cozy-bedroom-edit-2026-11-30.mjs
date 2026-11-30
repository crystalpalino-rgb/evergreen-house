/**
 * The Cozy Bedroom Edit, 2026-11-30.
 *
 * Spec: /home/team/shared/curation/collections-january-2026-11-30/COZY-BEDROOM-BUILD-SPEC.md
 * Products and figures: cozy-bedroom-build-sheet-2026-11-30.csv (read live 2026-11-30)
 * Copy: cozy-bedroom-copy-2026-11-30.md (display titles, card hooks, intro, kicker)
 * Hero: /home/team/shared/design/cozy-bedroom-2026-11-30/cozy-bedroom-hero-a-linen-morning-cool-lift.jpg
 *       copied into public/images under a new base name (immutable-cached directory).
 *
 * Three things happen, in this order, all reversible:
 *   1. the two pieces with no product row (the Bedsure comforter set and the
 *      SpaceAid sheet organizers) are imported as products, active, room bedroom,
 *      carrying the sheet's verified figures and the 2026-11-30 verification date;
 *   2. the eight rows that already exist are refreshed to the sheet's live read
 *      (price, rating, review count, availability, price_checked_at);
 *   3. the collection is created and published: `edits`, `edit_items` (the draft)
 *      and `edit_publications` (the snapshot the public page renders), ten pieces
 *      in the sheet's order, the Bedsure comforter set first.
 *
 * Every figure printed on a card comes from the sheet at run time: the script
 * reads the CSV and the copy file, it does not restate either.
 *
 * Usage:
 *   node scripts/build-cozy-bedroom-edit-2026-11-30.mjs            # apply
 *   node scripts/build-cozy-bedroom-edit-2026-11-30.mjs --dry-run  # checks only
 *   node scripts/build-cozy-bedroom-edit-2026-11-30.mjs --revert   # undo
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const DIR = "/home/team/shared/curation/collections-january-2026-11-30";
const SHEET = `${DIR}/cozy-bedroom-build-sheet-2026-11-30.csv`;
const COPY = `${DIR}/cozy-bedroom-copy-2026-11-30.md`;
const BACKUP = `${DIR}/cozy-bedroom-build-2026-11-30-backup.json`;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const SLUG = "cozy-bedroom-edit";
const TITLE = "The Cozy Bedroom Edit";
/** One line, used by the page template as the meta description tail. */
const HEADLINE =
  "soft, warm bedroom layers for any month, from a white comforter set to a dimmable glass lamp";
const HERO = "/images/edit-cozy-bedroom-hero-linen-morning";
const CHECKED_AT = "2026-11-30";
const BATCH = "cozy-bedroom-2026-11-30";
const TAG = "tag=crystalcost09-20";
const SORT_ORDER = 10;
const ART_NOTE =
  "Bedroom in soft morning light, a bed dressed in white and cream washed linen with a chunky knit throw folded across the foot, cream pillows and a long lumbar in front, an oak nightstand with a ceramic table lamp and a small vase of dried stems, sheer curtains at a bright window, warm neutral palette, real lived-in room, no people, no text.";

/** Product-page notes for the two rows this build creates. 160 chars max. */
const NOTES = {
  B086124BJ1:
    "Seven pieces in one bag: comforter, fitted sheet, flat sheet, two shams and a bed skirt, in a white that reads crisp rather than bright.",
  B0C9QB47R2:
    "Eight beige fabric organizers with a window and a handle, sized for a folded sheet set, so the linen closet stays calm.",
};

/** The owner keeps this piece on the bedroom at its honest 4.2 (decision log
 *  17). Every other card has to clear 4.3 stars, read on the day of assembly. */
const RATING_EXCEPTIONS = { B0F9SW7V12: 4.2 };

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

/** The copy file: header block plus one block per ASIN, in sheet order. */
function parseCopy(text) {
  const out = { display: {}, hooks: {} };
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
    if (display !== null) out.pendingDisplay = display;
    const hook = grab("card_hook");
    if (hook !== null) out.pendingHook = hook;
    const heading = trimmed.match(/^###\s+\d+\.\s+([A-Z0-9]{10})\s*$/);
    if (heading) {
      const asin = heading[1];
      out.display[asin] = null;
      out.hooks[asin] = null;
      out.order = [...(out.order ?? []), asin];
      out.current = asin;
    }
    if (out.current && out.display[out.current] === null && out.pendingDisplay) {
      out.display[out.current] = out.pendingDisplay;
      out.pendingDisplay = null;
    }
    if (out.current && out.hooks[out.current] === null && out.pendingHook) {
      out.hooks[out.current] = out.pendingHook;
      out.pendingHook = null;
    }
  }
  return out;
}

const sheetRows = parseCsv(readFileSync(SHEET, "utf8"));
const copy = parseCopy(readFileSync(COPY, "utf8"));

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

  for (const row of back.products) {
    await db`
      UPDATE products
         SET price = ${row.price},
             rating = ${row.rating},
             review_count = ${row.review_count},
             availability = ${row.availability},
             price_checked_at = ${row.price_checked_at},
             updated_at = now()
       WHERE id = ${row.id}`;
  }
  console.log(`Catalog rows restored: ${back.products.map((r) => r.id).join(", ")}`);

  console.log("\nRevert done.");
  process.exit(0);
}

/* ---------------------------------------------------------------- checks */

const problems = [];

if (sheetRows.length !== 10) problems.push(`The sheet carries ${sheetRows.length} rows, expected 10.`);
const positions = sheetRows.map((r) => Number(r.order));
if (new Set(positions).size !== 10) problems.push("The sheet's order column is not unique.");
for (let i = 0; i < positions.length; i++) {
  if (positions[i] !== i + 1) problems.push(`Sheet order is not 1..10 at row ${i + 1}.`);
}

const kicker = (copy.kicker || "").trim();
const intro = (copy.intro || "").trim();
if (!kicker) problems.push("The copy file has no hero kicker.");
if (!intro) problems.push("The copy file has no intro line.");
if (kicker !== "COZY BEDROOM") problems.push(`Kicker reads "${kicker}", expected COZY BEDROOM.`);
if (HEADLINE.length > 120) problems.push(`Headline is ${HEADLINE.length} chars, over the 120 that keeps the meta description whole.`);

for (const row of sheetRows) {
  const where = `Row ${row.order} (${row.asin})`;
  const display = copy.display[row.asin];
  const hook = copy.hooks[row.asin];
  if (!display) problems.push(`${where}: no display title in the copy file.`);
  if (!hook) problems.push(`${where}: no card_hook in the copy file.`);
  if (!/^[A-Z0-9]{10}$/.test(row.asin)) problems.push(`${where}: ASIN does not look like an ASIN.`);
  if (!row.dp_url.includes(TAG)) problems.push(`${where}: dp_url carries no ${TAG}.`);
  if (num(row.price) === null) problems.push(`${where}: no price.`);
  const rating = num(row.rating);
  if (rating === null) problems.push(`${where}: no rating.`);
  const exception = RATING_EXCEPTIONS[row.asin];
  if (rating !== null && rating < 4.3 && exception !== rating) {
    problems.push(`${where}: rating ${rating} is below the 4.3 bar with no logged exception.`);
  }
  if (count(row.review_count) === null || count(row.review_count) <= 0) {
    problems.push(`${where}: no positive review count.`);
  }
  const text = [display, hook, row.list_label, row.note, row.variant].filter(Boolean).join(" ");
  if (DASHES.test(text)) problems.push(`${where}: contains an em-dash or en-dash.`);
}
for (const text of [TITLE, HEADLINE, intro, kicker, ART_NOTE, ...Object.values(NOTES)]) {
  if (DASHES.test(text)) problems.push(`Page copy contains an em-dash or en-dash: ${text.slice(0, 40)}`);
}

const existingEdit = await db`SELECT id FROM edits WHERE slug = ${SLUG}`;
if (existingEdit.length > 0) problems.push(`An edit with slug ${SLUG} already exists (id ${existingEdit[0].id}).`);

const asins = sheetRows.map((r) => r.asin);
const found = await db`
  SELECT id, name, room, is_active, price, rating, review_count, availability, price_checked_at, seo_slug, amazon_url
    FROM products
   WHERE amazon_url ~ ${asins.join("|")}
   ORDER BY id`;
const byAsin = new Map();
for (const row of found) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
  if (asin) byAsin.set(asin, row);
}
const toCreate = sheetRows.filter((r) => !byAsin.has(r.asin));
const toRefresh = sheetRows.filter((r) => byAsin.has(r.asin));
const unexpected = toCreate.filter((r) => r.asin !== "B086124BJ1" && r.asin !== "B0C9QB47R2");
if (unexpected.length) {
  problems.push(`Unexpected missing rows: ${unexpected.map((r) => r.asin).join(", ")}. Only the comforter set and the sheet organizers should be new.`);
}
for (const row of toRefresh) {
  const live = byAsin.get(row.asin);
  if (String(live.room) !== "bedroom") problems.push(`${row.asin} sits in room ${live.room}, not bedroom.`);
  if (!live.is_active) problems.push(`${row.asin} is not active.`);
}
for (const row of toCreate) {
  if (!NOTES[row.asin]) problems.push(`${row.asin}: no product-page note for a new row.`);
  else if (NOTES[row.asin].length > 160) problems.push(`${row.asin}: note is over 160 chars.`);
}

if (problems.length) fail(`The build will not pass its gates:\n  ${problems.join("\n  ")}`);

console.log(`Checks passed: ${sheetRows.length} rows in sheet order, ${toRefresh.length} existing rows, ${toCreate.length} to create, no dashes.`);
console.log(`  kicker: ${kicker}`);
console.log(`  intro: ${intro}`);
for (const row of sheetRows) {
  const live = byAsin.get(row.asin);
  const change = live
    ? `refresh id ${live.id}: ${live.price}/${live.rating}/${live.review_count} -> ${row.price}/${row.rating}/${row.review_count}`
    : "create";
  console.log(`  ${row.order}. ${copy.display[row.asin]} (${row.asin}) ${change}`);
}

if (DRY) {
  console.log(`\nDry run: no write. Back-up would go to ${BACKUP}`);
  console.log(`Would publish ${SLUG} with ${sheetRows.length} pieces at sort_order ${SORT_ORDER}.`);
  process.exit(0);
}

/* ---------------------------------------------------------------- backup */

const backup = {
  collection: BATCH,
  written_at: new Date().toISOString(),
  slug: SLUG,
  products: toRefresh.map((row) => {
    const live = byAsin.get(row.asin);
    return {
      id: Number(live.id),
      price: live.price,
      rating: live.rating,
      review_count: Number(live.review_count),
      availability: live.availability,
      price_checked_at: live.price_checked_at
        ? new Date(live.price_checked_at).toISOString().slice(0, 10)
        : null,
    };
  }),
  inserted_product_ids: [],
};
writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
console.log(`\nBack-up written: ${BACKUP}`);

/* ------------------------------------------------------ 1. create products */

const slugify = (name) =>
  (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);

if (toCreate.length > 0) {
  const cols = [
    "name", "full_name", "room", "collection", "amazon_url", "price", "rating", "review_count",
    "availability", "price_currency", "price_checked_at", "editor_note", "seo_slug",
    "image_alt", "display_title", "card_hook", "product_type", "quality_score",
    "import_batch", "is_active", "data_version", "updated_at",
  ];
  const params = [];
  const tuples = toCreate.map((row) => {
    const display = copy.display[row.asin];
    const values = [
      display,
      row.list_label || display,
      "bedroom",
      "bedroom-look",
      row.dp_url,
      Number(row.price),
      Number(row.rating),
      count(row.review_count),
      "in_stock",
      "USD",
      CHECKED_AT,
      NOTES[row.asin],
      slugify(display),
      `${display} styled in a bedroom at Evergreen House`,
      display,
      copy.hooks[row.asin],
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
  if (inserted.length !== toCreate.length) fail(`Created ${inserted.length} products, expected ${toCreate.length}.`);
  console.log(`\nCreated ${inserted.length} products:`);
  for (const r of inserted) console.log(`  ${r.id} ${r.name} (${r.price}, ${r.rating}, ${r.review_count})`);
  backup.inserted_product_ids = inserted.map((r) => Number(r.id));
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2));
  for (const r of inserted) {
    const asin = (String(r.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1];
    if (asin) byAsin.set(asin, r);
  }
}

/* --------------------------------------------- 2. refresh the live figures */

for (const row of toRefresh) {
  const live = byAsin.get(row.asin);
  await db`
    UPDATE products
       SET price = ${Number(row.price)},
           rating = ${Number(row.rating)},
           review_count = ${count(row.review_count)},
           availability = 'in_stock',
           price_checked_at = ${CHECKED_AT},
           updated_at = now()
     WHERE id = ${Number(live.id)}`;
}
console.log(`\nRefreshed ${toRefresh.length} rows to the 2026-11-30 read.`);

/* ------------------------------------------------- 3. the collection itself */

const editInsert = await db`
  INSERT INTO edits (slug, title, headline, intro, art_note, hero_image, card_image, related, status, sort_order, updated_at)
  VALUES (${SLUG}, ${TITLE}, ${HEADLINE}, ${intro}, ${ART_NOTE}, ${HERO}, ${HERO}, NULL, 'published', ${SORT_ORDER}, now())
  RETURNING id, slug, status, sort_order`;
if (editInsert.length !== 1) fail("The collection row was not written.");
const editId = Number(editInsert[0].id);
console.log(`Collection row written: id ${editId}, slug ${editInsert[0].slug}, status ${editInsert[0].status}, sort_order ${editInsert[0].sort_order}`);

/* The card link has to be the product's canonical slug (seo_slug, else the
   name-derived slug) or the card 404s, so it is resolved from the row. */
const resolved = sheetRows.map((row) => {
  const live = byAsin.get(row.asin);
  const stored = (live.seo_slug || "").trim();
  return {
    row,
    productId: Number(live.id),
    slug: stored || slugify(live.name),
    name: live.name,
    display: copy.display[row.asin],
    hook: copy.hooks[row.asin],
  };
});
const missingSlug = resolved.filter((r) => !r.slug);
if (missingSlug.length) fail(`No canonical slug for ${missingSlug.map((r) => r.row.asin).join(", ")}.`);

const itemParams = [];
const itemTuples = resolved.map((item) => {
  const values = [
    editId,
    item.productId,
    Number(item.row.order),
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
   in src/lib/admin-edits.ts, plus the optional kicker the hero eyebrow reads. */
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
if (Number(live[0].n) !== sheetRows.length) fail(`Read-back: ${live[0].n} cards, expected ${sheetRows.length}.`);
console.log(`\nRead-back: ${live[0].slug} is ${live[0].status}, ${live[0].n} cards, kicker ${live[0].kicker}, hero ${live[0].hero_image}, sort_order ${live[0].sort_order}`);

const noImage = await db`
  SELECT id, name FROM products
   WHERE id = ANY(${[...resolved.map((r) => r.productId)]}::int[])
     AND (image_url IS NULL OR image_url = '')
   ORDER BY id`;
console.log(
  noImage.length === 0
    ? "Every card has an Amazon image."
    : `Cards with no image yet (run scripts/fetch-amazon-images.ts): ${noImage.map((r) => `${r.id} ${r.name}`).join("; ")}`,
);
