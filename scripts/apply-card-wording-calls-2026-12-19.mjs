/**
 * Card wording calls, 2026-12-19 (Crystal's December 19 rulings).
 *
 * Brief: /home/team/shared/briefs/card-wording-calls-2026-12-19.md
 *
 * Live Amazon reads made 2026-12-19 (amazon.com/dp/<ASIN>, US):
 *   id 573  B0FQ4Z4VC9 opens B0FQ526RV7 (Beige Pompon Mum):
 *           "Beige Fall Artificial Mum Flowers, 12 Stems for Vase, 21 Inch",
 *           $16.99, 4.3 stars, 99 reviews, In Stock, buy box present.
 *           Beige main image: https://m.media-amazon.com/images/I/71+kvWpxo4L._AC_SL1500_.jpg
 *   id 456  B0FH6PP3KW: "Fall Pillow Covers 18x18 Set of 2 Beige Pumpkin
 *           Decorations for Home", Beige 18x18 (Pack of 2), $11.99 for the set
 *           of two, 4.7 stars, 831 reviews, In Stock.
 *   id 116  B0D8CHQP85: "Savor Folio Important Document Organizer, Acid-Free
 *           File Folder, Pink", 1 Pack Pink, $49.99, 4.5 stars, 2424 reviews,
 *           In Stock.
 *   id 474  B0GPHM69G4 HELD, not touched: the live listing opens Medium /
 *           Striped Abyss on the Brooklinen Super-Plush Bathrobe at $126.65
 *           (list $149.00), not the Waffle robe at $99.00. The Waffle is a
 *           separate ASIN (B0HFTKKV2S). Stopped on the item as the brief says.
 *
 * What it writes:
 *   1. products row 573: Beige colorway wording, Beige main image, live read
 *      figures. seo_slug is left exactly as it is.
 *   2. products row 456: price 11.99 (set of two) and the live read figures.
 *   3. products row 116: display_title, name, full_name, image_alt and
 *      pinterest_title drop the registered mark and name Pink, pros and
 *      ai_summary move from $40 to $49.99, price 49.99 and the live read figures.
 *   4. products row 566: its editor note names the mums ("under the burgundy
 *      mums"), now "under the beige mums".
 *   5. src/routes/blog/cozy-fall-decor-finds.tsx: the id 456 card's hardcoded
 *      price 7.0 (the old per-cover figure) and rating 4.6 move to 11.99 and 4.7.
 *   6. src/data/kids-room-makeovers/list-manifest.json: list_name to
 *      "Kids Room Makeovers Under $275".
 *   7. Statics regenerated from the catalog: public/evergreen-products.csv,
 *      public/google-merchant-feed.xml, public/sitemap-*.xml.
 *
 * Usage:
 *   node scripts/apply-card-wording-calls-2026-12-19.mjs --dry-run
 *   node scripts/apply-card-wording-calls-2026-12-19.mjs --apply
 *   node scripts/apply-card-wording-calls-2026-12-19.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("..", import.meta.url).pathname;
const BACKUP_DIR = `${ROOT}curation/card-wording-calls-2026-12-19`;
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-19.json`;

const READ_DATE = "2026-12-19";
const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

const MUM_IMAGE =
  "https://m.media-amazon.com/images/I/71+kvWpxo4L._AC_SL1500_.jpg";

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
      const line = raw
        .split("\n")
        .find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) {
        return line
          .slice(line.indexOf("=") + 1)
          .trim()
          .replace(/^["']|["']$/g, "");
      }
    } catch {
      /* no such file - try the next one */
    }
  }
  throw new Error(
    "DATABASE_URL is not set and the site has no .env.local or .env DATABASE_URL line.",
  );
}

const db = neon(resolveDatabaseUrl());

function fail(message) {
  console.log("\nABORT - nothing was written.");
  console.log(message);
  process.exit(1);
}

const day = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};
const num = (value) => (value === null || value === undefined ? null : Number(value));
const cents = (value) => Math.round(Number(value ?? 0) * 100);

/* ---- the plan ----------------------------------------------------------- */

const UPDATES = [
  {
    id: 573,
    asin: "B0FQ4Z4VC9",
    label: "Geegoods mums: Beige colorway, Beige main image, live read figures",
    expect: {
      seo_slug: "geegoods-burgundy-artificial-mums-12-stems",
      image_url: "https://m.media-amazon.com/images/I/71eq28QvGPL._AC_SL1254_.jpg",
    },
    set: {
      name: "Geegoods Beige Fall Artificial Mum Flowers, 12 Stems for Vase, 21 Inch",
      full_name:
        "Geegoods Beige Fall Artificial Mum Flowers, 12 Stems for Vase, 21 Inch",
      display_title: "Beige Artificial Mum Stems, Set of 12",
      card_hook: "Twelve beige mum stems that hold up in a tall fall arrangement.",
      editor_note:
        "Beige is the color that holds a fall table together without shouting, and twelve artificial stems give you enough for a real arrangement without watching anything wilt before the meal. The stems bend and trim, so they sit at whatever height the vase needs. Mix them with the black silk filler for depth.",
      seo_title: "Beige Artificial Mum Flowers, 12 Stems",
      colors: ["beige", "cream"],
      image_alt:
        "Geegoods Beige Artificial Mums, 12 Stems - beige flowers styled in a vase at Evergreen House",
      image_url: MUM_IMAGE,
      price: 16.99,
      rating: 4.3,
      review_count: 99,
      price_checked_at: READ_DATE,
    },
  },
  {
    id: 456,
    asin: "B0FH6PP3KW",
    label: "Beige Pumpkin Pillow Covers: $11.99 set of two and live read figures",
    expect: { seo_slug: null, price: 7.0 },
    set: {
      price: 11.99,
      rating: 4.7,
      review_count: 831,
      price_checked_at: READ_DATE,
    },
  },
  {
    id: 116,
    asin: "B0D8CHQP85",
    label: "The Folio: Pink in the title, registered mark off, $49.99 and live read figures",
    expect: {
      seo_slug: "the-folio-important-document-organizer",
      price: 40.48,
    },
    set: {
      name: "The Folio Document Organizer, Pink",
      full_name:
        "The Folio Document Organizer, Pink by Savor | Binder with Guided Labels, Acid-Free File Folder Organizer with 10 Pockets, Document Holder for Home Records, Legal and Medical Papers",
      display_title: "The Folio Document Organizer, Pink",
      image_alt: "The Folio Document Organizer, Pink styled on a shelf at Evergreen House",
      pinterest_title: "The Folio Document Organizer, Pink | Storage Ideas | Modern Style",
      pros: [
        "Modern design that complements a range of interiors",
        "Practical construction for lasting quality",
        "Accessible price point at $49.99",
        "Highly rated (4.5/5 stars) by verified buyers",
        "Versatile timeless and warm aesthetic",
      ],
      ai_summary:
        "The Folio Document Organizer, Pink is a modern storage piece that brings timeless character to any storage. Stay organized with these important document organizers. Thoughtfully selected at $49.99 for those who believe in buying better, not more.",
      price: 49.99,
      rating: 4.5,
      review_count: 2424,
      price_checked_at: READ_DATE,
    },
  },
];

/** The one other row whose note names the mums by colour. */
const NOTE_FIX = {
  id: 566,
  asin: null,
  from: "under the burgundy mums for depth",
  to: "under the beige mums for depth",
};

/** The held item: nothing is written to it. */
const HELD = { id: 474, asin: "B0GPHM69G4" };

const FILE_EDITS = [
  {
    rel: "src/routes/blog/cozy-fall-decor-finds.tsx",
    label: "blog card id 456: price 7.0 -> 11.99, rating 4.6 -> 4.7",
    from:
      '        id: 456,\n        name: "Beige Pumpkin Pillow Covers, Set of 2",\n        price: 7.0,\n        rating: 4.6,\n',
    to:
      '        id: 456,\n        name: "Beige Pumpkin Pillow Covers, Set of 2",\n        price: 11.99,\n        rating: 4.7,\n',
  },
  {
    rel: "src/data/kids-room-makeovers/list-manifest.json",
    label: "kids list_name -> Kids Room Makeovers Under $275",
    from: '"list_name": "Kids Room Makeovers Under $200",',
    to: '"list_name": "Kids Room Makeovers Under $275",',
  },
];

/* ---- checks ------------------------------------------------------------- */

const ids = [...UPDATES.map((u) => u.id), NOTE_FIX.id, HELD.id];
const rows = await db`
  SELECT * FROM products WHERE id = ANY(${ids}::int[])
`;
const byId = new Map(rows.map((r) => [Number(r.id), r]));
const asinOf = (url) => {
  const match = String(url || "").match(/\/dp\/([A-Z0-9]{10})/);
  return match ? match[1] : null;
};

for (const u of UPDATES) {
  const row = byId.get(u.id);
  if (!row) fail(`No products row with id ${u.id}.`);
  const asin = asinOf(row.amazon_url);
  if (asin !== u.asin) {
    fail(`Row ${u.id}: amazon_url carries ${asin ?? "no ASIN"}, expected ${u.asin}.`);
  }
  if ("seo_slug" in u.expect && (row.seo_slug ?? null) !== u.expect.seo_slug) {
    fail(`Row ${u.id}: seo_slug is ${JSON.stringify(row.seo_slug)}, expected ${JSON.stringify(u.expect.seo_slug)}.`);
  }
  if ("image_url" in u.expect && row.image_url !== u.expect.image_url) {
    fail(`Row ${u.id}: image_url is ${row.image_url}, expected ${u.expect.image_url}.`);
  }
  if ("price" in u.expect && cents(row.price) !== cents(u.expect.price)) {
    fail(`Row ${u.id}: price is ${row.price}, expected ${u.expect.price}.`);
  }
}

const noteRow = byId.get(NOTE_FIX.id);
if (!noteRow) fail(`No products row with id ${NOTE_FIX.id}.`);
if (!String(noteRow.editor_note || "").includes(NOTE_FIX.from)) {
  fail(`Row ${NOTE_FIX.id}: editor_note does not hold "${NOTE_FIX.from}".`);
}

const heldRow = byId.get(HELD.id);
if (!heldRow) fail(`No products row with id ${HELD.id}.`);
if (asinOf(heldRow.amazon_url) !== HELD.asin) {
  fail(`Row ${HELD.id}: amazon_url carries ${asinOf(heldRow.amazon_url)}, expected ${HELD.asin}.`);
}

const filePlans = FILE_EDITS.map((edit) => {
  const path = `${ROOT}${edit.rel}`;
  const before = readFileSync(path, "utf8");
  if (!before.includes(edit.from)) {
    fail(`${edit.rel} does not hold the expected text for: ${edit.label}.`);
  }
  const occurrences = before.split(edit.from).length - 1;
  if (occurrences !== 1) {
    fail(`${edit.rel} holds the target text ${occurrences} times, expected once.`);
  }
  return { ...edit, path, before, after: before.replace(edit.from, edit.to) };
});

/* ---- the full before/after plan ----------------------------------------- */

const updates = UPDATES.map((u) => {
  const row = byId.get(u.id);
  const columns = Object.keys(u.set);
  const before = Object.fromEntries(columns.map((c) => [c, row[c]]));
  return { ...u, columns, before, after: u.set };
});

const noteBefore = noteRow.editor_note;
const noteAfter = noteBefore.replace(NOTE_FIX.from, NOTE_FIX.to);

/* ---- revert ------------------------------------------------------------- */

function regenerateStatics() {
  execFileSync(process.execPath, ["scripts/generate-products-csv.mjs"], {
    cwd: ROOT,
    stdio: "inherit",
  });
  execFileSync("bun", ["run", "scripts/generate-merchant-feed.ts"], {
    cwd: ROOT,
    stdio: "inherit",
  });
  execFileSync("bun", ["run", "scripts/generate-sitemaps.ts"], {
    cwd: ROOT,
    stdio: "inherit",
  });
}

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (backup.rows?.length !== UPDATES.length) {
    fail(`The backup holds ${backup.rows?.length ?? 0} rows, expected ${UPDATES.length}.`);
  }
  const nowRows = await db`
    SELECT * FROM products WHERE id = ANY(${backup.rows.map((r) => r.id)}::int[])
  `;
  const nowById = new Map(nowRows.map((r) => [Number(r.id), r]));
  for (const saved of backup.rows) {
    const row = nowById.get(saved.id);
    if (!row) fail(`Row ${saved.id} is gone, so the backup no longer matches the table.`);
    for (const c of saved.columns) {
      if (!sameValue(c, row[c], saved.after[c])) {
        fail(
          `Row ${saved.id} column ${c} no longer holds the 2026-12-19 value this backup was taken after. Restore it by hand and run --revert again.`,
        );
      }
    }
  }
  for (const saved of backup.rows) {
    await writeRow(saved.id, saved.before, saved.columns);
  }
  if (backup.note) {
    const now = await db`SELECT editor_note FROM products WHERE id = ${backup.note.id}`;
    if ((now[0]?.editor_note ?? null) !== backup.note.after) {
      fail(`Row ${backup.note.id} editor_note no longer holds the 2026-12-19 text. Restore it by hand and run --revert again.`);
    }
    await db`UPDATE products SET editor_note = ${backup.note.before} WHERE id = ${backup.note.id}`;
  }
  for (const file of backup.files || []) {
    const path = `${ROOT}${file.rel}`;
    if (readFileSync(path, "utf8") !== file.after) {
      fail(`${file.rel} no longer holds the 2026-12-19 text. Restore it by hand and run --revert again.`);
    }
    writeFileSync(path, file.before);
  }
  regenerateStatics();
  console.log(`REVERTED - ${backup.rows.length} rows and ${(backup.files || []).length} files back to their pre-2026-12-19 values.`);
  process.exit(0);
}

/* ---- report ------------------------------------------------------------- */

console.log("Card wording calls, live read 2026-12-19");
console.log("");
for (const u of updates) {
  console.log(`id ${u.id} (${u.asin}) - ${u.label}`);
  for (const c of u.columns) {
    console.log(`   ${c}: ${show(c, u.before[c])} -> ${show(c, u.after[c])}`);
  }
}
console.log(`id ${NOTE_FIX.id} - editor note: "${NOTE_FIX.from}" -> "${NOTE_FIX.to}"`);
console.log("");
for (const file of filePlans) {
  console.log(`${file.rel} - ${file.label}`);
}
console.log("");
console.log(
  `HELD, not touched: id ${HELD.id} (${HELD.asin}), live read opens Medium / Striped Abyss on the Super-Plush Bathrobe at $126.65, not the Waffle robe at $99.00.`,
);

if (DRY) {
  console.log("");
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}
if (!APPLY) {
  fail("Pass --dry-run or --apply.");
}

/* ---- backup, then write ------------------------------------------------- */

const backup = {
  batch: "card-wording-calls-2026-12-19",
  read_date: READ_DATE,
  written_at: new Date().toISOString(),
  rows: updates.map((u) => ({
    id: u.id,
    asin: u.asin,
    name: byId.get(u.id).name,
    columns: u.columns,
    before: u.before,
    after: u.after,
  })),
  note: {
    id: NOTE_FIX.id,
    column: "editor_note",
    before: noteBefore,
    after: noteAfter,
  },
  files: filePlans.map((f) => ({
    rel: f.rel,
    label: f.label,
    before: f.before,
    after: f.after,
  })),
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

for (const u of updates) {
  await writeRow(u.id, u.after, u.columns);
}
await db`UPDATE products SET editor_note = ${noteAfter} WHERE id = ${NOTE_FIX.id}`;
for (const f of filePlans) {
  writeFileSync(f.path, f.after);
}

regenerateStatics();

/* ---- read back ---------------------------------------------------------- */

const afterRows = await db`
  SELECT * FROM products WHERE id = ANY(${ids}::int[])
`;
const afterById = new Map(afterRows.map((r) => [Number(r.id), r]));
let wrong = 0;
for (const u of updates) {
  const row = afterById.get(u.id);
  for (const c of u.columns) {
    if (!row || !sameValue(c, row[c], u.after[c])) {
      wrong += 1;
      console.log(`  MISMATCH after write: id ${u.id} column ${c}`);
    }
  }
}
if ((afterById.get(NOTE_FIX.id)?.editor_note ?? null) !== noteAfter) {
  wrong += 1;
  console.log(`  MISMATCH after write: id ${NOTE_FIX.id} editor_note`);
}
console.log("");
console.log(
  `APPLIED - ${updates.length} product rows and ${filePlans.length} files written, ${wrong} mismatches, 1 item held (id ${HELD.id}). Backup at ${BACKUP}.`,
);
if (wrong > 0) process.exit(1);

/* ---- helpers ------------------------------------------------------------ */

function show(column, value) {
  if (column === "price_checked_at") return day(value) ?? "none";
  if (Array.isArray(value)) return JSON.stringify(value);
  return String(value);
}

function sameValue(column, actual, expected) {
  if (column === "price") return cents(actual) === cents(expected);
  if (column === "rating") return num(actual) === num(expected);
  if (column === "review_count") return num(actual) === num(expected);
  if (column === "price_checked_at") return day(actual) === day(expected);
  if (Array.isArray(expected)) return JSON.stringify(actual ?? []) === JSON.stringify(expected);
  return (actual ?? null) === (expected ?? null);
}

async function writeRow(id, values, columns) {
  const placeholders = columns.map((c, i) => `${c} = $${i + 1}`).join(", ");
  const params = columns.map((c) => values[c]);
  await db.query(
    `UPDATE products SET ${placeholders} WHERE id = $${columns.length + 1}`,
    [...params, id],
  );
}
