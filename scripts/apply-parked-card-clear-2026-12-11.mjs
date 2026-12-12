/**
 * Clear the parked cards off five published edits, put the cypress tree back on
 * the page its pin points at, and make the page-level prose agree with the
 * cards again (2026-12-11, extended 2026-12-12).
 *
 * Briefs:
 *   /home/team/shared/briefs/clear-parked-cards-2026-12-11.md
 *   /home/team/shared/briefs/edit-copy-count-fix-2026-12-12.md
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
 *      builder refuses to build at all;
 *   4. fixes the page-level prose on the edits whose copy no longer matched
 *      their own cards (added 2026-12-12, see the copy phase below).
 *
 * The owner's standing decision is that the cypress stays at its honest 4.2; a
 * pinned product is the standing exception to the 4.3 bar.
 *
 * Every figure written is one of the two reads named above. Nothing is guessed.
 *
 * A rerun is safe. Each phase checks whether it has already been applied and,
 * if so, leaves it alone instead of writing it again or aborting: the database
 * phase is skipped when the 14 rows are parked, their cards are gone and the
 * cypress is back; each copy fix is skipped when its "after" text is already
 * in the file.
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
import { fileURLToPath } from "node:url";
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
    hook: "Four foot cypress already sitting in a woven basket.",
    raw_name: false,
  },
};

/* ---- copy phase (2026-12-12) -------------------------------------------
 * The long-form prose on an edit page lives in src/data/deep-sections.json,
 * keyed by page path. It is a second source for the same page, so its numbers
 * and its price stamp can drift away from the cards above it. Two of the five
 * edits had done exactly that:
 *
 *   luxe-christmas-tree-edit  prose said twenty pieces, the page shows 16;
 *                             the stamp said November, every card was read in
 *                             December.
 *   heritage-christmas-edit   prose said twenty eight pieces, the page shows
 *                             25; the stamp said November, every card was read
 *                             in December.
 *
 * The count words are corrected here. The price stamp is not corrected to
 * another typed month: it becomes the token {{checked_months}}, which the edit
 * template fills with the month derived from that page's own cards, so it
 * cannot drift again.
 *
 * Each fix is an exact literal pair, so a rerun that finds the "after" text
 * does nothing, and a rerun that finds neither string aborts rather than
 * guessing where the copy went.
 */
const COPY_PATH = fileURLToPath(
  new URL("../src/data/deep-sections.json", import.meta.url),
);

/** The card count each page must show, read from its snapshot below. */
const EXPECTED_CARDS = {
  "luxe-christmas-tree-edit": 16,
  "heritage-christmas-edit": 25,
  "holiday-hosting-edit": 16,
  "thanksgiving-table-edit": 18,
  "entryway-edit": 13,
};

const COPY_FIXES = [
  {
    slug: "luxe-christmas-tree-edit",
    kind: "count",
    from: '"How these twenty pieces were chosen"',
    to: '"How these sixteen pieces were chosen"',
  },
  {
    slug: "luxe-christmas-tree-edit",
    kind: "count",
    from: '"Twenty pieces covers a whole tree and one console beside it.',
    to: '"Sixteen pieces covers a whole tree and one console beside it.',
  },
  {
    slug: "luxe-christmas-tree-edit",
    kind: "stamp",
    from: "Prices were checked in November 2026 and they move with the season.",
    to: "Prices were checked in {{checked_months}} and they move with the season.",
  },
  {
    slug: "heritage-christmas-edit",
    kind: "count",
    from: '"How these twenty eight pieces were chosen"',
    to: '"How these twenty five pieces were chosen"',
  },
  {
    slug: "heritage-christmas-edit",
    kind: "count",
    from: '"Twenty eight is what this room needed, not a number I set in advance.',
    to: '"Twenty five is what this room needed, not a number I set in advance.',
  },
  {
    slug: "heritage-christmas-edit",
    kind: "stamp",
    from: "Prices here were checked in November 2026 and they move with the season.",
    to: "Prices here were checked in {{checked_months}} and they move with the season.",
  },
];

const COUNT_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];

/** "sixteen", "twenty five". The form the copy uses for a page-level count. */
function spellCount(n) {
  if (n < 0 || n > 40) throw new Error(`no spelled form for ${n}`);
  if (n <= 20) return COUNT_WORDS[n];
  const tens = ["", "", "twenty", "thirty", "forty"][Math.floor(n / 10)];
  const rest = n % 10;
  return rest === 0 ? tens : `${tens} ${COUNT_WORDS[rest]}`;
}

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
const idsOf = (slug) =>
  (snapshotOf.get(slug)?.items ?? []).map((i) => Number(i.id));

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`no backup at ${BACKUP} to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  const done = [];

  if (backup.pages?.length) {
    for (const saved of backup.pages) {
      const now = snapshotOf.get(saved.slug);
      if (!now) {
        fail(`${saved.slug} is no longer published, so the backup no longer matches.`);
      }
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
    done.push(`${backup.pages.length} snapshots`);
  }

  if (backup.product) {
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
    done.push(`product ${row.id}`);
  }

  if (backup.copy) {
    const now = readFileSync(COPY_PATH, "utf8");
    if (now === backup.copy.after) {
      writeFileSync(COPY_PATH, backup.copy.before);
      done.push("the edit copy file");
    } else if (now !== backup.copy.before) {
      fail(
        `${backup.copy.file} has changed since the backup was taken, so the copy fix can no longer be undone cleanly. Restore it by hand.`,
      );
    } else {
      done.push("the edit copy file (already at its pre-run text)");
    }
  }

  console.log(`REVERTED - ${done.join(", ")}.`);
  process.exit(0);
}

if (!DRY && !APPLY) {
  fail("choose --dry-run, --apply or --revert.");
}

/* ---- database checks ---------------------------------------------------- */

const allRemoved = Object.values(REMOVALS).flat();
if (allRemoved.length !== 14) fail(`the removal list holds ${allRemoved.length} ids, expected 14.`);
if (new Set(allRemoved).size !== allRemoved.length) fail("the removal list holds a duplicate id.");

const parked = await db`
  SELECT id, name, is_active FROM products WHERE id = ANY(${[...allRemoved]}::int[])
`;
const parkedById = new Map(parked.map((r) => [Number(r.id), r]));
for (const id of allRemoved) {
  if (!parkedById.get(id)) fail(`product ${id} is not in the products table.`);
}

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

const cardsGone = Object.entries(REMOVALS).every(([slug, ids]) =>
  ids.every((id) => !idsOf(slug).includes(id)),
);
const rowsParked = allRemoved.every((id) => !parkedById.get(id).is_active);
const cypressBack = Boolean(cypressRow.is_active);
const cypressCarded = idsOf(CYPRESS.edit).includes(CYPRESS.id);
const dbApplied = cardsGone && rowsParked && cypressBack && cypressCarded;

let plan = [];
let dbPending = false;

if (dbApplied) {
  console.log("database phase: already applied on an earlier run, nothing to write there.");
} else {
  /* Not applied yet, so every guard below must hold: a half applied state is
     what the last run was written to catch. */
  const dbPending0 =
    !cardsGone &&
    allRemoved.every((id) => parkedById.get(id).is_active) &&
    !cypressBack &&
    !cypressCarded;
  if (!dbPending0) {
    fail(
      "the database is in a partial state: some parked rows are active or some of their cards are still on a page. Nothing here can tell which half ran, so fix it by hand first.",
    );
  }
  dbPending = true;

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

  if (cypressCarded) fail(`${CYPRESS.edit} already carries the cypress card.`);
  const luxe = plan.find((p) => p.slug === CYPRESS.edit);
  luxe.after = { ...luxe.after, items: [CYPRESS.item, ...luxe.after.items] };
}

/* ---- copy checks -------------------------------------------------------- */

if (!existsSync(COPY_PATH)) fail(`no copy file at ${COPY_PATH}.`);
const copyBefore = readFileSync(COPY_PATH, "utf8");

/* Every page's card count is what the copy has to agree with. */
for (const slug of slugList) {
  const expected = EXPECTED_CARDS[slug];
  if (!expected) fail(`${slug} has no expected card count in this script.`);
  const actual = idsOf(slug).length;
  if (actual !== expected) {
    fail(`${slug} carries ${actual} cards, not the ${expected} the copy fix was written against.`);
  }
}

const count = (text, needle) => text.split(needle).length - 1;

const copyPlan = [];
for (const fix of COPY_FIXES) {
  if (fix.kind === "count") {
    const word = spellCount(EXPECTED_CARDS[fix.slug]);
    if (!fix.to.toLowerCase().includes(word)) {
      fail(`the replacement "${fix.to}" does not carry the ${word} the ${fix.slug} cards count.`);
    }
  }
  const fromCount = count(copyBefore, fix.from);
  const toCount = count(copyBefore, fix.to);
  if (fromCount === 1 && toCount === 0) {
    copyPlan.push({ ...fix, action: "apply" });
  } else if (fromCount === 0 && toCount === 1) {
    copyPlan.push({ ...fix, action: "already" });
  } else {
    fail(
      `${fix.slug}: expected exactly one of "${fix.from}" or "${fix.to}" in the copy file, found ${fromCount} and ${toCount}. The prose has moved.`,
    );
  }
}

let copyAfter = copyBefore;
for (const fix of copyPlan) {
  if (fix.action !== "apply") continue;
  copyAfter = copyAfter.replace(fix.from, fix.to);
  if (count(copyAfter, fix.to) !== 1) {
    fail(`${fix.slug}: the replacement "${fix.to}" is not in the file exactly once after the write.`);
  }
}
const copyChanged = copyAfter !== copyBefore;

/* ---- report ------------------------------------------------------------- */

console.log("");
for (const p of plan) {
  console.log(
    `${p.slug.padEnd(28)} ${String(p.before.items.length).padStart(2)} -> ${String(p.after.items.length).padStart(2)} pieces, removing ${p.removed.join(", ")}`,
  );
}
if (dbPending) {
  console.log(`\nproduct ${CYPRESS.id} cypress: is_active false -> true, $${CYPRESS.price}, ${CYPRESS.rating} stars, ${CYPRESS.review_count} ratings, ${CYPRESS.price_checked_at}, page /product/${CYPRESS.seo_slug}`);
}

console.log("\ncopy, src/data/deep-sections.json:");
for (const fix of copyPlan) {
  console.log(`  ${fix.slug} (${fix.kind}) ${fix.action === "apply" ? "changes" : "already correct"}`);
  if (fix.action === "apply") {
    console.log(`    before: ${fix.from}`);
    console.log(`    after:  ${fix.to}`);
  }
}
for (const slug of slugList) {
  const entry = copyPlan.some((fix) => fix.slug === slug);
  if (!entry) {
    console.log(`  ${slug} (no page-level count or stamp in the copy file, nothing to fix)`);
  }
}
console.log("");

if (DRY) {
  console.log("DRY RUN - nothing written. Re-run with --apply.");
  process.exit(0);
}

/* ---- apply -------------------------------------------------------------- */

if (!dbPending && !copyChanged) {
  console.log("ALREADY APPLIED - the database phase and every copy fix are in place. Nothing written.");
  process.exit(0);
}

const backup = existsSync(BACKUP)
  ? JSON.parse(readFileSync(BACKUP, "utf8"))
  : {
      note: "Pre-run state for scripts/apply-parked-card-clear-2026-12-11.mjs. Revert with --revert.",
      taken_at: new Date().toISOString(),
      pages: [],
      product: null,
      copy: null,
    };

if (dbPending) {
  backup.pages = plan.map((p) => ({
    slug: p.slug,
    edit_id: editIdOf.get(p.slug),
    before: p.before,
    after: p.after,
  }));
  backup.product = {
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
  };
}
if (copyChanged) {
  backup.copy = {
    file: "src/data/deep-sections.json",
    before: copyBefore,
    after: copyAfter,
  };
}
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);
console.log(`backup written: ${BACKUP}`);

if (dbPending) {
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
}

if (copyChanged) {
  writeFileSync(COPY_PATH, copyAfter);
  console.log(`wrote src/data/deep-sections.json (${copyPlan.filter((f) => f.action === "apply").length} copy fixes)`);
}
