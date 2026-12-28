/**
 * Wire wiring batch 2026-12-27-05 (Crystal's batch 5, home office, 14 picks)
 * plus batch 3 pick 46 (MACIFECI dessert set, B0GJRW7W5P), in one PR.
 * 13 rows load: 11 active and 2 parked inactive.
 *
 * Brief: /home/team/shared/content/wire-brief-2026-12-27-05.md
 * Verified manifests (live reads 2026-12-28):
 *   /home/team/shared/curation/wiring-batch-2026-12-27-05-verified.json
 *   /home/team/shared/curation/wiring-batch-2026-12-27-03-verified.json (amended, pick 46)
 *
 * - Batch 5 active (10): stars 4.3 or better AND a live buy box, room office
 *   for every row (they show on /room/office).
 * - Batch 5 parked (is_active = false, 2, both below 4.3): pick 9 LG 40U990A-W
 *   (3.9) and pick 12 Raico cockpit shelf (4.1). Nothing deleted.
 * - Batch 5 left out, not loaded (2 in left_out): pick 3 Wolaile desk pad
 *   (duplicate of live row 954 in office) and pick 8 Samsung ViewFinity S65TC
 *   (no listing surfaced in two searches).
 * - Review counts under 100 (picks 5 and 6) are fine for a room card; the
 *   100-review bar is a list-page gate only.
 * - Batch 3 pick 46 (1 active): MACIFECI Gold Dessert Table Display Set, 4.5
 *   stars, 81 reviews, $67.99, live buy box, room dining-room, import_batch
 *   wire-batch-2026-12-27-03 (its own batch) and read date 2026-12-28.
 * - Live prices differ from Crystal's stated prices on picks 2, 9 and 13; the
 *   live price is loaded and the read date recorded.
 * - Images: the manifest image column carried a placeholder, so each image URL
 *   was read from the product page main image (data-a-hires on #main-image,
 *   raw pages under curation/wiring-batch-2026-12-27-04/work/raw/curl) and
 *   downloaded (200, image/*, 5 KB or more) before writing.
 * - Every outbound link carries crystalcost09-20 (owner 207; no book picks).
 *
 * Usage:
 *   bun scripts/apply-wire-batch-2026-12-27-05.mjs --dry-run
 *   bun scripts/apply-wire-batch-2026-12-27-05.mjs --apply
 *   bun scripts/apply-wire-batch-2026-12-27-05.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/work/wire27-05/backup-wire-batch-2026-12-27-05.json";
const READ_DATE = "2026-12-28";
const BATCH5 = "wire-batch-2026-12-27-05";
const BATCH3 = "wire-batch-2026-12-27-03";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;
const ROOMS = ["office", "dining-room"];

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const ROWS = [
  {
    "pick": 1,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0D98Q99MX",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "Leather Desk Pad Protector, Black, 36 x 17",
    "full_name": "Leather Desk Pad Protector,Desk Mat,Large Mouse Pad, Non-Slip Desk Pad, Waterproof PU Leather Desk Blotter Mat, Desk Cover for Office and Home (Black, 36\" x 17\")",
    "hook": "A black leather desk pad at 36 by 17 inches, a smooth surface under the keyboard and a tidy edge for the whole desk.",
    "slug": "leather-desk-pad-protector-black-36-x-17",
    "price": 14.39,
    "rating": 4.7,
    "review_count": 2825,
    "image_url": "https://m.media-amazon.com/images/I/81E1Qcn-wCL.jpg",
    "listed": "AFIING Leather Desk Protector, large mouse pad, non-slip, $14.39"
  },
  {
    "pick": 2,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0CZLGN91L",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "Acrylic Laptop Stand for Desk, Clear",
    "full_name": "Acrylic Laptop Stand for Desk, Laptop Riser for 10-15.6 Inch Laptops, Ergonomic Computer Stand Holder Compatible with Macbooks and Notebooks- Clear",
    "hook": "A clear acrylic riser that lifts a laptop to eye level, so the screen sits where your neck wants it all day.",
    "slug": "acrylic-laptop-stand-for-desk-clear",
    "price": 27.99,
    "rating": 4.7,
    "review_count": 337,
    "image_url": "https://m.media-amazon.com/images/I/717kpKDL0vL.jpg",
    "listed": "FUCDTEFC Acrylic Laptop Stand for Desk, laptop riser, $28.99"
  },
  {
    "pick": 4,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0G62PHS8N",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "amseatec Criss Cross Office Chair with Wheels",
    "full_name": "amseatec Criss Cross Office Chair, Swivel Makeup Vanity Chair with Wheels",
    "hook": "A criss cross swivel chair on wheels, a sculptural seat that rolls from the desk to the vanity and back.",
    "slug": "amseatec-criss-cross-office-chair-with-wheels",
    "price": 129.99,
    "rating": 4.5,
    "review_count": 1553,
    "image_url": "https://m.media-amazon.com/images/I/81opBkLguxL.jpg",
    "listed": "amseatec Criss Cross Office Chair, swivel makeup vanity chair, $129.99"
  },
  {
    "pick": 5,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0H7J9FGRC",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "FISUA White Oak Monitor Stand Riser, 43.3 Inch",
    "full_name": "White Oak Monitor Stand Riser, 43.3-Inch Minimalist Wood Desk Shelf",
    "hook": "A white oak desk shelf 43.3 inches wide, room for the monitor and the bits that gather under it.",
    "slug": "fisua-white-oak-monitor-stand-riser-43-3-inch",
    "price": 129.0,
    "rating": 4.4,
    "review_count": 11,
    "image_url": "https://m.media-amazon.com/images/I/61DmFAZoImL.jpg",
    "listed": "FISUA White Oak Monitor Stand Riser, 43.3 inch, $129.00"
  },
  {
    "pick": 6,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0FVS9QBS5",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "ROCDEER Bamboo Dual Monitor Stand Riser, White",
    "full_name": "Bamboo Dual Monitor Stand Riser, White Desk Shelf with Storage",
    "hook": "A white bamboo riser with storage underneath, sized for two monitors and the notebook that never leaves the desk.",
    "slug": "rocdeer-bamboo-dual-monitor-stand-riser-white",
    "price": 59.99,
    "rating": 4.7,
    "review_count": 64,
    "image_url": "https://m.media-amazon.com/images/I/81L-flmXJlL.jpg",
    "listed": "ROCDEER Bamboo Dual Monitor Stand Riser, white, $59.99"
  },
  {
    "pick": 7,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0DFH1DNNT",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "Anker Nano Charging Station, 100W, 7-in-1",
    "full_name": "Anker Nano Charging Station, 100W 7-in-1 Power Strip, Retractable Charger",
    "hook": "A 100 watt charging station with seven ports and a retractable plug, one small block that clears the power strip.",
    "slug": "anker-nano-charging-station-100w-7-in-1",
    "price": 79.99,
    "rating": 4.6,
    "review_count": 941,
    "image_url": "https://m.media-amazon.com/images/I/611JGamsGbL.jpg",
    "listed": "Anker Nano Charging Station, 100W 7-in-1 power strip, $79.99"
  },
  {
    "pick": 9,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0FHWYXFSF",
    "room": "office",
    "destination": "office",
    "held": true,
    "name": "LG 40U990A-W 40 Inch UltraFine evo 5K2K Monitor",
    "full_name": "LG 40U990A-W 40-inch Ultrafine evo 5K2K WUHD (5120 x 2160) Nano IPS Curved Monitor, Thunderbolt 5, DisplayHDR 600, Built-in Speaker, 120Hz, HDMI 2.1, DP 2.1, USB C, Tilt/Height/Swivel Stand, White",
    "hook": "A 40 inch curved LG monitor at 5K2K with Thunderbolt 5, one wide screen for a full working day.",
    "slug": "lg-40u990a-w-40-inch-ultrafine-evo-5k2k-monitor",
    "price": 1669.99,
    "rating": 3.9,
    "review_count": 80,
    "image_url": "https://m.media-amazon.com/images/I/81fePPXmyfL.jpg",
    "listed": "LG 40U990A-W 40 inch Ultrafine evo 5K2K WUHD Monitor, $1,682.10"
  },
  {
    "pick": 10,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0CVFHYLBN",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "Logitech MX Keys Mini Wireless Keyboard, Space Grey",
    "full_name": "Logitech MX Keys Mini for Mac Minimalist Wireless Keyboard - Space Grey",
    "hook": "A compact wireless keyboard in space grey, quiet keys that leave the desk clear for the mouse and notebook.",
    "slug": "logitech-mx-keys-mini-wireless-keyboard-space-grey",
    "price": 79.99,
    "rating": 4.5,
    "review_count": 953,
    "image_url": "https://m.media-amazon.com/images/I/61IRQ3sDEAL.jpg",
    "listed": "Logitech MX Keys Mini for Mac, minimalist wireless keyboard, $79.99"
  },
  {
    "pick": 11,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0DCVXC6KY",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "MOSISO Wrist Rest Set for Mouse and Keyboard, Apricot",
    "full_name": "MOSISO Wrist Rest Support for Mouse Pad&Keyboard Set, Apricot",
    "hook": "A matching wrist rest and mouse pad in apricot, the small soft pair that makes a long afternoon at the desk easier.",
    "slug": "mosiso-wrist-rest-set-for-mouse-and-keyboard-apricot",
    "price": 23.99,
    "rating": 4.4,
    "review_count": 2281,
    "image_url": "https://m.media-amazon.com/images/I/51Ui+sWwNkL.jpg",
    "listed": "MOSISO Wrist Rest Support for Mouse Pad & Keyboard Set, $23.99"
  },
  {
    "pick": 12,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0D4V3HTGG",
    "room": "office",
    "destination": "office",
    "held": true,
    "name": "Raico Desk Cockpit Shelf Monitor Stand System, Black Wood",
    "full_name": "Raico Desk Cockpit Shelf Monitor Stand System Dual Screen Setup Wood Large Desk Accessory Organizer Unit (Black Wood, Full Length v2 | 45.7 Inches)",
    "hook": "A black wood desk shelf system that raises two screens on one long unit, with a shelf for the desk extras.",
    "slug": "raico-desk-cockpit-shelf-monitor-stand-system-black-wood",
    "price": 280.0,
    "rating": 4.1,
    "review_count": 86,
    "image_url": "https://m.media-amazon.com/images/I/51fbpzXf8HL.jpg",
    "listed": "Raico Desk Cockpit Shelf Monitor Stand System, dual, $280.00"
  },
  {
    "pick": 13,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0F8QDJSNV",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "SANODESK 24 Inch Pneumatic Height Adjustable Overbed Desk",
    "full_name": "SANODESK 24''Pneumatic Height Adjustable Overbed Bedside Table Mobile",
    "hook": "A 24 inch pneumatic table on wheels, the height moves with one lift, so it works at the sofa or the bedside.",
    "slug": "sanodesk-24-inch-pneumatic-height-adjustable-overbed-desk",
    "price": 73.99,
    "rating": 4.4,
    "review_count": 1241,
    "image_url": "https://m.media-amazon.com/images/I/61cuZqoY5wL.jpg",
    "listed": "SANODESK 24in Pneumatic Height Adjustable Overbed Desk, $99.99"
  },
  {
    "pick": 14,
    "batch": "wire-batch-2026-12-27-05",
    "asin": "B0FDGFTD84",
    "room": "office",
    "destination": "office",
    "held": false,
    "name": "Apolosign 15.6 Inch Digital Calendar, Teak",
    "full_name": "Apolosign 15.6-inch Digital Calendar, No-Subscription, Smart Wall Planner with Calendar Sync, Chore Chart, Meal, Apps & Dashboard, Electronic Display for Schedules, Dual Mode, with Stand (Teak)",
    "hook": "A 15.6 inch digital calendar with no subscription, the family schedule on the wall in one calm display.",
    "slug": "apolosign-15-6-inch-digital-calendar-teak",
    "price": 229.99,
    "rating": 4.5,
    "review_count": 719,
    "image_url": "https://m.media-amazon.com/images/I/71q4J7COKgL.jpg",
    "listed": "ApoloSign 15.6 inch Digital Calendar, no-subscription, $229.99"
  },
  {
    "pick": 46,
    "batch": "wire-batch-2026-12-27-03",
    "asin": "B0GJRW7W5P",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "MACIFECI Gold Dessert Table Display Set, 11 Pieces",
    "full_name": "Gold Dessert Table Display Set, 11PCS Metal Gold Cake Stand Set, Including Cupcake Tower Stand, Dessert Tray, Risers Stands, for Wedding, Party",
    "hook": "An eleven piece gold dessert display set with a cupcake tower and risers, everything for a party table in one box.",
    "slug": "macifeci-gold-dessert-table-display-set-11-pieces",
    "price": 67.99,
    "rating": 4.5,
    "review_count": 81,
    "image_url": "https://m.media-amazon.com/images/I/61fI6oortJL.jpg",
    "listed": "MACIFECI Gold Dessert Table Display Set, 11 pcs metal gold"
  }
];

const sql = neon(process.env.DATABASE_URL);

function die(msg) {
  console.log(`ABORT - nothing was written. ${msg}`);
  process.exit(1);
}
function check(cond, msg) {
  if (!cond) die(msg);
}
function slugOf(title) {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

async function imageSize(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    },
  });
  check(res.status === 200, `image ${url} returned ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  check(buf.length >= 5000, `image ${url} is a ${buf.length} byte placeholder`);
  const meta = await sharp(buf).metadata();
  check(meta.width > 0 && meta.height > 0, `image ${url} has no dimensions`);
  return [meta.width, meta.height];
}

async function main() {
  if (!DRY && !REVERT && !APPLY) die("pass --dry-run, --apply or --revert");
  const active = ROWS.filter((r) => !r.held);
  const held = ROWS.filter((r) => r.held);
  console.log(`rows ${ROWS.length}: active ${active.length}, parked ${held.length}`);

  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const b = JSON.parse(readFileSync(BACKUP, "utf8"));
    const ids = b.inserted.map((x) => x.id);
    if (ids.length) {
      await sql`DELETE FROM products WHERE id = ANY(${ids})`;
    }
    console.log(`reverted: removed ${ids.length} row(s)`);
    return;
  }

  /* Gates, read off the live read of 2026-12-28. */
  for (const r of ROWS) {
    check(ROOMS.includes(r.room), `${r.asin} has room ${r.room}`);
    check(r.batch === BATCH5 || r.batch === BATCH3, `${r.asin} has batch ${r.batch}`);
    check(r.name && r.hook && r.full_name, `${r.asin} has no title or hook`);
    check(!DASHES.test(r.name + r.hook + r.full_name), `${r.asin} carries an em-dash or en-dash`);
    check(r.image_url && /^https:\/\/m\.media-amazon\.com\/images\/I\//.test(r.image_url), `${r.asin} has no image`);
    check(r.slug === slugOf(r.name), `${r.asin} slug is not the name slug`);
    check(r.hook.length >= 60 && r.hook.length <= 130, `${r.asin} hook is ${r.hook.length} chars`);
    if (r.held) {
      check(r.rating < 4.3, `${r.asin} is parked but rates ${r.rating}`);
    } else {
      check(r.rating >= 4.3, `${r.asin} is under the 4.3 star gate`);
      check(r.review_count !== null && r.review_count !== undefined, `${r.asin} has no review count`);
      check(r.price > 0, `${r.asin} has no price`);
    }
  }

  const existing = await sql`SELECT id, name, seo_slug, amazon_url, room, is_active FROM products ORDER BY id`;
  const byAsin = (asin) =>
    existing.filter((row) => String(row.amazon_url ?? "").toLowerCase().includes(asin.toLowerCase()));
  const slugTaken = new Map();
  for (const row of existing) {
    const s = (row.seo_slug && String(row.seo_slug).trim()) || slugOf(String(row.name ?? ""));
    slugTaken.set(s, row.id);
  }

  for (const r of ROWS) {
    const hit = byAsin(r.asin);
    check(!hit.length, `${r.asin} already exists as row ${hit.map((h) => h.id).join(",")}`);
    const s = slugTaken.get(r.slug);
    check(!s, `slug ${r.slug} already resolves to row ${s}`);
    slugTaken.set(r.slug, "new");
  }
  console.log(`new rows: ${ROWS.length}`);

  if (DRY) {
    console.log(JSON.stringify(ROWS[0], null, 1));
    console.log("dry run: nothing written.");
    return;
  }

  const backup = {
    batch: BATCH5,
    also: BATCH3 + " pick 46",
    read_date: READ_DATE,
    inserted: [],
  };
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");

  for (const r of ROWS) {
    const [w, h] = await imageSize(r.image_url);
    const url = "https://www.amazon.com/dp/" + r.asin + TAG;
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, rating, review_count,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, availability, price_currency, quality_score,
        is_active, import_batch, data_version
      ) VALUES (
        ${r.name}, ${r.full_name}, ${r.room}, ${r.room}, ${"decor"}, ${r.price},
        ${r.rating}, ${r.review_count}, ${url},
        ${r.image_url}, ${r.name},
        ${w}, ${h}, ${r.hook}, ${r.name}, ${r.hook}, ${r.slug},
        ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${9}, ${!r.held}, ${r.batch}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ pick: r.pick, batch: r.batch, asin: r.asin, id: rows[0].id, slug: r.slug, room: r.room, held: r.held, w, h });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, r.batch.slice(-2), r.pick, r.asin, r.room, r.held ? "PARKED" : "active", `/product/${r.slug}`, `${w}x${h}`);
  }

  const counts = await sql`
    SELECT import_batch, room, is_active, count(*)::int AS n FROM products
      WHERE import_batch IN (${BATCH5}, ${BATCH3}) AND id = ANY(${backup.inserted.map((x) => x.id)})
      GROUP BY import_batch, room, is_active ORDER BY import_batch, room, is_active`;
  console.log("read-back of inserted rows:", JSON.stringify(counts));
  const total = await sql`SELECT count(*)::int AS n FROM products WHERE is_active`;
  console.log(`read-back: ${total[0].n} active products.`);
  const pages = await sql`
    SELECT room, count(*)::int AS n FROM products
      WHERE is_active AND room IN ('office', 'dining-room') GROUP BY room ORDER BY room`;
  console.log("page counts:", JSON.stringify(pages));
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
