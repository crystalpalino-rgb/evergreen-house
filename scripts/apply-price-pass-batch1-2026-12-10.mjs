/**
 * Price pass batch 1 (read 2026-12-10): apply the reads, park the failures.
 *
 * Brief: /home/team/shared/briefs/price-apply-batch-1-2026-12-10.md
 * Owner approval (2026-12-10): "apply the reads and prune the failures. Dead buy
 * boxes and unverifiable prices come off; anything pruned can be re-carded if it
 * comes back in stock."
 *
 * Source of truth: /home/team/shared/curation/price-pass-2026-12/
 *   batch-1-pin-pages-2026-12-10.csv (536 card rows, 458 distinct listings, all
 *   read live on 2026-12-10).
 *
 * Every figure this script writes is read out of that CSV at run time. Nothing
 * about a product is restated here. Rows are matched by the ASIN in the
 * listing's own product_url, never by title.
 *
 * What it writes, on the products row of every listing it can match:
 *   - a listing that passed gets price, rating, review_count and
 *     price_checked_at = 2026-12-10 from its live read;
 *   - a listing that failed gets is_active = false (the reversible hold, nothing
 *     deleted): no buy box, out of stock, live rating below 4.3, or an unreadable
 *     price. The reasons are recorded on the backup row;
 *   - a listing whose price read but whose rating did not (B0HMJ29TC3) gets its
 *     price and nothing else, so no figure is guessed.
 *
 * What it leaves alone:
 *   - the 66 ASINs that are not in the products table. They are fed from
 *     collection snapshots and are a separate job; no row is invented for them
 *     and no snapshot is touched. The script asserts that count is exactly 66.
 *   - collection snapshots and the static guide manifests. Edit pages render a
 *     snapshot by product id and do not filter is_active, so a parked piece stays
 *     on its edit page until that is dealt with separately; the run prints every
 *     page and every parked card so nothing is silent.
 *
 * Usage:
 *   node scripts/apply-price-pass-batch1-2026-12-10.mjs --dry-run   # checks and counts only
 *   node scripts/apply-price-pass-batch1-2026-12-10.mjs             # apply
 *   node scripts/apply-price-pass-batch1-2026-12-10.mjs --revert    # restore the backup
 *
 * Every check runs before the first write. Any failure prints
 * "ABORT - nothing was written" and exits 1. No em-dashes, no en-dashes.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const CSV =
  "/home/team/shared/curation/price-pass-2026-12/batch-1-pin-pages-2026-12-10.csv";
const BACKUP_DIR = "/home/team/shared/curation/price-pass-2026-12";
const BACKUP = `${BACKUP_DIR}/apply-backup-2026-12-10.json`;

const READ_DATE = "2026-12-10";
const CARD_ROWS = 536;
const DISTINCT_LISTINGS = 458;
const NOT_IN_TABLE = 66;

const DRY = process.argv.includes("--dry-run");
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

/* ---- revert ------------------------------------------------------------- */

if (REVERT) {
  if (!existsSync(BACKUP)) fail(`No backup at ${BACKUP}, nothing to revert from.`);
  const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
  if (!backup.rows?.length) fail(`The backup at ${BACKUP} holds no rows.`);

  const ids = backup.rows.map((r) => r.id);
  const current = await db`
    SELECT id, price, rating, review_count, price_checked_at, is_active
      FROM products
     WHERE id = ANY(${ids}::int[])
  `;
  const now = new Map(current.map((row) => [Number(row.id), row]));
  for (const saved of backup.rows) {
    const row = now.get(saved.id);
    if (!row) fail(`Row ${saved.id} is gone, so the backup no longer matches the table.`);
    const same =
      Math.round(Number(row.price ?? 0) * 100) ===
        Math.round(Number(saved.after.price ?? 0) * 100) &&
      num(row.rating) === num(saved.after.rating) &&
      num(row.review_count) === num(saved.after.review_count) &&
      day(row.price_checked_at) === day(saved.after.price_checked_at) &&
      row.is_active === saved.after.is_active;
    if (!same) {
      fail(
        `Row ${saved.id} (${saved.asin}) no longer holds the 2026-12-10 values this backup was taken after. Restore it by hand and run --revert again.`,
      );
    }
  }
  for (const saved of backup.rows) {
    await db`
      UPDATE products
         SET price = ${saved.before.price},
             rating = ${saved.before.rating},
             review_count = ${saved.before.review_count},
             price_checked_at = ${saved.before.price_checked_at},
             is_active = ${saved.before.is_active}
       WHERE id = ${saved.id}
    `;
  }
  console.log(`REVERTED - ${backup.rows.length} rows back to their pre-2026-12-10 values.`);
  process.exit(0);
}

const money = (value) => {
  const text = String(value ?? "").replace(/[$,]/g, "").trim();
  return text === "" ? null : Number(text);
};
const count = (value) => {
  const text = String(value ?? "").replace(/,/g, "").trim();
  return text === "" ? null : Number(text);
};
const day = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
};
const num = (value) => (value === null || value === undefined ? null : Number(value));

/* ---- CSV ---------------------------------------------------------------- */

/** One CSV row, quotes and all: the evidence column holds commas and quotes. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.some((cell) => cell !== ""));
  return body.map((cells) =>
    Object.fromEntries(header.map((name, index) => [name, cells[index] ?? ""])),
  );
}

const cards = parseCsv(readFileSync(CSV, "utf8"));
if (cards.length !== CARD_ROWS) {
  fail(`The CSV holds ${cards.length} card rows, expected ${CARD_ROWS}.`);
}

/* ---- one read per listing ----------------------------------------------- */

/** asin -> { rows, read } where read is the listing's own live figures. */
const listings = new Map();
for (const card of cards) {
  const asin = card.asin.trim();
  if (!/^[A-Z0-9]{10}$/.test(asin)) fail(`Bad ASIN in the CSV: "${card.asin}".`);
  if (!card.product_url.includes(asin)) {
    fail(`${asin}: product_url does not carry its own ASIN.`);
  }
  if (!listings.has(asin)) listings.set(asin, []);
  listings.get(asin).push(card);
}
if (listings.size !== DISTINCT_LISTINGS) {
  fail(`The CSV holds ${listings.size} distinct listings, expected ${DISTINCT_LISTINGS}.`);
}

/**
 * One disposition per listing. Every card row for the same ASIN has to agree on
 * the live read; if two rows disagree the read cannot be trusted and the run
 * stops rather than picking one.
 */
const dispositions = new Map();
for (const [asin, rows] of listings) {
  const shape = (card) =>
    [
      card.live_price_usd,
      card.live_rating,
      card.live_review_count,
      card.buy_box,
      card.stock,
    ].join("|");
  const distinct = new Set(rows.map(shape));
  if (distinct.size !== 1) {
    fail(`${asin}: its card rows disagree on the live read: ${[...distinct].join(" / ")}`);
  }
  const card = rows[0];
  if (card.read_status !== `read ${READ_DATE}`) {
    fail(`${asin}: read_status is "${card.read_status}", expected "read ${READ_DATE}".`);
  }

  const price = money(card.live_price_usd);
  const rating = money(card.live_rating);
  const reviews = count(card.live_review_count);
  const reasons = [];
  if (card.buy_box !== "yes") reasons.push("no_buy_box");
  if (card.stock !== "in stock") reasons.push(`stock:${card.stock}`);
  if (rating !== null && rating < 4.3) reasons.push("below_4_3_stars");
  if (price === null || !Number.isFinite(price) || price <= 0) {
    reasons.push("price_unreadable");
  }

  dispositions.set(asin, {
    asin,
    cards: rows.length,
    title: card.card_title,
    live: { price, rating, reviews },
    reasons,
    read_attempt: card.read_attempt,
    selector: card.price_selector,
    flags: card.flags,
  });
}

/* ---- the products rows -------------------------------------------------- */

const products = await db`
  SELECT id, name, display_title, amazon_url, room, price, rating, review_count,
         price_checked_at, is_active, pin_rank
    FROM products
`;
const asinOf = (url) => {
  const match = String(url || "").match(/\/dp\/([A-Z0-9]{10})/);
  return match ? match[1] : null;
};
const byAsin = new Map();
for (const row of products) {
  const asin = asinOf(row.amazon_url);
  if (!asin) continue;
  if (!byAsin.has(asin)) byAsin.set(asin, []);
  byAsin.get(asin).push(row);
}

/* ---- plan --------------------------------------------------------------- */

const updates = []; // rows to write the read onto
const parks = []; // rows to hold
const partials = []; // rows that get a price only
const skipped = []; // listings with no products row
const pinnedParked = [];

for (const [asin, read] of dispositions) {
  const rows = byAsin.get(asin) || [];
  if (rows.length === 0) {
    if (!read.flags.split("|").includes("not_in_products_table")) {
      fail(`${asin}: no products row and the CSV does not flag it as not in the table.`);
    }
    skipped.push(read);
    continue;
  }
  if (read.flags.split("|").includes("not_in_products_table")) {
    fail(`${asin}: the CSV flags it as not in the table, but a products row carries it.`);
  }

  for (const row of rows) {
    const before = {
      price: num(row.price),
      rating: num(row.rating),
      review_count: num(row.review_count),
      price_checked_at: day(row.price_checked_at),
      is_active: row.is_active,
    };
    const base = {
      id: Number(row.id),
      asin,
      name: row.display_title || row.name,
      room: row.room,
      pin_rank: row.pin_rank === null ? null : Number(row.pin_rank),
      before,
    };

    if (read.reasons.length > 0) {
      const after = { ...before, is_active: false };
      parks.push({
        ...base,
        action: "park",
        reasons: read.reasons,
        after,
        changed: before.is_active !== false,
      });
      if (row.pin_rank !== null) pinnedParked.push({ ...base, reasons: read.reasons });
      continue;
    }

    if (read.live.rating === null || read.live.reviews === null) {
      /* The price read, the rating did not. Write the price, guess nothing. */
      const after = { ...before, price: read.live.price, price_checked_at: READ_DATE };
      partials.push({
        ...base,
        action: "price_only",
        reasons: ["rating_not_read"],
        after,
        changed:
          Math.round((before.price ?? 0) * 100) !== Math.round(read.live.price * 100) ||
          before.price_checked_at !== READ_DATE,
      });
      continue;
    }

    const after = {
      ...before,
      price: read.live.price,
      rating: read.live.rating,
      review_count: read.live.reviews,
      price_checked_at: READ_DATE,
    };
    updates.push({
      ...base,
      action: "update",
      reasons: [],
      after,
      changed:
        Math.round((before.price ?? 0) * 100) !== Math.round(after.price * 100) ||
        before.rating !== after.rating ||
        before.review_count !== after.review_count ||
        before.price_checked_at !== READ_DATE,
    });
  }
}

if (skipped.length !== NOT_IN_TABLE) {
  fail(
    `${skipped.length} listings have no products row, expected ${NOT_IN_TABLE}. The ASIN match is wrong.`,
  );
}
const covered = new Set([
  ...updates.map((r) => r.asin),
  ...partials.map((r) => r.asin),
  ...parks.map((r) => r.asin),
  ...skipped.map((r) => r.asin),
]);
if (covered.size !== DISTINCT_LISTINGS) {
  fail(`The dispositions cover ${covered.size} listings, expected ${DISTINCT_LISTINGS}.`);
}

/* ---- what each page would lose or keep --------------------------------- */

const pageImpact = new Map();
for (const card of cards) {
  const read = dispositions.get(card.asin);
  const parked = read.reasons.length > 0;
  const entry = pageImpact.get(card.page) ?? {
    page: card.page,
    type: card.page_type,
    cards: 0,
    parkedCards: 0,
  };
  entry.cards += 1;
  if (parked) entry.parkedCards += 1;
  pageImpact.set(card.page, entry);
}

/** Room pages read the products table and filter is_active, so their grid shrinks. */
const roomCounts = await db`
  SELECT room, count(*)::int AS n FROM products WHERE is_active = true GROUP BY room
`;
const parkedRoomRows = new Map();
for (const park of parks) {
  if (park.before.is_active !== true) continue;
  parkedRoomRows.set(park.room, (parkedRoomRows.get(park.room) ?? 0) + 1);
}

/* ---- report ------------------------------------------------------------- */

const changedRows = updates.filter((r) => r.changed).length;
const changedPartials = partials.filter((r) => r.changed).length;
console.log(`Batch: ${CSV}`);
console.log(
  `${cards.length} card rows, ${DISTINCT_LISTINGS} distinct listings, ${products.length} products rows scanned.`,
);
console.log("");
console.log(`Updated:   ${updates.length} rows (${changedRows} of them move a figure)`);
console.log(
  `Price only: ${partials.length} row (${partials.map((r) => r.asin).join(", ") || "none"}, ${changedPartials} of them moves a figure)`,
);
console.log(
  `Parked:    ${parks.length} rows across ${new Set(parks.map((p) => p.asin)).size} listings (${parks.filter((p) => p.changed).length} newly inactive, ${parks.filter((p) => !p.changed).length} already inactive)`,
);
console.log(`Skipped:   ${skipped.length} listings with no products row (left alone, snapshot job)`);
console.log("");

const reasonCounts = new Map();
for (const park of parks) {
  for (const reason of park.reasons) {
    reasonCounts.set(reason, (reasonCounts.get(reason) ?? 0) + 1);
  }
}
console.log("Park reasons (rows):");
for (const [reason, n] of [...reasonCounts].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${reason}: ${n}`);
}
console.log("");

console.log(`Pinned rows parked: ${pinnedParked.length}`);
for (const pin of pinnedParked) {
  console.log(
    `  pin_rank ${pin.pin_rank} | ${pin.asin} | ${pin.name} | ${pin.reasons.join(", ")}`,
  );
}
console.log("");

console.log("Pages and the cards this batch parks on them:");
for (const entry of [...pageImpact.values()].filter((e) => e.parkedCards > 0)) {
  console.log(`  ${entry.page} (${entry.type}): ${entry.parkedCards} of ${entry.cards} cards`);
}
console.log("");

console.log("Room grids after the hold (active pieces before -> after):");
for (const row of roomCounts) {
  const lost = parkedRoomRows.get(row.room) ?? 0;
  if (lost === 0) continue;
  const after = row.n - lost;
  const flag = after < 8 ? "  BELOW THE 8 PIECE FLOOR" : "";
  console.log(`  ${row.room}: ${row.n} -> ${after}${flag}`);
}
console.log("");

if (DRY) {
  console.log("DRY RUN - checks passed, nothing was written.");
  process.exit(0);
}

/* ---- backup, then write ------------------------------------------------- */

const backup = {
  batch: "price-pass-batch1-2026-12-10",
  csv: CSV,
  read_date: READ_DATE,
  written_at: new Date().toISOString(),
  rows: [...updates, ...partials, ...parks].map((entry) => ({
    id: entry.id,
    asin: entry.asin,
    name: entry.name,
    action: entry.action,
    reasons: entry.reasons,
    before: entry.before,
    after: entry.after,
  })),
};
mkdirSync(BACKUP_DIR, { recursive: true });
writeFileSync(BACKUP, `${JSON.stringify(backup, null, 2)}\n`);

for (const entry of updates) {
  await db`
    UPDATE products
       SET price = ${entry.after.price},
           rating = ${entry.after.rating},
           review_count = ${entry.after.review_count},
           price_checked_at = ${entry.after.price_checked_at}
     WHERE id = ${entry.id}
  `;
}
for (const entry of partials) {
  await db`
    UPDATE products
       SET price = ${entry.after.price},
           price_checked_at = ${entry.after.price_checked_at}
     WHERE id = ${entry.id}
  `;
}
for (const entry of parks) {
  await db`UPDATE products SET is_active = false WHERE id = ${entry.id}`;
}

console.log(
  `APPLIED - ${updates.length} rows updated, ${partials.length} price only, ${parks.length} parked, ${skipped.length} listings left alone. Backup at ${BACKUP}.`,
);
