/**
 * Section-level hide for one homepage card (owner request 2026-11-30).
 *
 * Takes the fall table runner (id 415, ASIN B09WXZWSN3) out of The Current Edit
 * on the homepage and nothing else. The card comes off that one section; the
 * product row is not touched, so the same product keeps its room card on
 * /room/fall, its blog mention and its own page, and the cards that stay in the
 * section keep their curated order.
 *
 * The mechanism is a checked-in data file, src/data/homepage/hidden-items.json,
 * read by getSectionProducts in src/lib/homepage-sections.ts. It is deliberately
 * not a delete and not a park: --revert removes the row from the file and the
 * card is back on the next request, with no other change.
 *
 * Usage:
 *   node scripts/homepage-section-visibility-2026-11-30.mjs            # hide
 *   node scripts/homepage-section-visibility-2026-11-30.mjs --dry-run  # checks only, no writes
 *   node scripts/homepage-section-visibility-2026-11-30.mjs --revert   # put the card back
 *
 * The before state is written to curation/homepage-section-hide-backup-2026-11-30.json
 * before the first write, both beside the repo and in the team's shared folder.
 * Every check runs before the first write; any failure prints
 * "ABORT - nothing was written" and exits 1.
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const ROOT = new URL("../", import.meta.url);
const FILE = new URL("src/data/homepage/hidden-items.json", ROOT);
const SECTIONS_FILE = new URL("src/lib/homepage-sections.ts", ROOT);
const BACKUP_REPO = new URL("curation/homepage-section-hide-backup-2026-11-30.json", ROOT);
const BACKUP_SHARED = "/home/team/shared/curation/homepage-section-hide-backup-2026-11-30.json";

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

const CHECKED = "2026-11-30";

/** The one card this pass takes off the homepage section. */
const TARGET = {
  section: "current_edit",
  id: 415,
  asin: "B09WXZWSN3",
  nameHas: "Fall Table Runner",
  reason:
    "The fall table runner is the last Thanksgiving trace in The Current Edit: the card comes off the homepage section, the product row and every other page keep it.",
};

function resolveDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const name of [".env.local", ".env"]) {
    try {
      const file = readFileSync(new URL(name, ROOT), "utf8");
      const line = file.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    } catch {
      /* try the next file */
    }
  }
  throw new Error("DATABASE_URL is not set and the repo has no DATABASE_URL line in .env.local or .env.");
}

function abort(message) {
  console.error(`\nABORT - nothing was written. ${message}`);
  process.exit(1);
}

/* ---- read the data file ------------------------------------------------- */
let data;
try {
  data = JSON.parse(readFileSync(FILE, "utf8"));
} catch (err) {
  abort(`${FILE.pathname} is not valid JSON (${err.message})`);
}
if (!data || typeof data !== "object" || !Array.isArray(data.hidden)) {
  abort(`${FILE.pathname} has no "hidden" array`);
}

const isTarget = (row) =>
  String(row.section) === TARGET.section && Number(row.id) === TARGET.id;

const before = data.hidden.filter(isTarget).length;
const others = data.hidden.filter((row) => !isTarget(row));

/* ---- check 1: the section really carries this item ---------------------- */
const sectionsSource = readFileSync(SECTIONS_FILE, "utf8");
if (!sectionsSource.includes(`id: ${TARGET.id},`)) {
  abort(`src/lib/homepage-sections.ts no longer carries id ${TARGET.id}, so there is no card to hide.`);
}

/* ---- check 2: the product row is the one the card prints ---------------- */
const sql = neon(resolveDatabaseUrl());
const rows = await sql`select id, name, amazon_url, is_active, room, price, price_checked_at
  from products where id = ${TARGET.id}`;
if (rows.length !== 1) abort(`Expected one product row for id ${TARGET.id}, found ${rows.length}.`);
const row = rows[0];
if (!String(row.amazon_url || "").includes(TARGET.asin)) {
  abort(`Row ${TARGET.id} has amazon_url "${row.amazon_url}", which does not carry ASIN ${TARGET.asin}.`);
}
if (!String(row.name || "").includes(TARGET.nameHas)) {
  abort(`Row ${TARGET.id} is "${row.name}", which is not the ${TARGET.nameHas} listing.`);
}
if (!row.is_active) abort(`Row ${TARGET.id} is parked (is_active = false); a parked row is not the card on the page.`);

/* ---- plan --------------------------------------------------------------- */
let nextHidden;
if (REVERT) {
  nextHidden = others;
} else {
  nextHidden = [...others];
  if (before === 0) {
    nextHidden.push({
      section: TARGET.section,
      id: TARGET.id,
      asin: TARGET.asin,
      hidden_at: CHECKED,
      reason: TARGET.reason,
    });
  }
}

const changed = nextHidden.length !== data.hidden.length;

console.log(`file:      ${FILE.pathname}`);
console.log(`action:    ${REVERT ? "revert (put the card back)" : "hide (take the card off)"}`);
console.log(`section:   ${TARGET.section} (The Current Edit, homepage only)`);
console.log(`card:      id ${TARGET.id} ${TARGET.asin} "${row.name}"`);
console.log(`product row untouched: active, room ${row.room}, price ${row.price}, checked ${new Date(row.price_checked_at).toISOString().slice(0, 10)}`);
console.log(`hidden rows before: ${data.hidden.length}, after: ${nextHidden.length}`);

if (!changed) {
  console.log(`\nNo change: the file already says that.`);
  process.exit(0);
}
if (DRY) {
  console.log(`\nDRY RUN - would write ${FILE.pathname}, nothing written.`);
  process.exit(0);
}

/* ---- backup ------------------------------------------------------------- */
const backup = {
  reason: "Homepage section hide: the fall table runner card comes off The Current Edit only",
  file: "src/data/homepage/hidden-items.json",
  applied_at: new Date().toISOString(),
  action: REVERT ? "revert" : "hide",
  hidden_before: data.hidden,
  hidden_after: nextHidden,
  product_row: {
    id: row.id,
    name: row.name,
    amazon_url: row.amazon_url,
    room: row.room,
    price: row.price,
    price_checked_at: new Date(row.price_checked_at).toISOString().slice(0, 10),
    is_active: row.is_active,
  },
};
const text = JSON.stringify(backup, null, 2) + "\n";
if (!existsSync(BACKUP_REPO)) {
  writeFileSync(BACKUP_REPO, text);
  console.log(`Backup written: ${BACKUP_REPO.pathname}`);
}
writeFileSync(BACKUP_SHARED, text);
console.log(`Backup written: ${BACKUP_SHARED}`);

/* ---- write -------------------------------------------------------------- */
data.hidden = nextHidden;
writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`, "utf8");

const readBack = JSON.parse(readFileSync(FILE, "utf8"));
if (readBack.hidden.length !== nextHidden.length) {
  abort(`Read back ${readBack.hidden.length} hidden rows, expected ${nextHidden.length}.`);
}
console.log(
  REVERT
    ? `\nREVERTED - ${TARGET.id} is back in ${TARGET.section}; the product row was never touched.`
    : `\nAPPLIED - ${TARGET.id} is off ${TARGET.section} only; the product row was never touched.`,
);
