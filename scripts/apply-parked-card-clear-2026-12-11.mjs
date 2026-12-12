/**
 * Clear the parked cards off five published edits, and put the cypress tree back
 * on the page its pin points at (2026-12-11).
 *
 * Brief: /home/team/shared/briefs/clear-parked-cards-2026-12-11.md
 *
 * Background: the price pass of 2026-12-10 parked 34 rows with is_active = false.
 * An edit page renders its published snapshot by product id and does not filter
 * is_active, so a parked piece kept its card while its /product page 404d. A
 * crawl of the five edits on 2026-12-11 found 14 such cards.
 *
 * What this script does:
 *   1. removes exactly those 14 items from the five published snapshots in
 *      edit_publications (nothing else in the snapshot changes: order, copy,
 *      hero and every surviving item stay byte for byte);
 *   2. restores product 434 Cypress Christmas Tree in Wicker Basket, whose disc
 *      sits on /pin/luxe-christmas-tree number 5. Its live Amazon read of
 *      2026-12-11 shows a buy box, In Stock, $149.99, 4.2 stars, 20 ratings, so
 *      it goes back to active with a product page and today's figures;
 *   3. puts its card back on luxe-christmas-tree-edit at the position it held
 *      before it was parked (first), with the same title and the same editorial
 *      line it carried then. Without that card the pin page's number 5 would
 *      point at a piece the page it points at does not sell, and the pin page
 *      builder refuses to build at all.
 *
 * The owner's standing decision is that the cypress stays at its honest 4.2; a
 * pinned product is the standing exception to the 4.3 bar.
 *
 * Every figure written is one of the two reads named above. Nothing is guessed.
 *
 * Usage:
 *   node scripts/apply-parked-card-clear-2026-12-11.mjs --dry-run
 *   node scripts/apply-parked-card-clear-2026-12-11.mjs --apply
 *   node scripts/apply-parked-card-clear-2026-12-11.mjs --revert
 *
 * Backup: /home/team/shared/curation/price-pass-2026-12/parked-card-clear-backup-2026-12-11.json
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const BACKUP_DIR = "/home/team/shared/curation/price-pass-2026-12";
const BACKUP = `${BACKUP_DIR}/parked-card-clear-backup-2026-12-11.json`;

const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

const MIN_PIECES = 8;

/** The 14 parked cards, by published edit, verified live on 2026-12-11. */
const REMOVALS = {
  "luxe-christmas-tree-edit": [417, 506, 507, 511, 551],
  "heritage-christmas-edit": [114, 532, 539],
  "holiday-hosting-edit": [628, 470, 520],
  "thanksgiving-table-edit": [583, 592],
  "entryway-edit": [662],
};

/** Cypress Christmas Tree in Wicker Basket: the live Amazon read of 2026-12-11. */
const CYPRESS = {
  id: 434,
  asin: "B0FS9XXZ9M",
  edit: "luxe-christmas-tree-edit",
  price: 149.99,
  rating: 4.2,
  review_count: 20,
  availability: "in_stock",
  price_checked_at: "2026-12-11",
  seo_slug: "cypress-christmas-tree-in-wicker-basket",
  /** The card as it stood on luxe-christmas-tree-edit before it was parked. */
  item: {
    id: 434,
    slug: "cypress-christmas-tree-in-wicker-basket",
    name: "Cypress Christmas Tree in Wicker Basket",
    display_title: "Cypress Christmas Tree in Wicker Basket",
    hook: "Four foot cypress already sitting in a woven wicker basket.",
    raw_name: false,
  },
};

function fail(message) {
  console.error(`\nABORT - nothing was written: ${message}\n`);
  process.exit(1);
}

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

const slugList = Object.keys(REMOVALS);
const pages = await db`
  SELECT e.slug, e.id AS edit_id, p.snapshot
    FROM edits e
    JOIN edit_publications p ON p.edit_id = e.id
   WHERE e.slug = ANY(${slugList})
`;
if (pages.length !== slugList.length) {
  fail(`expected ${slugList.length} published edits, found ${pages.length}.`);
}

const snapshotOf = new Map(pages.map((row) => [row.slug, row.snapshot]));
const editIdOf = new Map(pages.map((row) => [row.slug, Number(row.edit_id)]));

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`no backup at ${BACKUP} to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  for (const saved of backup.pages) {
    const now = snapshotOf.get(saved.slug);
    if (!now) fail(`${saved.slug} is no longer published, so the backup no longer matches.`);
    const nowIds = (now.items ?? []).map((i) => Number(i.id));
    const afterIds = (saved.after.items ?? []).map((i) => Number(i.id));
    if (nowIds.join(",") !== afterIds.join(",")) {
      fail(
        `${saved.slug} has changed since the backup was taken (its cards are now ${nowIds.join(",")}, expected ${afterIds.join(",")}). Restore it by hand and run --revert again.`,
      );
    }
  }
  for (const saved of backup.pages) {
    await db`
      UPDATE edit_publications
         SET snapshot = ${JSON.stringify(saved.before)}::jsonb
       WHERE edit_id = ${saved.edit_id}
    `;
  }
  const row = backup.product;
  await db`
    UPDATE products
       SET is_active = ${row.before.is_active},
           seo_slug = ${row.before.seo_slug},
           price = ${row.before.price},
           rating = ${row.before.rating},
           review_count = ${row.before.review_count},
           price_checked_at = ${row.before.price_checked_at},
           availability = ${row.before.availability}
     WHERE id = ${row.id}
  `;
  console.log(`REVERTED - ${backup.pages.length} snapshots and product ${row.id} are back to their pre-run values.`);
  process.exit(0);
}

if (!DRY && !APPLY) {
  fail("choose --dry-run, --apply or --revert.");
}

/* ---- checks ------------------------------------------------------------- */

const allRemoved = Object.values(REMOVALS).flat();
if (allRemoved.length !== 14) fail(`the removal list holds ${allRemoved.length} ids, expected 14.`);
if (new Set(allRemoved).size !== allRemoved.length) fail("the removal list holds a duplicate id.");

const parked = await db`
  SELECT id, name, is_active FROM products WHERE id = ANY(${[...allRemoved]}::int[])
`;
const parkedById = new Map(parked.map((r) => [Number(r.id), r]));
for (const id of allRemoved) {
  const row = parkedById.get(id);
  if (!row) fail(`product ${id} is not in the products table.`);
  if (row.is_active) fail(`product ${id} (${row.name}) is active, so its card is not dead.`);
}

const plan = [];
for (const [slug, ids] of Object.entries(REMOVALS)) {
  const snapshot = snapshotOf.get(slug);
  const items = snapshot.items ?? [];
  const present = items.map((i) => Number(i.id));
  const missing = ids.filter((id) => !present.includes(id));
  if (missing.length > 0) {
    fail(`${slug} does not carry ${missing.join(", ")}, so the snapshot has moved since the crawl.`);
  }
  const after = items.filter((i) => !ids.includes(Number(i.id)));
  if (after.length < MIN_PIECES) {
    fail(`${slug} would fall to ${after.length} pieces, below the ${MIN_PIECES} piece floor.`);
  }
  plan.push({ slug, before: snapshot, after: { ...snapshot, items: after }, removed: ids });
}

/* The cypress goes back on luxe, first, exactly once. */
const cypressRow = (
  await db`
    SELECT id, name, is_active, seo_slug, price, rating, review_count, price_checked_at, availability, amazon_url
      FROM products WHERE id = ${CYPRESS.id}
  `
)[0];
if (!cypressRow) fail(`product ${CYPRESS.id} is not in the products table.`);
if (!String(cypressRow.amazon_url || "").includes(CYPRESS.asin)) {
  fail(`product ${CYPRESS.id} no longer carries ASIN ${CYPRESS.asin} (${cypressRow.amazon_url}).`);
}
if (cypressRow.is_active) fail(`product ${CYPRESS.id} is already active; the restore has been done.`);

const luxe = plan.find((p) => p.slug === CYPRESS.edit);
if (luxe.after.items.some((i) => Number(i.id) === CYPRESS.id)) {
  fail(`${CYPRESS.edit} already carries the cypress card.`);
}
luxe.after = { ...luxe.after, items: [CYPRESS.item, ...luxe.after.items] };

/* ---- report ------------------------------------------------------------- */

console.log("");
for (const p of plan) {
  console.log(
    `${p.slug.padEnd(28)} ${String(p.before.items.length).padStart(2)} -> ${String(p.after.items.length).padStart(2)} pieces, removing ${p.removed.join(", ")}`,
  );
}
console.log(`\nproduct ${CYPRESS.id} cypress: is_active false -> true, $${CYPRESS.price}, ${CYPRESS.rating} stars, ${CYPRESS.review_count} ratings, ${CYPRESS.price_checked_at}, page /product/${CYPRESS.seo_slug}`);
console.log("");

if (DRY) {
  console.log("DRY RUN - nothing written. Re-run with --apply.");
  process.exit(0);
}

/* ---- apply -------------------------------------------------------------- */

const backup = {
  note: "Pre-run state for scripts/apply-parked-card-clear-2026-12-11.mjs. Revert with --revert.",
  taken_at: new Date().toISOString(),
  pages: plan.map((p) => ({
    slug: p.slug,
    edit_id: editIdOf.get(p.slug),
    before: p.before,
    after: p.after,
  })),
  product: {
    id: CYPRESS.id,
    before: {
      is_active: cypressRow.is_active,
      seo_slug: cypressRow.seo_slug,
      price: cypressRow.price,
      rating: cypressRow.rating,
      review_count: cypressRow.review_count,
      price_checked_at: cypressRow.price_checked_at,
      availability: cypressRow.availability,
    },
    after: {
      is_active: true,
      seo_slug: CYPRESS.seo_slug,
      price: CYPRESS.price,
      rating: CYPRESS.rating,
      review_count: CYPRESS.review_count,
      price_checked_at: CYPRESS.price_checked_at,
      availability: CYPRESS.availability,
    },
  },
};
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);
console.log(`backup written: ${BACKUP}`);

for (const p of plan) {
  await db`
    UPDATE edit_publications
       SET snapshot = ${JSON.stringify(p.after)}::jsonb
     WHERE edit_id = ${editIdOf.get(p.slug)}
  `;
  console.log(`wrote ${p.slug} (${p.after.items.length} pieces)`);
}

await db`
  UPDATE products
     SET is_active = true,
         seo_slug = ${CYPRESS.seo_slug},
         price = ${CYPRESS.price},
         rating = ${CYPRESS.rating},
         review_count = ${CYPRESS.review_count},
         price_checked_at = ${CYPRESS.price_checked_at},
         availability = ${CYPRESS.availability},
         updated_at = NOW()
   WHERE id = ${CYPRESS.id}
`;
console.log(`wrote product ${CYPRESS.id} (cypress back on sale)`);
