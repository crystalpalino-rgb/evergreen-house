/**
 * Listing-level visibility for the curated edits (owner request 2026-11-30).
 *
 * Takes the three Thanksgiving edit cards off the /collections listing while
 * their pages stay live. This is a listing hide, never a retire: the edits stay
 * published, so /collections/<slug> still renders and returns 200, and the
 * related strip keeps them. Since 2026-11-30 the homepage Shop the Edits row
 * filters on the same file through the same helper, so the cards come off
 * there too. The one thing this writes is
 * `src/data/edits/listing-hidden.json`, which `src/routes/collections.tsx` and
 * `src/routes/index.tsx` filter on through `src/lib/edit-listing.ts`.
 *
 * Usage:
 *   bun run scripts/edit-listing-visibility.mjs            # hide the three
 *   bun run scripts/edit-listing-visibility.mjs --dry-run  # checks only
 *   bun run scripts/edit-listing-visibility.mjs --revert   # put them back
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const FILE = "src/data/edits/listing-hidden.json";
const CHECKED = "2026-11-30";
const REASON =
  "Thanksgiving is out of season: the card comes off the /collections listing, the page stays live.";

/** The three Thanksgiving edit cards this pass takes off the listing. */
const SLUGS = [
  "moody-thanksgiving-edit",
  "thanksgiving-hosting-edit",
  "thanksgiving-table-edit",
];

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

function abort(message) {
  console.error(`\nABORT - nothing was written: ${message}`);
  process.exit(1);
}

const raw = readFileSync(FILE, "utf8");
let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  abort(`${FILE} is not valid JSON (${err.message})`);
}
if (!data || typeof data !== "object" || !Array.isArray(data.hidden)) {
  abort(`${FILE} has no "hidden" array`);
}

const current = data.hidden.map((row) => String(row.slug));

/* Check 1: every target slug must be a published edit, so a typo cannot hide
   nothing at all and report success. */
const url = process.env.DATABASE_URL;
if (!url) abort("DATABASE_URL is not set, so the slugs cannot be checked");
const sql = neon(url);
const rows = await sql`SELECT slug, status FROM edits`;
const statusBySlug = new Map(rows.map((row) => [String(row.slug), String(row.status)]));
const publishedSlugs = new Set(
  rows.filter((row) => String(row.status) === "published").map((row) => String(row.slug)),
);
const unknown = SLUGS.filter((slug) => !statusBySlug.has(slug));
if (unknown.length > 0) {
  abort(`no such edit: ${unknown.join(", ")}`);
}

/* Check 2: the pages we promise stay live must be published, not retired. */
const notPublished = SLUGS.filter((slug) => statusBySlug.get(slug) !== "published");
if (notPublished.length > 0) {
  abort(`not published, so its page would not be live: ${notPublished.join(", ")}`);
}

/* The write itself. Apply keeps every row it does not own; revert removes only
   the three slugs above, so a later hide on another edit is left alone. */
let nextHidden;
if (REVERT) {
  nextHidden = data.hidden.filter((row) => !SLUGS.includes(String(row.slug)));
} else {
  nextHidden = [...data.hidden];
  for (const slug of SLUGS) {
    if (!nextHidden.some((row) => String(row.slug) === slug)) {
      nextHidden.push({ slug, hidden_at: CHECKED, reason: REASON });
    }
  }
}

const before = current.join(",");
const after = nextHidden.map((row) => String(row.slug)).join(",");
const changed = before !== after;

console.log(`file:      ${FILE}`);
console.log(`action:    ${REVERT ? "revert (put the cards back)" : "hide (take the cards off)"}`);
console.log(`hidden before: ${current.length === 0 ? "(none)" : current.join(", ")}`);
console.log(`hidden after:  ${nextHidden.length === 0 ? "(none)" : after.split(",").join(", ")}`);
console.log(`published edits: ${publishedSlugs.size}`);
for (const slug of SLUGS) {
  console.log(
    `  ${slug}: page stays live (published), card ${REVERT ? "back on" : "off"} /collections`,
  );
}

if (!changed) {
  console.log("\nNo change: the file already says that.");
  process.exit(0);
}
if (DRY) {
  console.log(`\nDRY RUN - would write ${FILE}, nothing written.`);
  process.exit(0);
}

data.hidden = nextHidden;
writeFileSync(FILE, `${JSON.stringify(data, null, 2)}\n`, "utf8");
console.log(`\nWrote ${FILE}.`);
