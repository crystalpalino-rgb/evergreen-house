/**
 * Wire wiring batch 2026-12-27-03 (Crystal's batch 3, kitchen and hosting, 59 picks):
 * 56 rows load, 50 active and 6 parked inactive.
 *
 * Brief: /home/team/shared/content/wire-brief-2026-12-27-03.md
 * Verified manifest (live reads 2026-12-27):
 *   /home/team/shared/curation/wiring-batch-2026-12-27-03-verified.json
 *
 * - Active (50): stars 4.3 or better AND a live buy box. Destinations from each
 *   pick: dining-room 41, kitchen 9, living-room 3, pantry 2, entryway 1.
 * - Parked (is_active = false, 6, all below 4.3): picks 4 (4.2), 23 (4.0),
 *   32 (4.2), 33 (3.9), 40 (4.1), 50 (3.0). Nothing deleted. Pick 32 is not
 *   swapped for the duplicate listing; that is an owner call.
 * - Left out, not loaded (3 in left_out): pick 42 KLM corner shelf (no listing
 *   surfaced), pick 46 MACIFECI dessert set (search not reviewed, back in the
 *   queue), pick 58 bamboo charcuterie topper (no non-personalised 4-piece set).
 * - Live prices differ from Crystal's stated prices on several picks; the live
 *   price is loaded and the read date (2026-12-27) recorded. Where the colourway
 *   was not named, the colourway read on the day is loaded and noted.
 * - Images: the manifest image column carried a placeholder on most picks, so
 *   each image URL was read from the product page's main image and downloaded
 *   (200, image/*, 5 KB or more) before writing.
 * - Every outbound link carries crystalcost09-20 (owner 207; no book picks).
 *
 * Usage:
 *   bun scripts/apply-wire-batch-2026-12-27-03.mjs --dry-run
 *   bun scripts/apply-wire-batch-2026-12-27-03.mjs --apply
 *   bun scripts/apply-wire-batch-2026-12-27-03.mjs --revert
 *
 * No em-dashes, no en-dashes.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import sharp from "sharp";

const BACKUP =
  "/home/team/shared/curation/work/wire27-03/backup-wire-batch-2026-12-27-03.json";
const READ_DATE = "2026-12-27";
const BATCH = "wire-batch-2026-12-27-03";
const TAG = "?tag=crystalcost09-20";
const DASHES = /[\u2013\u2014]/;
const ROOMS = ["dining-room", "kitchen", "living-room", "pantry", "entryway"];

const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");
const APPLY = process.argv.includes("--apply");

const ROWS = [
  {
    "pick": 1,
    "asin": "B0FHJ573YH",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "EDELHAUS Glass Spice Jars with Acacia Lids, 24 Pack",
    "full_name": "EDELHAUS Glass Spice Jars with Label, 24x Acacia Wooden Lids, Black Labels",
    "hook": "Twenty-four glass spice jars with acacia lids and black labels, a matching set that turns a cluttered cabinet into one clean line.",
    "slug": "edelhaus-glass-spice-jars-with-acacia-lids-24-pack",
    "price": 44.95,
    "rating": 4.7,
    "review_count": 301,
    "image_url": "https://m.media-amazon.com/images/I/91yEzC2b1SL.jpg",
    "listed": "EDELHAUS Glass Spice Jars with Labels, 24x Acacia Wood lids"
  },
  {
    "pick": 2,
    "asin": "B0CHRBFWL9",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "FLPMIX Shelf Liner for Kitchen Cabinets, 11 x 240 in, White",
    "full_name": "FLPMIX Shelf Liner for Kitchen Cabinets: 11 in W x 240 in L White Drawer Liner",
    "hook": "A twenty foot roll of white shelf liner, the first step before the jars go in and the cabinet starts working for you.",
    "slug": "flpmix-shelf-liner-for-kitchen-cabinets-11-x-240-in-white",
    "price": 19.97,
    "rating": 4.5,
    "review_count": 3209,
    "image_url": "https://m.media-amazon.com/images/I/81ib38d0I3L.jpg",
    "listed": "FLPMIX Shelf Liner for Kitchen Cabinets, 11in x 240in, White"
  },
  {
    "pick": 3,
    "asin": "B0B37X7XPF",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "Bamboo Bag Organizer for Kitchen Drawer, 4 Piece Set, White",
    "full_name": "Bamboo Bag Organizer for Kitchen Drawer, Baggie Organizer, 4 Piece Set, White",
    "hook": "A four piece bamboo drawer organizer that keeps gallon, quart and snack bags in one tidy row.",
    "slug": "bamboo-bag-organizer-for-kitchen-drawer-4-piece-set-white",
    "price": 43.98,
    "rating": 4.5,
    "review_count": 90,
    "image_url": "https://m.media-amazon.com/images/I/61hey3HYr4L.jpg",
    "listed": "Cozee Bay Bamboo Bag Organizer for Kitchen Drawer"
  },
  {
    "pick": 4,
    "asin": "B0D2ZW62SL",
    "room": "kitchen",
    "destination": "kitchen",
    "held": true,
    "name": "CLEANCLUE Expandable Bamboo Pots and Pans Organizer",
    "full_name": "CLEANCLUE Pots and Pans Organizer under Cabinet, Expandable Bamboo Pot Lid Holder Rack",
    "hook": "An expandable bamboo rack for pot lids and pans under the cabinet, parked until the star count clears the bar.",
    "slug": "cleanclue-expandable-bamboo-pots-and-pans-organizer",
    "price": 38.99,
    "rating": 4.2,
    "review_count": 532,
    "image_url": "https://m.media-amazon.com/images/I/71oF69bsh7L.jpg",
    "listed": "CLEANCLUE Pots and Pans Organizer, under cabinet, expandable"
  },
  {
    "pick": 5,
    "asin": "B09S5NDPMV",
    "room": "pantry",
    "destination": "pantry",
    "held": false,
    "name": "Hanobe Airtight Pasta Storage Containers, 2.4L, 4 Pack",
    "full_name": "Hanobe Large Airtight Pasta Storage Containers, BPA-Free, 2.4L, 4-Pack",
    "hook": "Four tall airtight pasta containers at 2.4 litres each, so the open boxes in the pantry finally get a lid and a home.",
    "slug": "hanobe-airtight-pasta-storage-containers-2-4l-4-pack",
    "price": 27.98,
    "rating": 4.4,
    "review_count": 632,
    "image_url": "https://m.media-amazon.com/images/I/810JDWj1tBL.jpg",
    "listed": "Hanobe Large Airtight Pasta Storage Containers, BPA-free"
  },
  {
    "pick": 6,
    "asin": "B0HCKPWL1N",
    "room": "pantry",
    "destination": "pantry",
    "held": false,
    "name": "Eljzyram Airtight Glass Pantry Containers, 6 Pack",
    "full_name": "6 Pack Airtight Glass Pantry Storage Containers with One-Press Lids",
    "hook": "Six glass pantry containers with one press lids, clear enough to see the rice, oats and pasta at a glance.",
    "slug": "eljzyram-airtight-glass-pantry-containers-6-pack",
    "price": 33.99,
    "rating": 4.3,
    "review_count": 25,
    "image_url": "https://m.media-amazon.com/images/I/81XRn3B7PUL.jpg",
    "listed": "Eljzyram 6 Pack Airtight Glass Pantry Storage Containers"
  },
  {
    "pick": 7,
    "asin": "B0DDV521H9",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "Glass Food Storage Containers with Lids, 20 Piece Set, Dusk",
    "full_name": "Glass Food Storage Containers with Lids, 20-Piece Set, Dusk",
    "hook": "A twenty piece glass storage set in a soft dusk colour, the matching answer to leftovers and packed lunches.",
    "slug": "glass-food-storage-containers-with-lids-20-piece-set-dusk",
    "price": 259.88,
    "rating": 4.4,
    "review_count": 237,
    "image_url": "https://m.media-amazon.com/images/I/71FKQ05PrrL.jpg",
    "listed": "BRIVARA HOME Glass Food Storage Containers with Lids"
  },
  {
    "pick": 8,
    "asin": "B075XFBSSY",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "Two Tumbleweeds What's for Dinner Meal Planning Pad",
    "full_name": "Two Tumbleweeds Meal Planning Notepad, What's for Dinner, 6x9 in, 50 Sheets",
    "hook": "A magnetic meal planner pad with a tear off shopping list, so the week of dinners is settled before Monday starts.",
    "slug": "two-tumbleweeds-what-s-for-dinner-meal-planning-pad",
    "price": 9.99,
    "rating": 4.7,
    "review_count": 2482,
    "image_url": "https://m.media-amazon.com/images/I/61rrokZUkDL.jpg",
    "listed": "Two Tumbleweeds Meal Planning Notepad, What's for Dinner weekly"
  },
  {
    "pick": 9,
    "asin": "B0H98565JF",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Cliselda White Acrylic Buffet Risers, 6 Piece Set",
    "full_name": "Cliselda 6PCS White Acrylic Buffet Risers, 5 to 10 in, Large Food Display Stands",
    "hook": "Six white acrylic risers in three heights, the lift that gives a dessert table a back row and a front row.",
    "slug": "cliselda-white-acrylic-buffet-risers-6-piece-set",
    "price": 33.74,
    "rating": 4.7,
    "review_count": 58,
    "image_url": "https://m.media-amazon.com/images/I/71kDe9JXj6L.jpg",
    "listed": "Cliselda 6PCS White Acrylic Buffet Risers 5in to 10in"
  },
  {
    "pick": 10,
    "asin": "B0BN3F4SJR",
    "room": "living-room",
    "destination": "living-room",
    "held": false,
    "name": "NSSONBEN Maroon Backdrop Curtains, 20 x 10 ft",
    "full_name": "NSSONBEN 20ft x 10ft Wrinkle Free Maroon Backdrop Curtains, Thick Fabric Burgundy Drapes",
    "hook": "A wide maroon backdrop curtain that turns a blank wall into a party backdrop for a shower or a birthday.",
    "slug": "nssonben-maroon-backdrop-curtains-20-x-10-ft",
    "price": 52.99,
    "rating": 4.5,
    "review_count": 2573,
    "image_url": "https://m.media-amazon.com/images/I/71KYIHGXIPL.jpg",
    "listed": "NSSONBEN 20ft x 10ft Wrinkle Free Maroon Backdrop Curtains"
  },
  {
    "pick": 11,
    "asin": "B0CLR3GXQS",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "HeiMma White Buffet Risers, 3 Piece Step Set",
    "full_name": "HeiMma 3 Pack White Buffet Food Risers, Step 12, 11 and 10 in, Acrylic Cube Box Display",
    "hook": "Three white acrylic cube risers at 12, 11 and 10 inches, a stepped display for a dessert table or a buffet.",
    "slug": "heimma-white-buffet-risers-3-piece-step-set",
    "price": 40.99,
    "rating": 4.5,
    "review_count": 121,
    "image_url": "https://m.media-amazon.com/images/I/51fEWt+878L.jpg",
    "listed": "HeiMma 3 Pack White Buffet Food Risers"
  },
  {
    "pick": 12,
    "asin": "B0FV8BT2X2",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Clear Acrylic Folding Chairs, 8 Pack",
    "full_name": "8 Pack Acrylic Folding Chair, Clear",
    "hook": "Eight clear folding chairs that stack away after the party and nearly disappear around the table.",
    "slug": "clear-acrylic-folding-chairs-8-pack",
    "price": 159.99,
    "rating": 4.5,
    "review_count": 110,
    "image_url": "https://m.media-amazon.com/images/I/91IVBNqbT9L.jpg",
    "listed": "XUEGW 8-Pack Acrylic Folding Chairs"
  },
  {
    "pick": 13,
    "asin": "B0FHBNVGRV",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Plastic Wine Glasses, 14 oz, 40 Pack",
    "full_name": "40 Pack 14 Oz Plastic Wine Glasses, Disposable Plastic Cocktail Glasses",
    "hook": "Forty clear 14 ounce wine glasses for a crowd, so nobody is washing stemware at midnight.",
    "slug": "plastic-wine-glasses-14-oz-40-pack",
    "price": 36.99,
    "rating": 4.7,
    "review_count": 79,
    "image_url": "https://m.media-amazon.com/images/I/81zspGTBMhL.jpg",
    "listed": "Lueumxc 40 Pack Plastic Wine Glasses, 14oz, unbreakable"
  },
  {
    "pick": 14,
    "asin": "B0H6HYZ1WV",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Purpeak Unbreakable Acrylic Wine Glasses, 19 oz, Set of 18",
    "full_name": "Purpeak Set of 18 Unbreakable Acrylic Wine Glasses, 19 oz Clear Reusable",
    "hook": "Eighteen reusable 19 ounce acrylic wine glasses, a full set for a party that can move from table to patio.",
    "slug": "purpeak-unbreakable-acrylic-wine-glasses-19-oz-set-of-18",
    "price": 89.99,
    "rating": 4.4,
    "review_count": 17,
    "image_url": "https://m.media-amazon.com/images/I/71x5hfqW2uL.jpg",
    "listed": "Purpeak Set of 18 Unbreakable Acrylic Wine Glasses, 19 oz"
  },
  {
    "pick": 15,
    "asin": "B0D187Q4YL",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Soxylax 13L Stainless Steel Ice Bucket with Scoop",
    "full_name": "Soxylax Large Ice Bucket 13L Stainless Steel Champagne Bowl with Ice Scoop, Semicircle, Silver",
    "hook": "A 13 litre stainless steel bucket with a scoop, wide enough to ice down a whole round of drinks at once.",
    "slug": "soxylax-13l-stainless-steel-ice-bucket-with-scoop",
    "price": 75.99,
    "rating": 4.6,
    "review_count": 38,
    "image_url": "https://m.media-amazon.com/images/I/61DvWHiumxL.jpg",
    "listed": "Soxylax Large Ice Bucket 13L Stainless Steel Champagne Bowl"
  },
  {
    "pick": 16,
    "asin": "B0C46WDJRN",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Khen Art Deco Acrylic Coupe Glasses, Set of 4",
    "full_name": "Khen Vintage Art Deco Acrylic Coupe Glasses, Set of 4, 8 oz, Clear Ribbed",
    "hook": "Four ribbed coupe glasses with an art deco shape, shatterproof so they can go from the table to the patio.",
    "slug": "khen-art-deco-acrylic-coupe-glasses-set-of-4",
    "price": 29.99,
    "rating": 4.5,
    "review_count": 352,
    "image_url": "https://m.media-amazon.com/images/I/71ePFWXqesL.jpg",
    "listed": "Khen Vintage Art Deco Acrylic Coupe Glasses, set of 4, 8 oz"
  },
  {
    "pick": 17,
    "asin": "B0H9PWMZ3Z",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Purpeak Unbreakable Acrylic Wine Glasses, 12 oz, Set of 12",
    "full_name": "Purpeak Set of 12 Unbreakable Acrylic Wine Glasses, 12 oz Clear Reusable",
    "hook": "Twelve clear 12 ounce acrylic glasses that look like glass and survive a garden party.",
    "slug": "purpeak-unbreakable-acrylic-wine-glasses-12-oz-set-of-12",
    "price": 49.99,
    "rating": 4.4,
    "review_count": 17,
    "image_url": "https://m.media-amazon.com/images/I/81bgeT24qwL.jpg",
    "listed": "Purpeak Set of 12 Unbreakable Plastic Wine Glasses, 12 oz"
  },
  {
    "pick": 18,
    "asin": "B07FXRJR8X",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Cheer Collection Wine Glass Markers, Set of 5",
    "full_name": "Cheer Collection Metallic Wine Glass Markers, Dry Erase Pens, Set of 5",
    "hook": "Five metallic dry erase pens that write names on the glass, so everyone keeps track of their own drink.",
    "slug": "cheer-collection-wine-glass-markers-set-of-5",
    "price": 7.99,
    "rating": 4.5,
    "review_count": 386,
    "image_url": "https://m.media-amazon.com/images/I/71wDDkTIr4L.jpg",
    "listed": "Cheer Collection Metallic Wine Glass Markers, dry erase"
  },
  {
    "pick": 19,
    "asin": "B01IRKTW12",
    "room": "entryway",
    "destination": "entryway",
    "held": false,
    "name": "BloominGoods Linen-Feel Guest Towels, 100 Pack",
    "full_name": "BloominGoods 100 Pack Disposable Guest Towels for Bathroom, Linen-Feel Hand Towels",
    "hook": "A hundred linen feel guest towels in one box, the folded stack that makes a powder room feel ready for company.",
    "slug": "bloomingoods-linen-feel-guest-towels-100-pack",
    "price": 28.99,
    "rating": 4.8,
    "review_count": 10328,
    "image_url": "https://m.media-amazon.com/images/I/71-OPskJ2JL.jpg",
    "listed": "BloominGoods 100 Pack Disposable Guest Towels for Bathroom, linen-like"
  },
  {
    "pick": 20,
    "asin": "B07DMQZHDH",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "MARO MEGASTORE Floral Engraved Serving Trays, 4 Pack",
    "full_name": "MARO MEGASTORE Pack of 4 Floral Engraved Serving Trays, Chrome Plated Steel, Oval 18.1 x 13.3 in",
    "hook": "Four chrome plated oval trays with an engraved floral rim, the silver platters for a buffet table.",
    "slug": "maro-megastore-floral-engraved-serving-trays-4-pack",
    "price": 45.99,
    "rating": 4.6,
    "review_count": 107,
    "image_url": "https://m.media-amazon.com/images/I/81C4llr883L.jpg",
    "listed": "MARO MEGASTORE Elegant Floral Engraved Serving Trays, pack of 4"
  },
  {
    "pick": 21,
    "asin": "B09TKZHNFM",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Mlurcu Charcuterie Utensil Set, 16 Pieces",
    "full_name": "Mlurcu Cheese Butter Spreader Knife Set, Charcuterie Accessories, 16 Pieces Stainless Steel",
    "hook": "Sixteen stainless steel spreaders, tongs, spoons and forks, the little set that makes a board look finished.",
    "slug": "mlurcu-charcuterie-utensil-set-16-pieces",
    "price": 14.99,
    "rating": 4.6,
    "review_count": 124,
    "image_url": "https://m.media-amazon.com/images/I/61BbSboeQML.jpg",
    "listed": "Mlurcu Cheese Butter Spreader Knife Set"
  },
  {
    "pick": 22,
    "asin": "B0GDG3J3BH",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Rely+ 3-Tier Hexagonal Dessert Stand, Silver",
    "full_name": "Rely+ Dessert Cupcake Stand, 3-Tiered Serving Tray, 20 in Tall, Hexagonal, Silver Finish",
    "hook": "A three tier hexagonal stand in a silver finish, twenty inches tall and made for a dessert table centrepiece.",
    "slug": "rely-3-tier-hexagonal-dessert-stand-silver",
    "price": 51.99,
    "rating": 4.6,
    "review_count": 19,
    "image_url": "https://m.media-amazon.com/images/I/71SMQ1tGuqL.jpg",
    "listed": "RELY+ Dessert Cupcake Stand, 3-tiered serving tray"
  },
  {
    "pick": 23,
    "asin": "B0H87MYY16",
    "room": "dining-room",
    "destination": "dining-room",
    "held": true,
    "name": "Xosjska 3 Tier Stainless Steel Cupcake Stands, 2 Pack",
    "full_name": "Xosjska 2 Pcs 3 Tier Stainless Steel Cupcake Stand, Sliver Tiered Dessert Stand",
    "hook": "Two three tier stainless stands, parked until the star count clears the bar.",
    "slug": "xosjska-3-tier-stainless-steel-cupcake-stands-2-pack",
    "price": 35.99,
    "rating": 4.0,
    "review_count": 12,
    "image_url": "https://m.media-amazon.com/images/I/61boPhjqewL.jpg",
    "listed": "Xosjska 2 Pcs 3 Tier Stainless Steel Cupcake Stands, silver"
  },
  {
    "pick": 24,
    "asin": "B0HCYVLGMP",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "TINSKY Silver Serving Trays with Tongs, 4 Piece Set",
    "full_name": "TINSKY 4 Pcs Silver Serving Trays with Tongs, Metal Stainless Steel Mirror Tray",
    "hook": "Four mirrored stainless trays with tongs, a matched set for serving nibbles through the evening.",
    "slug": "tinsky-silver-serving-trays-with-tongs-4-piece-set",
    "price": 37.99,
    "rating": 4.6,
    "review_count": 11,
    "image_url": "https://m.media-amazon.com/images/I/71jCF34Z2SL.jpg",
    "listed": "TINSKY 4 Pcs Silver Serving Trays with Tongs, stainless steel"
  },
  {
    "pick": 25,
    "asin": "B0BT5751WB",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "PLASTICPRO Hammered Plastic Plates, 7 in, 30 Pack",
    "full_name": "PLASTICPRO 30 Pack Hammered Plastic Plates, Clear with Gold Rim, 7 in, Heavyweight",
    "hook": "Thirty hammered clear plates with a gold rim, the 7 inch dessert size that looks like glass and travels.",
    "slug": "plasticpro-hammered-plastic-plates-7-in-30-pack",
    "price": 16.99,
    "rating": 4.5,
    "review_count": 632,
    "image_url": "https://m.media-amazon.com/images/I/71fAMSIyGcL.jpg",
    "listed": "PLASTICPRO 30 Pack Hammered Plastic Plates"
  },
  {
    "pick": 26,
    "asin": "B08FF7326P",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Zulay Kitchen Insulated Ice Bucket, 3L",
    "full_name": "Zulay Kitchen Stainless Steel Double-Wall Insulated Ice Bucket Kit, 3L, Leak-Proof",
    "hook": "A double wall 3 litre ice bucket that keeps the ice from melting through the first round of drinks.",
    "slug": "zulay-kitchen-insulated-ice-bucket-3l",
    "price": 28.99,
    "rating": 4.5,
    "review_count": 550,
    "image_url": "https://m.media-amazon.com/images/I/81R9q8lr-ZL.jpg",
    "listed": "Zulay Kitchen Premium Stainless Steel Double-Wall Ice Bucket, 3 liters"
  },
  {
    "pick": 27,
    "asin": "B0HC2Q8FRP",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "ChefBee 5L Insulated Ice Bucket with Lid and Tong",
    "full_name": "ChefBee 5L Double-Wall Stainless Steel Ice Bucket with Lid and Tong",
    "hook": "A five litre stainless bucket with a lid and tongs, big enough for a party and neat enough for the bar cart.",
    "slug": "chefbee-5l-insulated-ice-bucket-with-lid-and-tong",
    "price": 33.99,
    "rating": 4.5,
    "review_count": 331,
    "image_url": "https://m.media-amazon.com/images/I/71kktB-6eYL.jpg",
    "listed": "CHEFBEE 5L Double-Wall Stainless Steel Ice Bucket"
  },
  {
    "pick": 28,
    "asin": "B0FNKLDGKY",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Vizoshi 7 Piece Cocktail Shaker Set",
    "full_name": "Vizoshi Cocktail Shaker Set, 7-Piece Bartender Kit, Mixology Kit, Bar Set",
    "hook": "A seven piece bar kit with shaker, strainer and jigger, everything for a proper drink in one box.",
    "slug": "vizoshi-7-piece-cocktail-shaker-set",
    "price": 15.99,
    "rating": 4.8,
    "review_count": 629,
    "image_url": "https://m.media-amazon.com/images/I/71Ivk8tn-qL.jpg",
    "listed": "Vizoshi Cocktail Shaker Set, 7-piece bartender kit"
  },
  {
    "pick": 29,
    "asin": "B0CKWFXCZR",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Mipau Champagne Bucket with Stand, 3 ft, Silver",
    "full_name": "Mipau Champagne Bucket with Stand, Stainless Steel Wine Chiller, 3 ft, Silver",
    "hook": "A tall floor standing champagne bucket, three feet off the floor so a bottle sits at pouring height.",
    "slug": "mipau-champagne-bucket-with-stand-3-ft-silver",
    "price": 86.99,
    "rating": 4.6,
    "review_count": 106,
    "image_url": "https://m.media-amazon.com/images/I/41pnMTEWkRL.jpg",
    "listed": "Mipau Champagne Bucket with Stand"
  },
  {
    "pick": 30,
    "asin": "B0FY48Z4QC",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "YQGQSUAK Stainless Steel Ice Cream Bowls with Forks, 9 Sets",
    "full_name": "YQGQSUAK 9 Sets 5.4 Oz Stainless Steel Ice Cream Bowl with Forks, Small Dessert Cups",
    "hook": "Nine small stainless dessert bowls with their own forks, a sweet course that looks considered.",
    "slug": "yqgqsuak-stainless-steel-ice-cream-bowls-with-forks-9-sets",
    "price": 40.99,
    "rating": 4.7,
    "review_count": 4,
    "image_url": "https://m.media-amazon.com/images/I/71b8q4UtTdL.jpg",
    "listed": "YQGQSUAK 9 Sets 5.4 oz Stainless Steel Ice Cream Bowls with Forks"
  },
  {
    "pick": 31,
    "asin": "B0GVXVVWLS",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Stainless Steel Ice Cream Cups with Forks, 32 Sets",
    "full_name": "32 Set Stainless Steel Ice Cream Cups with Forks, Party Favors",
    "hook": "Thirty two stainless ice cream cups with forks, the party favour that doubles as the dessert course.",
    "slug": "stainless-steel-ice-cream-cups-with-forks-32-sets",
    "price": 168.99,
    "rating": 4.3,
    "review_count": 19,
    "image_url": "https://m.media-amazon.com/images/I/81XNG8spspL.jpg",
    "listed": "RealInaive 32 Set Stainless Steel Ice Cream Cups"
  },
  {
    "pick": 32,
    "asin": "B0DXTMQLQS",
    "room": "dining-room",
    "destination": "dining-room",
    "held": true,
    "name": "FDW 34 in Folding Table, White",
    "full_name": "FDW 34 in Folding Table, White, Portable Plastic Table",
    "hook": "A 34 inch white folding table for the overflow seats, parked until the star count clears the bar.",
    "slug": "fdw-34-in-folding-table-white",
    "price": 52.99,
    "rating": 4.2,
    "review_count": 4730,
    "image_url": "https://m.media-amazon.com/images/I/51nGA9vy1GL.jpg",
    "listed": "FDW 34in Folding Table, white, portable"
  },
  {
    "pick": 33,
    "asin": "B0GTPXV3Q9",
    "room": "dining-room",
    "destination": "dining-room",
    "held": true,
    "name": "Snugluxe 3-in-1 Stainless Steel Fruit Tray",
    "full_name": "Snugluxe 3-in-1 304 Stainless Steel Fruit Tray, 3 Tongs and Handle",
    "hook": "A three section stainless fruit tray with tongs, parked until the star count clears the bar.",
    "slug": "snugluxe-3-in-1-stainless-steel-fruit-tray",
    "price": 26.99,
    "rating": 3.9,
    "review_count": 2,
    "image_url": "https://m.media-amazon.com/images/I/7133scBq0iL.jpg",
    "listed": "Snugluxe 3-in-1 304 Stainless Steel Fruit Tray with 3 Tongs"
  },
  {
    "pick": 34,
    "asin": "B0GX7Q13VT",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Ksestor 2-in-1 Champagne Tower, 30 Coupes",
    "full_name": "Ksestor 2-in-1 Champagne Tower, Square or Triangle, 30 Plastic Coupes, 7 oz",
    "hook": "Thirty plastic coupes that stack into a champagne tower, square or triangle, for the toast everyone photographs.",
    "slug": "ksestor-2-in-1-champagne-tower-30-coupes",
    "price": 49.99,
    "rating": 4.7,
    "review_count": 248,
    "image_url": "https://m.media-amazon.com/images/I/81z74R5QkdL.jpg",
    "listed": "Ksestor 2-in-1 Champagne Tower, square or triangle"
  },
  {
    "pick": 35,
    "asin": "B08XZDSZ56",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "SZLFSX Stainless Steel Cocktail Picks, 15 Pieces",
    "full_name": "SZLFSX 15 Pieces Stainless Steel Cocktail Picks, Metal Martini Picks, 4.3 in",
    "hook": "Fifteen stainless picks at 4.3 inches, the small detail that makes olives and cherries look deliberate.",
    "slug": "szlfsx-stainless-steel-cocktail-picks-15-pieces",
    "price": 6.99,
    "rating": 4.8,
    "review_count": 802,
    "image_url": "https://m.media-amazon.com/images/I/61-uIqhIwhL.jpg",
    "listed": "SZLFSX 15 Pieces Stainless Steel Cocktail Picks"
  },
  {
    "pick": 36,
    "asin": "B0H3V17BXF",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Ljrswda Folding Silicone Bar Mat, 22 x 12 in",
    "full_name": "Ljrswda Bar Mat, 22 x 12 in Folding Cocktail Mat, Silicone Drying Mat with Cut Board",
    "hook": "A folding silicone bar mat with a cut board, so a cocktail station stays tidy on the sideboard.",
    "slug": "ljrswda-folding-silicone-bar-mat-22-x-12-in",
    "price": 26.96,
    "rating": 4.8,
    "review_count": 33,
    "image_url": "https://m.media-amazon.com/images/I/71avy9yZ40L.jpg",
    "listed": "Ljrswda Bar Mat 22 x 12in, folding, silicone"
  },
  {
    "pick": 37,
    "asin": "B08N4HQNVJ",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "AXIESO Silicone Coffee Bar Mat, 18 x 12 in",
    "full_name": "AXIESO Bar Mat 18 x 12 in, Silicone Coffee Bar Mats for Countertop",
    "hook": "A silicone mat for the coffee corner, the quiet fix for drips, spoons and the ring the milk jug leaves.",
    "slug": "axieso-silicone-coffee-bar-mat-18-x-12-in",
    "price": 27.99,
    "rating": 4.9,
    "review_count": 1065,
    "image_url": "https://m.media-amazon.com/images/I/71TtTnAiP-L.jpg",
    "listed": "AXIESO Bar Mat 18 x 12in, silicone coffee bar mat"
  },
  {
    "pick": 38,
    "asin": "B00JAFTXZ4",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "OGGI Beer Tower Beverage Dispenser, 3L, Stainless",
    "full_name": "OGGI Beer Tower 3L/100oz, Beverage Dispenser with Spigot and Ice Tube, Stainless",
    "hook": "A 3 litre drink tower with an ice tube in the middle, so the punch stays cold and guests pour their own.",
    "slug": "oggi-beer-tower-beverage-dispenser-3l-stainless",
    "price": 52.99,
    "rating": 4.7,
    "review_count": 1304,
    "image_url": "https://m.media-amazon.com/images/I/61qjHsaN4+L.jpg",
    "listed": "Oggi Beer Tower 3L Beverage Dispenser"
  },
  {
    "pick": 39,
    "asin": "B07ZLSH5F1",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "KLOVEO Champagne Stoppers, Made in Italy",
    "full_name": "KLOVEO Champagne Stoppers, WAF Patented Seal, Made in Italy",
    "hook": "A champagne stopper with a patented seal, so the open bottle still has bubbles tomorrow morning.",
    "slug": "kloveo-champagne-stoppers-made-in-italy",
    "price": 23.39,
    "rating": 4.8,
    "review_count": 11010,
    "image_url": "https://m.media-amazon.com/images/I/81PUZOpYO6L.jpg",
    "listed": "KLOVEO Champagne Stoppers, WAF patented seal, made in Italy"
  },
  {
    "pick": 40,
    "asin": "B0CD23NN8C",
    "room": "dining-room",
    "destination": "dining-room",
    "held": true,
    "name": "KMKGOKO Mimosa Tower with LED Light, 3L",
    "full_name": "KMKGOKO Mimosa Tower, 3L/100oz Dispenser with Ice Tube and LED Light, Tabletop Beer Dispenser",
    "hook": "A 3 litre mimosa tower with an ice tube and a light in the base, parked until the star count clears the bar.",
    "slug": "kmkgoko-mimosa-tower-with-led-light-3l",
    "price": 55.97,
    "rating": 4.1,
    "review_count": 13,
    "image_url": "https://m.media-amazon.com/images/I/61XzUdhAtTL.jpg",
    "listed": "KK KMKGOKO Mimosa Tower 3L Dispenser"
  },
  {
    "pick": 41,
    "asin": "B0HHGDGRBL",
    "room": "kitchen",
    "destination": "kitchen",
    "held": false,
    "name": "Bartesian Cocktail Maker, Cashmere",
    "full_name": "Bartesian Cocktail Maker, Capsule Machine for Home Bar, Cashmere, Classic",
    "hook": "A capsule cocktail maker that mixes a proper drink at home, the bar cart upgrade for a hosting house.",
    "slug": "bartesian-cocktail-maker-cashmere",
    "price": 269.98,
    "rating": 4.6,
    "review_count": 5507,
    "image_url": "https://m.media-amazon.com/images/I/61+KCOsTfkL.jpg",
    "listed": "Bartesian Cocktail Maker, capsule machine"
  },
  {
    "pick": 43,
    "asin": "B0HJ4KNBVM",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Kiyomo Electric Warming Tray, 32 x 16 in, Black",
    "full_name": "Kiyomo Electric Warming Tray 4-in-1, Modular Food Warmer, Extra-Long 32 x 16 in, Black",
    "hook": "A 32 inch electric warming tray that keeps the buffet hot from the first guest to the last plate.",
    "slug": "kiyomo-electric-warming-tray-32-x-16-in-black",
    "price": 69.99,
    "rating": 5.0,
    "review_count": 27,
    "image_url": "https://m.media-amazon.com/images/I/81JZSqPF6iL.jpg",
    "listed": "Kiyomo Electric Warming Tray 4-in-1, modular food warmer"
  },
  {
    "pick": 44,
    "asin": "B0D7SGHJ6V",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "KScocina Round Chafing Dish Set, 4 Pack, 5 QT",
    "full_name": "KScocina Chafing Dishes for Buffet, 4 Pack 5QT Round Stainless Steel Chafing Dish Set",
    "hook": "Four round stainless chafing dishes at 5 quarts each, a proper buffet line for a big gathering.",
    "slug": "kscocina-round-chafing-dish-set-4-pack-5-qt",
    "price": 129.99,
    "rating": 4.5,
    "review_count": 951,
    "image_url": "https://m.media-amazon.com/images/I/81-yShUkkgL.jpg",
    "listed": "KScocina Chafing Dishes for Buffet, 4 pack 5QT round stainless steel"
  },
  {
    "pick": 45,
    "asin": "B0H45WWML6",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Silver and Gold Serving Trays with Handles, 4 Piece Set",
    "full_name": "4 Pcs Silver and Gold Serving Tray with Handles, Circle",
    "hook": "Four round trays with a silver and gold finish and cutout handles, made for carrying a course through.",
    "slug": "silver-and-gold-serving-trays-with-handles-4-piece-set",
    "price": 60.99,
    "rating": 4.6,
    "review_count": 12,
    "image_url": "https://m.media-amazon.com/images/I/81iAAhfjcHL.jpg",
    "listed": "Ferrochef 4 Pcs Silver and Gold Serving Trays with Handles"
  },
  {
    "pick": 47,
    "asin": "B0F1T5CPWS",
    "room": "living-room",
    "destination": "living-room",
    "held": false,
    "name": "Rechargeable Cordless Table Lamps, 2 Pack",
    "full_name": "2 Pack Rechargeable Table Lamps Cordless, 5000mAh Outdoor Table Light",
    "hook": "Two cordless table lamps with a 5000mAh battery, warm light wherever the table ends up that evening.",
    "slug": "rechargeable-cordless-table-lamps-2-pack",
    "price": 72.99,
    "rating": 4.6,
    "review_count": 1484,
    "image_url": "https://m.media-amazon.com/images/I/61qG14QsbgL.jpg",
    "listed": "TBBGA 2 Pack Rechargeable Table Lamps, cordless"
  },
  {
    "pick": 48,
    "asin": "B08V8XVK5Y",
    "room": "living-room",
    "destination": "living-room",
    "held": false,
    "name": "Rechargeable Cordless LED Table Lamp",
    "full_name": "Cordless Table Lamp Rechargeable, Outdoor LED Table Light",
    "hook": "A single cordless LED table lamp that charges on a cable and moves from the console to the patio.",
    "slug": "rechargeable-cordless-led-table-lamp",
    "price": 49.99,
    "rating": 4.6,
    "review_count": 3715,
    "image_url": "https://m.media-amazon.com/images/I/51Dd91IpexL.jpg",
    "listed": "SAKRINGT Cordless Table Lamp, rechargeable"
  },
  {
    "pick": 49,
    "asin": "B0C88QQLK2",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Famiware Rectangular Serving Platters, Set of 3, Grey",
    "full_name": "Famiware Serving Platters Set of 3 Sizes, Rectangular, Grey",
    "hook": "Three rectangular platters in a soft grey glaze, a matched set for a cheese course or a long roast.",
    "slug": "famiware-rectangular-serving-platters-set-of-3-grey",
    "price": 55.79,
    "rating": 4.8,
    "review_count": 424,
    "image_url": "https://m.media-amazon.com/images/I/811Wq6EtMSL.jpg",
    "listed": "famiware Serving Platters Set of 3 Sizes, rectangular, grey"
  },
  {
    "pick": 50,
    "asin": "B0FKTHZZBH",
    "room": "kitchen",
    "destination": "kitchen",
    "held": true,
    "name": "Yosoo 3-in-1 Connected Stainless Snack Plate",
    "full_name": "Yosoo Health Gear 304 Stainless Steel Snack Plate, 3 in 1 Connected Fruit Plate Serving Bowls",
    "hook": "A three section stainless snack plate, parked until the star count clears the bar.",
    "slug": "yosoo-3-in-1-connected-stainless-snack-plate",
    "price": 31.05,
    "rating": 3.0,
    "review_count": 2,
    "image_url": "https://m.media-amazon.com/images/I/71DjHc04pKL.jpg",
    "listed": "Yosoo Health Gear 304 Stainless Steel Snack Plate, 3 in 1 connected fruit tray"
  },
  {
    "pick": 51,
    "asin": "B0DPR4XLFJ",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Pink Champagne Coupe Glasses, Set of 4",
    "full_name": "Coupe Glasses Set of 4 Pink Champagne Coupes",
    "hook": "Four pink coupe glasses, the colour that makes a toast feel like an occasion even on a Tuesday.",
    "slug": "pink-champagne-coupe-glasses-set-of-4",
    "price": 54.95,
    "rating": 4.5,
    "review_count": 54,
    "image_url": "https://m.media-amazon.com/images/I/61djq9EZAtL.jpg",
    "listed": "Khen Coupe Glasses Set of 4, pink champagne coupes"
  },
  {
    "pick": 52,
    "asin": "B09MTP2V1N",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Stainless Steel Roll Top Sugar Bowls, 2 Pack",
    "full_name": "2 Pack Stainless Steel Sugar Bowl with Roll Top, Sugar Cube Holder",
    "hook": "Two stainless sugar bowls with a roll top lid, a neat pair for the coffee and tea station.",
    "slug": "stainless-steel-roll-top-sugar-bowls-2-pack",
    "price": 23.99,
    "rating": 4.6,
    "review_count": 188,
    "image_url": "https://m.media-amazon.com/images/I/61oW+IXtKvL.jpg",
    "listed": "Peohud 2 Pack Stainless Steel Sugar Bowl with Roll Top"
  },
  {
    "pick": 53,
    "asin": "B0CYCMG4W3",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Oranfit Dried Blood Orange Slices, 3 oz",
    "full_name": "Oranfit Dried Blood Orange Slices, 3oz/85g, 30 to 40 Slices",
    "hook": "A bag of dried blood orange slices, the garnish that makes a cocktail or a cheese board look styled.",
    "slug": "oranfit-dried-blood-orange-slices-3-oz",
    "price": 11.99,
    "rating": 4.7,
    "review_count": 581,
    "image_url": "https://m.media-amazon.com/images/I/718MAlqA9TL.jpg",
    "listed": "Oranfit Dried Blood Orange Slices, 3oz"
  },
  {
    "pick": 54,
    "asin": "B0BRXB7B1R",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Oranfit Dried Lime Slices, 3 oz",
    "full_name": "Oranfit Dried Lime Slices, 3oz/85g, 50 to 80 Slices",
    "hook": "Dried lime slices in a 3 ounce bag, a bright green garnish for drinks and a cheese plate.",
    "slug": "oranfit-dried-lime-slices-3-oz",
    "price": 9.99,
    "rating": 4.6,
    "review_count": 852,
    "image_url": "https://m.media-amazon.com/images/I/714vW6BDbwL.jpg",
    "listed": "Oranfit Dried Lime Slices, 3oz"
  },
  {
    "pick": 55,
    "asin": "B09RQ34LMY",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "MagJo Naturals Edible Flower Petal Blend",
    "full_name": "MagJo Naturals Brilliant Flower Petal Blend, Edible Calendula, Blue Cornflower and Rose Petals",
    "hook": "An edible blend of calendula, cornflower and rose petals, the finish for a dessert table or a cocktail.",
    "slug": "magjo-naturals-edible-flower-petal-blend",
    "price": 11.99,
    "rating": 4.6,
    "review_count": 770,
    "image_url": "https://m.media-amazon.com/images/I/812jqu-46BL.jpg",
    "listed": "MagJo Naturals Brilliant Flower Petal Blend, edible"
  },
  {
    "pick": 56,
    "asin": "B0D7TDDVBR",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Zliisang Western Horse 3 Tier Cupcake Stand",
    "full_name": "Zliisang Western Horse Theme Cupcake Stand, 3 Tiered Horse Dessert Table Display",
    "hook": "A three tier horse theme cupcake stand, the centrepiece for a cowboy birthday or a wild west shower.",
    "slug": "zliisang-western-horse-3-tier-cupcake-stand",
    "price": 9.69,
    "rating": 4.7,
    "review_count": 51,
    "image_url": "https://m.media-amazon.com/images/I/71MLEEdNf5L.jpg",
    "listed": "3 Wild Horses Tiered Tray Stand, 3-tier"
  },
  {
    "pick": 57,
    "asin": "B0DQXRPVMN",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "Explicraft 12L Ice Bucket and Punch Bowl Set, Silver",
    "full_name": "Explicraft Large Ice Bucket for Parties and Punch Bowl Set, 12L, Silver",
    "hook": "A 12 litre stainless bucket that doubles as a punch bowl, one piece for the drinks and the ice.",
    "slug": "explicraft-12l-ice-bucket-and-punch-bowl-set-silver",
    "price": 95.99,
    "rating": 4.6,
    "review_count": 49,
    "image_url": "https://m.media-amazon.com/images/I/81OrSougIiL.jpg",
    "listed": "Explicraft Large Ice Bucket for Parties & Punch Bowl Set, 12L"
  },
  {
    "pick": 59,
    "asin": "B0C6GG1FYY",
    "room": "dining-room",
    "destination": "dining-room",
    "held": false,
    "name": "D'Moksha Linen Table Runner, 14 x 90 in, Light Natural",
    "full_name": "Signature Linen by D'Moksha, Linen Light Natural Table Runner, 14 x 90 in",
    "hook": "A 90 inch linen runner in a light natural shade, the neutral base that lets the tableware do the talking.",
    "slug": "d-moksha-linen-table-runner-14-x-90-in-light-natural",
    "price": 44.99,
    "rating": 4.3,
    "review_count": 2632,
    "image_url": "https://m.media-amazon.com/images/I/71hntZfVCDL.jpg",
    "listed": "D'Moksha Homes Signature Linen Table Runner, 100% linen, natural"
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
      WHERE is_active AND room IN ('dining-room','kitchen','living-room','pantry','entryway')
      GROUP BY room
`;
  console.log("page counts:", JSON.stringify(pages));
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
