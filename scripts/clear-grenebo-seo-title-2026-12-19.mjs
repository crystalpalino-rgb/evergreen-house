/**
 * Grenebo browser title, 2026-12-19.
 *
 * Brief: /home/team/shared/briefs/brooklinen-super-plush-apply-2026-12-19.md
 * (the "Small extra in the same PR: Grenebo browser title" section)
 *
 * Row 227 (Grenebo 9-Piece Garden Tool Set with Handbag, Green, ASIN
 * B09F9C3KFS, seo_slug gardening-tools-9-piece-heavy-duty-spring) still
 * carries the old seo_title "Garden Tool Set, 9 Piece Hand Tools with a Tote",
 * so its <title> disagrees with its new card title on
 * /collections/spring-garden-edit. The other 16 Spring Garden rows carry no
 * seo_title, so their page title comes from the display title. This sets row
 * 227 seo_title to NULL so it matches them.
 *
 * What it writes:
 *   1. products row 227: seo_title = NULL, updated_at = now().
 *   2. Nothing else. Row 23 (the inactive duplicate) is checked and left alone.
 *
 * The build script scripts/build-spring-garden-edit-2026-12-19.mjs now writes
 * seo_title = NULL on the reused Grenebo row as well, so a re-run does not
 * bring the old title back.
 *
 * Usage:
 *   node scripts/clear-grenebo-seo-title-2026-12-19.mjs --dry-run
 *   node scripts/clear-grenebo-seo-title-2026-12-19.mjs --apply
 *   node scripts/clear-grenebo-seo-title-2026-12-19.mjs --revert
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("..", import.meta.url).pathname;
const BACKUP_DIR = `${ROOT}curation/grenebo-seo-title-2026-12-19`;
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-19.json`;

const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

const ROW_ID = 227;
const ASIN = "B09F9C3KFS";
const SLUG = "gardening-tools-9-piece-heavy-duty-spring";
const DISPLAY = "Grenebo 9-Piece Garden Tool Set with Handbag, Green";
const OLD_SEO_TITLE = "Garden Tool Set, 9 Piece Hand Tools with a Tote";
const DUPLICATE_ID = 23;
const DUPLICATE_SEO_TITLE = "Garden Tool Set with Tote for Patio Planters";

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = readFileSync(new URL(`../${name}`, import.meta.url), "utf8");
      const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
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

const asinOf = (url) => {
  const match = String(url || "").match(/\/dp\/([A-Z0-9]{10})/);
  return match ? match[1] : null;
};

const COLUMNS = ["seo_title", "updated_at"];

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  const saved = backup.row;
  if (!saved || Number(saved.id) !== ROW_ID) fail("The backup does not hold the Grenebo row.");
  const now = await db`SELECT seo_title FROM products WHERE id = ${ROW_ID}`;
  const row = now[0];
  if (!row) fail(`Row ${ROW_ID} is gone, so the backup no longer matches the table.`);
  if (row.seo_title !== null) {
    fail(
      `Row ${ROW_ID} seo_title no longer holds the 2026-12-19 value (NULL); it reads ${JSON.stringify(row.seo_title)}. Restore it by hand and run --revert again.`,
    );
  }
  const dup = await db`SELECT seo_title FROM products WHERE id = ${DUPLICATE_ID}`;
  if ((dup[0]?.seo_title ?? null) !== null && dup[0]?.seo_title !== DUPLICATE_SEO_TITLE) {
    fail(`Row ${DUPLICATE_ID} seo_title changed; this script never writes it.`);
  }
  await db`
    UPDATE products
       SET seo_title = ${saved.before.seo_title},
           updated_at = ${saved.before.updated_at}
     WHERE id = ${ROW_ID}
  `;
  const back = await db`SELECT seo_title FROM products WHERE id = ${ROW_ID}`;
  if ((back[0]?.seo_title ?? null) !== saved.before.seo_title) {
    fail("Read-back after revert does not match the backup.");
  }
  console.log(`REVERTED - row ${ROW_ID} seo_title back to ${JSON.stringify(saved.before.seo_title)}.`);
  process.exit(0);
}

/* ---- checks ------------------------------------------------------------- */

const rows = await db`SELECT * FROM products WHERE id = ANY(${[ROW_ID, DUPLICATE_ID]}::int[])`;
const byId = new Map(rows.map((r) => [Number(r.id), r]));
const row = byId.get(ROW_ID);
const dup = byId.get(DUPLICATE_ID);

if (!row) fail(`No products row with id ${ROW_ID}.`);
if (asinOf(row.amazon_url) !== ASIN) {
  fail(`Row ${ROW_ID}: amazon_url carries ${asinOf(row.amazon_url) ?? "no ASIN"}, expected ${ASIN}.`);
}
if (row.seo_slug !== SLUG) {
  fail(`Row ${ROW_ID}: seo_slug is ${JSON.stringify(row.seo_slug)}, expected ${SLUG}.`);
}
if (row.name !== DISPLAY) {
  fail(`Row ${ROW_ID}: name is ${JSON.stringify(row.name)}, expected ${JSON.stringify(DISPLAY)}.`);
}
if (row.seo_title !== OLD_SEO_TITLE) {
  fail(
    `Row ${ROW_ID}: seo_title is ${JSON.stringify(row.seo_title)}, expected the old ${JSON.stringify(OLD_SEO_TITLE)}.`,
  );
}
if (!row.is_active) fail(`Row ${ROW_ID} is not active; the page this title belongs to is not live.`);
if (!dup) fail(`No products row with id ${DUPLICATE_ID} (the Grenebo duplicate the script must not touch).`);
if (dup.seo_title !== DUPLICATE_SEO_TITLE) {
  fail(
    `Row ${DUPLICATE_ID}: seo_title is ${JSON.stringify(dup.seo_title)}, expected ${JSON.stringify(DUPLICATE_SEO_TITLE)} untouched.`,
  );
}

/* ---- report ------------------------------------------------------------- */

console.log("Grenebo browser title, 2026-12-19");
console.log(`  id ${ROW_ID} (${ASIN}), slug ${SLUG}`);
console.log(`    seo_title: ${JSON.stringify(row.seo_title)} -> null (page title falls back to "${DISPLAY} | Evergreen House")`);
console.log(`  id ${DUPLICATE_ID}: left untouched (seo_title ${JSON.stringify(dup.seo_title)})`);

if (DRY) {
  console.log("");
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}
if (!APPLY) {
  fail("Pass --dry-run or --apply.");
}

/* ---- backup, then write ------------------------------------------------- */

const before = {
  seo_title: row.seo_title ?? null,
  updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null,
};
const backup = {
  batch: "grenebo-seo-title-2026-12-19",
  written_at: new Date().toISOString(),
  row: {
    id: ROW_ID,
    asin: ASIN,
    slug: SLUG,
    columns: COLUMNS,
    before,
    after: { seo_title: null, updated_at: new Date().toISOString() },
  },
  duplicate_left_untouched: {
    id: DUPLICATE_ID,
    seo_title: dup.seo_title,
  },
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

await db`
  UPDATE products
     SET seo_title = NULL,
         updated_at = now()
   WHERE id = ${ROW_ID}
`;

/* ---- read back ---------------------------------------------------------- */

const after = await db`
  SELECT p.seo_title, d.seo_title AS dup_title
    FROM products p, products d
   WHERE p.id = ${ROW_ID} AND d.id = ${DUPLICATE_ID}
`;
const got = after[0];
if (!got || got.seo_title !== null) {
  fail(`Read-back: row ${ROW_ID} seo_title did not clear.`);
}
if (got.dup_title !== DUPLICATE_SEO_TITLE) {
  fail(`Read-back: row ${DUPLICATE_ID} seo_title changed, which this script must never do.`);
}
console.log("");
console.log(
  `APPLIED - row ${ROW_ID} seo_title cleared to NULL, row ${DUPLICATE_ID} untouched. Backup at ${BACKUP}.`,
);
