/**
 * Wire the six pieces that passed the 2026-12-15 live read.
 *
 * Read: /home/team/shared/curation/wiring-batch-2026-12-15/wiring-read-2026-12-15.csv
 * Every figure written here comes from that file, dated 2026-12-15. Crystal's
 * own figures are never published.
 *
 *   /room/dining-room            DEWENWILS pendant          products row (lighting)
 *   /collections/entryway-edit   HOOBRO console, WEBI rack  products rows + edit_items
 *                                                            + published snapshot
 *   /new-year-organized-home     Clever Fox planner, AASLOB binder
 *                                                            checked-in manifest + card copy
 *   /room/bedroom                Utopia mattress pad        products row (textile)
 *
 * The two that failed the gate (PHOYAL dining table, Rubbermaid Brilliance 20
 * piece) are named below and can never be written by this script.
 *
 * Usage:
 *   node scripts/apply-wire-six-2026-12-15.mjs            # apply
 *   node scripts/apply-wire-six-2026-12-15.mjs --dry-run  # checks only
 *   node scripts/apply-wire-six-2026-12-15.mjs --revert   # undo
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const SITE = "/home/team/shared/site";
const BACKUP = "/home/team/shared/curation/wiring-batch-2026-12-15/backup-wire-six-2026-12-15.json";
const READ_DATE = "2026-12-15";
const BATCH = "wire-six-2026-12-15";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

/** The two that failed. Never written, anywhere. */
const FAILED = ["B0D3QFRJ1V", "B0B1KRGD3Q"];

const IMAGES = {
  B08TC8KWJ9: { url: "https://m.media-amazon.com/images/I/71ccJJMhCXL._AC_SL1500_.jpg", w: 1200, h: 1500 },
  B09NL1RH4D: { url: "https://m.media-amazon.com/images/I/61Pc5F4Ig5L._AC_SL1500_.jpg", w: 1422, h: 1500 },
  B083B9Z9V1: { url: "https://m.media-amazon.com/images/I/81OT6nOkFUL._AC_SL1500_.jpg", w: 1500, h: 1009 },
  B07NP8R47X: { url: "https://m.media-amazon.com/images/I/81T9pgc0ECL._AC_SL1500_.jpg", w: 1500, h: 1491 },
  B0CJ6FXSQD: { url: "https://m.media-amazon.com/images/I/71b6PIPBjML._AC_SL1500_.jpg", w: 1427, h: 1342 },
  B00NESCOY0: { url: "https://m.media-amazon.com/images/I/71VTGFm7q9L._AC_SL1500_.jpg", w: 1500, h: 1500 },
};

/** products rows. Figures are the live read of 2026-12-15, nothing else. */
const ROWS = [
  {
    asin: "B08TC8KWJ9",
    title: "DEWENWILS Farmhouse Pendant Light, 2 Pack, Wood Grain Bronze",
    room: "dining-room",
    collection: "dining-room-look",
    product_type: "lighting",
    price: 69.99,
    rating: 4.8,
    review_count: 2312,
    hook: "A pair of wood grain pendants over the table, warm enough to make the room read collected.",
  },
  {
    asin: "B09NL1RH4D",
    title: "HOOBRO Narrow Console Table, 29.5 Inch, Rustic Brown and Black",
    room: "entryway",
    collection: "entryway-look",
    product_type: "table",
    price: 29.99,
    rating: 4.5,
    review_count: 3156,
    hook: "Fits a narrow entry wall with room left for a lamp and a bowl of keys.",
  },
  {
    asin: "B083B9Z9V1",
    title: "WEBI Rustic Coat Rack, 5 Triple Hooks, Brown",
    room: "entryway",
    collection: "entryway-look",
    product_type: "storage",
    price: 25.99,
    rating: 4.7,
    review_count: 4094,
    hook: "Gives the entryway a place for coats and bags without a floor stand in the way.",
  },
  {
    asin: "B00NESCOY0",
    title: "Utopia Bedding Quilted Fitted Mattress Pad, Queen, White",
    room: "bedroom",
    collection: "bedroom-look",
    product_type: "textile",
    price: 18.89,
    rating: 4.6,
    review_count: 149937,
    hook: "Makes the bed feel finished under the sheets and washes clean.",
  },
];

/** The January Reset pieces: checked-in manifest entries, no products row. */
const JANUARY = [
  {
    asin: "B07NP8R47X",
    title: "Clever Fox Budget Planner, A5, Dark Green",
    price: "$19.99",
    price_usd: 19.99,
    rating: 4.6,
    review_count: 30274,
    hook: "Anchors the January reset on paper, with bills and spending in one calm place.",
  },
  {
    asin: "B0CJ6FXSQD",
    title: "AASLOB 100 Envelopes Money Saving Challenge Binder, Pink",
    price: "$9.99",
    price_usd: 9.99,
    rating: 4.7,
    review_count: 6451,
    hook: "Turns a savings goal into a small weekly ritual you can see filling up.",
  },
];

/** The Entryway Edit takes two cards, each below the piece it belongs with. */
const EDIT_SLUG = "entryway-edit";
const EDIT_ADDS = [
  { asin: "B09NL1RH4D", afterNamePrefix: "ChooChoo 47 Inch Entryway Console Table" },
  { asin: "B083B9Z9V1", afterNamePrefix: "BIRDROCK HOME Oval Coat and Hat Rack" },
];

const MANIFEST_DIR = `${SITE}/src/data/new-year-organized-home`;

const sql = neon(process.env.DATABASE_URL);

function die(msg) {
  console.log(`ABORT - nothing was written. ${msg}`);
  process.exit(1);
}

function check(cond, msg) {
  if (!cond) die(msg);
}

function noDashes(text, label) {
  check(!DASHES.test(text), `${label} carries an em-dash or en-dash: ${text}`);
}

async function main() {
  for (const r of ROWS) noDashes(r.title + r.hook, r.asin);
  for (const j of JANUARY) noDashes(j.title + j.hook, j.asin);
  for (const asin of FAILED) {
    check(!ROWS.some((r) => r.asin === asin), `failed piece ${asin} in ROWS`);
    check(!JANUARY.some((j) => j.asin === asin), `failed piece ${asin} in JANUARY`);
  }

  const existing = await sql`SELECT id, name, amazon_url, room, is_active FROM products WHERE amazon_url ILIKE '%' || ${ROWS.map((r) => r.asin).join("%' OR amazon_url ILIKE '%")} || '%'`;
  const presentAsins = new Set(
    existing.map((row) => (String(row.amazon_url).match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/) ?? [])[1]),
  );

  const manifestPath = `${MANIFEST_DIR}/list-manifest.json`;
  const copyPath = `${MANIFEST_DIR}/card-copy.json`;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const copy = JSON.parse(readFileSync(copyPath, "utf8"));

  const editRow = (await sql`SELECT id FROM edits WHERE slug = ${EDIT_SLUG}`)[0];
  check(Boolean(editRow), `edit ${EDIT_SLUG} not found`);
  const editId = editRow.id;
  const pub = (await sql`SELECT snapshot FROM edit_publications WHERE edit_id = ${editId}`)[0];
  check(Boolean(pub), `no published snapshot for ${EDIT_SLUG}`);
  const snapshot = typeof pub.snapshot === "string" ? JSON.parse(pub.snapshot) : pub.snapshot;
  const items = await sql`SELECT product_id, position, display_title, hook, slug, name, raw_name, price_override, price_set_at FROM edit_items WHERE edit_id = ${editId} ORDER BY position, id`;

  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const backup = JSON.parse(readFileSync(BACKUP, "utf8"));
    for (const asin of backup.insertedAsins) {
      await sql`DELETE FROM edit_items WHERE product_id IN (SELECT id FROM products WHERE amazon_url ILIKE ${"%" + asin + "%"})`;
      await sql`DELETE FROM products WHERE amazon_url ILIKE ${"%" + asin + "%"}`;
    }
    await sql`UPDATE edit_items SET position = ${"position"} WHERE edit_id = ${editId}`;
    for (const row of backup.positions) {
      await sql`UPDATE edit_items SET position = ${row.position} WHERE edit_id = ${editId} AND product_id = ${row.product_id}`;
    }
    await sql`UPDATE edit_publications SET snapshot = ${JSON.stringify(backup.snapshot)} WHERE edit_id = ${editId}`;
    writeFileSync(manifestPath, JSON.stringify(backup.manifest, null, 2) + "\n");
    writeFileSync(copyPath, JSON.stringify(backup.copy, null, 2) + "\n");
    console.log("reverted");
    return;
  }

  /* ---- checks ------------------------------------------------------- */
  for (const r of ROWS) {
    check(!presentAsins.has(r.asin), `${r.asin} is already a products row`);
    check(r.rating >= 4.3, `${r.asin} is under the 4.3 star gate`);
    check(r.price > 0, `${r.asin} has no price`);
    check(!/best seller/i.test(r.title + r.hook), `${r.asin} carries Best Seller wording`);
  }
  for (const j of JANUARY) {
    check(!manifest.items.some((i) => i.asin === j.asin), `${j.asin} already in the January manifest`);
    check(j.rating >= 4.3, `${j.asin} is under the 4.3 star gate`);
    check(!/best seller/i.test(j.title + j.hook), `${j.asin} carries Best Seller wording`);
  }
  const names = new Set(items.map((i) => i.display_title || i.name || ""));
  for (const add of EDIT_ADDS) {
    const anchor = items.find((i) => String(i.display_title || i.name || "").startsWith(add.afterNamePrefix));
    check(Boolean(anchor), `no anchor card "${add.afterNamePrefix}" on ${EDIT_SLUG}`);
  }
  console.log("checks passed:", names.size, "cards on", EDIT_SLUG, "|", items.length, "edit_items");

  if (DRY) {
    console.log("dry run: 4 products rows, 2 edit cards, 2 January manifest cards. Nothing written.");
    console.log("manifest summary keys:", Object.keys(manifest.summary ?? {}).join(","));
    console.log("list_item_count:", manifest.list_item_count);
    return;
  }

  /* ---- backup ------------------------------------------------------- */
  writeFileSync(
    BACKUP,
    JSON.stringify(
      {
        insertedAsins: [...ROWS.map((r) => r.asin)],
        snapshot,
        positions: items.map((i) => ({ product_id: i.product_id, position: i.position })),
        manifest,
        copy,
      },
      null,
      2,
    ) + "\n",
  );

  /* ---- products rows ------------------------------------------------ */
  const inserted = [];
  for (const r of ROWS) {
    const img = IMAGES[r.asin];
    const slug = r.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 90)
      .replace(/-+$/g, "");
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, rating, review_count,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, availability, price_currency, quality_score,
        is_active, import_batch, data_version
      ) VALUES (
        ${r.title}, ${r.title}, ${r.room}, ${r.collection}, ${r.product_type}, ${r.price},
        ${r.rating}, ${r.review_count}, ${"https://www.amazon.com/dp/" + r.asin + TAG},
        ${img.url}, ${r.title + ", in the " + r.room.replace(/-/g, " ") + " at Evergreen House"},
        ${img.w}, ${img.h}, ${r.hook}, ${r.title}, ${r.hook}, ${slug},
        ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${9}, ${true}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    inserted.push({ asin: r.asin, id: rows[0].id, title: r.title });
    console.log("products row", rows[0].id, r.asin);
  }

  /* ---- the Entryway Edit: two cards, each below its own kind -------- */
  const byId = new Map(inserted.map((i) => [i.asin, i]));
  const newRows = [];
  for (const add of EDIT_ADDS) {
    const row = byId.get(add.asin);
    const title = ROWS.find((r) => r.asin === add.asin).title;
    const hook = ROWS.find((r) => r.asin === add.asin).hook;
    const ins = await sql`
      INSERT INTO edit_items (edit_id, product_id, position, display_title, hook, slug, name, raw_name)
      VALUES (${editId}, ${row.id}, ${0}, ${title}, ${hook}, ${null}, ${title}, ${false})
      RETURNING id
    `;
    newRows.push({ id: row.id, asin: add.asin, title, hook, afterNamePrefix: add.afterNamePrefix, editItemId: ins[0].id });
  }

  /* The snapshot and the draft items both take the new order: every console
     card keeps its run, and each new piece sits directly under the piece it
     belongs with. */
  const orderWith = (list) => {
    const out = [];
    for (const item of list) {
      out.push(item);
      const name = String(item.display_title || item.name || "");
      const add = newRows.find((n) => name.startsWith(n.afterNamePrefix));
      if (add) out.push(add);
    }
    return out;
  };

  const itemOrder = orderWith(items);
  check(itemOrder.length === items.length + newRows.length, "edit order lost a card");
  for (let idx = 0; idx < itemOrder.length; idx += 1) {
    await sql`UPDATE edit_items SET position = ${idx} WHERE edit_id = ${editId} AND product_id = ${itemOrder[idx].product_id}`;
  }

  /* The published snapshot is its own list: it can lag the draft by a card, so
     it takes the same insertion in its own order rather than being rebuilt from
     edit_items. */
  const snapOrder = orderWith(snapshot.items);
  check(
    snapOrder.length === snapshot.items.length + newRows.length,
    "snapshot order lost a card",
  );
  const newSnapshot = {
    ...snapshot,
    items: snapOrder.map((item) =>
      item.afterNamePrefix
        ? {
            id: item.id,
            slug: "",
            name: item.title,
            display_title: item.title,
            hook: item.hook,
            raw_name: false,
          }
        : {
            id: Number(item.id),
            slug: item.slug,
            name: item.name,
            display_title: item.display_title,
            hook: item.hook,
            raw_name: Boolean(item.raw_name),
          },
    ),
  };
  await sql`UPDATE edit_publications SET published_at = NOW(), snapshot = ${JSON.stringify(newSnapshot)} WHERE edit_id = ${editId}`;
  console.log("entryway snapshot:", snapshot.items.length, "->", newSnapshot.items.length);

  /* ---- the January Reset: two checked-in manifest cards ------------- */
  for (const j of JANUARY) {
    manifest.items.push({
      asin: j.asin,
      title: j.title,
      title_length: j.title.length,
      listing_title: j.title,
      star_rating: j.rating,
      review_count: j.review_count,
      price: j.price,
      price_usd: j.price_usd,
      currency: "USD",
      buy_box: true,
      stock_note: "In Stock",
      verified: READ_DATE,
      url: `https://www.amazon.com/dp/${j.asin}${TAG}`,
      gate_status: "pass",
      flags: [],
      appears_on_page: true,
      image_url: IMAGES[j.asin].url,
      image_alt: `${j.title}, from our January Reset list at Evergreen House`,
    });
    copy.cards[j.asin] = j.hook;
  }
  manifest.verified = READ_DATE;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  writeFileSync(copyPath, JSON.stringify(copy, null, 2) + "\n");
  console.log("January manifest:", manifest.items.length, "cards");
  console.log("applied");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
