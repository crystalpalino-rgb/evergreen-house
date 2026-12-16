/**
 * Take the Zevro dispenser off /room/pantry, 2026-12-16.
 *
 * Crystal named the Pantry Organization page (/pantry-organization) for the
 * Zevro Indispensable Dry Food Dispenser, and the 2026-12-16 wiring batch put it
 * on the pantry room instead, as a products-table row. The piece belongs on one
 * page, and that page's cards are read from
 * src/data/pantry-organization/list-manifest.json, not from this table.
 *
 * So the row is suppressed, not deleted (owner standing rule: suppress rather
 * than delete). is_active = false takes it out of /room/pantry, the room
 * sitemap, search, the merchant feed and the CSV, while its /product/... page
 * keeps answering 200 from the list record (src/lib/list-products.ts), which is
 * the one record for the piece. Nothing else about the row is touched, so
 * --revert puts it back exactly as it was.
 *
 * Usage:
 *   node scripts/hold-zevro-pantry-2026-12-16.mjs --dry-run
 *   node scripts/hold-zevro-pantry-2026-12-16.mjs --apply
 *   node scripts/hold-zevro-pantry-2026-12-16.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { neon } from "@neondatabase/serverless";

const ASIN = "B000OQGOEG";
const ROW_ID = 692;
const FROM_ROOM = "pantry";

const DRY = process.argv.includes("--dry-run");
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

if (!DRY && !APPLY && !REVERT) {
  console.log("ABORT - nothing was written. Pass --dry-run, --apply or --revert.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

function die(msg) {
  console.log(`ABORT - nothing was written. ${msg}`);
  process.exit(1);
}

const rows = await sql`
  SELECT id, name, room, is_active, price, rating, review_count
  FROM products
  WHERE id = ${ROW_ID} OR amazon_url ILIKE ${"%" + ASIN + "%"}
`;

if (rows.length === 0) die(`no row for ${ASIN}.`);
if (rows.length > 1) die(`${rows.length} rows carry ${ASIN}, expected exactly one.`);

const row = rows[0];
if (row.id !== ROW_ID) die(`the ${ASIN} row is id ${row.id}, not ${ROW_ID}.`);
if (row.room !== FROM_ROOM) die(`the ${ASIN} row sits in room ${row.room}, not ${FROM_ROOM}.`);

if (REVERT) {
  if (row.is_active) die(`the ${ASIN} row is already active.`);
  const back = await sql`
    UPDATE products SET is_active = true
    WHERE id = ${ROW_ID} AND room = ${FROM_ROOM} AND is_active = false
    RETURNING id
  `;
  if (back.length !== 1) die(`revert touched ${back.length} rows, expected 1.`);
  console.log(`REVERTED - ${ASIN} (id ${ROW_ID}) is active in ${FROM_ROOM} again.`);
  process.exit(0);
}

if (!row.is_active) die(`the ${ASIN} row is already inactive.`);

console.log(`Piece: ${row.name}`);
console.log(`Row ${ROW_ID}, room ${FROM_ROOM}, ${row.price}, ${row.rating} stars, ${row.review_count} ratings.`);

if (DRY) {
  console.log(`DRY RUN - would set is_active = false on row ${ROW_ID}. Nothing written.`);
  process.exit(0);
}

const done = await sql`
  UPDATE products SET is_active = false
  WHERE id = ${ROW_ID} AND room = ${FROM_ROOM} AND is_active = true
  RETURNING id
`;
if (done.length !== 1) die(`the update touched ${done.length} rows, expected 1.`);

const after = await sql`
  SELECT id, room, is_active FROM products WHERE id = ${ROW_ID}
`;
console.log(`APPLIED - row ${after[0].id} room ${after[0].room} is_active ${after[0].is_active}.`);

const pantry = await sql`
  SELECT count(*)::int AS n FROM products WHERE room = 'pantry' AND is_active = true
`;
console.log(`/room/pantry now has ${pantry[0].n} active cards.`);
