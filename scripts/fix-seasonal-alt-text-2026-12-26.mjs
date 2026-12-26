/**
 * Phase 7 (F) of the 2026-12-26 owner audit fix list: the seasonal alt text.
 *
 * Owner text: "entryway and fall images carry alt text saying 'from the
 * Thanksgiving 2026 collection at Evergreen House', and a Living Room image alt
 * mentions a holiday. Rewrite alts to describe the product."
 *
 * 128 rows (111 active) carried a campaign suffix on products.image_alt, from
 * two generators:
 *   - "from the Thanksgiving 2026 collection at Evergreen House"
 *     (scripts/apply-thanksgiving-2026.mjs, fixed in the same pass)
 *   - "styled in a holiday at Evergreen House"
 *     (src/lib/content-engine.ts generateImageAlt on a seasonal room, fixed in
 *     the same pass)
 * Every one is rewritten to that row's own display_title. Left alone, per the
 * lead's brief: the generic "in the <room> at Evergreen House" alts, and alts
 * whose seasonal word is the product's own name.
 *
 * Reversible: --revert puts the old alt text back under the same guard (each
 * row must still hold the display_title this script wrote), one UPDATE, same
 * all-or-nothing check.
 *
 * Usage:
 *   node scripts/fix-seasonal-alt-text-2026-12-26.mjs --dry-run
 *   node scripts/fix-seasonal-alt-text-2026-12-26.mjs
 *   node scripts/fix-seasonal-alt-text-2026-12-26.mjs --revert
 * DATABASE_URL comes from the environment, falling back to site/.env.local.
 */
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  try {
    const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
    if (line) {
      return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no .env.local - fall through to the error below */
  }
  throw new Error("DATABASE_URL is not set and site/.env.local has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());
const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

/** id, old (campaign suffix), new (that row's display_title). */
const ROWS = [
  {"id": 434, "old": "farmhouse decor in green | Cypress Christmas Tree in Wicker Basket styled in a holiday at Evergreen House", "new": "Cypress Tree in a Wicker Basket"},
  {"id": 436, "old": "farmhouse decor in green | Lifelike Cedar Mantel Garland, 6FT styled in a holiday at Evergreen House", "new": "Lifelike Cedar Mantel Garland, 6 Ft"},
  {"id": 437, "old": "farmhouse decor in brown | Reindeer Figurine Table Centerpiece styled in a holiday at Evergreen House", "new": "Gold Sitting Deer Centerpiece, 11 In"},
  {"id": 438, "old": "minimalist decor in green | Norfolk Pine Branches for Vase, 16 Pcs styled in a holiday at Evergreen House", "new": "Norfolk Pine Branches, 16 Pcs"},
  {"id": 439, "old": "minimalist decor in green | Velvet Ceramic Christmas Trees, Set of 3 styled in a holiday at Evergreen House", "new": "Velvet Ceramic Christmas Trees, Set of 3"},
  {"id": 440, "old": "farmhouse decor in rust | KPX Metal Tree and Deer Tabletop Set of 5 styled in a holiday at Evergreen House", "new": "Metal Tree and Deer Set, 5 Pcs"},
  {"id": 441, "old": "farmhouse decor in white | Hourleey Pre-Lit Lighted Gift Boxes, Set of 4 styled in a holiday at Evergreen House", "new": "Lighted Christmas Gift Boxes, Set of 4"},
  {"id": 442, "old": "farmhouse decor in brown | Lighted Wooden Merry Christmas Sign with Timer styled in a holiday at Evergreen House", "new": "Lighted Wooden Merry Christmas Sign"},
  {"id": 443, "old": "farmhouse decor in brown | Lighted Wooden Ski Lodge Village Scene styled in a holiday at Evergreen House", "new": "Lighted Wooden Ski Lodge Scene"},
  {"id": 444, "old": "farmhouse decor in green | 9FT Pre-Lit Cedar Garland, Set of 2 styled in a holiday at Evergreen House", "new": "Pre-Lit Cedar Garland, 9 Ft, Set of 2"},
  {"id": 445, "old": "traditional decor in white | Lighted Ceramic Christmas Village, 14 Pieces styled in a holiday at Evergreen House", "new": "Lighted Ceramic Village, 14 Pieces"},
  {"id": 446, "old": "traditional decor in gold | Tangkula Lighted Metal Ball Ornaments, 3 Pack styled in a holiday at Evergreen House", "new": "Lighted Metal Ornament Balls, 3 Pack"},
  {"id": 447, "old": "traditional decor in ivory | Wondise Flameless Window Candles with Timer styled in a holiday at Evergreen House", "new": "Flameless Window Candles with Timer"},
  {"id": 448, "old": "traditional decor in red | Gingerbread Nutcracker Snow Globe Lantern styled in a holiday at Evergreen House", "new": "Gingerbread Snow Globe Lantern"},
  {"id": 449, "old": "traditional decor in red | Vintage Nostalgic Christmas Print, 8.5x11.5 styled in a holiday at Evergreen House", "new": "Vintage Nostalgic Christmas Print"},
  {"id": 450, "old": "traditional decor in gold | Vintage Gold Framed Reindeer Wall Art styled in a holiday at Evergreen House", "new": "Gold Framed Reindeer Wall Art"},
  {"id": 451, "old": "traditional decor in red | Old World Christmas Santa Wall Art Print styled in a holiday at Evergreen House", "new": "Old World Santa Wall Print"},
  {"id": 452, "old": "traditional decor in white | TOWPONICS Christmas Pathway Outdoor Decorations styled in a holiday at Evergreen House", "new": "Solar Christmas Pathway Lights, 5 Pack"},
  {"id": 453, "old": "traditional decor in neutral | A Christmas Carol Deluxe Gift Edition styled in a holiday at Evergreen House", "new": "A Christmas Carol, Deluxe Edition"},
  {"id": 454, "old": "traditional decor in neutral | The Night Before Christmas, Collectible Edition styled in a holiday at Evergreen House", "new": "The Night Before Christmas, Collectible"},
  {"id": 482, "old": "Lenox Holiday Porcelain Dinner Plates, Set of 6 - cream kitchenware styled in a holiday at Evergreen House", "new": "Lenox Holiday Porcelain Dinner Plates, Set of 6"},
  {"id": 483, "old": "Spode Christmas Tree Glass Pitcher, 96 oz - green kitchenware styled in a holiday at Evergreen House", "new": "Spode Christmas Tree Glass Pitcher, 96 Oz"},
  {"id": 484, "old": "Christmas Teaspoon Gift Set, Set of 4 - red kitchenware styled in a holiday at Evergreen House", "new": "Christmas Teaspoon Gift Set, Set of 4"},
  {"id": 488, "old": "Kraft Christmas Wrapping Paper, Pinecone and Eucalyptus - brown gifts learning styled in a holiday at Evergreen House", "new": "Kraft Pinecone and Eucalyptus Wrapping Paper"},
  {"id": 489, "old": "Toile Christmas Wrapping Paper, Nutcracker Print - blue gifts learning styled in a holiday at Evergreen House", "new": "Toile Nutcracker Wrapping Paper Roll"},
  {"id": 490, "old": "Wooden Christmas Tree Charcuterie Platter - brown kitchenware styled in a holiday at Evergreen House", "new": "Wooden Christmas Tree Charcuterie Platter"},
  {"id": 491, "old": "Thymes Frasier Fir Pine Needle Candle - green decor styled in a holiday at Evergreen House", "new": "Thymes Frasier Fir Pine Needle Candle"},
  {"id": 492, "old": "Christmas Tree Storage Bag, 9 ft - green storage styled in a holiday at Evergreen House", "new": "Christmas Tree Storage Bag, 9 Ft"},
  {"id": 504, "old": "30pcs Velvet Christmas Ball Ornaments, Burgundy Flocked - burgundy decor styled in a holiday at Evergreen House", "new": "Velvet Ball Ornaments, Burgundy, 30 Pcs"},
  {"id": 505, "old": "Liliful 15 Pcs Velvet Christmas Balls, Navy Blue - navy decor styled in a holiday at Evergreen House", "new": "Navy Velvet Christmas Balls, 15 Pcs"},
  {"id": 506, "old": "BBTO Mini Chinoiserie Porcelain Ornaments, Set of 8 - blue decor styled in a holiday at Evergreen House", "new": "Chinoiserie Porcelain Ornaments, Set of 8"},
  {"id": 507, "old": "8 Pcs Champagne Gold Glitter Christmas Ball Ornaments - gold decor styled in a holiday at Evergreen House", "new": "Champagne Glitter Ornaments, 8 Pcs"},
  {"id": 508, "old": "Yunlly 12 Pcs Neutral Christmas Ornaments, Bronze Gold - bronze decor styled in a holiday at Evergreen House", "new": "Bronze Champagne Ornaments, 12 Pcs"},
  {"id": 509, "old": "12 Pcs Hand Painted Champagne Christmas Ornaments - champagne decor styled in a holiday at Evergreen House", "new": "Hand Painted Champagne Ornaments, 12 Pcs"},
  {"id": 510, "old": "24 Pcs Champagne Velvet Christmas Tree Bows - champagne decor styled in a holiday at Evergreen House", "new": "Champagne Velvet Tree Bows, 24 Pcs"},
  {"id": 511, "old": "Canlierr Christmas Velvet Ball Garland, 2 Pcs - red decor styled in a holiday at Evergreen House", "new": "Velvet Ball Garland, Set of 2"},
  {"id": 512, "old": "Colonial Candle Unscented Taper Candles, Cranberry, Set of 6 - cranberry decor styled in a holiday at Evergreen House", "new": "Colonial Candle Cranberry Tapers, Set of 6"},
  {"id": 513, "old": "12L Stainless Steel Ice Bucket - silver kitchenware styled in a holiday at Evergreen House", "new": "Stainless Steel Ice Bucket, 12 L"},
  {"id": 514, "old": "Cluster of 10 Round Serving Bowls, Gold - gold kitchenware styled in a holiday at Evergreen House", "new": "Gold Serving Bowls, Set of 10"},
  {"id": 515, "old": "Marquis by Waterford Markham Old Fashioned Glasses, Set of 4 - clear kitchenware styled in a holiday at Evergreen House", "new": "Marquis by Waterford Markham Glasses, Set of 4"},
  {"id": 516, "old": "Solino Home Linen Table Runner, Blue and Green Plaid - blue textile styled in a holiday at Evergreen House", "new": "Solino Home Linen Table Runner, 156 In"},
  {"id": 517, "old": "Creative Co-Op Hammered Metal Serving Bowl, Gold Finish - gold kitchenware styled in a holiday at Evergreen House", "new": "Creative Co-Op Hammered Metal Bowl, Gold"},
  {"id": 518, "old": "Reed and Barton Silverplate Serving Tray, 16 Inch - silver kitchenware styled in a holiday at Evergreen House", "new": "Reed & Barton Silverplate Serving Tray, 16 In"},
  {"id": 519, "old": "Solino Home Linen Napkins, Blue and Green Plaid, Set of 4 - blue textile styled in a holiday at Evergreen House", "new": "Blue and Green Plaid Linen Napkins, 4"},
  {"id": 520, "old": "Solino Home Linen Table Cloth, Blue and Green Plaid - blue textile styled in a holiday at Evergreen House", "new": "Solino Home Linen Tablecloth, 52 x 52 In"},
  {"id": 521, "old": "DII Farmhouse Christmas Plaid Placemats, Set of 6 - red textile styled in a holiday at Evergreen House", "new": "DII Christmas Plaid Placemats, Set of 6"},
  {"id": 522, "old": "Green Plaid Tartan Lumbar Pillow Covers, 12x20, Set of 2 - green textile styled in a holiday at Evergreen House", "new": "Green Tartan Lumbar Covers, Set of 2"},
  {"id": 523, "old": "Heritage Christmas Throw Pillow Covers, Set of 4 - red textile styled in a holiday at Evergreen House", "new": "Heritage Christmas Pillow Covers, 4"},
  {"id": 524, "old": "Amelie Home Chenille Knit Throw Blanket, Christmas Red - red textile styled in a holiday at Evergreen House", "new": "Christmas Red Chenille Knit Throw"},
  {"id": 525, "old": "Hofdeco Merino Wool Tartan Lumbar Pillow Cover, Beige Red - beige textile styled in a holiday at Evergreen House", "new": "Beige and Red Tartan Lumbar Cover"},
  {"id": 526, "old": "Hofdeco Merino Wool Tartan Throw Pillow Cover, Navy Red - navy textile styled in a holiday at Evergreen House", "new": "Navy and Red Tartan Pillow Cover"},
  {"id": 527, "old": "Tartan Plaid Wool Throw Blanket, Black Watch - navy textile styled in a holiday at Evergreen House", "new": "Black Watch Tartan Wool Throw"},
  {"id": 528, "old": "Innqoo Candle Warmer Lamp with Timer - gold decor styled in a holiday at Evergreen House", "new": "Candle Warmer Lamp with Timer"},
  {"id": 529, "old": "Yiran Red Christmas Comforter Set, Queen - red textile styled in a holiday at Evergreen House", "new": "Red Christmas Comforter Set, Queen"},
  {"id": 530, "old": "Eddie Bauer Montlake Flannel Sheet Set, Queen - red textile styled in a holiday at Evergreen House", "new": "Eddie Bauer Montlake Flannel Sheets, Queen"},
  {"id": 531, "old": "Green Plaid Christmas Pillow Covers, 20x20, Set of 2 - green textile styled in a holiday at Evergreen House", "new": "Green Plaid Pillow Covers, 20 In, 2"},
  {"id": 532, "old": "Plush Christmas Bear Family, Set of 4 - brown decor styled in a holiday at Evergreen House", "new": "Plush Christmas Bear Family, Set of 4"},
  {"id": 533, "old": "FESTGLOX Gold Christmas Tree Figurines - gold decor styled in a holiday at Evergreen House", "new": "Gold Christmas Tree Figurines"},
  {"id": 534, "old": "Santa Sleigh Christmas Decoration, 19 Inch - red decor styled in a holiday at Evergreen House", "new": "Santa Sleigh Decoration, 19 In"},
  {"id": 535, "old": "Dried Orange Slice Christmas Garland, 10 ft - orange decor styled in a holiday at Evergreen House", "new": "Dried Orange Slice Garland, 10 Ft"},
  {"id": 536, "old": "Vintage Tin Cow Bells, Set of 15 - silver decor styled in a holiday at Evergreen House", "new": "Vintage Tin Cow Bells, Set of 15"},
  {"id": 537, "old": "NUPTIO Gold Hurricane Candle Holders, Set of 2 - gold decor styled in a holiday at Evergreen House", "new": "NUPTIO Gold Hurricane Candle Holders, Set of 2"},
  {"id": 538, "old": "Gemscream Tartan Christmas Ornaments, Set of 12 - navy decor styled in a holiday at Evergreen House", "new": "Navy and Green Tartan Ornaments, 12 Pcs"},
  {"id": 539, "old": "GarveeHome Washable Christmas 5x7 Rug - green decor styled in a holiday at Evergreen House", "new": "Washable Christmas Rug, 5 x 7"},
  {"id": 540, "old": "Homeford Nutcracker Filigree Wired Ribbon, Navy - navy decor styled in a holiday at Evergreen House", "new": "Nutcracker Filigree Wired Ribbon, Navy"},
  {"id": 541, "old": "Yunlly Neutral Copper Christmas Ornaments, Set of 9 - bronze decor styled in a holiday at Evergreen House", "new": "Neutral Copper Ornaments, Set of 9"},
  {"id": 542, "old": "Lifelike Cedar Branches for Vases, Set of 6 - green decor styled in a holiday at Evergreen House", "new": "Lifelike Cedar Branches, Set of 6"},
  {"id": 543, "old": "Weysat Gold Wooden Nutcracker Figures, Set of 2 - gold decor styled in a holiday at Evergreen House", "new": "Gold Wooden Nutcracker Figures, 2"},
  {"id": 544, "old": "Vintage Christmas Pillow Cover, Holly Deer - green textile styled in a holiday at Evergreen House", "new": "Vintage Holly Deer Pillow Cover"},
  {"id": 545, "old": "Velvet Christmas Tree Skirt, 48 Inch Brown - brown textile styled in a holiday at Evergreen House", "new": "Brown Velvet Tree Skirt, 48 In"},
  {"id": 546, "old": "Framed Merry Little Christmas Quote Print, 9x11 - green wall-art styled in a holiday at Evergreen House", "new": "Merry Little Christmas Quote Print"},
  {"id": 547, "old": "Framed Santa and Reindeer Canvas, 9.5x12 - red wall-art styled in a holiday at Evergreen House", "new": "Framed Santa and Reindeer Canvas"},
  {"id": 548, "old": "Artoid Mode Christmas Kitchen Mats, Set of 2 - green textile styled in a holiday at Evergreen House", "new": "Christmas Kitchen Mats, Set of 2"},
  {"id": 549, "old": "XPH Christmas Bell Kitchen Towels, Set of 2 - white textile styled in a holiday at Evergreen House", "new": "Christmas Bell Kitchen Towels, 2"},
  {"id": 550, "old": "Framed Vintage Christmas Oval Wall Art - green wall-art styled in a holiday at Evergreen House", "new": "Framed Vintage Oval Wall Art"},
  {"id": 551, "old": "Woven Hyacinth Christmas Tree Collar, 36 Inch - brown decor styled in a holiday at Evergreen House", "new": "Woven Hyacinth Tree Collar, 36 In"},
  {"id": 575, "old": "Gibson Elite Pasco 16 Piece Cream Stoneware Dinner Set from the Thanksgiving 2026 collection at Evergreen House", "new": "Gibson Elite Pasco 16 Piece Cream Stoneware Dinner Set"},
  {"id": 576, "old": "Pfaltzgraff Trellis White 16 Piece Stoneware Dinner Set from the Thanksgiving 2026 collection at Evergreen House", "new": "Pfaltzgraff Trellis White 16 Piece Stoneware Dinner Set"},
  {"id": 577, "old": "Solino Home Light Natural Linen Table Runner, 108 Inches from the Thanksgiving 2026 collection at Evergreen House", "new": "Solino Home Light Natural Linen Table Runner, 108 Inches"},
  {"id": 578, "old": "Wracra Rustic Linen Table Runner in Light Coffee, 72 Inches from the Thanksgiving 2026 collection at Evergreen House", "new": "Wracra Rustic Linen Table Runner in Light Coffee, 72 Inches"},
  {"id": 579, "old": "Ruvanti Ivory Cotton Napkins, Set of 12 from the Thanksgiving 2026 collection at Evergreen House", "new": "Ruvanti Ivory Cotton Napkins, Set of 12"},
  {"id": 580, "old": "Urban Villa Beige and White Cotton Napkins, Set of 12 from the Thanksgiving 2026 collection at Evergreen House", "new": "Urban Villa Beige and White Cotton Napkins, Set of 12"},
  {"id": 581, "old": "Cotton Craft Fringed Cotton Napkins in Beige, Set of 12 from the Thanksgiving 2026 collection at Evergreen House", "new": "Cotton Craft Fringed Cotton Napkins in Beige, Set of 12"},
  {"id": 582, "old": "O'lucio Pure Linen Napkins with Swiss Dot, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "O'lucio Pure Linen Napkins with Swiss Dot, Set of 4"},
  {"id": 583, "old": "Koyal Water Hyacinth Woven Charger Placemats, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "Koyal Water Hyacinth Woven Charger Placemats, Set of 4"},
  {"id": 584, "old": "Spode Woodland Turkey Dinner Plate, 10.5 Inches from the Thanksgiving 2026 collection at Evergreen House", "new": "Spode Woodland Turkey Dinner Plate, 10.5 Inches"},
  {"id": 585, "old": "10 Strawberry Street Vatican Amber Goblets, Set of 6 from the Thanksgiving 2026 collection at Evergreen House", "new": "10 Strawberry Street Vatican Amber Goblets, Set of 6"},
  {"id": 586, "old": "Yungala Amber Hobnail Tumblers, Set of 6 from the Thanksgiving 2026 collection at Evergreen House", "new": "Yungala Amber Hobnail Tumblers, Set of 6"},
  {"id": 587, "old": "JoyJolt Layla White Wine Glasses, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "JoyJolt Layla White Wine Glasses, Set of 4"},
  {"id": 588, "old": "NUPTIO Gold Taper Candle Holders, Set of 3 Heights from the Thanksgiving 2026 collection at Evergreen House", "new": "NUPTIO Gold Taper Candle Holders, Set of 3 Heights"},
  {"id": 589, "old": "Big Dipper Hand Dipped Beeswax Tapers in Ivory, 12 Inch from the Thanksgiving 2026 collection at Evergreen House", "new": "Big Dipper Hand Dipped Beeswax Tapers in Ivory, 12 Inch"},
  {"id": 590, "old": "DOWAN 90 Ounce White Serving Bowl from the Thanksgiving 2026 collection at Evergreen House", "new": "DOWAN 90 Ounce White Serving Bowl"},
  {"id": 591, "old": "AmorArc Ceramic Serving Bowls, Set of 2 from the Thanksgiving 2026 collection at Evergreen House", "new": "AmorArc Ceramic Serving Bowls, Set of 2"},
  {"id": 592, "old": "Bloomingville Cream Stoneware Bowl with Orbs from the Thanksgiving 2026 collection at Evergreen House", "new": "Bloomingville Cream Stoneware Bowl with Orbs"},
  {"id": 593, "old": "Tiyard Faux Eucalyptus Stems, 18 Pieces from the Thanksgiving 2026 collection at Evergreen House", "new": "Tiyard Faux Eucalyptus Stems, 18 Pieces"},
  {"id": 594, "old": "Velener Potted Faux Eucalyptus, Set of 2 from the Thanksgiving 2026 collection at Evergreen House", "new": "Velener Potted Faux Eucalyptus, Set of 2"},
  {"id": 595, "old": "Stone Lain Celina Black Matte Stoneware Dinner Set, 16 Pieces from the Thanksgiving 2026 collection at Evergreen House", "new": "Stone Lain Celina Dinner Set, Black Matte, 16 Piece"},
  {"id": 596, "old": "10 Strawberry Street Wazee Matte Black Dinner Set, 16 Pieces from the Thanksgiving 2026 collection at Evergreen House", "new": "10 Strawberry Street Wazee Matte Black Dinner Set, 16 Pieces"},
  {"id": 597, "old": "Solino Home Brown Linen Table Runner, 108 Inches from the Thanksgiving 2026 collection at Evergreen House", "new": "Solino Home Brown Linen Table Runner, 108 Inches"},
  {"id": 598, "old": "Solino Home Wine Hemstitch Table Runner, 90 Inches from the Thanksgiving 2026 collection at Evergreen House", "new": "Solino Home Wine Hemstitch Table Runner, 90 Inches"},
  {"id": 599, "old": "Solino Home Grape Linen Table Runner, 60 Inches from the Thanksgiving 2026 collection at Evergreen House", "new": "Solino Home Grape Linen Table Runner, 60 Inches"},
  {"id": 600, "old": "Utopia Kitchen Burgundy Cotton Napkins, Set of 12 from the Thanksgiving 2026 collection at Evergreen House", "new": "Utopia Kitchen Burgundy Cotton Napkins, Set of 12"},
  {"id": 601, "old": "Libbey Classic Stemmed Goblets, Set of 12 from the Thanksgiving 2026 collection at Evergreen House", "new": "Libbey Classic Stemmed Goblets, Set of 12"},
  {"id": 602, "old": "Fitz and Floyd Trestle Smoke Goblets, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "Fitz and Floyd Trestle Smoke Goblets, Set of 4"},
  {"id": 603, "old": "MyGift Copper Accent Stemless Wine Glasses, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "MyGift Copper Accent Stemless Wine Glasses, Set of 4"},
  {"id": 604, "old": "Allsum Reversible Wood Serving Board from the Thanksgiving 2026 collection at Evergreen House", "new": "Allsum Reversible Wood Serving Board"},
  {"id": 605, "old": "SUJUN Revere Antique Brass Taper Candlesticks, Set of 3 from the Thanksgiving 2026 collection at Evergreen House", "new": "SUJUN Revere Antique Brass Taper Candlesticks, Set of 3"},
  {"id": 606, "old": "Burgundy Beeswax Taper Candles, 12 Inch, Pair from the Thanksgiving 2026 collection at Evergreen House", "new": "Burgundy Beeswax Taper Candles, 12 Inch, Pair"},
  {"id": 607, "old": "Burgundy Faux Peony Bouquets, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "Burgundy Faux Peony Bouquets, Set of 4"},
  {"id": 608, "old": "DOWAN Large White Serving Bowls, Set of 2 from the Thanksgiving 2026 collection at Evergreen House", "new": "DOWAN Large White Serving Bowls, Set of 2"},
  {"id": 609, "old": "GBhome Ceramic Pasta Bowls, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "GBhome Ceramic Pasta Bowls, Set of 4"},
  {"id": 610, "old": "DOWAN White Ceramic Bowls, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "DOWAN White Ceramic Bowls, Set of 4"},
  {"id": 611, "old": "Lipper Acacia Curved Serving Tray from the Thanksgiving 2026 collection at Evergreen House", "new": "Lipper Acacia Curved Serving Tray"},
  {"id": 612, "old": "Zulay Kitchen Teak Utensil Set, 6 Piece from the Thanksgiving 2026 collection at Evergreen House", "new": "Zulay Kitchen Teak Utensil Set, 6 Piece"},
  {"id": 613, "old": "NETANY Glass Carafes with Lids, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "NETANY Glass Carafes with Lids, Set of 4"},
  {"id": 614, "old": "Ivory Beeswax Taper Candles, 8 Inch, 2 Count from the Thanksgiving 2026 collection at Evergreen House", "new": "Ivory Beeswax Taper Candles, 8 Inch, 2 Count"},
  {"id": 615, "old": "Magnolia Leaf Fall Wreath, 26 Inch from the Thanksgiving 2026 collection at Evergreen House", "new": "Magnolia Leaf Fall Wreath, 26 Inch"},
  {"id": 616, "old": "Pinkpum Eucalyptus Wreath, 20 Inch from the Thanksgiving 2026 collection at Evergreen House", "new": "Pinkpum Eucalyptus Wreath, 20 Inch"},
  {"id": 617, "old": "CAINANEL Buffalo Plaid Front Door Mat from the Thanksgiving 2026 collection at Evergreen House", "new": "CAINANEL Buffalo Plaid Front Door Mat"},
  {"id": 618, "old": "Arcadia Classic Urn Planter, Large, Black from the Thanksgiving 2026 collection at Evergreen House", "new": "Arcadia Classic Urn Planter, Large, Black"},
  {"id": 619, "old": "Classic Stone Urn Planter, 14 Inch from the Thanksgiving 2026 collection at Evergreen House", "new": "Classic Stone Urn Planter, 14 Inch"},
  {"id": 620, "old": "Household Essentials Tall Water Hyacinth Basket from the Thanksgiving 2026 collection at Evergreen House", "new": "Household Essentials Tall Water Hyacinth Basket"},
  {"id": 621, "old": "Best Choice Products Handwoven Seagrass Baskets, Set of 4 from the Thanksgiving 2026 collection at Evergreen House", "new": "Handwoven Seagrass Storage Baskets, Set of 4"},
  {"id": 622, "old": "Yesland Woven Seagrass Plant Baskets, Set of 2 from the Thanksgiving 2026 collection at Evergreen House", "new": "Yesland Woven Seagrass Plant Baskets, Set of 2"},
  {"id": 623, "old": "Seagrass Storage Boxes with Lids, Set of 2 from the Thanksgiving 2026 collection at Evergreen House", "new": "Seagrass Storage Boxes with Lids, Set of 2"},
  {"id": 624, "old": "Dried Pampas Grass, 100 Stems from the Thanksgiving 2026 collection at Evergreen House", "new": "Dried Pampas Grass, 100 Stems"},
  {"id": 625, "old": "Fall Dried Flower Bouquet from the Thanksgiving 2026 collection at Evergreen House", "new": "Fall Dried Flower Bouquet"},
  {"id": 626, "old": "Handwoven Cattail Pumpkins, Set of 2 from the Thanksgiving 2026 collection at Evergreen House", "new": "Handwoven Cattail Pumpkins, Set of 2"},
];

function abort(message) {
  console.error(`ABORT - nothing was written: ${message}`);
  process.exit(1);
}

async function main() {
  const plan = ROWS.map((r) => ({
    id: r.id,
    from: REVERT ? r.new : r.old,
    to: REVERT ? r.old : r.new,
  }));
  console.log(`Mode: ${REVERT ? "REVERT" : "APPLY"}${DRY ? " (dry run)" : ""}`);
  console.log(`Rows: ${plan.length}\n`);

  if (plan.length === 0) abort("the manifest carries no rows");
  for (const p of plan) {
    if (!Number.isInteger(p.id) || p.id <= 0) abort(`bad product id ${p.id}`);
    if (!p.from || !p.to) abort(`empty alt text on product ${p.id}`);
    if (p.from === p.to) abort(`same alt text on both sides for product ${p.id}`);
  }

  /* Every check runs before the first write. */
  const ids = plan.map((p) => p.id);
  const rows = await db.query(
    `SELECT id, display_title, image_alt FROM products WHERE id = ANY($1::int[])`,
    [ids],
  );
  const byId = new Map(rows.map((r) => [Number(r.id), r]));
  for (const p of plan) {
    const row = byId.get(p.id);
    if (!row) abort(`product ${p.id} is not in the products table`);
    if (String(row.image_alt || "") !== p.from) {
      abort(
        `product ${p.id} image_alt is not the expected current value\n  expected: ${p.from}\n  actual:   ${row.image_alt}`,
      );
    }
    if (!REVERT && String(row.display_title || "") !== p.to) {
      abort(`product ${p.id} display_title changed since the manifest was built: ${row.display_title}`);
    }
  }

  for (const p of plan) {
    console.log(`${p.id} ${byId.get(p.id).display_title}`);
    console.log(`  from ${p.from}`);
    console.log(`  to   ${p.to}`);
  }

  if (DRY) {
    console.log("\nDry run: checks passed, nothing written.");
    return;
  }

  /* One statement, guarded on the current value: all or none. */
  const written = await db.query(
    `UPDATE products AS p
        SET image_alt = v.new_alt,
            updated_at = now()
       FROM unnest($1::int[], $2::text[], $3::text[]) AS v(id, old_alt, new_alt)
      WHERE p.id = v.id AND p.image_alt = v.old_alt
     RETURNING p.id`,
    [plan.map((p) => p.id), plan.map((p) => p.from), plan.map((p) => p.to)],
  );
  if (written.length !== plan.length) {
    console.error(
      `PARTIAL WRITE: expected ${plan.length} rows updated, got ${written.length} (${written
        .map((r) => r.id)
        .join(", ")}). Run with --revert to put the old alt text back.`,
    );
    process.exit(1);
  }

  const after = await db.query(
    `SELECT id, image_alt FROM products WHERE id = ANY($1::int[]) ORDER BY id`,
    [ids],
  );
  const want = new Map(plan.map((p) => [p.id, p.to]));
  let failures = 0;
  for (const row of after) {
    const ok = String(row.image_alt) === want.get(Number(row.id));
    if (!ok) {
      failures++;
      console.error(`FAIL ${row.id} ${row.image_alt}`);
    }
  }
  if (failures) {
    console.error(`Read-back mismatch on ${failures} row(s); run with --revert.`);
    process.exit(1);
  }
  console.log(`\nDone: ${written.length} of ${plan.length} image_alt rows updated and read back clean.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
