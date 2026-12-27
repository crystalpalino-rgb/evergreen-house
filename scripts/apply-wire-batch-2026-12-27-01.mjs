/**
 * Wire wiring batch 2026-12-27-01 (Crystal's approved batch 1 of 5):
 * 47 picks that pass the 4.3 star bar load as products rows, 6 below-bar picks
 * park inactive, and the 19 cozy pieces join the Cozy Bedroom edit.
 *
 * Brief: /home/team/shared/content/wiring-batch-2026-12-27-01-cozy-bedroom.md
 * Verified manifest (live reads 2026-12-27):
 *   /home/team/shared/curation/wiring-batch-2026-12-27-01-verified.json
 *
 * - All 47 passing picks sit on /room/bedroom except pick 55 (dining-room,
 *   Faibra ceiling light) and pick 56 (office, TOV Alyssa chair).
 * - 19 of them (the cozy subset) also join /collections/cozy-bedroom-edit.
 * - The 6 below 4.3 picks are parked (is_active = false), named in the report.
 * - Pick 38 (B0DMMX9SY2, mopio Blake) is already products row 503, parked in
 *   dining-room at an old 3.1 read. It is reactivated at the 2026-12-27 live
 *   read and moved to bedroom rather than inserted twice.
 *
 * Images: the manifest image column carried a repeated placeholder for most
 * rows, so each image here was re-read from the product page HTML and every
 * URL downloaded and checked (200, image/*, 5 KB or more) before writing.
 *
 * Usage:
 *   bun scripts/apply-wire-batch-2026-12-27-01.mjs --dry-run
 *   bun scripts/apply-wire-batch-2026-12-27-01.mjs --apply
 *   bun scripts/apply-wire-batch-2026-12-27-01.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/work/wire27/backup-wire-batch-2026-12-27-01.json";
const READ_DATE = "2026-12-27";
const BATCH = "wire-batch-2026-12-27-01";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;
const EDIT_SLUG = "cozy-bedroom-edit";
const REACTIVATE_ASIN = "B0DMMX9SY2";
const REACTIVATE_ID = 503;

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const ROWS = [
  {
    "pick": 1,
    "asin": "B0B9348R61",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Amelie Home Striped Faux Fur Throw Blanket, Beige, 55 x 70 Inches",
    "full_name": "Amélie Home Soft Striped Faux Fur Throw Blanket for Couch, Beige, 55\"x70\"",
    "hook": "A striped faux fur throw in beige that turns the end of the bed into the softest spot in the house.",
    "slug": "amelie-home-striped-faux-fur-throw-blanket-beige-55-x-70-inches",
    "price": 39.99,
    "rating": 4.8,
    "review_count": 1138,
    "image_url": "https://m.media-amazon.com/images/I/712htwuOGvL._AC_SL1500_.jpg",
    "listed": "Amelie Home faux fur throw"
  },
  {
    "pick": 2,
    "asin": "B075F394ZS",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "LA JOLIE MUSE Santal Scented Candle, 19 oz Natural Soy",
    "full_name": "LA JOLIE MUSE Santal Himalayen Scented Candles For Home, 19 oz Natural Soy",
    "hook": "A 19 ounce soy candle in a warm santal scent that makes the bedroom smell finished, not perfumed.",
    "slug": "la-jolie-muse-santal-scented-candle-19-oz-natural-soy",
    "price": 36.0,
    "rating": 4.3,
    "review_count": 3047,
    "image_url": "https://m.media-amazon.com/images/I/71EuKMTdk8L._AC_SL1500_.jpg",
    "listed": "LA JOLIE MUSE Santal candle"
  },
  {
    "pick": 3,
    "asin": "B09KSYFFX5",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Salt & Stone Scented Candle, Black Rose & Oud, 8.5 oz",
    "full_name": "Salt & Stone Coconut & Soy Blend Scented Candle, Black Rose & Oud",
    "hook": "Coconut and soy wax with black rose and oud, a scent deep enough for the bedside table.",
    "slug": "salt-stone-scented-candle-black-rose-oud-8-5-oz",
    "price": 49.0,
    "rating": 4.4,
    "review_count": 159,
    "image_url": "https://m.media-amazon.com/images/I/61pqfdl0-+L._AC_SL1500_.jpg",
    "listed": "Salt & Stone candle"
  },
  {
    "pick": 4,
    "asin": "B0CLYB68DC",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "EverGrace Striped Velvet Quilt Set, King, Beige Taupe",
    "full_name": "EverGrace Stripe Channel Luxury Velvet Quilt Set King Size, Beige Taupe",
    "hook": "A channel stitched velvet quilt in beige taupe that puts weight and warmth on the bed in one layer.",
    "slug": "evergrace-striped-velvet-quilt-set-king-beige-taupe",
    "price": 76.49,
    "rating": 4.7,
    "review_count": 2013,
    "image_url": "https://m.media-amazon.com/images/I/81o+vZhZc6L._AC_SL1500_.jpg",
    "listed": "EverGrace velvet quilt set King"
  },
  {
    "pick": 5,
    "asin": "B0DSG7PSD1",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "MooMee Striped Washed Cotton Duvet Cover Set, Queen",
    "full_name": "MooMee Striped Duvet Cover Set 100% Washed Cotton Linen Like Queen Relaxed Lived-in Texture. Soft, Breathable & Long-lasting Comfort. Lightweight. Hidden Zipper with 8 Interior Corner Ties",
    "hook": "Washed cotton in a relaxed stripe, the cover that makes a bed look lived in rather than staged.",
    "slug": "moomee-striped-washed-cotton-duvet-cover-set-queen",
    "price": 63.74,
    "rating": 4.5,
    "review_count": 2138,
    "image_url": "https://m.media-amazon.com/images/I/91MqKBoHPKL._AC_SL1500_.jpg",
    "listed": "MooMee striped duvet cover set"
  },
  {
    "pick": 6,
    "asin": "B0DRTB6N5B",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Velvet Jacquard Throw Pillow Cover, Black Camel, 18 x 18 Inches",
    "full_name": "Velvet Cutting Jacquard Throw Pillow Covers Black Camel 18\" x 18\" Set of 1 Soft High-Precision Leopard Pattern Single-Sided with Zipper Throw Pillow Covers for Sofa Living Room Couch Bed Home Decor 4.",
    "hook": "A single velvet cover in black and camel, cut in a jacquard pattern that catches the lamp light.",
    "slug": "velvet-jacquard-throw-pillow-cover-black-camel-18-x-18-inches",
    "price": 16.99,
    "rating": 4.5,
    "review_count": 133,
    "image_url": "https://m.media-amazon.com/images/I/91wpZxdgfSL._AC_SL1500_.jpg",
    "listed": "Hvatixos velvet pillow covers Black Camel"
  },
  {
    "pick": 7,
    "asin": "B0CGM9XBSB",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Sherry Kline Velvet Bolster Pillows, Taupe, Set of 2",
    "full_name": "Sherry Kline Velvet Neck Bolster Pillows, Set of 2, Plush Cylinder Decorative Round Accent Throw Pillows for Sofa, Couch, Bed & Chair, Taupe, 6 x 18 Inches",
    "hook": "Two taupe velvet bolsters long enough to fill the gap in front of the pillows, or to rest against.",
    "slug": "sherry-kline-velvet-bolster-pillows-taupe-set-of-2",
    "price": 71.99,
    "rating": 4.6,
    "review_count": 84,
    "image_url": "https://m.media-amazon.com/images/I/51Dy2kzVFTL._AC_SL1500_.jpg",
    "listed": "Sherry Kline velvet bolster pillows set of 2"
  },
  {
    "pick": 8,
    "asin": "B0FNMP8NHL",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "FUTEI Faux Wool Throw Pillow Covers, Olive Green, 18 x 18, Set of 2",
    "full_name": "FUTEI Pack of 2 Faux Wool Throw Pillow Covers 18x18 Inch, Olive Green",
    "hook": "Faux wool covers in a muted olive that adds a soft texture to a white or cream bed.",
    "slug": "futei-faux-wool-throw-pillow-covers-olive-green-18-x-18-set-of-2",
    "price": 33.99,
    "rating": 4.3,
    "review_count": 166,
    "image_url": "https://m.media-amazon.com/images/I/813MPbjUlNL._AC_SL1500_.jpg",
    "listed": "FUTEI faux wool pillow covers green"
  },
  {
    "pick": 9,
    "asin": "B09VTNCFKL",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Sweet Water Decor Salt & Sea Reed Diffuser Set",
    "full_name": "Sweet Water Decor Salt & Sea Reed Diffuser Set - Sea Salt Citrus & Musk Amber Scent Diffuser - Reed Diffusers for Home with Long Lasting Fragrance - Non-Toxic Oil Reed Diffuser - Made in the USA",
    "hook": "A reed diffuser that keeps a sea salt and musk scent in the room without a flame.",
    "slug": "sweet-water-decor-salt-sea-reed-diffuser-set",
    "price": 29.99,
    "rating": 4.4,
    "review_count": 610,
    "image_url": "https://m.media-amazon.com/images/I/61k+lWIxGgL._AC_SL1500_.jpg",
    "listed": "Sweet Water Decor reed diffuser"
  },
  {
    "pick": 10,
    "asin": "B0F6WD58BJ",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "PoKat Touch Bedside Lamps with USB, White Ceramic, Set of 2",
    "full_name": "PoKat Touch Bedside Table Lamps with 2 USB for Bedroom Living Room, 25'' Nightstand Lamps Set of 2, 3 Way dimmable with 2 Bulbs, Durable White Ceramic, Farmhouse & Modern Style for Side Table",
    "hook": "Two white ceramic lamps with a touch switch and a USB port, so the bedside gets light and a charge.",
    "slug": "pokat-touch-bedside-lamps-with-usb-white-ceramic-set-of-2",
    "price": 84.98,
    "rating": 4.6,
    "review_count": 370,
    "image_url": "https://m.media-amazon.com/images/I/81ssOvcVW8L._AC_SL1500_.jpg",
    "listed": "PoKat touch bedside lamps set"
  },
  {
    "pick": 11,
    "asin": "B0CTK6245V",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Wood Serving Tray with Handles, 16 Inches",
    "full_name": "Wood Serving Tray with Handles,Farmhouse Wooden Tray for Ottoman,Decorative Serving Trays Platter for Breakfast in Bed,Lunch,Dinner,Appetizers,Patio, Coffee Table, BBQ,Party,Lap &Couch(16 Inches) 4.6",
    "hook": "A wooden tray with handles that corrals a book, a candle and a cup on the ottoman or the bed.",
    "slug": "wood-serving-tray-with-handles-16-inches",
    "price": 21.99,
    "rating": 4.6,
    "review_count": 17,
    "image_url": "https://m.media-amazon.com/images/I/71Zlqm2LwzL._AC_SL1500_.jpg",
    "listed": "HOMGDN wood serving tray"
  },
  {
    "pick": 12,
    "asin": "B0DF3R2DV4",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Glass Match Cloche with Striker, White",
    "full_name": "Premium Glass Match Cloche - Matches in a Jar with Striker. Great for Candles, Fireplace. Or Use Bottle for Bath Salts, Accessories. Includes Striker and Safety Matches (White)",
    "hook": "A glass cloche of matches with a striker on the side, the matchbook you leave out on the nightstand.",
    "slug": "glass-match-cloche-with-striker-white",
    "price": 38.99,
    "rating": 4.8,
    "review_count": 68,
    "image_url": "https://m.media-amazon.com/images/I/51HL3O22ZYL._AC_SL1500_.jpg",
    "listed": "Milavera glass match cloche"
  },
  {
    "pick": 13,
    "asin": "B0GKQ18963",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Marble Match Holder with Striker",
    "full_name": "Luxury Natural Marble Match Holder with Striker, Decorative Matchbox Decor",
    "hook": "A marble match holder with its own striker, small enough to sit beside the candle it lights.",
    "slug": "marble-match-holder-with-striker",
    "price": 29.99,
    "rating": 4.8,
    "review_count": 33,
    "image_url": "https://m.media-amazon.com/images/I/61v16o6sTVL._AC_SL1500_.jpg",
    "listed": "Metolira marble match holder"
  },
  {
    "pick": 14,
    "asin": "B07QP9T3FW",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": false,
    "held": true,
    "name": "Napa Home & Garden Oudh Noir 6-Wick Candle, Black",
    "full_name": "Oudh Noir 6-Wick Candle Aluminum Tray Black",
    "hook": "A six wick candle in a black aluminum tray, made to scent a whole room from one match.",
    "slug": "napa-home-garden-oudh-noir-6-wick-candle-black",
    "price": 71.99,
    "rating": 4.0,
    "review_count": 35,
    "image_url": "https://m.media-amazon.com/images/I/417frjerqYL._AC_SL1500_.jpg",
    "listed": "Napa Home & Garden Oudh Noir 6-wick candle"
  },
  {
    "pick": 15,
    "asin": "B0F18HQS45",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Paddywax Cabana Hand Painted Scented Candle, Black",
    "full_name": "Paddywax Cabana Hand Painted Scented Candle, Black, Lava Stone",
    "hook": "A hand painted candle in a black vessel with a lava stone lid, made to be kept after it burns.",
    "slug": "paddywax-cabana-hand-painted-scented-candle-black",
    "price": 27.0,
    "rating": 5.0,
    "review_count": 1,
    "image_url": "https://m.media-amazon.com/images/I/61+pWh6N2DL._AC_SL1500_.jpg",
    "listed": "Paddywax Cabana candle"
  },
  {
    "pick": 16,
    "asin": "B07XPVHV4J",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Tinbolunce Memory Foam Roll Pillow, 18 Inches",
    "full_name": "Tinbolunce Memory Foam Roll Pillow for Knee/Leg/Neck - Full Moon Bolster/Round Cylinder Pillow for Sleeping on Side or Back - Removable Cooling Cover Length 18\" x 6\" Diameter (Saddle B",
    "hook": "A memory foam roll that supports knees, lower back or neck, the small pillow that saves a bad night.",
    "slug": "tinbolunce-memory-foam-roll-pillow-18-inches",
    "price": 24.39,
    "rating": 4.3,
    "review_count": 1100,
    "image_url": "https://m.media-amazon.com/images/I/51V-RFYKbJL._AC_SL1500_.jpg",
    "listed": "Tinbolunce memory foam roll pillow"
  },
  {
    "pick": 17,
    "asin": "B0FDXY4XS3",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Alice Lane Smoky Glass Bubble Candle Dish, Small",
    "full_name": "Alice Lane Home Collection Original Smoky Glass Small Bubble Candle Dish",
    "hook": "A smoky glass dish with a bubble texture, sized for a candle or a few rings on the dresser.",
    "slug": "alice-lane-smoky-glass-bubble-candle-dish-small",
    "price": 29.0,
    "rating": 4.8,
    "review_count": 760,
    "image_url": "https://m.media-amazon.com/images/I/61AjpwaUv+L._AC_SL1500_.jpg",
    "listed": "Alice Lane smoky glass small"
  },
  {
    "pick": 18,
    "asin": "B0D13BPV57",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Rustic Textured Ceramic Vase, White",
    "full_name": "Rustic Textured Ceramic Vase, Handcrafted White Pottery Vase for Home Decor",
    "hook": "A handcrafted white ceramic vase with a rough glaze that looks collected, not bought new.",
    "slug": "rustic-textured-ceramic-vase-white",
    "price": 42.5,
    "rating": 4.6,
    "review_count": 167,
    "image_url": "https://m.media-amazon.com/images/I/816SR4uWfAL._AC_SL1500_.jpg",
    "listed": "CozyWel rustic ceramic vase"
  },
  {
    "pick": 19,
    "asin": "B0GCNY58GZ",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": false,
    "held": true,
    "name": "Thiccywoov 8 Piece Peony Stems, Brownish",
    "full_name": "Thiccywoov 8pcs Peonies Artificial Flowers Faux Silk Stems, Brownish",
    "hook": "Eight faux silk peony stems in a brownish tone, for a vase that needs height without fuss.",
    "slug": "thiccywoov-8-piece-peony-stems-brownish",
    "price": 29.99,
    "rating": 4.1,
    "review_count": 282,
    "image_url": "https://m.media-amazon.com/images/I/81edOBEBIFL._AC_SL1500_.jpg",
    "listed": "Thiccywoov peonies 8pcs"
  },
  {
    "pick": 21,
    "asin": "B09F572BXV",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "OYIMUA Faux Fur Throw Pillow Covers, Beige, 20 x 20, Set of 2",
    "full_name": "OYIMUA Christmas Beige Faux Fur Throw Pillow Covers 20×20 Set of 2 Fluffy Farmhouse Decorative Pillow Cases,Fuzzy Soft Plush Cute Couch Pillows Living Room Bedroom Dorm Room Decor",
    "hook": "Two beige faux fur covers that add a soft neutral layer to the bed without another colour.",
    "slug": "oyimua-faux-fur-throw-pillow-covers-beige-20-x-20-set-of-2",
    "price": 21.99,
    "rating": 4.4,
    "review_count": 2475,
    "image_url": "https://m.media-amazon.com/images/I/813qnHABjWL._AC_SL1500_.jpg",
    "listed": "OYIMUA faux fur pillow covers beige"
  },
  {
    "pick": 22,
    "asin": "B0BD7KYWKR",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": true,
    "held": false,
    "name": "Honygebia Black Acrylic Book Stand",
    "full_name": "Honygebia Black Acrylic Book Stand, Cross Frame Open Display Holder",
    "hook": "A black acrylic stand that holds a book open on the dresser or the shelf, cross framed.",
    "slug": "honygebia-black-acrylic-book-stand",
    "price": 43.99,
    "rating": 4.6,
    "review_count": 410,
    "image_url": "https://m.media-amazon.com/images/I/71uwNHq4xzL._AC_SL1500_.jpg",
    "listed": "Honygebia acrylic book stand"
  },
  {
    "pick": 23,
    "asin": "B0D1KFKGVX",
    "room": "bedroom",
    "destination": "cozy",
    "cozy": false,
    "held": true,
    "name": "Powfloven Vintage Battery Operated Wall Sconces, Set of 2, Gold",
    "full_name": "Powfloven Vintage Battery Operated Wall Sconces Set of 2, Gold Cordless Bedside Wall Lamps with Remote, Wireless Gooseneck Indoor LED Lights Fixture for Bedroom Hallway",
    "hook": "Two gold cordless sconces with a remote, bedside light with no wiring and no outlet.",
    "slug": "powfloven-vintage-battery-operated-wall-sconces-set-of-2-gold",
    "price": 46.54,
    "rating": 4.1,
    "review_count": 245,
    "image_url": "https://m.media-amazon.com/images/I/61k5skkAC7L._AC_SL1500_.jpg",
    "listed": "Powfloven battery sconces set"
  },
  {
    "pick": 24,
    "asin": "B0F6CSDTFR",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "PHI VILLA Solid Wood King Bed Frame with Adjustable Headboard",
    "full_name": "PHI VILLA Solid Wood King Size Bed frame with Adjustable Headboard",
    "hook": "A solid wood king frame with an adjustable headboard, the anchor piece the rest of the room builds around.",
    "slug": "phi-villa-solid-wood-king-bed-frame-with-adjustable-headboard",
    "price": 339.99,
    "rating": 4.6,
    "review_count": 205,
    "image_url": "https://m.media-amazon.com/images/I/91tsD7nF-mL._AC_SL1500_.jpg",
    "listed": "PHI VILLA solid wood king frame"
  },
  {
    "pick": 25,
    "asin": "B0F6LQJ85Y",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Sophia & William Queen Bed Frame with Rattan Headboard",
    "full_name": "Sophia & William Queen Bed Frame with Headboard, Solid Wood Bedframe Queen Size Wooden Bed Frames with Adjustable Rattan Headboard, Platform Bed Frame, Vintage Wood Bed Frame No Box Spring",
    "hook": "A queen platform frame in warm wood with a rattan headboard, no box spring needed.",
    "slug": "sophia-william-queen-bed-frame-with-rattan-headboard",
    "price": 299.99,
    "rating": 4.4,
    "review_count": 83,
    "image_url": "https://m.media-amazon.com/images/I/81ZBpLpFteL._AC_SL1500_.jpg",
    "listed": "Sophia & William queen bed"
  },
  {
    "pick": 26,
    "asin": "B0F37ZY4QN",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": true,
    "name": "Moe's Home Collection Camilla Bed, Brown Fabric",
    "full_name": "Moe's Home Collection Camilla Bed Fabric Brown",
    "hook": "A low upholstered bed in brown fabric, a soft silhouette that takes the place of a wooden frame.",
    "slug": "moe-s-home-collection-camilla-bed-brown-fabric",
    "price": 2399.0,
    "rating": 3.0,
    "review_count": null,
    "image_url": "https://m.media-amazon.com/images/I/61E4-v6E02L._AC_SL1500_.jpg",
    "listed": "Moe's Home Camilla bed"
  },
  {
    "pick": 27,
    "asin": "B0F8R2TF5B",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "STO'SENSE Nightstand Set of 2 with Charging Station",
    "full_name": "STO'SENSE Nightstand Set of 2 w/Charging Station & 3 Drawers, Pre-Assembled, Vintage Side Table w/Antique-Finished Pulls, Rustic Wood Finish, Narrow End Table w/Turned Legs for Bedroom, Brown",
    "hook": "Two rustic nightstands with charging stations and three drawers each, pre-assembled and ready to set down.",
    "slug": "sto-sense-nightstand-set-of-2-with-charging-station",
    "price": 399.79,
    "rating": 4.6,
    "review_count": 448,
    "image_url": "https://m.media-amazon.com/images/I/815ga0HT9wL._AC_SL1500_.jpg",
    "listed": "STO'SENSE nightstands set of 2"
  },
  {
    "pick": 28,
    "asin": "B0GXYK4DHW",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Oransail Walnut Nightstand with Charging Station",
    "full_name": ".43\" Walnut Finish Nightstand with Charging Station Night Stand with Leg",
    "hook": "A walnut finish nightstand with a charging station built in, so the phone charges beside the bed, not on the floor.",
    "slug": "oransail-walnut-nightstand-with-charging-station",
    "price": 169.99,
    "rating": 4.4,
    "review_count": 66,
    "image_url": "https://m.media-amazon.com/images/I/71GUsZ4V6SL._AC_SL1500_.jpg",
    "listed": "Oransail walnut nightstand"
  },
  {
    "pick": 29,
    "asin": "B00649UP4W",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Regency Hill Montebello 60 Inch Brass Swing Arm Floor Lamp",
    "full_name": "Regency Hill Montebello 60\" Tall Traditional Brass Swing Arm Floor Lamp Adjustable Standing Antique Metal Column Golden Tan Bell Shade for Living Room Reading House Family Bedroom Home",
    "hook": "A tall brass swing arm floor lamp that leans over a reading chair and moves with it.",
    "slug": "regency-hill-montebello-60-inch-brass-swing-arm-floor-lamp",
    "price": 179.99,
    "rating": 4.5,
    "review_count": 357,
    "image_url": "https://m.media-amazon.com/images/I/513PykqzKPL._AC_SL1500_.jpg",
    "listed": "Regency Hill brass pharmacy floor lamp"
  },
  {
    "pick": 30,
    "asin": "B0BZSHSKJ7",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Brightech Olivia Arc Floor Lamp, Chrome",
    "full_name": "Brightech Olivia Floor Lamp - Chic Arc Lamp with Rounded Spolight Head and Marble Base for Living Room, Tall Standing Lamp with LED Light Bulb for Bedroom Reading, Boho Home Decor for Office - Chrome",
    "hook": "An arc floor lamp with a marble base and a spotlight head that arcs over the chair or the bed.",
    "slug": "brightech-olivia-arc-floor-lamp-chrome",
    "price": 199.99,
    "rating": 4.4,
    "review_count": 480,
    "image_url": "https://m.media-amazon.com/images/I/617+zpXsTDL._AC_SL1500_.jpg",
    "listed": "Brightech Olivia arc floor lamp"
  },
  {
    "pick": 31,
    "asin": "B0F3PX9LTW",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": true,
    "name": "JONATHAN Y Effie Ceramic Hobnail Table Lamp, Matte Cream, Set of 2",
    "full_name": "JONATHAN Y Effie 18.25\" Ceramic Hobnail Table Lamp, Matte Cream, Set of 2",
    "hook": "Two cream ceramic lamps with a hobnail texture, a matched pair for either side of the bed.",
    "slug": "jonathan-y-effie-ceramic-hobnail-table-lamp-matte-cream-set-of-2",
    "price": 183.99,
    "rating": 4.0,
    "review_count": 8,
    "image_url": "https://m.media-amazon.com/images/I/81Sp9omO+0L._AC_SL1500_.jpg",
    "listed": "JONATHAN Y Effie hobnail lamps"
  },
  {
    "pick": 32,
    "asin": "B0CL4M1D41",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "BOBOMOMO Farmhouse Black Table Lamp Set of 2 with USB",
    "full_name": "BOBOMOMO 27\" Farmhouse Black Table Lamp Set of 2 with USB A+C for Bedroom Living Room Vintage Rustic Traditional Nightstand Bedside Lamps Retro Side Table Lamps (Blubs not Included)",
    "hook": "Two black farmhouse lamps with USB ports for the nightstands, bulbs not included.",
    "slug": "bobomomo-farmhouse-black-table-lamp-set-of-2-with-usb",
    "price": 79.99,
    "rating": 4.5,
    "review_count": 1579,
    "image_url": "https://m.media-amazon.com/images/I/71w1qBMUJ1L._AC_SL1500_.jpg",
    "listed": "BOBOMOMO lamp set"
  },
  {
    "pick": 33,
    "asin": "B0FJ8GZGNK",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Set of 2 Boho Cordless LED Wall Sconces, Rattan Gold",
    "full_name": "Set of 2 Boho Wall Sconce Lamps, Wireless Cordless LED Wall Lights with Remote, Rechargeable 4500mAh Battery Operated Rattan Gold Light Fixtures for Bedroom, Living Room, Bathroom, or Bedside",
    "hook": "Two rattan and gold sconces that run on a rechargeable battery, no wiring and no electrician.",
    "slug": "set-of-2-boho-cordless-led-wall-sconces-rattan-gold",
    "price": 69.99,
    "rating": 4.6,
    "review_count": 40,
    "image_url": "https://m.media-amazon.com/images/I/615EYbEt9wL._AC_SL1500_.jpg",
    "listed": "HILUXIA boho cordless sconces set of 2"
  },
  {
    "pick": 35,
    "asin": "B09YGXL5VG",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Wellmet Capiz Shell Chandelier, Brushed Gold, 6-Light",
    "full_name": "Wellmet Capiz Shell Chandelier, Gold Coastal Chandelier Light Fixture 6-Light Shell Chandeliers for Dining Living Room Bedroom Foyer, Round Square Seashell, Brushed Gold Finish, W-23.62\"",
    "hook": "A capiz shell chandelier in brushed gold, the light fixture that makes a bedroom feel finished.",
    "slug": "wellmet-capiz-shell-chandelier-brushed-gold-6-light",
    "price": 249.99,
    "rating": 4.7,
    "review_count": 164,
    "image_url": "https://m.media-amazon.com/images/I/71WE+cpOU9L._AC_SL1500_.jpg",
    "listed": "Wellmet capiz chandelier"
  },
  {
    "pick": 36,
    "asin": "B0BX688XM4",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Dewfig Arched Full Length Floor Mirror, Gold, 71 x 30",
    "full_name": "Dewfig Arched Full Length Mirror, 71\"x30\" Large Floor Mirror, Gold",
    "hook": "A 71 inch arched mirror in a gold frame, leaning against the wall to open up a dark corner.",
    "slug": "dewfig-arched-full-length-floor-mirror-gold-71-x-30",
    "price": 125.99,
    "rating": 4.5,
    "review_count": 1034,
    "image_url": "https://m.media-amazon.com/images/I/71-ZDHsZfKL._AC_SL1500_.jpg",
    "listed": "Dewfig arched floor mirror"
  },
  {
    "pick": 37,
    "asin": "B0C7G62S68",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Honyee Wavy Full Length Mirror, Milk Tea, 63 x 24",
    "full_name": "Honyee Full Length Mirror, 63\" x 24\" Wall Mirror, Flannel Wrapped Wooden Frame Floor Mirror, Irregular Wavy Mirror Hanging or Leaning Against Wall for Cloakroom/Bedroom/Living Room, Mi",
    "hook": "A wavy framed mirror wrapped in flannel, for a wall or a lean, in a soft milk tea tone.",
    "slug": "honyee-wavy-full-length-mirror-milk-tea-63-x-24",
    "price": 109.99,
    "rating": 4.7,
    "review_count": 1108,
    "image_url": "https://m.media-amazon.com/images/I/81oGwEJBcmL._AC_SL1500_.jpg",
    "listed": "Honyee full length mirror"
  },
  {
    "pick": 38,
    "asin": "B0DMMX9SY2",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "mopio Blake Arched Storage Cabinet, White Oak",
    "full_name": "mopio Blake Storage Cabinet, Buffet, Display Case (White Oak, Arched) Pantry, Sideboard, Hutch, Modern Farmhouse, Living Room, Kitchen, Coffee Bar, Brass Handles, Panel, Modular",
    "hook": "A white oak cabinet with an arched top and brass handles, for storing the things a bedroom collects.",
    "slug": "mopio-blake-arched-storage-cabinet-white-oak",
    "price": 519.0,
    "rating": 4.8,
    "review_count": 25,
    "image_url": "https://m.media-amazon.com/images/I/61a3f+ONkFL._AC_SL1500_.jpg",
    "listed": "mopio Blake cabinet"
  },
  {
    "pick": 39,
    "asin": "B0DT4QK946",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Modway Nolan Arched Display Cabinet, Walnut, 71 Inch",
    "full_name": "Modway Nolan Modern Farmhouse 71 Inch Tall Arched Storage Display Cabinet in Walnut Hickory Wood Grain - 4-Tier Bookcase with Glass Doors and Shelves - Arch Accent Cabinet for Living Room",
    "hook": "A tall arched cabinet with glass doors and four shelves, for books, linen or a collected shelf.",
    "slug": "modway-nolan-arched-display-cabinet-walnut-71-inch",
    "price": 538.62,
    "rating": 4.3,
    "review_count": 231,
    "image_url": "https://m.media-amazon.com/images/I/81tj2NUD5gL._AC_SL1500_.jpg",
    "listed": "Modway Nolan arched bookcase"
  },
  {
    "pick": 40,
    "asin": "B0BTR68T98",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Nathan James Beacon Sideboard with Seagrass Doors",
    "full_name": "Nathan James Beacon Accent Buffet Sideboard Storage Cabinet TV Stand in Light Wood with Adjustable Interior Shelf and Seagrass Doors, for Hallway, Entryway or Dining Room, Light Brown, Set of 2 Option",
    "hook": "A light wood sideboard with seagrass doors, a long low piece that stores and displays in the same footprint.",
    "slug": "nathan-james-beacon-sideboard-with-seagrass-doors",
    "price": 543.99,
    "rating": 4.4,
    "review_count": 48,
    "image_url": "https://m.media-amazon.com/images/I/81vISUvDHgL._AC_SL1500_.jpg",
    "listed": "Nathan James Beacon sideboard"
  },
  {
    "pick": 41,
    "asin": "B0DWWTNSCF",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "BELLEZE Stacked Sideboard Cabinet, Caramel Brown, 65 Inch",
    "full_name": "BELLEZE Stacked 65\" Sideboard Buffet Cabinet - Caramel Brown Plinth Base,Adjustable Shelf,Arched Silhouette,Fluted Wood Door,Living Room Kitchen,Pair with Stacked Collection",
    "hook": "A caramel brown sideboard with a fluted door and an arched silhouette, warm wood without the bulk.",
    "slug": "belleze-stacked-sideboard-cabinet-caramel-brown-65-inch",
    "price": 279.99,
    "rating": 4.3,
    "review_count": 419,
    "image_url": "https://m.media-amazon.com/images/I/81LchBHneEL._AC_SL1500_.jpg",
    "listed": "BELLEZE 65in sideboard"
  },
  {
    "pick": 42,
    "asin": "B0DBHH898M",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Ya-Home Upholstered End of Bed Bench, Linen Beige, 47 Inch",
    "full_name": "Ya-Home Modern Bedroom Bench, 47 Inch Upholstered End of Bed Bench Padded Entryway Bench with Cylindrical Cushion/Natural Wood Legs, Wooden Ottoman Bench for Living Room, Hallway, Linen B",
    "hook": "A 47 inch upholstered bench for the end of the bed, with a round cushion and natural wood legs.",
    "slug": "ya-home-upholstered-end-of-bed-bench-linen-beige-47-inch",
    "price": 179.99,
    "rating": 4.6,
    "review_count": 45,
    "image_url": "https://m.media-amazon.com/images/I/71x1E2GakdL._AC_SL1500_.jpg",
    "listed": "Ya-Home bedroom bench"
  },
  {
    "pick": 43,
    "asin": "B0F39KFFVW",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Spatial Order Velvet Storage Ottoman, Loden Green, 18 Inch",
    "full_name": "Spatial Order 18\" Velvet Storage Ottoman with Lift-Off Lid - Loden Green Velvet",
    "hook": "An 18 inch velvet ottoman in loden green with a lift-off lid, a seat that hides the extra blanket.",
    "slug": "spatial-order-velvet-storage-ottoman-loden-green-18-inch",
    "price": 75.05,
    "rating": 5.0,
    "review_count": 6,
    "image_url": "https://m.media-amazon.com/images/I/717f5cj3X+L._AC_SL1500_.jpg",
    "listed": "Spatial Order velvet storage ottoman"
  },
  {
    "pick": 44,
    "asin": "B0FH64QJLH",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Aortzio Chenille Chaise Lounge, Wheat, 83 Inches",
    "full_name": "Aortzio 83.1\" Oversized Chaise Lounge, Chenille Upholstered End of Bed Bench with Arms, Sleeper Sofa Daybed with 2 Pillows for Bedroom, Living Room, Window Seat, Wheat.",
    "hook": "An oversized chenille chaise in wheat with two pillows, the reading spot at the foot of the bed.",
    "slug": "aortzio-chenille-chaise-lounge-wheat-83-inches",
    "price": 218.99,
    "rating": 4.3,
    "review_count": 10,
    "image_url": "https://m.media-amazon.com/images/I/81-p7s9PtSL._AC_SL1500_.jpg",
    "listed": "Aortzio chenille chaise"
  },
  {
    "pick": 45,
    "asin": "B0H2CQZBFJ",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Christopher Knight Home Carly Accent Chair, Dark Brown",
    "full_name": "Christopher Knight Home Carly Low Profile Accent Chair, Dark Brown Boucle Upholstered Barrel Chair, Comfy Reading Chair for Bedroom, Wooden Single Lounge Sofa",
    "hook": "A low barrel chair in dark brown boucle, sized for a bedroom corner and a stack of books.",
    "slug": "christopher-knight-home-carly-accent-chair-dark-brown",
    "price": 251.0,
    "rating": 4.7,
    "review_count": 47,
    "image_url": "https://m.media-amazon.com/images/I/810uvBwX-QL._AC_SL1500_.jpg",
    "listed": "Christopher Knight Carly accent chair"
  },
  {
    "pick": 46,
    "asin": "B0GNJ5G236",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Anwick Modern Accent Chair, Cream",
    "full_name": "Anwick Modern Accent Chair, 27.5\" Wide Seat Oversized Lounge Seating, Cream Fabric Comfy Reading Chair, Metal Chrome X-Leg Frame, 300 lbs Capacity, Living Room & Bedroom",
    "hook": "A cream accent chair with a wide seat and a chrome X-leg frame, an easy chair that takes little floor.",
    "slug": "anwick-modern-accent-chair-cream",
    "price": 108.9,
    "rating": 5.0,
    "review_count": 3,
    "image_url": "https://m.media-amazon.com/images/I/71ng2EktYzL._AC_SL1500_.jpg",
    "listed": "Anwick corduroy accent chair"
  },
  {
    "pick": 47,
    "asin": "B0DRCG6YC9",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": true,
    "name": "Framed Modern Green Abstract Wall Art, 30 x 30",
    "full_name": "Framed Modern Green Abstract Wall Art Decor for Living Room, 30x30 In Sage green, Canvas prints, Minimalist pictures, Contemporary art, Square paintings, Dining room, Bedroom, Office wall decor Option",
    "hook": "A square green abstract print in a frame, one calm piece of colour above a low dresser.",
    "slug": "framed-modern-green-abstract-wall-art-30-x-30",
    "price": 89.99,
    "rating": 4.2,
    "review_count": 368,
    "image_url": "https://m.media-amazon.com/images/I/81sBDkElCwL._AC_SL1500_.jpg",
    "listed": "Cuspin green abstract wall art"
  },
  {
    "pick": 48,
    "asin": "B0DCJ9DD8C",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Oakrain Round Decorative Floor Vase, Distressed White, 11 Inch",
    "full_name": "Oakrain Large Round Decorative Vase, 11\" Distressed White Floor Rustic Vase",
    "hook": "An 11 inch round vase in distressed white, for dried stems on the floor or a low shelf.",
    "slug": "oakrain-round-decorative-floor-vase-distressed-white-11-inch",
    "price": 66.49,
    "rating": 4.8,
    "review_count": 68,
    "image_url": "https://m.media-amazon.com/images/I/71-bwKCZHKL._AC_SL1500_.jpg",
    "listed": "Oakrain round vase"
  },
  {
    "pick": 49,
    "asin": "B0GGYZGYZ5",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "AIBU HOME Zebra Lumbar Pillow Cover with Tassel Trim, 12 x 20",
    "full_name": "Sponsored AIBU HOME Luxury Zebra Lumbar Pillow Cover 12x20\" with Brown Tassel Trim",
    "hook": "A zebra print lumbar cover with brown tassel trim, the one pattern that makes a plain bed feel styled.",
    "slug": "aibu-home-zebra-lumbar-pillow-cover-with-tassel-trim-12-x-20",
    "price": 54.99,
    "rating": 4.6,
    "review_count": 113,
    "image_url": "https://m.media-amazon.com/images/I/81Ow2ehq+BL._AC_SL1500_.jpg",
    "listed": "AIBU HOME zebra lumbar cover"
  },
  {
    "pick": 50,
    "asin": "B0GY8KPRZ6",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "decorUhome Textured Chenille Pillow Covers, Blue, 18 x 18, Set of 2",
    "full_name": "decorUhome Textured Chenille Throw Pillow Covers 18x18 Set of 2 Blue Modern Farmhouse Soft Cozy Slubby Couch Pillow Cases Boho Decorative Pillow Cases for Bed Sofa Living Roo",
    "hook": "Two textured chenille covers in a soft blue that sits well against white bedding and oak.",
    "slug": "decoruhome-textured-chenille-pillow-covers-blue-18-x-18-set-of-2",
    "price": 22.99,
    "rating": 4.6,
    "review_count": 1754,
    "image_url": "https://m.media-amazon.com/images/I/91N-P+Ao8IL._AC_SL1500_.jpg",
    "listed": "decorUhome chenille pillow covers blue"
  },
  {
    "pick": 51,
    "asin": "B0DDJMKBHD",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "DUANYAN Marble Tissue Box Cover, Calacatta",
    "full_name": "DUANYAN Luxury Marble Tissue Box Cover, Calacatta Marble Tissue Box Holder",
    "hook": "A Calacatta marble tissue box cover that makes a bathroom or bedside necessity look deliberate.",
    "slug": "duanyan-marble-tissue-box-cover-calacatta",
    "price": 73.5,
    "rating": 4.3,
    "review_count": 28,
    "image_url": "https://m.media-amazon.com/images/I/61A3BHF60KL._AC_SL1500_.jpg",
    "listed": "DUANYAN marble tissue box cover"
  },
  {
    "pick": 52,
    "asin": "B0F9KPF4L1",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Oval Marble Vanity Tray, Black Gold, 12 x 6 Inches",
    "full_name": "Oval Marble Bathroom Vanity Tray, Black Gold, 12\" x 6\" x 0.8\"",
    "hook": "An oval marble tray with gold trim that gathers a candle, a match cloche and a ring dish.",
    "slug": "oval-marble-vanity-tray-black-gold-12-x-6-inches",
    "price": 33.99,
    "rating": 4.6,
    "review_count": 119,
    "image_url": "https://m.media-amazon.com/images/I/61JnECBVMXL._AC_SL1500_.jpg",
    "listed": "HESHIBI marble vanity tray"
  },
  {
    "pick": 53,
    "asin": "B0F484SF3C",
    "room": "bedroom",
    "destination": "bedroom",
    "cozy": false,
    "held": false,
    "name": "Seeluck Extra Wide Pinch Pleated Curtains, 100 x 84 Inches",
    "full_name": "Seeluck Extra Wide Pinch Pleated Curtains 100 Inch Wide 84 Inches Long",
    "hook": "Extra wide pinch pleat curtains, 100 inches across, for a window that needs one panel, not two.",
    "slug": "seeluck-extra-wide-pinch-pleated-curtains-100-x-84-inches",
    "price": 68.99,
    "rating": 4.6,
    "review_count": 458,
    "image_url": "https://m.media-amazon.com/images/I/91BXXMQ2tDL._AC_SL1500_.jpg",
    "listed": "Seeluck pinch pleat curtains"
  },
  {
    "pick": 55,
    "asin": "B0DP4S9QJJ",
    "room": "dining-room",
    "destination": "dining",
    "cozy": false,
    "held": false,
    "name": "Faibra 10-Light Black Crystal Ceiling Light, 21.65 Inch",
    "full_name": ".65\" 10 Light Black Crystal Ceiling Light for Dining Room",
    "hook": "A ten light crystal fixture in black, the statement ceiling light for a dining table.",
    "slug": "faibra-10-light-black-crystal-ceiling-light-21-65-inch",
    "price": 169.99,
    "rating": 5.0,
    "review_count": 6,
    "image_url": "https://m.media-amazon.com/images/I/81CwNRLGglL._AC_SL1500_.jpg",
    "listed": "Faibra 10-light black crystal ceiling light"
  },
  {
    "pick": 56,
    "asin": "B0G561ZQDY",
    "room": "office",
    "destination": "home-office",
    "cozy": false,
    "held": false,
    "name": "TOV Furniture Alyssa Rolling Desk Chair, Blue Striped Linen",
    "full_name": "TOV Furniture Alyssa Blue Striped Linen Rolling Desk Chair",
    "hook": "A rolling desk chair in blue striped linen, a desk seat that looks like furniture, not equipment.",
    "slug": "tov-furniture-alyssa-rolling-desk-chair-blue-striped-linen",
    "price": 251.1,
    "rating": 5.0,
    "review_count": 4,
    "image_url": "https://m.media-amazon.com/images/I/81GXpRj7bcL._AC_SL1500_.jpg",
    "listed": "TOV Furniture Alyssa rolling desk chair"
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
function altOf(room, title) {
  return title;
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

async function readEdit() {
  const e = await sql`SELECT id, slug, title, status, headline, intro, art_note, hero_image, card_image FROM edits WHERE slug = ${EDIT_SLUG}`;
  check(e.length === 1, `edit ${EDIT_SLUG} not found`);
  return e[0];
}

async function main() {
  if (!DRY && !REVERT && !APPLY) die("pass --dry-run, --apply or --revert");
  const active = ROWS.filter((r) => !r.held);
  const held = ROWS.filter((r) => r.held);
  const cozy = ROWS.filter((r) => r.cozy);
  console.log(`rows ${ROWS.length}: active ${active.length}, held ${held.length}, cozy ${cozy.length}`);
  const byRoom = {};
  for (const r of active) byRoom[r.room] = (byRoom[r.room] ?? 0) + 1;
  console.log("active by room:", JSON.stringify(byRoom));

  if (REVERT) {
    if (!existsSync(BACKUP)) die(`no backup at ${BACKUP}, cannot revert`);
    const b = JSON.parse(readFileSync(BACKUP, "utf8"));
    const ids = b.inserted.map((x) => x.id);
    if (ids.length) {
      await sql`DELETE FROM edit_items WHERE edit_id = ${b.edit_id} AND product_id = ANY(${ids})`;
      await sql`DELETE FROM products WHERE id = ANY(${ids})`;
    }
    if (b.reactivated) {
      const o = b.reactivated.before;
      await sql`UPDATE products SET name = ${o.name}, full_name = ${o.full_name}, room = ${o.room},
        collection = ${o.collection}, price = ${o.price}, rating = ${o.rating}, review_count = ${o.review_count},
        image_url = ${o.image_url}, image_alt = ${o.image_alt}, editor_note = ${o.editor_note},
        display_title = ${o.display_title}, card_hook = ${o.card_hook}, seo_slug = ${o.seo_slug},
        price_checked_at = ${o.price_checked_at}, availability = ${o.availability}, quality_score = ${o.quality_score},
        is_active = ${o.is_active}, import_batch = ${o.import_batch}, image_width = ${o.image_width},
        image_height = ${o.image_height}, updated_at = NOW()
        WHERE id = ${b.reactivated.id}`;
    }
    if (b.snapshot_before) {
      await sql`UPDATE edit_publications SET published_at = ${b.pub_published_at}, snapshot = ${JSON.stringify(b.snapshot_before)}::jsonb WHERE edit_id = ${b.edit_id}`;
      await sql`UPDATE edits SET published_at = ${b.edit_published_at} WHERE id = ${b.edit_id}`;
    }
    console.log(`reverted: removed ${ids.length} row(s), restored reactivated ${b.reactivated ? b.reactivated.id : 0}, restored snapshot`);
    return;
  }

  /* Gates, read off the live read of 2026-12-27. */
  for (const r of ROWS) {
    check(r.name && r.hook, `${r.asin} has no title or hook`);
    check(!DASHES.test(r.name + r.hook + r.full_name), `${r.asin} carries an em-dash or en-dash`);
    check(r.price > 0, `${r.asin} has no price`);
    check(r.image_url, `${r.asin} has no image`);
    check(r.slug === slugOf(r.name), `${r.asin} slug is not the name slug`);
    check(r.hook.length >= 60 && r.hook.length <= 130, `${r.asin} hook is ${r.hook.length} chars`);
    if (r.held) {
      check(r.rating < 4.3, `${r.asin} is held but rates ${r.rating}`);
    } else {
      check(r.rating >= 4.3, `${r.asin} is under the 4.3 star gate`);
      check(r.review_count !== null && r.review_count !== undefined, `${r.asin} has no review count`);
    }
  }
  const edit = await readEdit();
  check(edit.id, "no edit id");

  const existing = await sql`SELECT id, name, seo_slug, amazon_url, room, is_active FROM products ORDER BY id`;
  const byAsin = (asin) =>
    existing.filter((row) => String(row.amazon_url ?? "").toLowerCase().includes(asin.toLowerCase()));
  const slugTaken = new Map();
  for (const row of existing) {
    const s = (row.seo_slug && String(row.seo_slug).trim()) || slugOf(String(row.name ?? ""));
    slugTaken.set(s, row.id);
  }

  const todo = [];
  for (const r of ROWS) {
    const hit = byAsin(r.asin);
    if (hit.length) {
      if (r.asin === REACTIVATE_ASIN && hit.length === 1 && hit[0].id === REACTIVATE_ID) {
        check(hit[0].is_active === false, `row ${REACTIVATE_ID} is active already`);
        todo.push({ ...r, reactivate: true });
        continue;
      }
      die(`${r.asin} already exists as row ${hit.map((h) => h.id).join(",")}`);
    }
    const s = slugTaken.get(r.slug);
    check(!s, `slug ${r.slug} already resolves to row ${s}`);
    slugTaken.set(r.slug, "new");
    todo.push(r);
  }
  console.log(`new rows: ${todo.filter((t) => !t.reactivate).length}, reactivated: ${todo.filter((t) => t.reactivate).length}`);

  if (DRY) {
    console.log(JSON.stringify(todo[0], null, 1));
    console.log("dry run: nothing written.");
    return;
  }

  /* Snapshot baseline before any write, so revert is exact. */
  const pub = await sql`SELECT published_at, snapshot FROM edit_publications WHERE edit_id = ${edit.id}`;
  check(pub.length === 1, "no published snapshot for the edit");
  const snapshotBefore = pub[0].snapshot;
  const editRow = await sql`SELECT published_at FROM edits WHERE id = ${edit.id}`;
  const maxPos = await sql`SELECT COALESCE(MAX(position), 0)::int AS m FROM edit_items WHERE edit_id = ${edit.id}`;
  const itemsBefore = await sql`SELECT count(*)::int AS n FROM edit_items WHERE edit_id = ${edit.id}`;
  console.log(`edit ${edit.id}: snapshot ${snapshotBefore.items.length} items, draft ${itemsBefore[0].n} items, max position ${maxPos[0].m}`);
  check(snapshotBefore.items.length === itemsBefore[0].n, "snapshot and draft item counts differ");

  const backup = {
    batch: BATCH,
    read_date: READ_DATE,
    edit_id: edit.id,
    inserted: [],
    reactivated: null,
    snapshot_before: snapshotBefore,
    pub_published_at: pub[0].published_at,
    edit_published_at: editRow[0].published_at,
  };
  writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");

  const idByAsin = {};
  for (const r of todo) {
    const [w, h] = await imageSize(r.image_url);
    const url = "https://www.amazon.com/dp/" + r.asin + TAG;
    if (r.reactivate) {
      const before = await sql`SELECT name, full_name, room, collection, price, rating, review_count, image_url, image_alt, editor_note, display_title, card_hook, seo_slug, price_checked_at, availability, quality_score, is_active, import_batch, image_width, image_height FROM products WHERE id = ${REACTIVATE_ID}`;
      check(before.length === 1, "reactivate row missing");
      const rows = await sql`
        UPDATE products SET
          name = ${r.name}, full_name = ${r.full_name}, room = ${r.room}, collection = ${r.room},
          price = ${r.price}, rating = ${r.rating}, review_count = ${r.review_count},
          amazon_url = ${url}, image_url = ${r.image_url}, image_alt = ${r.name},
          image_width = ${w}, image_height = ${h}, editor_note = ${r.hook}, display_title = ${r.name},
          card_hook = ${r.hook}, seo_slug = ${r.slug}, price_checked_at = ${READ_DATE},
          availability = ${"in_stock"}, price_currency = ${"USD"}, quality_score = ${9},
          is_active = ${true}, import_batch = ${BATCH}, data_version = ${1}, updated_at = NOW()
        WHERE id = ${REACTIVATE_ID} AND is_active = false
        RETURNING id`;
      check(rows.length === 1, "reactivate UPDATE did not land");
      backup.reactivated = { id: REACTIVATE_ID, asin: r.asin, before: before[0] };
      writeFileSync(BACKUP, JSON.stringify(backup, null, 2) + "\n");
      idByAsin[r.asin] = REACTIVATE_ID;
      console.log("reactivated", REACTIVATE_ID, r.asin, r.room, `/product/${r.slug}`);
      continue;
    }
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
    idByAsin[r.asin] = rows[0].id;
    console.log("row", rows[0].id, r.asin, r.room, r.held ? "PARKED" : "active", `/product/${r.slug}`, `${w}x${h}`);
  }

  /* Cozy Bedroom edit: append the 19 cozy pieces after the current 10. */
  const snapshot = JSON.parse(JSON.stringify(snapshotBefore));
  let pos = maxPos[0].m;
  const newSnapItems = [];
  for (const r of cozy) {
    pos += 1;
    const pid = idByAsin[r.asin];
    check(pid, `cozy ${r.asin} has no product id`);
    await sql`
      INSERT INTO edit_items (edit_id, product_id, position, display_title, hook, slug, name, raw_name)
      VALUES (${edit.id}, ${pid}, ${pos}, ${r.name}, ${r.hook}, ${r.slug}, ${r.name}, ${false})
    `;
    newSnapItems.push({
      id: pid,
      slug: r.slug,
      name: r.name,
      display_title: r.name,
      hook: r.hook,
      raw_name: false,
    });
  }
  snapshot.items = [...snapshotBefore.items, ...newSnapItems];
  await sql`
    INSERT INTO edit_publications (edit_id, published_at, snapshot)
    VALUES (${edit.id}, NOW(), ${JSON.stringify(snapshot)}::jsonb)
    ON CONFLICT (edit_id) DO UPDATE SET published_at = NOW(), snapshot = EXCLUDED.snapshot`;
  await sql`UPDATE edits SET status = 'published', published_at = NOW() WHERE id = ${edit.id}`;
  console.log(`edit ${edit.id}: ${snapshotBefore.items.length} -> ${snapshot.items.length} items`);

  const counts = await sql`
    SELECT room, is_active, count(*)::int AS n FROM products WHERE import_batch = ${BATCH}
      GROUP BY room, is_active ORDER BY room, is_active`;
  console.log("read-back by room:", JSON.stringify(counts));
  const total = await sql`SELECT count(*)::int AS n FROM products WHERE is_active`;
  console.log(`read-back: ${total[0].n} active products.`);
  const after = await sql`SELECT jsonb_array_length(snapshot->'items')::int AS n FROM edit_publications WHERE edit_id = ${edit.id}`;
  console.log(`read-back: edit snapshot ${after[0].n} items.`);
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
