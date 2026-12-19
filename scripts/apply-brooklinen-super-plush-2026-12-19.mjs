/**
 * Brooklinen robe (products.id 474): Super-Plush copy, price, rating and count.
 *
 * Brief: /home/team/shared/briefs/brooklinen-super-plush-apply-2026-12-19.md
 * Copy:  /home/team/shared/content/brooklinen-super-plush-copy-2026-12-19.json
 *
 * Crystal's ruling (2026-12-19): keep the Super-Plush at $126.65. The card
 * names the robe the link opens on. seo_slug stays
 * brooklinen-turkish-cotton-bath-robe, amazon_url stays B0GPHM69G4 with
 * tag=crystalcost09-20, image_url and is_active are left as they are.
 *
 * Live Amazon read 2026-12-19 (amazon.com/gp/aw/d/B0GPHM69G4, US):
 *   title   Brooklinen Super-Plush Bathrobe, Unisex - Medium, Striped Abyss
 *   variant Medium / Striped Abyss
 *   price   $126.65 (list $149.00, 15 percent savings), apex priceToPay label
 *   buy box qualifiedBuybox + add-to-cart-button present, In Stock
 *   rating  4.5 stars
 *   reviews 337
 *
 * What it writes to products.id 474:
 *   - the copy keys from the JSON: name, full_name, display_title, card_hook,
 *     editor_note, seo_title, seo_description, pinterest_description,
 *     ai_keywords, image_alt
 *   - price 126.65, price_checked_at 2026-12-19, rating 4.5, review_count 337
 *   - updated_at = now()
 *   Then statics regenerate from the catalog: public/evergreen-products.csv,
 *   public/google-merchant-feed.xml, public/sitemap-*.xml.
 *
 * Usage:
 *   node scripts/apply-brooklinen-super-plush-2026-12-19.mjs --dry-run
 *   node scripts/apply-brooklinen-super-plush-2026-12-19.mjs --apply
 *   node scripts/apply-brooklinen-super-plush-2026-12-19.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("..", import.meta.url).pathname;
const BACKUP_DIR = `${ROOT}curation/brooklinen-super-plush-2026-12-19`;
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-19.json`;
const COPY_JSON =
  "/home/team/shared/content/brooklinen-super-plush-copy-2026-12-19.json";

const READ_DATE = "2026-12-19";
const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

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

const ROW_ID = 474;
const ASIN = "B0GPHM69G4";

/** The live 2026-12-19 read of B0GPHM69G4 (Medium / Striped Abyss, In Stock). */
const LIVE = {
  variant: "Medium / Striped Abyss",
  price: 126.65,
  rating: 4.5,
  review_count: 337,
};

const COPY = {
  name: "Brooklinen Super-Plush Bathrobe",
  full_name:
    "Brooklinen Super-Plush Bathrobe for Men & Women, 100% Aegean Turkish Cotton",
  display_title: null,
  card_hook:
    "A 400 GSM plush robe that makes the walk to the kitchen worth slowing down for.",
  editor_note:
    "The Super-Plush is Brooklinen's substantial 400 GSM robe: 100% Aegean Turkish cotton with a zero-twist construction that keeps it soft, absorbent and quicker to dry between wears. It has an adjustable tie waist, wide sleeve cuffs you can adjust for a custom fit, and deep pockets for a phone or a pair of glasses. The fit is relaxed and unisex, true to size, and worth sizing up if you like a roomier wrap. OEKO-TEX certified and machine washable, it is the kind of robe that earns its hook on the bathroom door.",
  seo_title: "Brooklinen Super-Plush Bathrobe, Unisex 400 GSM Cotton",
  seo_description:
    "Brooklinen's Super-Plush robe in 100% Aegean Turkish cotton at 400 GSM, with a tie waist, deep pockets and a relaxed unisex fit. Soft, absorbent and quick to dry.",
  pinterest_description:
    "The Brooklinen Super-Plush bathrobe in 100% Aegean Turkish cotton at 400 GSM. A relaxed unisex robe with deep pockets, wide adjustable cuffs and a tie waist.",
  ai_keywords: [
    "super plush bathrobe",
    "brooklinen bathrobe",
    "turkish cotton robe",
    "unisex bathrobe",
    "plush cotton robe",
  ],
  image_alt:
    "Brooklinen Super-Plush Bathrobe, plush white textile styled in a bedroom at Evergreen House",
};

const SET = {
  ...COPY,
  price: LIVE.price,
  rating: LIVE.rating,
  review_count: LIVE.review_count,
  price_checked_at: READ_DATE,
};

/** Columns that must not change. */
const EXPECT = {
  seo_slug: "brooklinen-turkish-cotton-bath-robe",
  image_url: "https://m.media-amazon.com/images/I/71E1qyMqfpL._AC_SL1500_.jpg",
  amazon_url: "https://www.amazon.com/dp/B0GPHM69G4?tag=crystalcost09-20",
  is_active: true,
};

/* ---- checks ------------------------------------------------------------- */

const asinOf = (url) => {
  const match = String(url || "").match(/\/dp\/([A-Z0-9]{10})/);
  return match ? match[1] : null;
};

if (existsSync(COPY_JSON)) {
  const fromFile = JSON.parse(readFileSync(COPY_JSON, "utf8"));
  const keys = Object.keys(COPY);
  const jsonKeys = Object.keys(fromFile).filter((k) => k !== "display_title");
  for (const key of keys) {
    const a = JSON.stringify(COPY[key]);
    const b = JSON.stringify(fromFile[key] ?? null);
    if (a !== b) {
      fail(`Embedded copy key "${key}" differs from ${COPY_JSON}.\n  script: ${a}\n  json:   ${b}`);
    }
  }
  for (const key of jsonKeys) {
    if (!(key in COPY)) fail(`${COPY_JSON} carries key "${key}" the script does not write.`);
  }
} else {
  fail(`No copy JSON at ${COPY_JSON}.`);
}

const rows = await db`SELECT * FROM products WHERE id = ${ROW_ID}`;
const row = rows[0];
if (!row) fail(`No products row with id ${ROW_ID}.`);

if (asinOf(row.amazon_url) !== ASIN) {
  fail(`Row ${ROW_ID}: amazon_url carries ${asinOf(row.amazon_url) ?? "no ASIN"}, expected ${ASIN}.`);
}
for (const [column, expected] of Object.entries(EXPECT)) {
  if ((row[column] ?? null) !== expected) {
    fail(`Row ${ROW_ID}: ${column} is ${JSON.stringify(row[column])}, expected ${JSON.stringify(expected)}.`);
  }
}

const columns = [...Object.keys(SET), "updated_at"];
const before = Object.fromEntries(
  columns.map((c) => [c, c === "updated_at" ? row.updated_at : row[c]]),
);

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
  if (!backup.row || backup.row.id !== ROW_ID) {
    fail(`The backup does not hold row ${ROW_ID}.`);
  }
  const nowRows = await db`SELECT * FROM products WHERE id = ${ROW_ID}`;
  const now = nowRows[0];
  if (!now) fail(`Row ${ROW_ID} is gone, so the backup no longer matches the table.`);
  for (const c of backup.row.columns) {
    if (c === "updated_at") continue;
    if (!sameValue(c, now[c], backup.row.after[c])) {
      fail(
        `Row ${ROW_ID} column ${c} no longer holds the 2026-12-19 value this backup was taken after. Restore it by hand and run --revert again.`,
      );
    }
  }
  await writeRow(backup.row.before, backup.row.columns, false);
  regenerateStatics();
  console.log(`REVERTED - row ${ROW_ID} back to its pre-2026-12-19 values.`);
  process.exit(0);
}

/* ---- report ------------------------------------------------------------- */

console.log("Brooklinen robe (id 474), Super-Plush apply, live read 2026-12-19");
console.log(`Live read: ${LIVE.variant}, $${LIVE.price.toFixed(2)}, ${LIVE.rating} stars, ${LIVE.review_count} reviews, In Stock`);
console.log("");
for (const c of Object.keys(SET)) {
  console.log(`   ${c}: ${show(c, before[c])} -> ${show(c, SET[c])}`);
}
console.log(`   updated_at: ${day(before.updated_at)} -> now()`);
console.log("");
console.log(`LEFT AS IS: seo_slug ${row.seo_slug}, amazon_url ${row.amazon_url}, image_url ${row.image_url}, is_active ${row.is_active}`);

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
  batch: "brooklinen-super-plush-2026-12-19",
  read_date: READ_DATE,
  live: LIVE,
  written_at: new Date().toISOString(),
  row: {
    id: ROW_ID,
    asin: ASIN,
    name: row.name,
    columns,
    before: Object.fromEntries(
      columns.map((c) => [c, c === "updated_at" ? new Date(row.updated_at).toISOString() : row[c]]),
    ),
    after: SET,
  },
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

await writeRow(SET, columns, true);

regenerateStatics();

/* ---- read back ---------------------------------------------------------- */

const afterRows = await db`SELECT * FROM products WHERE id = ${ROW_ID}`;
const after = afterRows[0];
let wrong = 0;
for (const c of Object.keys(SET)) {
  if (!after || !sameValue(c, after[c], SET[c])) {
    wrong += 1;
    console.log(`  MISMATCH after write: id ${ROW_ID} column ${c}`);
  }
}
for (const [column, expected] of Object.entries(EXPECT)) {
  if ((after?.[column] ?? null) !== expected) {
    wrong += 1;
    console.log(`  MISMATCH after write: id ${ROW_ID} column ${column} changed`);
  }
}
console.log("");
console.log(
  `APPLIED - row ${ROW_ID} written, ${wrong} mismatches. Backup at ${BACKUP}.`,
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

async function writeRow(values, cols, stampUpdatedAt) {
  const sets = cols
    .filter((c) => c !== "updated_at")
    .map((c, i) => `${c} = $${i + 1}`);
  const params = cols.filter((c) => c !== "updated_at").map((c) => values[c]);
  if (cols.includes("updated_at")) {
    if (stampUpdatedAt) sets.push("updated_at = now()");
    else {
      params.push(values.updated_at);
      sets.push(`updated_at = $${params.length}::timestamptz`);
    }
  }
  await db.query(`UPDATE products SET ${sets.join(", ")} WHERE id = $${params.length + 1}`, [
    ...params,
    ROW_ID,
  ]);
}
