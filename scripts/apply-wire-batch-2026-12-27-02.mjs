/**
 * Wire wiring batch 2026-12-27-02 (Crystal's approved batch 2 of 5, bedroom 2):
 * 23 picks that pass the 4.3 star bar load as products rows on /room/bedroom;
 * 3 below-bar picks (4, 11, 27) park inactive. No collection edit is touched.
 *
 * Brief: /home/team/shared/content/wiring-batch-2026-12-27-02-bedroom2.md
 * Verified manifest (live reads 2026-12-27):
 *   /home/team/shared/curation/wiring-batch-2026-12-27-02-verified.json
 *
 * - 20 active rows on /room/bedroom at the live variant and live price.
 * - 3 parked rows (is_active = false): pick 4 (DWR comforter, 4.0), pick 11
 *   (VASE BUDDY grid, 4.2), pick 27 (SOLOKOS traverse rod, 4.2).
 * - 4 left-out picks (5, 6, 17, 25) are not loaded at all.
 * - No edit_items, no edit snapshot: /room/bedroom only.
 *
 * Usage:
 *   bun scripts/apply-wire-batch-2026-12-27-02.mjs --dry-run
 *   bun scripts/apply-wire-batch-2026-12-27-02.mjs --apply
 *   bun scripts/apply-wire-batch-2026-12-27-02.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/work/wire27-02/backup-wire-batch-2026-12-27-02.json";
const READ_DATE = "2026-12-27";
const BATCH = "wire-batch-2026-12-27-02";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const ROWS = [
  {
    "pick": 1,
    "asin": "B09DYC3J7T",
    "room": "bedroom",
    "held": false,
    "name": "Temary Fabric Storage Cubes with Dual Leather Handles, 4 Pack, 13 x 13",
    "full_name": "Fabric Storage Cubes Storage Bins with Dual Leather Handles, 4 Pack Cube Baskets 13x13 Foldable Cube Organizers for Shelves, Home, Office, Nursery",
    "hook": "Four beige fabric storage cubes with leather handles, a tidy answer for open shelves in a bedroom.",
    "slug": "temary-fabric-storage-cubes-with-dual-leather-handles-4-pack-13-x-13",
    "price": 38.99,
    "rating": 4.6,
    "review_count": 209,
    "image_url": "https://m.media-amazon.com/images/I/81II9dUO4mL._AC_SL1500_.jpg",
    "listed": "Temary Cube Storage Baskets 13 inch 4-pack beige leather handles"
  },
  {
    "pick": 2,
    "asin": "B00FXNABPI",
    "room": "bedroom",
    "held": false,
    "name": "Amazon Basics Slim Velvet Non-Slip Suit Hangers, Black/Silver, 30-Pack",
    "full_name": "Amazon Basics Slim Velvet Non-Slip Space Saving Suit Clothes Hangers for Closet Organization, Black/Silver, 30-Pack",
    "hook": "Thirty slim velvet hangers in black and silver, a whole closet's worth in one box.",
    "slug": "amazon-basics-slim-velvet-non-slip-suit-hangers-black-silver-30-pack",
    "price": 14.23,
    "rating": 4.8,
    "review_count": 241805,
    "image_url": "https://m.media-amazon.com/images/I/617+Wg+p7WL._AC_SL1500_.jpg",
    "listed": "Amazon Basics Slim Velvet Non-Slip Space Saving Suit Hangers"
  },
  {
    "pick": 3,
    "asin": "B0115W9BW4",
    "room": "bedroom",
    "held": false,
    "name": "ComfyDown 22 x 22 Throw Pillow Inserts, Set of 2",
    "full_name": "ComfyDown 22x22 Throw Pillow Inserts (Set of 2), Down & Feather Fill, 100% Cotton Cover, Made in USA - Premium Soft Decorative Pillow Forms Sham Stuffers for Bed, Sofa & Couch",
    "hook": "Two down and feather inserts that give a 22 inch throw pillow its full, soft shape.",
    "slug": "comfydown-22-x-22-throw-pillow-inserts-set-of-2",
    "price": 51.99,
    "rating": 4.6,
    "review_count": 8269,
    "image_url": "https://m.media-amazon.com/images/I/61gu30R073L._AC_SL1500_.jpg",
    "listed": "ComfyDown 22x22 Throw Pillow Inserts set of 2"
  },
  {
    "pick": 4,
    "asin": "B0GT4NHZK1",
    "room": "bedroom",
    "held": true,
    "name": "DWR Luxury King Down Feather Fibers Comforter, 106 x 90, White",
    "full_name": "DWR Luxury King Down Feather Fibers Comforter, Ultra-Soft Cotton Blend Fabric, Medium Weight for All Season Hotel Style Fluffy Duvet Insert with Ties (106x90 Inches, White)",
    "hook": "A king down feather comforter in white, one warm layer for the whole bed through winter.",
    "slug": "dwr-luxury-king-down-feather-fibers-comforter-106-x-90-white",
    "price": 162.99,
    "rating": 4.0,
    "review_count": 166,
    "image_url": "https://m.media-amazon.com/images/I/61zHLmN9EoL._AC_SL1500_.jpg",
    "listed": "DWR Luxury King Down Feather Fibers Comforter"
  },
  {
    "pick": 7,
    "asin": "B0FCY96R1L",
    "room": "bedroom",
    "held": false,
    "name": "TWODRAPES 108 Inch Neutral Linen Pinch Pleated Curtains, 2 Panels, Tan",
    "full_name": "108 Inch Neutral Linen Curtains 2 Panels Set Pinch Pleated",
    "hook": "Two 108 inch pinch pleated linen panels in a soft tan, long enough to hang floor to ceiling.",
    "slug": "twodrapes-108-inch-neutral-linen-pinch-pleated-curtains-2-panels-tan",
    "price": 77.99,
    "rating": 4.5,
    "review_count": 3963,
    "image_url": "https://m.media-amazon.com/images/I/91MANdmaaML._AC_SL1500_.jpg",
    "listed": "TWODRAPES Extra Long Pinch Pleated Linen 108 Inch Curtains Tan"
  },
  {
    "pick": 8,
    "asin": "B07QK9CTXR",
    "room": "bedroom",
    "held": false,
    "name": "MooMee Duvet Cover Set, 100% Washed Cotton, Linen Like, Queen",
    "full_name": "MooMee Duvet Cover Set 100% Washed Cotton Linen Like Queen",
    "hook": "A washed cotton duvet cover in a linen like weave that softens the bed without the fuss.",
    "slug": "moomee-duvet-cover-set-100-washed-cotton-linen-like-queen",
    "price": 69.99,
    "rating": 4.4,
    "review_count": 15281,
    "image_url": "https://m.media-amazon.com/images/I/91UeJli0YwL._AC_SL1500_.jpg",
    "listed": "MooMee Duvet Cover Set 100% Washed Cotton Linen Like"
  },
  {
    "pick": 9,
    "asin": "B0D8KQWM4H",
    "room": "bedroom",
    "held": false,
    "name": "TWODRAPES Natural Pinch Pleated Linen Curtains, 96 Inches, 2 Panels",
    "full_name": "Natural Pinch Pleated Linen Curtains 96 Inches Long Living Room",
    "hook": "Two natural linen pinch pleated panels at 96 inches, enough length to hang clear of the floor.",
    "slug": "twodrapes-natural-pinch-pleated-linen-curtains-96-inches-2-panels",
    "price": 64.99,
    "rating": 4.5,
    "review_count": 3963,
    "image_url": "https://m.media-amazon.com/images/I/91oLbFzxKlL._AC_SL1500_.jpg",
    "listed": "TWODRAPES Natural Pinch Pleated Linen Curtains 96 Inch"
  },
  {
    "pick": 10,
    "asin": "B09YM372LR",
    "room": "bedroom",
    "held": false,
    "name": "Bedsure Prewashed Duvet Cover Queen, Cotton-Like Soft Bedding Set, Linen",
    "full_name": "Bedsure Prewashed Duvet Cover Queen, Cotton-Like Soft Bedding Set, Linen",
    "hook": "A prewashed queen duvet cover in linen, soft from the first wash and easy on the budget.",
    "slug": "bedsure-prewashed-duvet-cover-queen-cotton-like-soft-bedding-set-linen",
    "price": 29.99,
    "rating": 4.5,
    "review_count": 39080,
    "image_url": "https://m.media-amazon.com/images/I/816ybvai3mL._AC_SL1500_.jpg",
    "listed": "Bedsure Prewashed Duvet Cover Queen Cotton-Like"
  },
  {
    "pick": 11,
    "asin": "B08NTMKDVX",
    "room": "bedroom",
    "held": true,
    "name": "VASE BUDDY Reusable Silicone Flower Arranging Grid",
    "full_name": "Vase Buddy, Reusable Silicone Flower Arranging Grid, Stretches Over The Rim of Vase, Self-Grips to Glass, for Easy Flower Arranging. Fits vase Openings from 5\" - 8\".",
    "hook": "A reusable silicone grid that holds stems upright while you arrange a vase of flowers.",
    "slug": "vase-buddy-reusable-silicone-flower-arranging-grid",
    "price": 12.85,
    "rating": 4.2,
    "review_count": 863,
    "image_url": "https://m.media-amazon.com/images/I/81f3YWT2ZHL._AC_SL1500_.jpg",
    "listed": "VASE BUDDY Reusable Silicone Flower Arranging Grid"
  },
  {
    "pick": 12,
    "asin": "B0BZ3V2TG7",
    "room": "bedroom",
    "held": false,
    "name": "Yishyfier Stackable Storage Bins with Lids, 6 Pack, Light Grey",
    "full_name": "Stackable Storage Bins with Lids, 6 Pack (4 Medium + 2 Small), Plastic Closet Organizer Baskets for Shelves, Under Bed, Classroom, Light Grey",
    "hook": "Six lidded storage bins in light grey, four medium and two small, for shelves and folded clothes.",
    "slug": "yishyfier-stackable-storage-bins-with-lids-6-pack-light-grey",
    "price": 55.99,
    "rating": 4.5,
    "review_count": 411,
    "image_url": "https://m.media-amazon.com/images/I/61kiDL73cnL._AC_SL1500_.jpg",
    "listed": "Yishyfier Stackable Storage Bins with Lids 6 pack"
  },
  {
    "pick": 13,
    "asin": "B0CQRFSX1F",
    "room": "bedroom",
    "held": false,
    "name": "RECYCO Channel Box Stitch Velvet Quilt Set, King, Walnut Brown",
    "full_name": "RECYCO Channel Box Stitch Velvet Quilt Set, King Size, Walnut Brown",
    "hook": "A channel stitched velvet quilt in walnut brown, a king set that adds warmth and texture at once.",
    "slug": "recyco-channel-box-stitch-velvet-quilt-set-king-walnut-brown",
    "price": 79.99,
    "rating": 4.7,
    "review_count": 6761,
    "image_url": "https://m.media-amazon.com/images/I/71aDQlFG1DL._AC_SL1500_.jpg",
    "listed": "RECYCO Channel Box Stitch Velvet Quilt Set King"
  },
  {
    "pick": 14,
    "asin": "B0F1MZHCFZ",
    "room": "bedroom",
    "held": false,
    "name": "EverGrace Faux Chinchilla Fur Throw Blanket, 60 x 80, Birch Mink",
    "full_name": "Faux Chinchilla Fur Throw Blanket, 60\"x80\", Birch Mink",
    "hook": "A faux chinchilla throw in birch mink, large enough to cover the foot of a king bed.",
    "slug": "evergrace-faux-chinchilla-fur-throw-blanket-60-x-80-birch-mink",
    "price": 94.99,
    "rating": 4.6,
    "review_count": 535,
    "image_url": "https://m.media-amazon.com/images/I/812TL3UGk4L._AC_SL1500_.jpg",
    "listed": "EverGrace Faux Chinchilla Fur Throw Blanket 60x80"
  },
  {
    "pick": 15,
    "asin": "B0CHNS7619",
    "room": "bedroom",
    "held": false,
    "name": "PHF Soft Chenille Waffle Knit Twin Blanket, Natural",
    "full_name": "PHF Soft Chenille Waffle Knit Twin Blanket for Sofa, Warm, Natural",
    "hook": "A soft chenille waffle knit twin blanket in natural, an easy layer at the end of the bed.",
    "slug": "phf-soft-chenille-waffle-knit-twin-blanket-natural",
    "price": 52.99,
    "rating": 4.5,
    "review_count": 140,
    "image_url": "https://m.media-amazon.com/images/I/81E6+BwBQcL._AC_SL1500_.jpg",
    "listed": "PHF Soft Chenille Waffle Knit Twin Blanket"
  },
  {
    "pick": 16,
    "asin": "B0D8KXZ9XW",
    "room": "bedroom",
    "held": false,
    "name": "PleatedDrapes Pinch Pleated Linen Curtains, 96 Inches, Cream Birch",
    "full_name": "Pinch Pleated Linen Curtains 96 Inches Long for Living Room Bedroom, Light Filtering Boho Window Drape 96 inch 2 Panels Burgs with Hooks&Rings 8ft Cream Birch Sliding Glass Door Sheer Curtain Decor",
    "hook": "Pinch pleated linen curtains in cream birch, 96 inches of soft neutral colour at the window.",
    "slug": "pleateddrapes-pinch-pleated-linen-curtains-96-inches-cream-birch",
    "price": 39.99,
    "rating": 4.6,
    "review_count": 2027,
    "image_url": "https://m.media-amazon.com/images/I/91TV3-UubHL._AC_SL1500_.jpg",
    "listed": "PleatedDrapes Pinch Pleated Linen Curtains 96 inches"
  },
  {
    "pick": 18,
    "asin": "B09C1VR655",
    "room": "bedroom",
    "held": false,
    "name": "puredown Feather Throw Pillow Inserts, 22 x 22, Pack of 2, White",
    "full_name": "puredown Feather Throw Pillow Inserts 22 x 22 (Pack of 2, White), Big Throw Pillows for Floor, Couch, Bed, Machine Washable",
    "hook": "A pair of feather throw pillow inserts in white, full enough to hold a 22 inch cover.",
    "slug": "puredown-feather-throw-pillow-inserts-22-x-22-pack-of-2-white",
    "price": 39.94,
    "rating": 4.5,
    "review_count": 4460,
    "image_url": "https://m.media-amazon.com/images/I/51IuAHtj5lS._AC_SL1500_.jpg",
    "listed": "puredown Feather Throw Pillow Inserts 22x22 pack of 2"
  },
  {
    "pick": 19,
    "asin": "B07F946VMJ",
    "room": "bedroom",
    "held": false,
    "name": "CGK Unlimited Extra Deep Queen Sheet Set, 6 Piece, White",
    "full_name": "Extra Deep Queen Sheet Set - 6 Piece Breathable and Cooling Sheets - White",
    "hook": "A six piece extra deep queen sheet set in white, made for thicker mattresses and toppers.",
    "slug": "cgk-unlimited-extra-deep-queen-sheet-set-6-piece-white",
    "price": 39.99,
    "rating": 4.4,
    "review_count": 108254,
    "image_url": "https://m.media-amazon.com/images/I/717T45-dWWL._AC_SL1500_.jpg",
    "listed": "CGK Unlimited Extra Deep Queen Sheet Set 6 piece"
  },
  {
    "pick": 20,
    "asin": "B0D7CTLS38",
    "room": "bedroom",
    "held": false,
    "name": "MIULEE Textured Boucle Lumbar Pillow Cover, 14 x 36, Beige",
    "full_name": "MIULEE Textured Boucle Lumbar Pillow Cover for Bed 14x36 Beige",
    "hook": "A textured boucle lumbar pillow cover in beige, one long accent across a neutral bed.",
    "slug": "miulee-textured-boucle-lumbar-pillow-cover-14-x-36-beige",
    "price": 18.99,
    "rating": 4.4,
    "review_count": 2221,
    "image_url": "https://m.media-amazon.com/images/I/81QNOSSu+xL._AC_SL1500_.jpg",
    "listed": "MIULEE Textured Boucle Lumbar Pillow Cover"
  },
  {
    "pick": 21,
    "asin": "B08QM7SRZR",
    "room": "bedroom",
    "held": false,
    "name": "Joseph Joseph Tota Laundry Hamper with Lid, 90L Double Sorter",
    "full_name": "Joseph Joseph Tota Laundry Hamper with Lid, 90L Double Sorter, Removable Bags",
    "hook": "A 90 litre double laundry sorter with a lid, two compartments that keep lights and darks apart.",
    "slug": "joseph-joseph-tota-laundry-hamper-with-lid-90l-double-sorter",
    "price": 69.0,
    "rating": 4.3,
    "review_count": 8139,
    "image_url": "https://m.media-amazon.com/images/I/81ijZWCQnzL._AC_SL1500_.jpg",
    "listed": "Joseph Joseph Tota 90 Liter Laundry Hamper"
  },
  {
    "pick": 22,
    "asin": "B0D5VDPP72",
    "room": "bedroom",
    "held": false,
    "name": "ZenStorage Sheet Organizers and Storage for Linen Closet, 6 Pack, Beige",
    "full_name": "Sheet Organizers and Storage for Linen Closet, 6Pack Beige",
    "hook": "Six beige sheet organizers that turn a messy linen closet shelf into neat, stackable bundles.",
    "slug": "zenstorage-sheet-organizers-and-storage-for-linen-closet-6-pack-beige",
    "price": 32.99,
    "rating": 4.7,
    "review_count": 1998,
    "image_url": "https://m.media-amazon.com/images/I/71r8TkjNHWL._AC_SL1500_.jpg",
    "listed": "ZenStorage Sheet Organizers and Storage for Linen Closet"
  },
  {
    "pick": 23,
    "asin": "B0CJMR55DC",
    "room": "bedroom",
    "held": false,
    "name": "BLASTHOME Luxury Smooth Glide Curtain Rings, 18 Pack, Brushed Gold",
    "full_name": "BlastHome Luxury Smooth Glide Curtain Rings, 18 Pack, Brushed Gold",
    "hook": "Eighteen brushed gold curtain rings that glide smoothly along a rod and warm up the window.",
    "slug": "blasthome-luxury-smooth-glide-curtain-rings-18-pack-brushed-gold",
    "price": 40.0,
    "rating": 4.7,
    "review_count": 719,
    "image_url": "https://m.media-amazon.com/images/I/717uszsbfrL._AC_SL1500_.jpg",
    "listed": "BLASTHOME Luxury Smooth Glide Curtain Rings 18 pack"
  },
  {
    "pick": 24,
    "asin": "B0BSR9HMNK",
    "room": "bedroom",
    "held": false,
    "name": "EverTrack Curtain Wand, Aluminum Pull Rod, Satin Nickel, 36 in, 2-Pack",
    "full_name": "Curtain Wand, Aluminum Pull Rod, Satin Nickel, 36 in, 2-Pack",
    "hook": "Two 36 inch satin nickel curtain wands, so long curtains open without reaching up.",
    "slug": "evertrack-curtain-wand-aluminum-pull-rod-satin-nickel-36-in-2-pack",
    "price": 42.99,
    "rating": 4.7,
    "review_count": 180,
    "image_url": "https://m.media-amazon.com/images/I/61q-zvOBIQL._AC_SL1500_.jpg",
    "listed": "EverTrack Curtain Wand Aluminum Pull Rod"
  },
  {
    "pick": 26,
    "asin": "B0D8KWHRZ4",
    "room": "bedroom",
    "held": false,
    "name": "TWODRAPES Burlywood Birch 100% Blackout Pinch Pleated Linen Curtains, 90 Inches",
    "full_name": "Burlywood Birch 100% Blackout Pinch Pleated Linen Curtains 90 Inches Long",
    "hook": "Blackout pinch pleated linen curtains in burlywood birch, 90 inches for a darker, later morning.",
    "slug": "twodrapes-burlywood-birch-100-blackout-pinch-pleated-linen-curtains-90-inches",
    "price": 70.07,
    "rating": 4.4,
    "review_count": 1669,
    "image_url": "https://m.media-amazon.com/images/I/81+gEc+mJVL._AC_SL1500_.jpg",
    "listed": "TWODRAPES Burlywood Birch 100% Blackout Pinch Pleated Linen Curtains"
  },
  {
    "pick": 27,
    "asin": "B0G5N9D9VC",
    "room": "bedroom",
    "held": true,
    "name": "SOLOKOS Adjustable Traverse Curtain Rod with Track System, 86-157 in, White",
    "full_name": "SOLOKOS Adjustable Traverse Curtain Rod with Track System, 86-157 in, White",
    "hook": "An adjustable white traverse rod with a track, sized 86 to 157 inches for wide windows.",
    "slug": "solokos-adjustable-traverse-curtain-rod-with-track-system-86-157-in-white",
    "price": 129.99,
    "rating": 4.2,
    "review_count": 32,
    "image_url": "https://m.media-amazon.com/images/I/618R5vxrleL._AC_SL1500_.jpg",
    "listed": "SOLOKOS Adjustable Traverse Curtain Rod with Track"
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

  /* Gates, read off the live read of 2026-12-27. */
  for (const r of ROWS) {
    check(r.room === "bedroom", `${r.asin} is not a bedroom row`);
    check(r.name && r.hook, `${r.asin} has no title or hook`);
    check(!DASHES.test(r.name + r.hook + r.full_name), `${r.asin} carries an em-dash or en-dash`);
    check(r.price > 0, `${r.asin} has no price`);
    check(r.image_url, `${r.asin} has no image`);
    check(r.slug === slugOf(r.name), `${r.asin} slug is not the name slug`);
    check(r.hook.length >= 60 && r.hook.length <= 130, `${r.asin} hook is ${r.hook.length} chars`);
    if (r.held) {
      check(r.rating < 4.3, `${r.asin} is parked but rates ${r.rating}`);
    } else {
      check(r.rating >= 4.3, `${r.asin} is under the 4.3 star gate`);
      check(r.review_count !== null && r.review_count !== undefined, `${r.asin} has no review count`);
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
    batch: BATCH,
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
        ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${9}, ${!r.held}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: r.asin, id: rows[0].id, slug: r.slug, room: r.room, held: r.held, w, h });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, r.asin, r.room, r.held ? "PARKED" : "active", `/product/${r.slug}`, `${w}x${h}`);
  }

  const counts = await sql`
    SELECT room, is_active, count(*)::int AS n FROM products WHERE import_batch = ${BATCH}
      GROUP BY room, is_active ORDER BY room, is_active`;
  console.log("read-back by room:", JSON.stringify(counts));
  const total = await sql`SELECT count(*)::int AS n FROM products WHERE is_active`;
  console.log(`read-back: ${total[0].n} active products.`);
  const bed = await sql`SELECT count(*) FILTER (WHERE is_active)::int AS active, count(*)::int AS all FROM products WHERE room = 'bedroom'`;
  console.log(`read-back: bedroom ${bed[0].active} active of ${bed[0].all}.`);
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
