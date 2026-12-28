/**
 * Wire wiring batch 2026-12-27-07 (Crystal's batch 7, 37 picks: 15 home, 22 apparel):
 * 34 rows load, 28 active and 6 parked inactive.
 *
 * Brief: /home/team/shared/content/wire-brief-2026-12-27-07.md
 * Verified manifest (live reads 2026-12-27):
 *   /home/team/shared/curation/wiring-batch-2026-12-27-07-verified.json
 *
 * - Active (28): stars 4.3 or better AND a live buy box. 10 home picks across
 *   kitchen (1), bathroom (1), pantry (3), living-room (1), bedroom (3) and
 *   patio (1); 18 apparel picks onto /apparel in the loungewear holding room
 *   (room 'loungewear', product_type 'apparel').
 * - Parked (is_active = false, 6, all below 4.3): picks 12 (4.0), 13 (4.2),
 *   19 (3.6), 20 (4.0), 31 (4.1), 33 (3.8). Nothing deleted.
 * - Left out, not loaded (3 in left_out): pick 2 ORITZIO grinder and pick 15
 *   hmleton coffee table (no live Amazon listing found), pick 10 EverGrace
 *   60x80 (duplicate ASIN B0DBV5W6M4, already loaded from batch 6 pick 19).
 * - Live prices differ from Crystal's screenshots on several picks; the live
 *   price is loaded and the read date (2026-12-27) recorded.
 * - Images: the manifest image column carried a placeholder on most picks, so
 *   each image URL was read from the product page's main image and downloaded
 *   (200, image/*, 5 KB or more) before writing.
 * - Every outbound link carries crystalcost09-20 (owner 207; no book picks).
 *
 * Usage:
 *   bun scripts/apply-wire-batch-2026-12-27-07.mjs --dry-run
 *   bun scripts/apply-wire-batch-2026-12-27-07.mjs --apply
 *   bun scripts/apply-wire-batch-2026-12-27-07.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/work/wire27-07/backup-wire-batch-2026-12-27-07.json";
const READ_DATE = "2026-12-27";
const BATCH = "wire-batch-2026-12-27-07";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;
const ROOMS = ["kitchen", "bathroom", "pantry", "living-room", "bedroom", "patio", "loungewear"];

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const ROWS = [
  {
    "pick": 1,
    "asin": "B0BHPQJV1P",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "Cereal Dispenser Countertop, 2 Pack, 5.5 Qt",
    "full_name": "Cereal Dispenser Countertop 2 Pack 5.5 Qt Large Cereal Storage Container",
    "hook": "Two 5.5 quart cereal dispensers for the counter, a matching pair that turns a cluttered shelf into one tidy line.",
    "slug": "cereal-dispenser-countertop-2-pack-5-5-qt",
    "price": 37.99,
    "rating": 4.3,
    "review_count": 675,
    "image_url": "https://m.media-amazon.com/images/I/61FQrlGQ6PL.jpg",
    "listed": "Mivvosakuki Cereal Dispenser Countertop 2 Pack, 5.5 Qt Large"
  },
  {
    "pick": 3,
    "asin": "B0FHPZSFRS",
    "room": "bathroom",
    "destination": "bathroom",
    "held": false,
    "name": "Lifewit Hair Tool Organizer with 4 Cups, White",
    "full_name": "Lifewit Hair Tool Organizer Dryer Holder Countertop with 4 Cups, White",
    "hook": "A white hair tool organizer with four cups, so the dryer and brushes stand in one place instead of the drawer.",
    "slug": "lifewit-hair-tool-organizer-with-4-cups-white",
    "price": 24.99,
    "rating": 4.7,
    "review_count": 911,
    "image_url": "https://m.media-amazon.com/images/I/71tBamUsk2L.jpg",
    "listed": "Lifewit Hair Tool Organizer, Dryer Holder Countertop"
  },
  {
    "pick": 4,
    "asin": "B086947XVS",
    "room": "pantry",
    "destination": "pantry",
    "held": false,
    "name": "StorageWorks Pantry Baskets, Seagrass, 2 Pack",
    "full_name": "StorageWorks Pantry Baskets for Organizing, Seagrass Wicker Baskets, 2 Pack",
    "hook": "Two seagrass pantry baskets that stack on a shelf, open at the front so the snacks stay where you can see them.",
    "slug": "storageworks-pantry-baskets-seagrass-2-pack",
    "price": 38.99,
    "rating": 4.8,
    "review_count": 588,
    "image_url": "https://m.media-amazon.com/images/I/91FGikmGNoL.jpg",
    "listed": "StorageWorks Wicker Baskets for Shelves, Seagrass, set of 2 low"
  },
  {
    "pick": 5,
    "asin": "B07ZKHVQB3",
    "room": "pantry",
    "destination": "pantry",
    "held": false,
    "name": "StorageWorks Seagrass Storage Baskets, 2-Pack",
    "full_name": "StorageWorks Wicker Baskets for Storage, Seagrass Storage Baskets, 2-Pack",
    "hook": "Two tall seagrass baskets for storage, deep enough for the bags and boxes that never found a shelf home.",
    "slug": "storageworks-seagrass-storage-baskets-2-pack",
    "price": 44.99,
    "rating": 4.7,
    "review_count": 710,
    "image_url": "https://m.media-amazon.com/images/I/81Ch3qzAPmL.jpg",
    "listed": "StorageWorks Wicker Baskets for Storage, Seagrass, tall 2-pack"
  },
  {
    "pick": 6,
    "asin": "B07SR3WVRD",
    "room": "pantry",
    "destination": "pantry",
    "held": false,
    "name": "StorageWorks Seagrass Pantry Baskets, Natural, 2-Pack",
    "full_name": "StorageWorks Seagrass Storage Baskets, Pantry Baskets, Natural, 2-Pack",
    "hook": "A natural pair of seagrass pantry baskets with handles, so the whole row pulls forward in one go.",
    "slug": "storageworks-seagrass-pantry-baskets-natural-2-pack",
    "price": 36.99,
    "rating": 4.8,
    "review_count": 1319,
    "image_url": "https://m.media-amazon.com/images/I/9114tkYuJgL.jpg",
    "listed": "StorageWorks Seagrass Storage Baskets, Pantry"
  },
  {
    "pick": 7,
    "asin": "B0GVSSF4X6",
    "room": "living-room",
    "destination": "living-room",
    "held": false,
    "name": "Teddy Fleece Round Storage Ottoman, Camel",
    "full_name": "Teddy Fleece Round Storage Ottoman, No Assembly Hidden Storage Vanity Stool, Coffee Table with Tray, for Living Room/Bedroom/Dorm/Entryway, 17.5''W x 17.5''D x 18.5''H (Camel)",
    "hook": "A camel teddy fleece ottoman with hidden storage and a tray top, no assembly and a seat that doubles as a table.",
    "slug": "teddy-fleece-round-storage-ottoman-camel",
    "price": 89.99,
    "rating": 4.7,
    "review_count": 54,
    "image_url": "https://m.media-amazon.com/images/I/819UgEVorhL.jpg",
    "listed": "FervorFurn Teddy Fleece Round Storage Ottoman"
  },
  {
    "pick": 8,
    "asin": "B0GPNQ75QH",
    "room": "bedroom",
    "destination": "bedroom",
    "held": false,
    "name": "SONGMICS Round Storage Ottoman, Teddy Fleece",
    "full_name": "SONGMICS Round Ottoman with Storage, Vanity Stool, Teddy Fleece",
    "hook": "A round teddy fleece ottoman with a lift off lid, a vanity stool that hides the clutter inside.",
    "slug": "songmics-round-storage-ottoman-teddy-fleece",
    "price": 59.49,
    "rating": 4.7,
    "review_count": 86,
    "image_url": "https://m.media-amazon.com/images/I/71dBAbdaMCL.jpg",
    "listed": "SONGMICS Round Ottoman with Storage, Vanity Stool"
  },
  {
    "pick": 9,
    "asin": "B0C9PZW52B",
    "room": "patio",
    "destination": "patio",
    "held": false,
    "name": "SERWALL Outdoor Adirondack Chairs with Cup Holders, Brown",
    "full_name": "SERWALL Outdoor Adirondack Chairs with 2 Cup Holders,Foldable,Brown",
    "hook": "Foldable brown Adirondack chairs with two cup holders built in, made for long afternoons on the patio.",
    "slug": "serwall-outdoor-adirondack-chairs-with-cup-holders-brown",
    "price": 99.99,
    "rating": 4.5,
    "review_count": 1301,
    "image_url": "https://m.media-amazon.com/images/I/71Qz38af7KL.jpg",
    "listed": "SERWALL Outdoor Adirondack Chairs with 2 Cup Holders"
  },
  {
    "pick": 11,
    "asin": "B0CXX9568F",
    "room": "bedroom",
    "destination": "bedroom",
    "held": false,
    "name": "JUSPURBET Chenille Lumbar Pillow Covers, 16 x 24, Beige, Set of 2",
    "full_name": "JUSPURBET 16x24 Chenille Lumbar Throw Pillow Covers Set of 2,Beige",
    "hook": "Two beige chenille lumbar covers at 16 by 24 inches, a soft texture that breaks up a row of white shams.",
    "slug": "juspurbet-chenille-lumbar-pillow-covers-16-x-24-beige-set-of-2",
    "price": 17.99,
    "rating": 4.8,
    "review_count": 981,
    "image_url": "https://m.media-amazon.com/images/I/81cStNrnceL.jpg",
    "listed": "JUSPURBET 16x24 Chenille Lumbar Throw Pillow Covers"
  },
  {
    "pick": 12,
    "asin": "B0GGZMMKYJ",
    "room": "living-room",
    "destination": "living-room",
    "held": true,
    "name": "Grey Curved Line Abstract Canvas Wall Art, 29 x 58",
    "full_name": "Grey Curved Line Abstract Canvas Wall Art Living Room 29x58 Inch",
    "hook": "A wide canvas print of soft grey curves at 29 by 58 inches, a quiet sweep of colour over a long sofa.",
    "slug": "grey-curved-line-abstract-canvas-wall-art-29-x-58",
    "price": 159.99,
    "rating": 4.0,
    "review_count": 60,
    "image_url": "https://m.media-amazon.com/images/I/81kCQyDTDeL.jpg",
    "listed": "Hue7Art Grey Curved Line Abstract Canvas Wall Art"
  },
  {
    "pick": 13,
    "asin": "B0FRN77BN3",
    "room": "living-room",
    "destination": "living-room",
    "held": true,
    "name": "Large Framed Abstract Wall Art, 56.7 x 28.3",
    "full_name": "Large Framed Modern Abstract Horizontal Wall Art for Living Room, 56.7x28.3",
    "hook": "A wide framed abstract in soft neutral tones, 56.7 inches across for the wall above a sofa.",
    "slug": "large-framed-abstract-wall-art-56-7-x-28-3",
    "price": 139.99,
    "rating": 4.2,
    "review_count": 117,
    "image_url": "https://m.media-amazon.com/images/I/81H1m5ZP+wL.jpg",
    "listed": "mxart Large Framed Modern Abstract Horizontal Wall Art"
  },
  {
    "pick": 14,
    "asin": "B0D448GQDW",
    "room": "bedroom",
    "destination": "bedroom",
    "held": false,
    "name": "Arched Full Length Mirror, Solid Wood Frame",
    "full_name": "Arched Full Length Mirror with Solid Wood Frame",
    "hook": "A full length mirror with an arched top and a solid wood frame, 71 by 32 inches, leaning in a corner.",
    "slug": "arched-full-length-mirror-solid-wood-frame",
    "price": 239.99,
    "rating": 4.6,
    "review_count": 547,
    "image_url": "https://m.media-amazon.com/images/I/71m9hdVEIeL.jpg",
    "listed": "ZHUNFA Arched Full Length Mirror with Solid Wood Frame"
  },
  {
    "pick": 16,
    "asin": "B0BN1K9J56",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "GSOU SNOW One Piece Ski Suit",
    "full_name": "GSOU SNOW Ski Suit Womens Slim Snowsuit One Piece Jumpsuit Ski Jackets",
    "hook": "A one piece ski suit with a slim fit, one zip and you are dressed for a full day on the hill.",
    "slug": "gsou-snow-one-piece-ski-suit",
    "price": 279.99,
    "rating": 4.3,
    "review_count": 157,
    "image_url": "https://m.media-amazon.com/images/I/51l298CJovL.jpg",
    "listed": "GSOU SNOW Women Ski Suit, One Piece Jumpsuit"
  },
  {
    "pick": 17,
    "asin": "B0FNS7VGGB",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Hunter Maribels Snow Boot",
    "full_name": "Hunter womens Maribels",
    "hook": "Hunter's Maribels snow boot, the winter pair for cold mornings and the slushy walk to the car.",
    "slug": "hunter-maribels-snow-boot",
    "price": 179.99,
    "rating": 4.6,
    "review_count": 87,
    "image_url": "https://m.media-amazon.com/images/I/71KnEwi0pWL.jpg",
    "listed": "Hunter womens Maribels Snow Boot"
  },
  {
    "pick": 18,
    "asin": "B0D8BM2QGD",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Hunter Original Chelsea Boot",
    "full_name": "Hunter Women's Original Chelsea Boot",
    "hook": "Hunter's Original Chelsea boot, the short pull on pair that handles a wet school run and still looks tidy.",
    "slug": "hunter-original-chelsea-boot",
    "price": 149.99,
    "rating": 4.5,
    "review_count": 1681,
    "image_url": "https://m.media-amazon.com/images/I/61SO414h3qL.jpg",
    "listed": "Hunter Women's Original Chelsea Boot"
  },
  {
    "pick": 19,
    "asin": "B0D3NGHM2J",
    "room": "loungewear",
    "destination": "apparel",
    "held": true,
    "name": "Hunter Eloise Boot",
    "full_name": "Hunter Women's Eloise",
    "hook": "Hunter's Eloise boot, a tall winter pair with a slim shape that goes with jeans and a long coat.",
    "slug": "hunter-eloise-boot",
    "price": 194.99,
    "rating": 3.6,
    "review_count": 59,
    "image_url": "https://m.media-amazon.com/images/I/61FOKKxbElL.jpg",
    "listed": "Hunter Women's Eloise Boot"
  },
  {
    "pick": 20,
    "asin": "B0DPRZJ4LV",
    "room": "loungewear",
    "destination": "apparel",
    "held": true,
    "name": "UGG Moxy Chelsea Boot",
    "full_name": "UGG Women's Moxy Chelsea",
    "hook": "The UGG Moxy Chelsea, a pull on ankle boot with a chunky sole for cold mornings and long days out.",
    "slug": "ugg-moxy-chelsea-boot",
    "price": 115.09,
    "rating": 4.0,
    "review_count": 257,
    "image_url": "https://m.media-amazon.com/images/I/61UcZLxSE8L.jpg",
    "listed": "UGG Women's Moxy Chelsea Boot"
  },
  {
    "pick": 21,
    "asin": "B0DPJGSWPJ",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "UGG Tazz II Slipper",
    "full_name": "UGG Women's Tazz II",
    "hook": "The UGG Tazz II, the platform slipper that goes from the school run to the sofa without a second thought.",
    "slug": "ugg-tazz-ii-slipper",
    "price": 149.95,
    "rating": 4.7,
    "review_count": 1925,
    "image_url": "https://m.media-amazon.com/images/I/618zyfYHK0L.jpg",
    "listed": "UGG Women's Tazz II"
  },
  {
    "pick": 22,
    "asin": "B0BCQXDZCR",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "UGG Classic Ultra Mini Platform Boot",
    "full_name": "UGG Women's Classic Ultra Mini Platform Boot",
    "hook": "The UGG Classic Ultra Mini on a platform sole, the short boot that pairs with everything in a winter wardrobe.",
    "slug": "ugg-classic-ultra-mini-platform-boot",
    "price": 119.99,
    "rating": 4.5,
    "review_count": 2886,
    "image_url": "https://m.media-amazon.com/images/I/61StJRKrtcL.jpg",
    "listed": "UGG Women's Classic Ultra Mini Platform Boot"
  },
  {
    "pick": 23,
    "asin": "B0GKHGMKQV",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Lacoste Fleece Loungewear Sweatshirt",
    "full_name": "Lacoste Women's Logo Fleece Loungewear Sweatshirt",
    "hook": "A fleece loungewear sweatshirt with the small Lacoste crocodile, the soft layer for a slow morning at home.",
    "slug": "lacoste-fleece-loungewear-sweatshirt",
    "price": 86.93,
    "rating": 4.4,
    "review_count": 10,
    "image_url": "https://m.media-amazon.com/images/I/71mlVIgZzbL.jpg",
    "listed": "Lacoste Women's Logo Fleece Loungewear Sweatshirt"
  },
  {
    "pick": 24,
    "asin": "B0BF47RKPM",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Artfish Square Neck Ribbed Long Sleeve Top",
    "full_name": "Artfish Women's Square Neck Long Sleeve Ribbed Slim Fitted Casual Basic Crop Top",
    "hook": "A square neck ribbed long sleeve top, the basic that sits neatly under a cardigan or works on its own.",
    "slug": "artfish-square-neck-ribbed-long-sleeve-top",
    "price": 19.99,
    "rating": 4.4,
    "review_count": 4088,
    "image_url": "https://m.media-amazon.com/images/I/617ZhjSC1vL.jpg",
    "listed": "Artfish Women's Square Neck Long Sleeve Ribbed Slim Fit Top"
  },
  {
    "pick": 25,
    "asin": "B0H82VRFBN",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Popclub Ribbed Long Sleeve Layering Tops, 3 Pack",
    "full_name": "Popclub 3 Packs Womens Long Sleeve Shirts Ribbed Layering Tops Basic Tee",
    "hook": "Three ribbed long sleeve layering tops in one pack, the base layer for every cardigan in the wardrobe.",
    "slug": "popclub-ribbed-long-sleeve-layering-tops-3-pack",
    "price": 24.99,
    "rating": 4.5,
    "review_count": 113,
    "image_url": "https://m.media-amazon.com/images/I/81FTXk2qS0L.jpg",
    "listed": "Popclub 3 Packs Womens Long Sleeve Shirts, Ribbed Layering"
  },
  {
    "pick": 26,
    "asin": "B0F8HXM4HF",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Trendy Queen Cropped Cardigan",
    "full_name": "Trendy Queen Cropped Cardigan Sweaters for Women",
    "hook": "A cropped cardigan that sits at the waist, an easy layer over a ribbed top and wide leg jeans.",
    "slug": "trendy-queen-cropped-cardigan",
    "price": 24.99,
    "rating": 4.3,
    "review_count": 2678,
    "image_url": "https://m.media-amazon.com/images/I/71n5A6AJ6iL.jpg",
    "listed": "Trendy Queen Cropped Cardigan Sweaters for Women"
  },
  {
    "pick": 27,
    "asin": "B0GZ48K8D3",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Trendy Queen Oversized Henley Sweatshirt",
    "full_name": "Trendy Queen Womens Oversized Sweatshirts with Snap Button Henley Collar",
    "hook": "An oversized sweatshirt with a snap button henley collar, the throw on layer for a cold morning.",
    "slug": "trendy-queen-oversized-henley-sweatshirt",
    "price": 19.99,
    "rating": 4.6,
    "review_count": 811,
    "image_url": "https://m.media-amazon.com/images/I/81g9OUp7uLL.jpg",
    "listed": "Trendy Queen Womens Oversized Sweatshirts"
  },
  {
    "pick": 28,
    "asin": "B0FQB99DZB",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Trendy Queen Oversized Cable Knit Sweater",
    "full_name": "Trendy Queen Womens Oversized Cable Knit Sweaters 2026 Fall Fashion Outfits",
    "hook": "An oversized cable knit sweater, the chunky pullover that makes a plain pair of jeans look planned.",
    "slug": "trendy-queen-oversized-cable-knit-sweater",
    "price": 39.99,
    "rating": 4.3,
    "review_count": 157,
    "image_url": "https://m.media-amazon.com/images/I/81iIk9Z3lkL.jpg",
    "listed": "Trendy Queen Women's Oversized Cable Knit Sweater"
  },
  {
    "pick": 29,
    "asin": "B0HFJJT5K5",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "ANRABESS Cropped Lightweight Sweater",
    "full_name": "ANRABESS Sweaters for Women Cropped Fall Loose Lightweight Pullover",
    "hook": "A cropped lightweight sweater, the loose pullover that layers over a tee without any bulk.",
    "slug": "anrabess-cropped-lightweight-sweater",
    "price": 39.99,
    "rating": 4.5,
    "review_count": 135,
    "image_url": "https://m.media-amazon.com/images/I/81Yzfv7mJBL.jpg",
    "listed": "ANRABESS Sweaters for Women, Cropped Fall Loose"
  },
  {
    "pick": 30,
    "asin": "B0D9V9RYBM",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "PRETTYGARDEN Oversized Open Front Cardigan",
    "full_name": "PRETTYGARDEN Womens Open Front Oversized Cardigan Sweaters",
    "hook": "An oversized open front cardigan, the long layer that goes over leggings and a tee on the school run.",
    "slug": "prettygarden-oversized-open-front-cardigan",
    "price": 40.99,
    "rating": 4.4,
    "review_count": 3344,
    "image_url": "https://m.media-amazon.com/images/I/81jWyFr+feL.jpg",
    "listed": "PRETTYGARDEN Womens Open Front Oversized Cardigan"
  },
  {
    "pick": 31,
    "asin": "B0FBFDCHY1",
    "room": "loungewear",
    "destination": "apparel",
    "held": true,
    "name": "PRETTYGARDEN Wide Leg Tailored Dress Pants",
    "full_name": "PRETTYGARDEN Women's Tailored Wide Leg Work Dress Pants",
    "hook": "Wide leg dress pants with a tailored waist, the work pair that reads polished and moves like a trouser.",
    "slug": "prettygarden-wide-leg-tailored-dress-pants",
    "price": 39.99,
    "rating": 4.1,
    "review_count": 3418,
    "image_url": "https://m.media-amazon.com/images/I/61-tmSOVLxL.jpg",
    "listed": "PRETTYGARDEN Womens Wide Leg Dress Pants, Flowy"
  },
  {
    "pick": 32,
    "asin": "B0F9FHCWK6",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "PRETTYGARDEN 2 Piece Lounge Set",
    "full_name": "PRETTYGARDEN 2 Piece Lounge Sets for Women Matching Sweatsuits",
    "hook": "A two piece lounge set with a matching top and bottoms, the easiest answer to a slow weekend.",
    "slug": "prettygarden-2-piece-lounge-set",
    "price": 49.99,
    "rating": 4.3,
    "review_count": 1775,
    "image_url": "https://m.media-amazon.com/images/I/61wfL8ECLAL.jpg",
    "listed": "PRETTYGARDEN 2 Piece Lounge Sets for Women"
  },
  {
    "pick": 33,
    "asin": "B0FFB1R11X",
    "room": "loungewear",
    "destination": "apparel",
    "held": true,
    "name": "Tankaneo Striped 2 Piece Matching Set",
    "full_name": "Tankaneo Womens 2 Piece Outfits Striped Set Matching Sets Women Clothing",
    "hook": "A striped two piece matching set, a knit look that reads put together with zero effort.",
    "slug": "tankaneo-striped-2-piece-matching-set",
    "price": 44.98,
    "rating": 3.8,
    "review_count": 411,
    "image_url": "https://m.media-amazon.com/images/I/71MvV9GwvML.jpg",
    "listed": "Tankaneo Womens 2 Piece Outfits, Striped Set Matching"
  },
  {
    "pick": 34,
    "asin": "B0GCFGJBGV",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Momtecanuo Mock Neck Sleeveless Sweater",
    "full_name": "Women's Sweater Vest Mock Neck Front Split Pullover Top Fall Outfits",
    "hook": "A sleeveless mock neck sweater with a front split, the knit layer that works over a shirt and on its own.",
    "slug": "momtecanuo-mock-neck-sleeveless-sweater",
    "price": 29.49,
    "rating": 4.5,
    "review_count": 105,
    "image_url": "https://m.media-amazon.com/images/I/71mxNhvuaeL.jpg",
    "listed": "Momtecanuo Women's Sweater Vest, Mock Neck Front Split Pullover Top"
  },
  {
    "pick": 35,
    "asin": "B0CMHT3MB3",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Langwyqu Turtleneck Sleeveless Knit Sweater",
    "full_name": "Langwyqu Womens Turtleneck Sweater Vests Sleeveless Knit Halter Tank Tops Sexy Loose Cami Shirts",
    "hook": "A sleeveless turtleneck knit sweater, a loose layer that goes over a long sleeve tee or on its own.",
    "slug": "langwyqu-turtleneck-sleeveless-knit-sweater",
    "price": 34.99,
    "rating": 4.4,
    "review_count": 168,
    "image_url": "https://m.media-amazon.com/images/I/718qLH0XEjL.jpg",
    "listed": "Langwyqu Womens Turtleneck Sweater Vest, Sleeveless Knit"
  },
  {
    "pick": 36,
    "asin": "B0HGQ39GV9",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "JIZ Fleece Lined Translucent Tights",
    "full_name": "JIZ Translucent Fleece Lined Tights Women, Thermal Tights for Women, Pantyhose Leggings, Warm Sheer Tights for Women Winter",
    "hook": "Fleece lined tights that read like sheer black tights, the warm pair under a skirt in January.",
    "slug": "jiz-fleece-lined-translucent-tights",
    "price": 16.98,
    "rating": 4.6,
    "review_count": 1164,
    "image_url": "https://m.media-amazon.com/images/I/61t3-HHnkpL.jpg",
    "listed": "JIZ Translucent Fleece Lined Tights Women, Thermal"
  },
  {
    "pick": 37,
    "asin": "B0DPR7JP48",
    "room": "loungewear",
    "destination": "apparel",
    "held": false,
    "name": "Lacoste Crocodile Chain Bracelet",
    "full_name": "Lacoste Crocodile Chain Bracelet for Men and Women - Stainless Steel Jewelry, Adjustable Design - Iconic Style, Striking Collection - Gift for Him or Her",
    "hook": "A stainless steel chain bracelet with the Lacoste crocodile, a clean piece for every day and for gifting.",
    "slug": "lacoste-crocodile-chain-bracelet",
    "price": 95.0,
    "rating": 4.4,
    "review_count": 31,
    "image_url": "https://m.media-amazon.com/images/I/61McCcc-tYL.jpg",
    "listed": "Lacoste Crocodile Chain Bracelet for Men and Women"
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
    check(ROOMS.includes(r.room), `${r.asin} has room ${r.room}`);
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
    batch: BATCH,
    read_date: READ_DATE,
    inserted: [],
  };
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");

  for (const r of ROWS) {
    const isApp = r.destination === "apparel";
    const [w, h] = await imageSize(r.image_url);
    const url = "https://www.amazon.com/dp/" + r.asin + TAG;
    const ptype = isApp ? "apparel" : "decor";
    const coll = isApp ? null : r.room;
    const score = isApp ? 0 : 9;
    const iw = isApp ? null : w;
    const ih = isApp ? null : h;
    const rows = await sql`
      INSERT INTO products (
        name, full_name, room, collection, product_type, price, rating, review_count,
        amazon_url, image_url, image_alt, image_width, image_height,
        editor_note, display_title, card_hook, seo_slug,
        price_checked_at, availability, price_currency, quality_score,
        is_active, import_batch, data_version
      ) VALUES (
        ${r.name}, ${r.full_name}, ${r.room}, ${coll}, ${ptype}, ${r.price},
        ${r.rating}, ${r.review_count}, ${url},
        ${r.image_url}, ${r.name},
        ${iw}, ${ih}, ${r.hook}, ${r.name}, ${r.hook}, ${r.slug},
        ${READ_DATE}, ${"in_stock"}, ${"USD"}, ${score}, ${!r.held}, ${BATCH}, ${1}
      ) RETURNING id
    `;
    backup.inserted.push({ asin: r.asin, id: rows[0].id, slug: r.slug, room: r.room, destination: r.destination, held: r.held, w, h });
    writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
    console.log("row", rows[0].id, r.asin, r.room, r.held ? "PARKED" : "active", `/product/${r.slug}`, `${w}x${h}`);
  }

  const counts = await sql`
    SELECT room, is_active, count(*)::int AS n FROM products WHERE import_batch = ${BATCH}
      GROUP BY room, is_active ORDER BY room, is_active`;
  console.log("read-back by room:", JSON.stringify(counts));
  const total = await sql`SELECT count(*)::int AS n FROM products WHERE is_active`;
  console.log(`read-back: ${total[0].n} active products.`);
  const pages = await sql`
    SELECT 'room:' || room AS page, count(*)::int AS n FROM products
      WHERE is_active AND room IN ('kitchen','bathroom','pantry','living-room','bedroom','patio')
      GROUP BY room
    UNION ALL
    SELECT 'apparel', count(*)::int FROM products WHERE is_active AND product_type = 'apparel'`;
  console.log("page counts:", JSON.stringify(pages));
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
