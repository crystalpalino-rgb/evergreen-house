/**
 * Wire wiring batch 2026-12-27-06 (Crystal's batch 6, 107 home picks):
 * 71 active rows load across living-room, bedroom, entryway, kitchen,
 * dining-room, bathroom, organization (Closet) and patio; 27 park inactive.
 *
 * Brief: /home/team/shared/content/wire-brief-2026-12-27-06.md
 * Verified manifest (live reads 2026-12-27):
 *   /home/team/shared/curation/wiring-batch-2026-12-27-06-verified.json
 *
 * - Active: stars 4.3 or better AND a live buy box.
 * - Parked (is_active = false): 23 below 4.3 (picks 2, 4, 5, 6, 21, 22, 23,
 *   25, 29, 34, 39, 40, 41, 43, 44, 55, 66, 67, 73, 91, 98, 100, 106), 2 with no
 *   rating published (37, 88), 1 with no buy box (77), and pick 99 whose 4.8
 *   read belongs to an Amazon Basics value pick on the page, not the listing.
 * - Left out, not loaded: the 7 VERIFY picks (33, 68, 97, 102, 103, 104, 107),
 *   pick 20 (duplicate parent B0GGZ2QYDC of batch 1 row 503), and pick 26
 *   (B0BX688XM4, already live as row 994 on /room/bedroom from batch 1).
 * - Images: the manifest image column carried a placeholder, so each image URL
 *   was read from the product page's landing image and downloaded (200,
 *   image/*, 5 KB or more) before writing.
 * - Pick 70 is a book: its link carries todaysnope-20 (owner 207).
 *
 * Usage:
 *   bun scripts/apply-wire-batch-2026-12-27-06.mjs --dry-run
 *   bun scripts/apply-wire-batch-2026-12-27-06.mjs --apply
 *   bun scripts/apply-wire-batch-2026-12-27-06.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/work/wire27-06/backup-wire-batch-2026-12-27-06.json";
const READ_DATE = "2026-12-27";
const BATCH = "wire-batch-2026-12-27-06";
const TAG = "?tag=crystalcost09-20";
const BOOK_TAG = "?tag=todaysnope-20";
const BOOK_ASINS = ["3967041581"];
const DASHES = /[\u2013\u2014]/;
const ROOMS = ["bedroom", "living-room", "entryway", "kitchen", "dining-room", "bathroom", "organization", "patio"];

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const ROWS = [
  {
    "pick": 1,
    "asin": "B0HQDYQ684",
    "room": "bedroom",
    "held": false,
    "name": "Brafab Queen Cloud Bed Frame, Soft Ivory",
    "full_name": "Brafab Queen Cloud Bed Frame, Upholstered Queen Bed Frame, Soft Ivory",
    "hook": "An upholstered queen bed frame in soft ivory, a low cloud shaped base that anchors the room.",
    "slug": "brafab-queen-cloud-bed-frame-soft-ivory",
    "price": 269.99,
    "rating": 5.0,
    "review_count": 2,
    "image_url": "https://m.media-amazon.com/images/I/71cijM5DpvL._AC_SL1500_.jpg",
    "listed": "Brafab Queen Cloud Bed Frame, Upholstered"
  },
  {
    "pick": 2,
    "asin": "B0CSJQFB7Y",
    "room": "bedroom",
    "held": true,
    "name": "Coaster Nala Queen Wingback Boucle Sleigh Bed, Cream",
    "full_name": "Coaster Nala Queen Wingback Upholstered Boucle Sleigh Bed Cream 302046Q",
    "hook": "A cream boucle sleigh bed with a wingback headboard, a soft curved silhouette for the bedroom.",
    "slug": "coaster-nala-queen-wingback-boucle-sleigh-bed-cream",
    "price": 825.7,
    "rating": 4.2,
    "review_count": 41,
    "image_url": "https://m.media-amazon.com/images/I/81hlCFHz45L._AC_SL1500_.jpg",
    "listed": "Coaster Fine Furniture Nala Queen Wingback Upholstered Boucle Sleigh Bed"
  },
  {
    "pick": 3,
    "asin": "B0CVNJ35QG",
    "room": "bedroom",
    "held": false,
    "name": "Modway Keynote Queen Platform Bed, Taupe Velvet",
    "full_name": "Modway Keynote Modern Queen Bed Frame with Curve Shaped Headboard in Taupe, Upholstered in Performance Velvet, Queen Size Platform Bedain-Resistant Velvet Bed, Soft Cloud Bed Frame",
    "hook": "A taupe velvet platform bed with a curved headboard, soft lines and no box spring needed.",
    "slug": "modway-keynote-queen-platform-bed-taupe-velvet",
    "price": 566.13,
    "rating": 4.7,
    "review_count": 35,
    "image_url": "https://m.media-amazon.com/images/I/71GyAwvod-L._AC_SL1500_.jpg",
    "listed": "Modway Keynote Modern Queen Bed Frame with Curve"
  },
  {
    "pick": 4,
    "asin": "B0CKFK45DR",
    "room": "bedroom",
    "held": true,
    "name": "Meridian Furniture Elias King Bed, Brown Velvet",
    "full_name": "Meridian Furniture B1298Brown-K Elias Collection Modern | Contemporary King Bed with Soft Brown Velvet, Solid Wood Inner Frame, 89\" W x 88.5\" D x 52\" H, Brown, King",
    "hook": "A king bed in soft brown velvet on a solid wood inner frame, a low contemporary profile.",
    "slug": "meridian-furniture-elias-king-bed-brown-velvet",
    "price": 875.84,
    "rating": 4.0,
    "review_count": 2,
    "image_url": "https://m.media-amazon.com/images/I/71gcLVeAQBL._AC_SL1500_.jpg",
    "listed": "Meridian Furniture B1298Brown-K Elias Collection King Bed, brown velvet"
  },
  {
    "pick": 5,
    "asin": "B0CLB7D1XB",
    "room": "bedroom",
    "held": true,
    "name": "Nuloom Nazco Geometric Hand Tufted Rug, 9 x 12, Cream",
    "full_name": "Nuloom Nazco Cream Geometric Hand Tufted Area Rug, 9' x 12'",
    "hook": "A cream hand tufted rug with a soft geometric pattern, sized for a whole bedroom floor.",
    "slug": "nuloom-nazco-geometric-hand-tufted-rug-9-x-12-cream",
    "price": 607.99,
    "rating": 4.0,
    "review_count": 33,
    "image_url": "https://m.media-amazon.com/images/I/81mzGf1rUiL._AC_SL1500_.jpg",
    "listed": "nuLOOM Nazco Cream Geometric Hand Tufted Area Rug"
  },
  {
    "pick": 6,
    "asin": "B0D46191ZF",
    "room": "bedroom",
    "held": true,
    "name": "Nuloom Nazco Geometric Hand Tufted Rug, 10 x 14, Charcoal",
    "full_name": "Nuloom Nazco Charcoal Geometric Hand Tufted Area Rug, 10' x 14'",
    "hook": "A charcoal hand tufted rug with a quiet geometric pattern, a large anchor for a big room.",
    "slug": "nuloom-nazco-geometric-hand-tufted-rug-10-x-14-charcoal",
    "price": 737.17,
    "rating": 4.0,
    "review_count": 33,
    "image_url": "https://m.media-amazon.com/images/I/91vELSoN6OL._AC_SL1500_.jpg",
    "listed": "nuLOOM Nazco Charcoal Geometric Hand Tufted Area Rug"
  },
  {
    "pick": 7,
    "asin": "B0DRBKTMTC",
    "room": "bedroom",
    "held": false,
    "name": "Grassix Velvet Quilt Set, Queen, Beige Taupe",
    "full_name": "Grassix Velvet Quilt Set Queen Size, Luxury Geometric Design, Beige Taupe",
    "hook": "A beige taupe velvet quilt with a geometric stitch, one layer that warms the whole bed.",
    "slug": "grassix-velvet-quilt-set-queen-beige-taupe",
    "price": 79.99,
    "rating": 4.7,
    "review_count": 527,
    "image_url": "https://m.media-amazon.com/images/I/81vZR7hH+BL._AC_SL1500_.jpg",
    "listed": "Grassix Velvet Quilt Set Queen, Luxury Geometric"
  },
  {
    "pick": 8,
    "asin": "B0FHPSJW6K",
    "room": "bedroom",
    "held": false,
    "name": "RECYCO Channel Box Stitch Velvet Quilt Set, King, Natural Tan",
    "full_name": "RECYCO Channel Box Stitch Velvet Quilt Set, King Size, Natural Tan",
    "hook": "A channel stitched velvet quilt in natural tan, a king set that brings weight and texture.",
    "slug": "recyco-channel-box-stitch-velvet-quilt-set-king-natural-tan",
    "price": 76.49,
    "rating": 4.7,
    "review_count": 6761,
    "image_url": "https://m.media-amazon.com/images/I/81QaAuKyPCL._AC_SL1500_.jpg",
    "listed": "RECYCO Channel Box Stitch Velvet Quilt Set, King"
  },
  {
    "pick": 9,
    "asin": "B0CSVRVH24",
    "room": "bedroom",
    "held": false,
    "name": "JIYUAN Washed Cotton Duvet Cover Set, Queen, 3 Piece",
    "full_name": "JIYUAN Queen Washed Cotton Duvet Cover Set, 3-Piece, Relaxed Linen Feel",
    "hook": "A washed cotton duvet cover in a relaxed linen feel, queen size with two pillow shams.",
    "slug": "jiyuan-washed-cotton-duvet-cover-set-queen-3-piece",
    "price": 62.99,
    "rating": 4.3,
    "review_count": 2140,
    "image_url": "https://m.media-amazon.com/images/I/81r7kU3mmIL._AC_SL1500_.jpg",
    "listed": "JIYUAN Queen Washed Cotton Duvet Cover Set 3-Piece, brown"
  },
  {
    "pick": 10,
    "asin": "B0G4471968",
    "room": "bedroom",
    "held": false,
    "name": "French Flax Linen Duvet Cover Set, King, Natural",
    "full_name": "100% French Flax Linen Duvet Cover Set, King, Natural Linen",
    "hook": "A king duvet cover set in 100 percent French flax linen, natural colour, softens with every wash.",
    "slug": "french-flax-linen-duvet-cover-set-king-natural",
    "price": 94.99,
    "rating": 4.6,
    "review_count": 32,
    "image_url": "https://m.media-amazon.com/images/I/71-k79ALn+L._AC_SL1500_.jpg",
    "listed": "JaTaCa 100% French Flax Linen Duvet Cover Set, King, Natural"
  },
  {
    "pick": 11,
    "asin": "B07BKPDKCN",
    "room": "bedroom",
    "held": false,
    "name": "Mellanni Iconic Sheet Set, 3 Piece, Twin XL, Spa Blue",
    "full_name": "Mellanni Iconic 3-Piece Bed Sheet Set, 16\" Deep Pocket (Twin XL, Spa Blue)",
    "hook": "A three piece sheet set in spa blue, twin XL with a deep pocket that stays on the mattress.",
    "slug": "mellanni-iconic-sheet-set-3-piece-twin-xl-spa-blue",
    "price": 34.97,
    "rating": 4.4,
    "review_count": 380710,
    "image_url": "https://m.media-amazon.com/images/I/71mM9GEuYkL._AC_SL1500_.jpg",
    "listed": "Mellanni Iconic 3-Piece Bed Sheet Set, 16 inch Deep Pocket"
  },
  {
    "pick": 12,
    "asin": "B0BPMV36WR",
    "room": "bedroom",
    "held": false,
    "name": "Byourbed Chunky Bunny Oversized King Comforter, Chive",
    "full_name": "Byourbed Chunky Bunny Yoga - Coma Inducer® Oversized King Comforter - Chive",
    "hook": "An oversized king comforter in a chunky bunny texture, chive green and generous enough to share.",
    "slug": "byourbed-chunky-bunny-oversized-king-comforter-chive",
    "price": 222.72,
    "rating": 4.4,
    "review_count": 13,
    "image_url": "https://m.media-amazon.com/images/I/91kY8lSqTBL._AC_SL1500_.jpg",
    "listed": "Byourbed Chunky Bunny Yoga Coma Inducer, King Oversized"
  },
  {
    "pick": 13,
    "asin": "B0H5CCP29M",
    "room": "bedroom",
    "held": false,
    "name": "MIULEE Linen Lumbar Pillow Cover, 14 x 36, Indigo Blue",
    "full_name": "MIULEE Decorative Linen Lumbar Pillow Cover 14x36 Inch Indigo Blue",
    "hook": "An indigo blue linen lumbar cover, one long stripe of colour across a neutral bed.",
    "slug": "miulee-linen-lumbar-pillow-cover-14-x-36-indigo-blue",
    "price": 30.99,
    "rating": 4.4,
    "review_count": 697,
    "image_url": "https://m.media-amazon.com/images/I/81bV0WlCmjL._AC_SL1500_.jpg",
    "listed": "MIULEE Decorative Linen Lumbar Pillow Cover 14x36"
  },
  {
    "pick": 14,
    "asin": "B0D46W4WM8",
    "room": "bedroom",
    "held": false,
    "name": "Foindtower Textured Boucle Pillow Covers, 20 x 20, Light Brown",
    "full_name": "Foindtower Decorative Textured Boucle Throw Pillow Covers 20x20 Light Brown",
    "hook": "Light brown boucle pillow covers at 20 inches square, texture that lifts a plain bed.",
    "slug": "foindtower-textured-boucle-pillow-covers-20-x-20-light-brown",
    "price": 22.97,
    "rating": 4.5,
    "review_count": 3539,
    "image_url": "https://m.media-amazon.com/images/I/8124Tkm7KnL._AC_SL1500_.jpg",
    "listed": "Foindtower Decorative Textured Boucle Throw Pillow Covers, brown pair"
  },
  {
    "pick": 15,
    "asin": "B0CT37XR6M",
    "room": "bedroom",
    "held": false,
    "name": "JUSPURBET Velvet Lumbar Pillow Covers, 16 x 24, Set of 2, Brown",
    "full_name": "JUSPURBET 16x24 Lumbar Velvet Throw Pillow Covers Set of 2,Brown",
    "hook": "Two brown velvet lumbar covers at 16 by 24 inches, a pair that layers in front of white pillows.",
    "slug": "juspurbet-velvet-lumbar-pillow-covers-16-x-24-set-of-2-brown",
    "price": 17.99,
    "rating": 4.7,
    "review_count": 18994,
    "image_url": "https://m.media-amazon.com/images/I/71pm+iMnVcL._AC_SL1500_.jpg",
    "listed": "JUSPURBET 16x24 Lumbar Velvet Throw Pillow Covers Set"
  },
  {
    "pick": 16,
    "asin": "B0DS52JB9V",
    "room": "bedroom",
    "held": false,
    "name": "Artscope Velvet Lumbar Pillow Cover, 14 x 36, Black",
    "full_name": "Artscope Luxury Velvet Lumbar Pillow Cover Super Soft Decorative Rectangle Throw Pillow Covers Case Cushion Covers for Sofa Couch Bedroom Car Decor 14x36 Inch Black",
    "hook": "A black velvet lumbar cover at 14 by 36 inches, a crisp dark accent on pale bedding.",
    "slug": "artscope-velvet-lumbar-pillow-cover-14-x-36-black",
    "price": 15.99,
    "rating": 4.5,
    "review_count": 2813,
    "image_url": "https://m.media-amazon.com/images/I/71PuKb+TTTL._AC_SL1500_.jpg",
    "listed": "Artscope Luxury Velvet Pillow Covers, Rectangle"
  },
  {
    "pick": 17,
    "asin": "B0FCFGP62K",
    "room": "bedroom",
    "held": false,
    "name": "BRAWARM Chenille Throw Pillow Covers, 22 x 22, Black, 2 Pack",
    "full_name": "BRAWARM Chenille Throw Pillow Covers 22x22 Inches, Black, 2 Pack",
    "hook": "Two black chenille pillow covers at 22 inches square, a soft matte finish for the bed.",
    "slug": "brawarm-chenille-throw-pillow-covers-22-x-22-black-2-pack",
    "price": 24.99,
    "rating": 4.6,
    "review_count": 3108,
    "image_url": "https://m.media-amazon.com/images/I/81rlJ8fN5cL._AC_SL1500_.jpg",
    "listed": "BRAWARM Chenille Throw Pillow Covers 22x22"
  },
  {
    "pick": 18,
    "asin": "B0FKB65NFL",
    "room": "bedroom",
    "held": false,
    "name": "Mink Faux Fur Throw Blanket, 60 x 80, Natural Tan",
    "full_name": "Mink Faux Fur Throw Blanket, Natural Tan, 60\"x80\"",
    "hook": "A natural tan mink faux fur throw, 60 by 80 inches, the layer that finishes the foot of the bed.",
    "slug": "mink-faux-fur-throw-blanket-60-x-80-natural-tan",
    "price": 79.99,
    "rating": 4.8,
    "review_count": 222,
    "image_url": "https://m.media-amazon.com/images/I/81OgGb5gylL._AC_SL1500_.jpg",
    "listed": "EverGrace Mink Faux Fur Throw Blanket, Natural Tan"
  },
  {
    "pick": 19,
    "asin": "B0DBV5W6M4",
    "room": "bedroom",
    "held": false,
    "name": "Faux Chinchilla Fur Throw Blanket, 60 x 80, Brown Sable",
    "full_name": "Faux Chinchilla Fur Throw Blanket, 60\"x80\", Brown Sable",
    "hook": "A brown sable faux chinchilla throw, deep and soft, big enough for the end of a king bed.",
    "slug": "faux-chinchilla-fur-throw-blanket-60-x-80-brown-sable",
    "price": 99.99,
    "rating": 4.6,
    "review_count": 535,
    "image_url": "https://m.media-amazon.com/images/I/81wSB7tN09L._AC_SL1500_.jpg",
    "listed": "EverGrace Faux Chinchilla Fur Throw Blanket 50x60, Brown"
  },
  {
    "pick": 21,
    "asin": "B09FQC9X3Q",
    "room": "bedroom",
    "held": true,
    "name": "SAFAVIEH Couture Rosey Round 3-Drawer Nightstand, Light Grey",
    "full_name": "SAFAVIEH Couture Rosey Round Wood 3-Drawer Nightstand, Light Grey SFV7701C",
    "hook": "A round wood nightstand with three drawers in light grey, a curved shape beside the bed.",
    "slug": "safavieh-couture-rosey-round-3-drawer-nightstand-light-grey",
    "price": 489.29,
    "rating": 3.7,
    "review_count": 7,
    "image_url": "https://m.media-amazon.com/images/I/91+ZvYO7sUL._AC_SL1500_.jpg",
    "listed": "SAFAVIEH Couture Rosey Round Wood 3-Drawer Nightstand, gray wash"
  },
  {
    "pick": 22,
    "asin": "B09FQCS4BH",
    "room": "bedroom",
    "held": true,
    "name": "SAFAVIEH Couture Rosey Round 3-Drawer Nightstand, Light Brown",
    "full_name": "SAFAVIEH Couture Rosey Round Wood 3-Drawer Nightstand, Light Brown SFV7701B",
    "hook": "A round wood nightstand with three drawers in light brown, the warmer colourway of the pair.",
    "slug": "safavieh-couture-rosey-round-3-drawer-nightstand-light-brown",
    "price": 586.13,
    "rating": 3.7,
    "review_count": 7,
    "image_url": "https://m.media-amazon.com/images/I/91+ZvYO7sUL._AC_SL1500_.jpg",
    "listed": "SAFAVIEH Couture Rosey Round Wood 3-Drawer, larger size"
  },
  {
    "pick": 23,
    "asin": "B09FC5Y2V6",
    "room": "bedroom",
    "held": true,
    "name": "Modus Furniture Oxford Solid Wood Nightstand, 2 Drawer, Mineral",
    "full_name": "Modus Furniture Solid Wood Nightstand, 2-Drawer, Oxford - Mineral",
    "hook": "A two drawer solid wood nightstand in a mineral finish, plain, sturdy and easy to live with.",
    "slug": "modus-furniture-oxford-solid-wood-nightstand-2-drawer-mineral",
    "price": 449.0,
    "rating": 4.2,
    "review_count": 4,
    "image_url": "https://m.media-amazon.com/images/I/81fHxaH3H+L._AC_SL1500_.jpg",
    "listed": "Modus Furniture Solid Wood Nightstand, 2-Drawer"
  },
  {
    "pick": 24,
    "asin": "B0DKSTK763",
    "room": "bedroom",
    "held": false,
    "name": "Full Length Mirror, 78 x 35, Shatterproof, Black",
    "full_name": "Large Full Length Mirror 78\" x 35\" - Shatterproof Black",
    "hook": "A 78 inch full length mirror in a slim black frame, shatterproof glass for a busy bedroom.",
    "slug": "full-length-mirror-78-x-35-shatterproof-black",
    "price": 215.99,
    "rating": 4.6,
    "review_count": 1034,
    "image_url": "https://m.media-amazon.com/images/I/71v5JncKXEL._AC_SL1500_.jpg",
    "listed": "VooBang Large Full Length Mirror 78 x 35, Shatterproof"
  },
  {
    "pick": 25,
    "asin": "B0DRG8TJ7X",
    "room": "bedroom",
    "held": true,
    "name": "Antok Arched Full Length Mirror, 81 x 41, Black",
    "full_name": "Antok Arched Full Length Mirror, 81\"x41\" Floor Mirror with Carved, Black",
    "hook": "An 81 inch arched floor mirror in black, a carved frame that leans and opens a corner.",
    "slug": "antok-arched-full-length-mirror-81-x-41-black",
    "price": 379.99,
    "rating": 4.2,
    "review_count": 645,
    "image_url": "https://m.media-amazon.com/images/I/81T13pNx1oL._AC_SL1500_.jpg",
    "listed": "Antok 81 x 41 Full Length Mirror, Arched"
  },
  {
    "pick": 27,
    "asin": "B085RS35SR",
    "room": "bedroom",
    "held": false,
    "name": "TWOPAGES Liz Linen Custom Curtain, Pinch Pleated Blackout, 1 Panel",
    "full_name": "TWOPAGES Liz Linen Custom Curtain, Pinch Pleated Blackout Drapes 1 Panel",
    "hook": "A single custom linen curtain panel, pinch pleated and blackout lined for a darker morning.",
    "slug": "twopages-liz-linen-custom-curtain-pinch-pleated-blackout-1-panel",
    "price": 49.99,
    "rating": 4.6,
    "review_count": 358,
    "image_url": "https://m.media-amazon.com/images/I/81KG1Ps6vhL._AC_SL1500_.jpg",
    "listed": "TWOPAGES Liz Linen Custom Curtain, Pinch Pleated"
  },
  {
    "pick": 28,
    "asin": "B0BBGYBVVG",
    "room": "bedroom",
    "held": false,
    "name": "Plush Velvet Pleated Blackout Curtain, 25 x 96, Neutral Ground",
    "full_name": "Plush Velvet Pleated Blackout Curtains (1 Panel), 25W x 96L, Neutral Ground",
    "hook": "One neutral ground velvet panel, pleated and blackout lined, 96 inches long.",
    "slug": "plush-velvet-pleated-blackout-curtain-25-x-96-neutral-ground",
    "price": 22.09,
    "rating": 4.5,
    "review_count": 509,
    "image_url": "https://m.media-amazon.com/images/I/71+rWh7eihL._AC_SL1500_.jpg",
    "listed": "HPD Half Price Drapes Signature Velvet Thermal Curtains"
  },
  {
    "pick": 29,
    "asin": "B0FX9QK63D",
    "room": "bedroom",
    "held": true,
    "name": "O'Bright Dune Rechargeable Cordless Table Lamp, Sage Green",
    "full_name": "O’Bright Dune - Battery Powered Table Lamp, Rechargeable Cordless Ceramic Lamp, Full-Size 19.5 Inch Height, Dimmable, Smart Safety Protection, Type-C Fast Charging, LED Bulb Included, Sage Green",
    "hook": "A cordless ceramic table lamp in sage green, 19.5 inches tall and dimmable with no cord to hide.",
    "slug": "o-bright-dune-rechargeable-cordless-table-lamp-sage-green",
    "price": 74.99,
    "rating": 4.2,
    "review_count": 380,
    "image_url": "https://m.media-amazon.com/images/I/81BKG2ytoAL._AC_SL1500_.jpg",
    "listed": "O'Bright Dune Battery Powered Table Lamp"
  },
  {
    "pick": 30,
    "asin": "B09C2GCZK1",
    "room": "bedroom",
    "held": false,
    "name": "Rolland 30 Inch Crystal Table Lamp, Antique Brass, USB Dimmer",
    "full_name": "Tall Table Lamp, Rolland 30\" Crystal Antique Brass Gold with USB Dimmer",
    "hook": "A 30 inch crystal table lamp on an antique brass base, with a dimmer and a USB port built in.",
    "slug": "rolland-30-inch-crystal-table-lamp-antique-brass-usb-dimmer",
    "price": 224.98,
    "rating": 4.8,
    "review_count": 7,
    "image_url": "https://m.media-amazon.com/images/I/71FUvOae7TL._AC_SL1500_.jpg",
    "listed": "Regency Hill Rolland 30 inch Large Table Lamp with Dimmer, Crystal"
  },
  {
    "pick": 31,
    "asin": "B0C6GJ8NJS",
    "room": "bedroom",
    "held": false,
    "name": "Possini Euro Design Karen Table Lamps, 36 Inch, Set of 2, Dark Gold Glass",
    "full_name": "Possini Euro Design Karen 36\" Large Table Lamps Set of 2 Dark Gold Glass",
    "hook": "Two 36 inch table lamps in dark gold glass, a matched pair that lights a whole bedside.",
    "slug": "possini-euro-design-karen-table-lamps-36-inch-set-of-2-dark-gold-glass",
    "price": 376.18,
    "rating": 5.0,
    "review_count": 5,
    "image_url": "https://m.media-amazon.com/images/I/71+F1xMLmeL._AC_SL1500_.jpg",
    "listed": "Possini Euro Design Tall Table Lamp, Karen 36 inch Dark Gold Glass"
  },
  {
    "pick": 32,
    "asin": "B0H1JKCB7X",
    "room": "bedroom",
    "held": false,
    "name": "Rechargeable LED Table Lamps, Set of 2, Gold, Cordless",
    "full_name": "Rechargeable Table Lamp Set of 2 | LED Desk Lamp Cordless - Small Outdoor Table Lights | Dimmable Bedside Gold Lamp for Kitchen, Bathroom, Battery Powered",
    "hook": "Two small rechargeable lamps in gold, cordless and dimmable for a bedside with no outlet.",
    "slug": "rechargeable-led-table-lamps-set-of-2-gold-cordless",
    "price": 180.99,
    "rating": 4.6,
    "review_count": 28,
    "image_url": "https://m.media-amazon.com/images/I/61CHsmT3IHL._AC_SL1500_.jpg",
    "listed": "PLANETVIA Rechargeable Table Lamp Set of 2"
  },
  {
    "pick": 34,
    "asin": "B00784RXXS",
    "room": "bedroom",
    "held": true,
    "name": "SAFAVIEH Vintage VTG118 Distressed Rug, 9 x 12, Stone",
    "full_name": "SAFAVIEH Vintage Collection 9' x 12' Stone VTG118 Oriental Distressed Premium Viscose Area Rug",
    "hook": "A 9 by 12 distressed viscose rug in stone, the faded pattern that pulls a bedroom together.",
    "slug": "safavieh-vintage-vtg118-distressed-rug-9-x-12-stone",
    "price": null,
    "rating": 4.2,
    "review_count": 20,
    "image_url": "https://m.media-amazon.com/images/I/A1rfoeY2o-L._AC_SL1500_.jpg",
    "listed": "SAFAVIEH Vintage Collection 9 x 12 Stone VTG118 Oriental Rug"
  },
  {
    "pick": 35,
    "asin": "B0GDWVXS26",
    "room": "living-room",
    "held": false,
    "name": "KINWELL Boucle Swivel Barrel Chair, Teddy Brown",
    "full_name": "KINWELL 34\" W Boucle Swivel Barrel Chair with Toss Pillow, Teddy Brown",
    "hook": "A teddy brown boucle barrel chair that swivels, with a toss pillow, a corner seat that turns to the room.",
    "slug": "kinwell-boucle-swivel-barrel-chair-teddy-brown",
    "price": 478.9,
    "rating": 4.9,
    "review_count": 41,
    "image_url": "https://m.media-amazon.com/images/I/81BRgUF3xXL._AC_SL1500_.jpg",
    "listed": "KINWELL 34 inch W Sherpa Swivel Barrel Chair with Pillow Set"
  },
  {
    "pick": 36,
    "asin": "B0FL36KW35",
    "room": "living-room",
    "held": false,
    "name": "Boucle Swivel Accent Chair, Widened Round Barrel with Pillow",
    "full_name": "Boucle Swivel Accent Chair, Widened Round Barrel Chair with Pillow",
    "hook": "A widened round boucle swivel chair with a pillow, a soft barrel seat that fits a reading corner.",
    "slug": "boucle-swivel-accent-chair-widened-round-barrel-with-pillow",
    "price": 275.39,
    "rating": 4.6,
    "review_count": 21,
    "image_url": "https://m.media-amazon.com/images/I/71FEa0IqblL._AC_SL1500_.jpg",
    "listed": "FriFurne Swivel Accent Chair, Boucle Round Upholstered"
  },
  {
    "pick": 37,
    "asin": "B0GTM5CNVS",
    "room": "living-room",
    "held": true,
    "name": "Merax Modern Velvet Swivel Club Chair, 360 Degree Swivel Tub",
    "full_name": "Merax Modern Velvet Swivel Club Chair, 360° Swivel Tub Chair with Curved Back, Plush Upholstered Accent Chair for Living Room, No Assembly Required",
    "hook": "A velvet swivel tub chair with a curved back, no assembly needed, made for a living room corner.",
    "slug": "merax-modern-velvet-swivel-club-chair-360-degree-swivel-tub",
    "price": 546.59,
    "rating": null,
    "review_count": null,
    "image_url": "https://m.media-amazon.com/images/I/71zOumsWkkL._AC_SL1500_.jpg",
    "listed": "Merax Modern Velvet Swivel Club Chair, 360 Degree Tub"
  },
  {
    "pick": 38,
    "asin": "B0GQ2BC179",
    "room": "living-room",
    "held": false,
    "name": "Christopher Knight Home Manie Swivel Accent Chair, Beige and Camel",
    "full_name": "Christopher Knight Home Manie Plush Fabric 360° Swivel Accent Chair, Solid Wood Living Room Swivel Barrel Chair, Rotating Single Lounge Sofa, Comfy Reading Armchair, Beige/Camel",
    "hook": "A plush swivel accent chair in beige and camel, a barrel seat on a solid wood base.",
    "slug": "christopher-knight-home-manie-swivel-accent-chair-beige-and-camel",
    "price": 334.42,
    "rating": 5.0,
    "review_count": 1,
    "image_url": "https://m.media-amazon.com/images/I/81Eo8CWlzYL._AC_SL1500_.jpg",
    "listed": "Christopher Knight Home Manie Plush Fabric 360 Degree Swivel Chair"
  },
  {
    "pick": 39,
    "asin": "B0DK6GBWMP",
    "room": "living-room",
    "held": true,
    "name": "Coaster Lawler 38 Inch Boucle Barrel Accent Chair, Brown and Black",
    "full_name": "Coaster Lawler 38-Inch Boucle Barrel Accent Chair, Brown and Black 903170",
    "hook": "A brown and black boucle barrel chair at 38 inches wide, a rounded shape with a two tone frame.",
    "slug": "coaster-lawler-38-inch-boucle-barrel-accent-chair-brown-and-black",
    "price": 543.06,
    "rating": 3.7,
    "review_count": 6,
    "image_url": "https://m.media-amazon.com/images/I/91ryKgvxpFL._AC_SL1500_.jpg",
    "listed": "Coaster Fine Furniture Lawler 38-Inch Boucle Barrel Accent Chair, Brown"
  },
  {
    "pick": 40,
    "asin": "B0DLC79QWW",
    "room": "living-room",
    "held": true,
    "name": "Meridian Furniture Alder Accent Chair, Brown Velvet",
    "full_name": "Meridian Furniture 699Brown-C Alder Collection Modern | Contemporary Chair with Ultra Luxe Brown Velvet, 460 GSM Velvet, Solid Wood Frame, 38\" W x 36\" D x 30\" H, Brown",
    "hook": "A brown velvet accent chair on a solid wood frame, a slim modern profile with a deep seat.",
    "slug": "meridian-furniture-alder-accent-chair-brown-velvet",
    "price": 729.37,
    "rating": 3.5,
    "review_count": null,
    "image_url": "https://m.media-amazon.com/images/I/71JAroOnmhL._AC_SL1500_.jpg",
    "listed": "Meridian Furniture 699Brown-C Alder Collection Modern Chair"
  },
  {
    "pick": 41,
    "asin": "B0FH4NL9VC",
    "room": "living-room",
    "held": true,
    "name": "Acanva Formia Boucle Curved Sectional Sofa, 153 Inch, Light Coffee",
    "full_name": "Acanva Formia Boucle Curved Sectional Sofa, 153\" W Left Hand, Light Coffee",
    "hook": "A curved boucle sectional in light coffee, 153 inches wide, the left hand configuration.",
    "slug": "acanva-formia-boucle-curved-sectional-sofa-153-inch-light-coffee",
    "price": 2699.0,
    "rating": 4.2,
    "review_count": 9,
    "image_url": "https://m.media-amazon.com/images/I/81gSgJCq0EL._AC_SL1500_.jpg",
    "listed": "Acanva Formia Boucle Curved Sectional Couch"
  },
  {
    "pick": 42,
    "asin": "B0CVR33822",
    "room": "living-room",
    "held": false,
    "name": "Nuloom Meline Fringed Performance Rug, 6'7\" Square, Beige and Blue",
    "full_name": "Nuloom Fringed Performance Meline Beige/Blue/Ivory, 6'7\" Square, Checkered, Soft and Cozy, High Traffic, Stain Resistant, Easy Clean, Durable Area Rug for Bedroom, Living Room, Dining, Den, Foyer",
    "hook": "A 6 foot 7 square performance rug in beige and blue, fringed, stain resistant and made for traffic.",
    "slug": "nuloom-meline-fringed-performance-rug-6-7-square-beige-and-blue",
    "price": 132.21,
    "rating": 4.4,
    "review_count": 380,
    "image_url": "https://m.media-amazon.com/images/I/91CWSM-cBBL._AC_SL1500_.jpg",
    "listed": "nuLOOM Fringed Performance Meline Rug, Beige/Blue/Ivory"
  },
  {
    "pick": 43,
    "asin": "B0DSXSLY8X",
    "room": "living-room",
    "held": true,
    "name": "Nuloom Eva Striped Flatweave Wool Rug, 9 x 12, Brown",
    "full_name": "Nuloom Eva Brown Striped Flatweave Wool Area Rug, 9' x 12'",
    "hook": "A brown striped flatweave wool rug, 9 by 12, low pile and warm underfoot.",
    "slug": "nuloom-eva-striped-flatweave-wool-rug-9-x-12-brown",
    "price": 421.59,
    "rating": 4.2,
    "review_count": 3,
    "image_url": "https://m.media-amazon.com/images/I/91425yGygPL._AC_SL1500_.jpg",
    "listed": "Rugs USA Nuloom Eva Brown Striped Flatweave Wool Area Rug, 9 ft"
  },
  {
    "pick": 44,
    "asin": "B0GYFWYGCT",
    "room": "living-room",
    "held": true,
    "name": "SAFAVIEH Tina Faux Stone Coffee Table, 39.4 Inch, Ivory",
    "full_name": "SAFAVIEH Tina Indoor/Outdoor Faux Stone 39.4\" Coffee Table, Ivory PAT6212C",
    "hook": "A 39 inch faux stone coffee table in ivory, indoor or outdoor, a rounded drum shape.",
    "slug": "safavieh-tina-faux-stone-coffee-table-39-4-inch-ivory",
    "price": 418.6,
    "rating": 2.0,
    "review_count": 2,
    "image_url": "https://m.media-amazon.com/images/I/410dSK+A3AL._AC_SL1500_.jpg",
    "listed": "SAFAVIEH Tina Indoor/Outdoor Faux Stone 39.4 inch Coffee Table"
  },
  {
    "pick": 45,
    "asin": "B0CQ6QGSRN",
    "room": "living-room",
    "held": false,
    "name": "TOV Furniture Darcy Faux Travertine Round Side Table",
    "full_name": "TOV Furniture Darcy Faux Travertine Concrete Indoor/Outdoor Round Side Table",
    "hook": "A round faux travertine side table in cast concrete, indoor or outdoor, a warm neutral drum.",
    "slug": "tov-furniture-darcy-faux-travertine-round-side-table",
    "price": 279.65,
    "rating": 4.3,
    "review_count": 9,
    "image_url": "https://m.media-amazon.com/images/I/81dU9SCyxNL._AC_SL1500_.jpg",
    "listed": "TOV Furniture Darcy Faux Travertine Concrete Side Table"
  },
  {
    "pick": 46,
    "asin": "B0FJF21FCP",
    "room": "living-room",
    "held": false,
    "name": "SICOTAS Buffet Cabinet with Doors and Shelves",
    "full_name": "SICOTAS Buffet Cabinet with Storage Sideboard Cabinet with Doors & Shelves",
    "hook": "A storage buffet with doors and shelves, a low cabinet that takes the clutter out of a living room.",
    "slug": "sicotas-buffet-cabinet-with-doors-and-shelves",
    "price": 159.99,
    "rating": 4.7,
    "review_count": 51,
    "image_url": "https://m.media-amazon.com/images/I/81fpJ2X5FnL._AC_SL1500_.jpg",
    "listed": "SICOTAS Buffet Cabinet with Storage Sideboard, fluted 3-door"
  },
  {
    "pick": 47,
    "asin": "B0DGKXZQSV",
    "room": "living-room",
    "held": false,
    "name": "SICOTAS Fluted Buffet Cabinet, 103.8 Inch Sideboard",
    "full_name": "SICOTAS Buffet Cabinet with Storage 103.8\" Sideboard Accent Modern Credenza with Doors & Shelves Fluted Tall Media Console Mid Century Coffee Bar Table for Living Room Kitchen Dining Room Hallway",
    "hook": "A 103 inch fluted sideboard with doors and shelves, a long credenza that holds a whole wall.",
    "slug": "sicotas-fluted-buffet-cabinet-103-8-inch-sideboard",
    "price": 622.99,
    "rating": 4.5,
    "review_count": 280,
    "image_url": "https://m.media-amazon.com/images/I/81mJsDANB+L._AC_SL1500_.jpg",
    "listed": "SICOTAS Buffet Cabinet with Storage, 103.8 inch Sideboard"
  },
  {
    "pick": 48,
    "asin": "B0CNTVFYB1",
    "room": "living-room",
    "held": false,
    "name": "Modway Nolan Tall Arched Storage Cabinet, White Oak",
    "full_name": "Modway EEI-6639-WHI-OAK Nolan Tall Arched Storage Display Cabinet, White Oak",
    "hook": "A tall arched storage cabinet in white oak, with shelves for books and the good ceramics.",
    "slug": "modway-nolan-tall-arched-storage-cabinet-white-oak",
    "price": 431.75,
    "rating": 4.3,
    "review_count": 231,
    "image_url": "https://m.media-amazon.com/images/I/61RM5iMYRKL._AC_SL1500_.jpg",
    "listed": "Modway Nolan Tall Arched Storage Display Cabinet"
  },
  {
    "pick": 49,
    "asin": "B0FVRPQ4XW",
    "room": "living-room",
    "held": false,
    "name": "Faux Black Olive Tree, 8 ft, with Planter",
    "full_name": "Faux Black Olive Tree 8ft with Planter - Artificial Shady Lady Tree",
    "hook": "An 8 foot faux black olive tree with a planter, the height a bare corner has been missing.",
    "slug": "faux-black-olive-tree-8-ft-with-planter",
    "price": 149.99,
    "rating": 4.6,
    "review_count": 65,
    "image_url": "https://m.media-amazon.com/images/I/71zcIGr5-hL._AC_SL1500_.jpg",
    "listed": "FEELEAD Faux Black Olive Tree 8ft with Planter"
  },
  {
    "pick": 50,
    "asin": "B0DVDP1YY3",
    "room": "living-room",
    "held": false,
    "name": "LEAF & LOFT Faux Olive Tree, 6 ft",
    "full_name": "Fake Olive Tree 6.0 Feet  -  Artificial Plants Indoor, Faux Olive Tree, Fake Tree for Home Decor, Faux Trees Indoor for Living Room, Office, Bedroom  -  Tall Artificial Trees for Home, Designer Tree",
    "hook": "A 6 foot faux olive tree with a natural trunk, a leafy height that fits beside a sofa.",
    "slug": "leaf-loft-faux-olive-tree-6-ft",
    "price": 134.0,
    "rating": 4.5,
    "review_count": 85,
    "image_url": "https://m.media-amazon.com/images/I/81Vi9E1rgQL._AC_SL1500_.jpg",
    "listed": "LEAF & LOFT Fake Olive Tree 6.0 Feet"
  },
  {
    "pick": 51,
    "asin": "B0H6WDWX9V",
    "room": "living-room",
    "held": false,
    "name": "Faux Olive Tree, 8 ft, UV Resistant, Black Planter",
    "full_name": "Large Faux Olive Tree 8ft with UV Resistant in Black Planter",
    "hook": "An 8 foot faux olive tree in a black planter, UV resistant so it can sit by a bright window.",
    "slug": "faux-olive-tree-8-ft-uv-resistant-black-planter",
    "price": 199.99,
    "rating": 4.5,
    "review_count": 71,
    "image_url": "https://m.media-amazon.com/images/I/81pi43jhNcL._AC_SL1500_.jpg",
    "listed": "REALEAD Large Artificial Olive Tree 8ft with Thick Trunk"
  },
  {
    "pick": 52,
    "asin": "B0C1HF25ZF",
    "room": "living-room",
    "held": false,
    "name": "Faux Olive Tree with Natural Wood Trunk, 7 ft",
    "full_name": "Faux Olive Tree with Natural Wood Trunk, 7ft, 1Pack",
    "hook": "A 7 foot faux olive tree with a real wood trunk, one piece that softens a tall corner.",
    "slug": "faux-olive-tree-with-natural-wood-trunk-7-ft",
    "price": 69.99,
    "rating": 4.6,
    "review_count": 1628,
    "image_url": "https://m.media-amazon.com/images/I/61KfhsiCenL._AC_SL1500_.jpg",
    "listed": "bellacat Faux Olive Tree with Natural Wood Trunk, 7ft"
  },
  {
    "pick": 53,
    "asin": "B0DXBRXPZL",
    "room": "living-room",
    "held": false,
    "name": "Kante Fluted Concrete Planter, 21.7 Inch, Weathered, Indoor Outdoor",
    "full_name": "Kante 21.7\" Fluted Concrete Planter, Round Weathered Finish, Indoor Outdoor",
    "hook": "A 21 inch fluted concrete planter in a weathered finish, indoor or outdoor, for a tree or a fern.",
    "slug": "kante-fluted-concrete-planter-21-7-inch-weathered-indoor-outdoor",
    "price": 79.95,
    "rating": 4.4,
    "review_count": 306,
    "image_url": "https://m.media-amazon.com/images/I/71+dST30jpL._AC_SL1500_.jpg",
    "listed": "Kante 21.7 inch Fluted Concrete Planter, Round Weathered"
  },
  {
    "pick": 54,
    "asin": "B0F53Q34GN",
    "room": "living-room",
    "held": false,
    "name": "Kante Black Concrete Planter, 24 Inch, All-Weather",
    "full_name": "Kante Black Concrete Planter 24\" Tall All-Weather Round Large Pot",
    "hook": "A 24 inch black concrete planter, all-weather and round, a weighty pot for a big indoor tree.",
    "slug": "kante-black-concrete-planter-24-inch-all-weather",
    "price": 127.99,
    "rating": 4.6,
    "review_count": 23,
    "image_url": "https://m.media-amazon.com/images/I/51Sb+gak-2L._AC_SL1500_.jpg",
    "listed": "Kante Large Round Tapered Black Concrete Planter 24 inch"
  },
  {
    "pick": 55,
    "asin": "B0GRZKJ1ZM",
    "room": "living-room",
    "held": true,
    "name": "Sereno Fiberstone Tapered Planter, Small, Ribbed Travertine Beige",
    "full_name": "Sereno Fiberstone Tapered Planter (S, Ribbed Travertine Beige)",
    "hook": "A tapered fiberstone planter in ribbed travertine beige, small size for a shelf or a side table.",
    "slug": "sereno-fiberstone-tapered-planter-small-ribbed-travertine-beige",
    "price": 79.99,
    "rating": 4.1,
    "review_count": 21,
    "image_url": "https://m.media-amazon.com/images/I/912-KLPEhRL._AC_SL1500_.jpg",
    "listed": "DEPLA LANE Sereno Fiberstone Tapered Planter"
  },
  {
    "pick": 56,
    "asin": "B0DQLTJZ3F",
    "room": "living-room",
    "held": false,
    "name": "Orbo Globe Sphere Planter, 29 Inch, Sand Stone, Indoor Outdoor",
    "full_name": "Orbo Globe Sphere Indoor/Outdoor Planter, 29x26in Sand Stone",
    "hook": "A 29 inch globe planter in sand stone, a sculptural sphere that holds a plant or stands alone.",
    "slug": "orbo-globe-sphere-planter-29-inch-sand-stone-indoor-outdoor",
    "price": 809.95,
    "rating": 4.8,
    "review_count": 7,
    "image_url": "https://m.media-amazon.com/images/I/71G0p5RqsKL._AC_SL1500_.jpg",
    "listed": "COSAPOTS Orbo Globe Sphere Indoor/Outdoor Planter"
  },
  {
    "pick": 57,
    "asin": "B0DKT9Q483",
    "room": "living-room",
    "held": false,
    "name": "Real Touch Faux Hydrangea Stems, 22 Inch, Cream White, 3 Pack",
    "full_name": "3Pcs Hydrangea Artificial Flowers, 22.44\" Real Touch Latex Faux Hydrangea with Long Stems & Leaves for Home Office Decor or Wedding, Party, Centerpieces, Floral Arrangements (Cream White)",
    "hook": "Three cream white hydrangea stems in real touch latex, 22 inches tall for a vase on the table.",
    "slug": "real-touch-faux-hydrangea-stems-22-inch-cream-white-3-pack",
    "price": 24.99,
    "rating": 4.4,
    "review_count": 167,
    "image_url": "https://m.media-amazon.com/images/I/71YgFOmqNkL._AC_SL1500_.jpg",
    "listed": "FLORRALIA 3Pcs Hydrangea Artificial Flowers 22.44 inch"
  },
  {
    "pick": 58,
    "asin": "B01MTKK8RN",
    "room": "living-room",
    "held": false,
    "name": "Royal Imports Glass Cylinder Vase, 8 Inch, Clear",
    "full_name": "Royal Imports Glass Cylinder Flower Vase 8\" Tall, 5\" Opening, Clear",
    "hook": "An 8 inch clear glass cylinder vase, the plain shape that makes grocery flowers look arranged.",
    "slug": "royal-imports-glass-cylinder-vase-8-inch-clear",
    "price": 17.99,
    "rating": 4.5,
    "review_count": 2338,
    "image_url": "https://m.media-amazon.com/images/I/61ubZmV35ZL._AC_SL1500_.jpg",
    "listed": "Royal Imports Glass Cylinder Flower Vase 8 x 8"
  },
  {
    "pick": 59,
    "asin": "B0DMD6ZWXH",
    "room": "living-room",
    "held": false,
    "name": "LuxenHome Rustic Ceramic Flower Vase, 11 Inch",
    "full_name": "LuxenHome Rustic Ceramic Flower Vase, 11\" Farmhouse Vintage Pottery Vases",
    "hook": "An 11 inch rustic ceramic vase with a vintage pottery finish, a single stem or a full bunch.",
    "slug": "luxenhome-rustic-ceramic-flower-vase-11-inch",
    "price": 64.99,
    "rating": 4.8,
    "review_count": 104,
    "image_url": "https://m.media-amazon.com/images/I/71zoeeQV86L._AC_SL1500_.jpg",
    "listed": "LuxenHome Rustic Ceramic Flower Vase, 11 inch Farmhouse"
  },
  {
    "pick": 60,
    "asin": "B0DPBZ465V",
    "room": "living-room",
    "held": false,
    "name": "Mitt&Ditt Ceramic Flower Vase, 5.3 Inch, Off-White",
    "full_name": "Mitt&Ditt Ceramic Flower Vase, 5.3 inch Off-White Farmhouse Rustic Vase, Handcrafted Weathered Pottery Vases, Small Flower Terracotta Vases for Home Decor, Living Room, Table, Shelf",
    "hook": "A small off-white ceramic vase at 5.3 inches, handcrafted and weathered like an old pottery find.",
    "slug": "mitt-ditt-ceramic-flower-vase-5-3-inch-off-white",
    "price": 21.84,
    "rating": 4.7,
    "review_count": 1142,
    "image_url": "https://m.media-amazon.com/images/I/81mQC2OJXBL._AC_SL1500_.jpg",
    "listed": "Mitt&Ditt Ceramic Flower Vase, 5.3 inch Off-White Farmhouse"
  },
  {
    "pick": 61,
    "asin": "B0D3FWLWFT",
    "room": "living-room",
    "held": false,
    "name": "Melorca&Guilla Faux Myrtle Branches, 43 Inch, 4 Pack",
    "full_name": "Melorca&Guilla Artificial Plants,4PCS 43.3\" Green Faux Branches for Vase,Faux Greenery Stems Vase Branches Fake Plants Artificial Branches for Shop Garden Office Home Décor (4, Myrtus communis)",
    "hook": "Four 43 inch faux myrtle branches, tall green stems that fill a floor vase without water.",
    "slug": "melorca-guilla-faux-myrtle-branches-43-inch-4-pack",
    "price": 36.99,
    "rating": 4.5,
    "review_count": 350,
    "image_url": "https://m.media-amazon.com/images/I/61yt-wMjoeL._AC_SL1500_.jpg",
    "listed": "Melorca&Guilla Artificial Plants, 4PCS 43.3 inch Green Faux"
  },
  {
    "pick": 62,
    "asin": "B0GS9N54NW",
    "room": "living-room",
    "held": false,
    "name": "Faux Berry Stems, 43 Inch, White, 3 Pack",
    "full_name": "43\" Faux Berry Stems for Vase Fake Branches for Vase Realistic Artificial Floral Picks for DIY Bouquet, Shower, Farmhouse Mantel, Home Decor (3 Pcs White)",
    "hook": "Three white berry stems at 43 inches, a light branch for a tall vase or a mantel arrangement.",
    "slug": "faux-berry-stems-43-inch-white-3-pack",
    "price": 47.99,
    "rating": 4.3,
    "review_count": 32,
    "image_url": "https://m.media-amazon.com/images/I/814VG8euQoL._AC_SL1500_.jpg",
    "listed": "ZJGXH 43 inch Faux Berry Stems for Vase"
  },
  {
    "pick": 63,
    "asin": "B0F62XYDK2",
    "room": "living-room",
    "held": false,
    "name": "Faux Olive Branches, 18 Inch, 12 Pack",
    "full_name": "12PCS 18Inch Faux Olive Branches for Vase,Olive Tree Branches",
    "hook": "Twelve 18 inch olive branches, enough stems to fill one vase properly and keep it full.",
    "slug": "faux-olive-branches-18-inch-12-pack",
    "price": 39.98,
    "rating": 4.6,
    "review_count": 519,
    "image_url": "https://m.media-amazon.com/images/I/715YMlK1y3L._AC_SL1500_.jpg",
    "listed": "Leftover 12PCS 18Inch Faux Olive Branches for Vase"
  },
  {
    "pick": 64,
    "asin": "B0GPWC4PYG",
    "room": "living-room",
    "held": false,
    "name": "Faux Silk Pompon Mum Stems, Burgundy, 9 Pack",
    "full_name": "9pcs Faux Silk Pompon Mum Small Chrysanthemum Ball Burgundy",
    "hook": "Nine burgundy pompon mum stems in faux silk, small round blooms that add a deep warm colour.",
    "slug": "faux-silk-pompon-mum-stems-burgundy-9-pack",
    "price": 28.99,
    "rating": 4.6,
    "review_count": 556,
    "image_url": "https://m.media-amazon.com/images/I/71KlK5X5eAL._AC_SL1500_.jpg",
    "listed": "DuHouse 9pcs Faux Silk Pompon Mum"
  },
  {
    "pick": 65,
    "asin": "B0DHCLFR2X",
    "room": "living-room",
    "held": false,
    "name": "Faux Silk Hydrangea Heads, Rose Red, 8 Pack",
    "full_name": "Artificial Flower Fake Silk Hydrangea Heads Bouquet with Stems Bulk for Fall Decoration Table Center Christmas Indoor Outdoor Faux Floral Realistic with Leaves Plants Crafts 8PCS(Rose red)",
    "hook": "Eight rose red hydrangea heads in faux silk, a full bouquet for a vase without a florist.",
    "slug": "faux-silk-hydrangea-heads-rose-red-8-pack",
    "price": 35.99,
    "rating": 4.5,
    "review_count": 246,
    "image_url": "https://m.media-amazon.com/images/I/81gdUgk6Z4L._AC_SL1500_.jpg",
    "listed": "Uqueeten Artificial Flower Fake Silk Hydrangea Heads"
  },
  {
    "pick": 66,
    "asin": "B0HNJX96N1",
    "room": "living-room",
    "held": true,
    "name": "SIGNLEADER Framed Wall Art, 36 x 36, Moody Sunset Print",
    "full_name": "SIGNLEADER 36\"x36\" Large Framed Wall Art Moody Sunset Print",
    "hook": "A 36 inch square framed print of a moody sunset, a dark, warm piece for a plain wall.",
    "slug": "signleader-framed-wall-art-36-x-36-moody-sunset-print",
    "price": 99.99,
    "rating": 3.6,
    "review_count": 47,
    "image_url": "https://m.media-amazon.com/images/I/61ygQow1OKL._AC_SL1500_.jpg",
    "listed": "SIGNLEADER 36x36 Large Framed Wall Art, Moody Landscape Brown"
  },
  {
    "pick": 67,
    "asin": "B0DN4WBCGC",
    "room": "living-room",
    "held": true,
    "name": "Framed Wall Art, 72 x 72, Rustic Industrial Dark Abstract",
    "full_name": "72\"x72\" XL Framed Wall Art - Decor Rustic Industrial Dark Abstract (Frame Assembly Required)",
    "hook": "A 72 inch framed abstract in a dark rustic industrial finish, an oversized piece for a big wall.",
    "slug": "framed-wall-art-72-x-72-rustic-industrial-dark-abstract",
    "price": 299.98,
    "rating": 3.6,
    "review_count": 47,
    "image_url": "https://m.media-amazon.com/images/I/81QR5Zo4JLL._AC_SL1500_.jpg",
    "listed": "SIGNLEADER 72x72 XL Framed Wall Art, Dark Rustic Grunge Abstract"
  },
  {
    "pick": 69,
    "asin": "B0BZVR6F81",
    "room": "living-room",
    "held": false,
    "name": "Stanbroil Ceramic Fire Pit Balls, 5 Inch, 6 Piece Set, Black",
    "full_name": "Stanbroil 5 Inch Ceramic Fire Pit Balls, 6-Piece Set, Black",
    "hook": "Six 5 inch black ceramic fire pit balls, a tidy cover that dresses the fire bowl between nights.",
    "slug": "stanbroil-ceramic-fire-pit-balls-5-inch-6-piece-set-black",
    "price": 75.99,
    "rating": 4.4,
    "review_count": 374,
    "image_url": "https://m.media-amazon.com/images/I/61EZEOBoC9L._AC_SL1500_.jpg",
    "listed": "Stanbroil 5 Inch Ceramic Fire Pit Balls, 6-Piece Set, Black"
  },
  {
    "pick": 70,
    "asin": "3967041581",
    "room": "living-room",
    "held": false,
    "name": "Stillness: An Exploration of Japanese Aesthetics in Architecture and Design",
    "full_name": "Stillness: An Exploration of Japanese Aesthetics in Architecture and Design",
    "hook": "A hardcover on Japanese aesthetics in architecture and design, a quiet book for the coffee table.",
    "slug": "stillness-an-exploration-of-japanese-aesthetics-in-architecture-and-design",
    "price": 58.4,
    "rating": 4.7,
    "review_count": 103,
    "image_url": "https://m.media-amazon.com/images/I/615FQrQcDLL._AC_SL1500_.jpg",
    "listed": "Architects Norm, Stillness: An Exploration of Japanese Aesthetics, coffee table book"
  },
  {
    "pick": 71,
    "asin": "B0DXKSH6TY",
    "room": "entryway",
    "held": false,
    "name": "Faux Marble Entryway Console Table, 53 Inch, Beige",
    "full_name": "53.15\" Faux Marble Pattern Entryway Table - Modern Narrow Console Table for Living Room and Hallway,Beige",
    "hook": "A 53 inch narrow console table in a faux marble pattern, beige, sized for an entryway wall.",
    "slug": "faux-marble-entryway-console-table-53-inch-beige",
    "price": 174.99,
    "rating": 4.8,
    "review_count": 20,
    "image_url": "https://m.media-amazon.com/images/I/81fM8whRLjL._AC_SL1500_.jpg",
    "listed": "HanStrong 53.15 inch Faux Marble Pattern Entryway Table"
  },
  {
    "pick": 72,
    "asin": "B0D6782VFX",
    "room": "entryway",
    "held": false,
    "name": "Vintage Distressed Runner Rug, 3 x 12, Brown",
    "full_name": "Brown Runner Rug 3x12 Vintage Traditional Distressed",
    "hook": "A 12 foot brown runner in a faded vintage pattern, the length a hallway or entryway wants.",
    "slug": "vintage-distressed-runner-rug-3-x-12-brown",
    "price": 49.99,
    "rating": 4.4,
    "review_count": 2648,
    "image_url": "https://m.media-amazon.com/images/I/81umDq5ZM4L._AC_SL1500_.jpg",
    "listed": "PureCozy Brown Runner Rug 3x12, Vintage Traditional"
  },
  {
    "pick": 73,
    "asin": "B00M1ZH5H8",
    "room": "entryway",
    "held": true,
    "name": "MACKENZIE-CHILDS Coir Front Door Mat, 24 x 57, Awning Stripe",
    "full_name": "MACKENZIE-CHILDS Coir Front-Door Mat, 24x57, Awning Stripe",
    "hook": "A 24 by 57 coir doormat in an awning stripe, the first thing at the door and the last to go.",
    "slug": "mackenzie-childs-coir-front-door-mat-24-x-57-awning-stripe",
    "price": 219.95,
    "rating": 4.2,
    "review_count": 21,
    "image_url": "https://m.media-amazon.com/images/I/814etN62nbL._AC_SL1500_.jpg",
    "listed": "MACKENZIE-CHILDS Coir Front-Door Mat, 24x57, Awning Stripe"
  },
  {
    "pick": 74,
    "asin": "B073PPY6P1",
    "room": "entryway",
    "held": false,
    "name": "KOUBOO Rattan Kobo Round Storage Basket, Large, Gray Brown",
    "full_name": "KOUBOO Rattan Kobo Round Storage Basket with Handles, Gray Brown, Large",
    "hook": "A large round rattan basket in gray brown with handles, a soft spot for throws or entryway shoes.",
    "slug": "kouboo-rattan-kobo-round-storage-basket-large-gray-brown",
    "price": 94.5,
    "rating": 4.7,
    "review_count": 171,
    "image_url": "https://m.media-amazon.com/images/I/61XnCpBiFnL._AC_SL1500_.jpg",
    "listed": "KOUBOO Rattan Kobo Round Storage Basket with Handles"
  },
  {
    "pick": 75,
    "asin": "B0CHK2R2V9",
    "room": "entryway",
    "held": false,
    "name": "Hobby Lobby Distressed Ceramic Decorative Bowl, Light Gray",
    "full_name": "Hobby Lobby Distressed Light Gray Ceramic Decorative Bowl",
    "hook": "A light gray ceramic bowl with a distressed finish, a catchall for keys on a console or a shelf.",
    "slug": "hobby-lobby-distressed-ceramic-decorative-bowl-light-gray",
    "price": 17.99,
    "rating": 4.7,
    "review_count": 52,
    "image_url": "https://m.media-amazon.com/images/I/61N2Js-L9tL._AC_SL1500_.jpg",
    "listed": "Hobby Lobby Distressed Light Gray Ceramic Decorative Bowl"
  },
  {
    "pick": 76,
    "asin": "B0D9WGM3V5",
    "room": "entryway",
    "held": false,
    "name": "Bloomingville Stoneware Bowl with Orbs, 9.75 Inch, Black",
    "full_name": "Bloomingville 9.75 Inches Stoneware Bowl with Orbs and Reactive Glaze, Black",
    "hook": "A 9.75 inch black stoneware bowl with orb details and a reactive glaze, a textured centrepiece.",
    "slug": "bloomingville-stoneware-bowl-with-orbs-9-75-inch-black",
    "price": 26.99,
    "rating": 4.8,
    "review_count": 216,
    "image_url": "https://m.media-amazon.com/images/I/71XttJ+kGML._AC_SL1500_.jpg",
    "listed": "Bloomingville 9.75 Inches Stoneware Bowl with Orbs"
  },
  {
    "pick": 77,
    "asin": "B07KGMZMCR",
    "room": "entryway",
    "held": true,
    "name": "Signature Design by Ashley Posy Decorative Tray, Large, Gold",
    "full_name": "Signature Design by Ashley Posy Decorative Tray, Large Gold Rectangle",
    "hook": "A large rectangular gold tray, the base for a console arrangement of keys, candle and bowl.",
    "slug": "signature-design-by-ashley-posy-decorative-tray-large-gold",
    "price": 64.95,
    "rating": 5.0,
    "review_count": 110,
    "image_url": "https://m.media-amazon.com/images/I/610yCGi6WdL._AC_SL1500_.jpg",
    "listed": "Signature Design by Ashley Posy Decorative Tray, Large"
  },
  {
    "pick": 78,
    "asin": "B0CK8MDV67",
    "room": "entryway",
    "held": false,
    "name": "Meridian Furniture Robertson Boucle Bench, 60 Inch, Brown",
    "full_name": "Meridian Furniture 22001Brown Robertson Collection Art Deco Bench with Luxurious Brown Boucle Fabric and Rich Natural Oak Finish, 60.5\" W x 18\" D x 16\" H, Brown",
    "hook": "A 60 inch art deco bench in brown boucle with a natural oak finish, a seat for the entry or bed.",
    "slug": "meridian-furniture-robertson-boucle-bench-60-inch-brown",
    "price": 419.38,
    "rating": 4.5,
    "review_count": 32,
    "image_url": "https://m.media-amazon.com/images/I/71NiRBSXU8L._AC_SL1500_.jpg",
    "listed": "Meridian Furniture 22001Brown Robertson Bench"
  },
  {
    "pick": 79,
    "asin": "B0GC8317FH",
    "room": "dining-room",
    "held": false,
    "name": "Jofran Gwen Upholstered Counter Stool with Arms, Set of 4, Natural",
    "full_name": "Jofran Gwen Natural Upholstered Counter Stool with Arms  -  Versatile Barstools  -  Stylish Seating for Kitchen Dining Room or Home Bar, Natural, Modern Counter Stools, Set of 4",
    "hook": "Four natural upholstered counter stools with arms, a matched set that seats the whole island.",
    "slug": "jofran-gwen-upholstered-counter-stool-with-arms-set-of-4-natural",
    "price": 1299.99,
    "rating": 4.6,
    "review_count": 113,
    "image_url": "https://m.media-amazon.com/images/I/51VUhZcBmjL._AC_SL1500_.jpg",
    "listed": "Jofran Inc. Gwen Natural Upholstered Counter Stool"
  },
  {
    "pick": 80,
    "asin": "B0FKN66N5X",
    "room": "dining-room",
    "held": false,
    "name": "Faux Marble Round Dining Table, 45 Inch, Black and White",
    "full_name": "Faux Marble Round Dining Table for 4/5/6, 45\" Modern Round Dining Table with Stable Pedestal for Kitchen,Living Room,Apartment,Restaurant Black-White (Wood)",
    "hook": "A 45 inch round dining table on a stable pedestal, faux marble top with a black and white base.",
    "slug": "faux-marble-round-dining-table-45-inch-black-and-white",
    "price": 439.0,
    "rating": 4.5,
    "review_count": 47,
    "image_url": "https://m.media-amazon.com/images/I/71oDDMkeCIL._AC_SL1500_.jpg",
    "listed": "CRIPNAS Marble-Look Round Dining Table for 4-6, 45 inch"
  },
  {
    "pick": 81,
    "asin": "B0BT2259F6",
    "room": "dining-room",
    "held": false,
    "name": "Capital Lighting Delaney Rope Drum Pendant, Matte Brass",
    "full_name": "Capital Lighting 349842MA Delaney Modern Hand-Wrapped Rope Drum Pendant Ceiling Light Fixture, 4-Light 240 Total Watts, 16\" H x 30\" W, Matte Brass",
    "hook": "A hand wrapped rope drum pendant in matte brass, four lights over a dining table.",
    "slug": "capital-lighting-delaney-rope-drum-pendant-matte-brass",
    "price": 978.0,
    "rating": 4.4,
    "review_count": 29,
    "image_url": "https://m.media-amazon.com/images/I/61TvAQmzipL._AC_SL1500_.jpg",
    "listed": "Capital Lighting Fixture 349842MA Delaney Modern Pendant"
  },
  {
    "pick": 82,
    "asin": "B0FMR511SY",
    "room": "dining-room",
    "held": false,
    "name": "Wagon Wheel Chandelier, 60 Inch, 36 Light, Black",
    "full_name": "Black Extra Large Wagon Wheel Chandelier, 60 inch 36 Lights",
    "hook": "A 60 inch black wagon wheel chandelier with 36 lights, a big fixture for a long table or a tall room.",
    "slug": "wagon-wheel-chandelier-60-inch-36-light-black",
    "price": 239.99,
    "rating": 4.5,
    "review_count": 71,
    "image_url": "https://m.media-amazon.com/images/I/715DsKAQURL._AC_SL1500_.jpg",
    "listed": "SJCCDSGS Black Extra Large Wagon Wheel Chandelier, 60 inch"
  },
  {
    "pick": 83,
    "asin": "B09FJLLR63",
    "room": "kitchen",
    "held": false,
    "name": "Matte Gold Silverware Set, 30 Piece, Service for 6",
    "full_name": "Matte Gold Silverware Set for 6,Modern Stainless Steel Brushed Cutlery Set,30-Pieces Heavy Duty Flatware Set,Knives Spoons and Forks Set Utensils Set,Satin Finish,Dishwasher Safe",
    "hook": "A 30 piece flatware set in brushed matte gold, service for six with a satin finish.",
    "slug": "matte-gold-silverware-set-30-piece-service-for-6",
    "price": 46.99,
    "rating": 4.4,
    "review_count": 741,
    "image_url": "https://m.media-amazon.com/images/I/61QWrY9nxeL._AC_SL1500_.jpg",
    "listed": "Lemeya Matte Gold Silverware Set for 4, Modern Stainless"
  },
  {
    "pick": 84,
    "asin": "B0F1FZ3WZ1",
    "room": "kitchen",
    "held": false,
    "name": "Bamboo Expandable Silverware Drawer Organizer",
    "full_name": "Bamboo Silverware Drawer Organizer, 17.72-29.53 Inch Expandable Large Kitchen Drawer Organizer, 5-8 Slot Flatware with Removable Card Slots & Knife Block for Spoon Butter Knive, Natural",
    "hook": "An expandable bamboo drawer organizer with knife block and card slots, sized for a wide drawer.",
    "slug": "bamboo-expandable-silverware-drawer-organizer",
    "price": 45.99,
    "rating": 4.4,
    "review_count": 212,
    "image_url": "https://m.media-amazon.com/images/I/71-RmsRUdAL._AC_SL1500_.jpg",
    "listed": "Landmok Bamboo Silverware Drawer Organizer"
  },
  {
    "pick": 85,
    "asin": "B0BDKLQZYL",
    "room": "kitchen",
    "held": false,
    "name": "Refrigerator Drink Organizer, Holds 30 Cans",
    "full_name": "Drink Organizer for Fridge,Holds 30 Cans",
    "hook": "A fridge drink organizer that holds 30 cans in rows, so the back of the shelf stops vanishing.",
    "slug": "refrigerator-drink-organizer-holds-30-cans",
    "price": 32.39,
    "rating": 4.5,
    "review_count": 2194,
    "image_url": "https://m.media-amazon.com/images/I/61uqOhwZC5L._AC_SL1500_.jpg",
    "listed": "SZNLZQ Drink Organizer for Fridge, Holds 30 Cans"
  },
  {
    "pick": 86,
    "asin": "B09SKQ3BG9",
    "room": "kitchen",
    "held": false,
    "name": "SAVVY & SORTED Pantry Labels, 180 Labels, Black",
    "full_name": "SAVVY & SORTED Black Labels for Containers, 180 Kitchen Labels for Food Storage Container, Pantry Labels for Food Storage, Organize Pantry Essentials Canister Label",
    "hook": "180 black pantry labels for containers, one matching set that makes a shelf read as planned.",
    "slug": "savvy-sorted-pantry-labels-180-labels-black",
    "price": 29.99,
    "rating": 4.7,
    "review_count": 1359,
    "image_url": "https://m.media-amazon.com/images/I/81AIkalaogL._AC_SL1500_.jpg",
    "listed": "SAVVY & SORTED Black Labels for Containers, 180 Kitchen Labels"
  },
  {
    "pick": 87,
    "asin": "B0GL2M1PLM",
    "room": "kitchen",
    "held": false,
    "name": "MCGOR Wireless Under Cabinet Lights, 14.7 Inch, 5 Pack",
    "full_name": "MCGOR 14.7inch Under Cabinet Lighting, Wireless Motion Sensor Light,5 Pack",
    "hook": "Five wireless motion sensor lights at 14.7 inches, stick them under a cabinet and the counter glows.",
    "slug": "mcgor-wireless-under-cabinet-lights-14-7-inch-5-pack",
    "price": 63.99,
    "rating": 4.6,
    "review_count": 511,
    "image_url": "https://m.media-amazon.com/images/I/71y1qoxge1L._AC_SL1500_.jpg",
    "listed": "MCGOR 14.7inch Under Cabinet Lighting, Wireless Motion Sensor"
  },
  {
    "pick": 88,
    "asin": "B0HPFDKPQ3",
    "room": "bathroom",
    "held": true,
    "name": "Jessy Home 8 Piece Towel Set, Blue",
    "full_name": "Jessy Home Blue 8-Piece Towel Set, 2 Bath Towels, 2 Hand Towels, 2 Washcloths, 2 Leaf Pattern Cleaning Towels, Highly Absorbent Soft Towels for Bathroom, Hotel & Spa",
    "hook": "An eight piece towel set in blue, two bath towels, two hand towels, two washcloths and two extras.",
    "slug": "jessy-home-8-piece-towel-set-blue",
    "price": 59.99,
    "rating": null,
    "review_count": null,
    "image_url": "https://m.media-amazon.com/images/I/91N9KIdDb7L._AC_SL1500_.jpg",
    "listed": "Jessy Home 8-Piece Premium Towel Set"
  },
  {
    "pick": 89,
    "asin": "B0B42CWYSL",
    "room": "bathroom",
    "held": false,
    "name": "Glass Hand Soap Dispenser, 10 oz, Gold Pump, Green",
    "full_name": "10oz/300ml Hand Soap Dispenser Bathroom, Kitchen Soap Dispenser, Glass Soap Dispenser with Gold Rust Proof Pump, Liquid Soap Dispenser with Elegant and Beautiful Color (Green)",
    "hook": "A 10 ounce green glass soap dispenser with a gold pump that will not rust by the sink.",
    "slug": "glass-hand-soap-dispenser-10-oz-gold-pump-green",
    "price": 14.99,
    "rating": 4.5,
    "review_count": 291,
    "image_url": "https://m.media-amazon.com/images/I/71GKT1++kuL._AC_SL1500_.jpg",
    "listed": "IVAILEX 10oz Hand Soap Dispenser"
  },
  {
    "pick": 90,
    "asin": "B0H5V65BZ5",
    "room": "bathroom",
    "held": false,
    "name": "Natural Marble Tray Pedestal Stand, 16 Inch",
    "full_name": "16\"x4\" Natural Marble Tray Pedestal Stand, Bathroom Counter Vanity Trays",
    "hook": "A 16 inch natural marble pedestal tray, a raised spot for soap and lotion on the vanity.",
    "slug": "natural-marble-tray-pedestal-stand-16-inch",
    "price": 36.99,
    "rating": 4.9,
    "review_count": 35,
    "image_url": "https://m.media-amazon.com/images/I/61SHcvRgFiL._AC_SL1500_.jpg",
    "listed": "Erongoo 16x4 Natural Marble Tray Pedestal Stand"
  },
  {
    "pick": 91,
    "asin": "B0HGKB3ZH3",
    "room": "bathroom",
    "held": true,
    "name": "simplehuman Liquid Sensor Pump, 9 oz, Nebula Steel",
    "full_name": "simplehuman Liquid Sensor Pump, 9 oz Automatic Soap Dispenser for Kitchen and Bathroom, Touchless Motion Sensor, Variable Dispense, Rechargeable, No-Drip Spout, Nebula Steel",
    "hook": "A 9 ounce touchless soap dispenser in nebula steel, rechargeable and no drip at the spout.",
    "slug": "simplehuman-liquid-sensor-pump-9-oz-nebula-steel",
    "price": 79.99,
    "rating": 4.0,
    "review_count": 1639,
    "image_url": "https://m.media-amazon.com/images/I/418h7MehuAL._AC_SL1500_.jpg",
    "listed": "simplehuman Liquid Sensor Pump, 9 oz Automatic Soap Dispenser"
  },
  {
    "pick": 92,
    "asin": "B0FZXTPKZP",
    "room": "bathroom",
    "held": false,
    "name": "Chesapeake Bay Salted Sands Candle, 11 oz",
    "full_name": "Chesapeake Bay, 11oz Salted Sands Scented Candle, Mood Evoking Fragrance, Textured Sea Glass-Inspired Jar, Premium Soy Blend Wax with Essential Oils, Coastal Fragrance for Home Décor or Gifting",
    "hook": "An 11 ounce soy blend candle in a salted sands scent, a coastal note in a sea glass jar.",
    "slug": "chesapeake-bay-salted-sands-candle-11-oz",
    "price": 17.45,
    "rating": 4.3,
    "review_count": 532,
    "image_url": "https://m.media-amazon.com/images/I/612RkDDUDiL._AC_SL1500_.jpg",
    "listed": "Chesapeake Bay Candle, 11oz Salted Sands"
  },
  {
    "pick": 93,
    "asin": "B0BTRQTT5Z",
    "room": "bathroom",
    "held": false,
    "name": "Wicker Toilet Tank Storage Baskets, 3 Section, 2 Pack",
    "full_name": "2 Pack 3 Section Wicker Storage Baskets Toilet Basket Tank Topper Natural Handmade Woven Storage Basket Rectangular Toilet Paper Organizer Basket with Dividers for Bathroom (Vertical Texture)",
    "hook": "Two three section wicker baskets that sit on the toilet tank, a tidy home for the small extras.",
    "slug": "wicker-toilet-tank-storage-baskets-3-section-2-pack",
    "price": 29.99,
    "rating": 4.8,
    "review_count": 18,
    "image_url": "https://m.media-amazon.com/images/I/91Hvo6IXzWL._AC_SL1500_.jpg",
    "listed": "Ferraycle 2 Pack 3 Section Wicker Storage Baskets, Toilet Basket"
  },
  {
    "pick": 94,
    "asin": "B075JCRK65",
    "room": "organization",
    "held": false,
    "name": "Oirlv Stackable Linen Jewelry Tray",
    "full_name": "Oirlv Stackable Jewelry Tray,Linen Jewelry Organizer for Drawer",
    "hook": "A stackable linen jewelry tray that turns a tangled drawer into neat rows of rings and chains.",
    "slug": "oirlv-stackable-linen-jewelry-tray",
    "price": 22.99,
    "rating": 4.6,
    "review_count": 211,
    "image_url": "https://m.media-amazon.com/images/I/61Xe2OBp1ZL._AC_SL1500_.jpg",
    "listed": "Oirlv Linen Jewelry Tray, Jewelry Drawer Organizer"
  },
  {
    "pick": 95,
    "asin": "B0G7DXNPSG",
    "room": "organization",
    "held": false,
    "name": "Adjustable Purse Organizer with Clear Dividers",
    "full_name": "Bag & Purse Organizer for Closet: Adjustable Clear Dividers",
    "hook": "Adjustable clear dividers that line a shelf and keep handbags standing upright in a row.",
    "slug": "adjustable-purse-organizer-with-clear-dividers",
    "price": 32.99,
    "rating": 4.3,
    "review_count": 919,
    "image_url": "https://m.media-amazon.com/images/I/71hu-X1K8YL._AC_SL1500_.jpg",
    "listed": "SortNStore Bag & Purse Organizer for Closet"
  },
  {
    "pick": 96,
    "asin": "B0GY4C1YXV",
    "room": "organization",
    "held": false,
    "name": "HBlife Acrylic Purse Organizer, 4 Pack, Clear",
    "full_name": "HBlife Acrylic Purse Organizer for Closet 4 Pack, 4 Sections Widened Clear Handbag Storage Shelf Bag Organizer Clutch Dividers for Shelf Closet Organizers and Storage",
    "hook": "Four clear acrylic purse organizers, widened sections that hold totes and clutches in line.",
    "slug": "hblife-acrylic-purse-organizer-4-pack-clear",
    "price": 39.99,
    "rating": 4.5,
    "review_count": 64,
    "image_url": "https://m.media-amazon.com/images/I/81JUcXGzD7L._AC_SL1500_.jpg",
    "listed": "HBlife Purse Storage Organizer for Closet, Clear"
  },
  {
    "pick": 98,
    "asin": "B0DHCMVDTN",
    "room": "bedroom",
    "held": true,
    "name": "Modern French Retro Wall Sconce, Black",
    "full_name": "Modern Wall Sconce, European Wall Light French Retro Simple Style Set of Wall Lights Bedroom Hallway Wall Lamp Embedded Wall Lighting E27 Bulb Base Copper Black Stent(Black)",
    "hook": "A black wall sconce with a copper black stent and an E27 socket, a slim light for a hallway.",
    "slug": "modern-french-retro-wall-sconce-black",
    "price": 235.0,
    "rating": 1.0,
    "review_count": 1,
    "image_url": "https://m.media-amazon.com/images/I/51-a-t1WcHL._AC_SL1500_.jpg",
    "listed": "Ze Dang Modern Wall Sconce, European Wall Light"
  },
  {
    "pick": 99,
    "asin": "B0HKSFTBRJ",
    "room": "bedroom",
    "held": true,
    "name": "L LOHAS Sunset Night Light, Plug In, 2 Pack",
    "full_name": "L LOHAS LED Night Light Projector, Sunset Night Lights Plug into Wall 2Pack",
    "hook": "Two plug in sunset night lights that cast a warm projector glow on a bedroom wall.",
    "slug": "l-lohas-sunset-night-light-plug-in-2-pack",
    "price": 35.99,
    "rating": 4.8,
    "review_count": null,
    "image_url": "https://m.media-amazon.com/images/I/71Va5o38YdL._AC_SL1500_.jpg",
    "listed": "L LOHAS LED Night Light, Plug into Wall, Projector"
  },
  {
    "pick": 100,
    "asin": "B0BQ75YB11",
    "room": "kitchen",
    "held": true,
    "name": "SUNVIE Plug-In LED Spot Lights, 2 Pack, Dimmable",
    "full_name": "SUNVIE 2 Pack 3CCT & Dimmable 120V Plug-in LED Spot Lights Indoor",
    "hook": "Two plug in LED spot lights, dimmable with three colour temperatures, for a cabinet or a shelf.",
    "slug": "sunvie-plug-in-led-spot-lights-2-pack-dimmable",
    "price": 34.99,
    "rating": 4.2,
    "review_count": 444,
    "image_url": "https://m.media-amazon.com/images/I/71Btnv-wAbL._AC_SL1500_.jpg",
    "listed": "SUNVIE 2 Pack 3CCT & Dimmable 120V Plug-in LED Wall Lights"
  },
  {
    "pick": 101,
    "asin": "B088RHFSKP",
    "room": "living-room",
    "held": false,
    "name": "T10 E26 LED Bulb, 60 Watt, Dimmable, Soft White, 2700K",
    "full_name": "T10 E26 Led Bulb 60 watt,Dimmable,Soft White Light Bulbs,2700K",
    "hook": "A dimmable soft white T10 bulb at 2700K, the long tube shape made for a table lamp or a sconce.",
    "slug": "t10-e26-led-bulb-60-watt-dimmable-soft-white-2700k",
    "price": 25.99,
    "rating": 4.6,
    "review_count": 1215,
    "image_url": "https://m.media-amazon.com/images/I/71s1RaVXfwL._AC_SL1500_.jpg",
    "listed": "LiteHistory T10 E26 Led Bulb, 60 watt, Dimmable, Soft White"
  },
  {
    "pick": 105,
    "asin": "B0G4NPX4P4",
    "room": "patio",
    "held": false,
    "name": "365 Curb Appeal Faux Succulent Topiary Ball, 23 Inch",
    "full_name": "365 Curb Appeal 23\" XL Faux Topiary Balls, Succulent Topiary Balls, 1 Pack",
    "hook": "A 23 inch faux succulent topiary ball, an oversized green sphere for a patio pot or a porch.",
    "slug": "365-curb-appeal-faux-succulent-topiary-ball-23-inch",
    "price": 199.99,
    "rating": 4.6,
    "review_count": 198,
    "image_url": "https://m.media-amazon.com/images/I/81lEaRK3t2L._AC_SL1500_.jpg",
    "listed": "365 Curb Appeal 23 inch XL Faux Topiary Balls"
  },
  {
    "pick": 106,
    "asin": "B0D892VD9M",
    "room": "patio",
    "held": true,
    "name": "Planika BINO Outdoor Gas Fireplace Column, Black",
    "full_name": "Planika BINO Outdoor Gas Fireplace - Fire Column with Glass Shield for Patio or Gardens (Outdoor Cover Incl) (Black)",
    "hook": "A black outdoor gas fire column with a glass shield and cover, a warm centrepiece for a patio.",
    "slug": "planika-bino-outdoor-gas-fireplace-column-black",
    "price": 350.0,
    "rating": 4.0,
    "review_count": 76,
    "image_url": "https://m.media-amazon.com/images/I/51pvlmpc21L._AC_SL1500_.jpg",
    "listed": "Planika BINO Outdoor Gas Fireplace, Fire Column"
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
    check(r.name && r.hook, `${r.asin} has no title or hook`);
    check(!DASHES.test(r.name + r.hook + r.full_name), `${r.asin} carries an em-dash or en-dash`);
    check(r.image_url, `${r.asin} has no image`);
    check(r.slug === slugOf(r.name), `${r.asin} slug is not the name slug`);
    check(r.hook.length >= 60 && r.hook.length <= 130, `${r.asin} hook is ${r.hook.length} chars`);
    if (r.held) {
      const okHold = r.rating === null || r.rating < 4.3 || r.pick === 77 || r.pick === 99;
      check(okHold, `${r.asin} is parked but rates ${r.rating}`);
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
    const [w, h] = await imageSize(r.image_url);
    const tag = BOOK_ASINS.includes(r.asin) ? BOOK_TAG : TAG;
    const url = "https://www.amazon.com/dp/" + r.asin + tag;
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
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
