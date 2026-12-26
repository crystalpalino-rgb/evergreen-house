/**
 * Category buckets for the big room pages (owner decision, 2026-12-25).
 *
 * Crystal asked for the room pages to read like /apparel: named, anchored
 * sections with a jump bar at the top of the grid, every card visible in its
 * section rather than hidden behind a filter. This module is the one source for
 * those sections: the bucket ids are the anchor ids on /room/<slug> and the
 * order below is the editorial order the sections render in.
 *
 * Buckets are keyword matched against the card's title (display_title when the
 * row has one, otherwise name). First match wins, so the order matters: a
 * "Candle Warmer Lamp" lands in Lighting before Decor sees the word candle, and
 * a "Cotton Rope Blanket Basket" stays in Storage rather than Pillows.
 *
 * Every room here ends with a catch-all bucket, so a card that matches nothing
 * still gets a home and nothing drops off the page. A catch-all with no cards
 * simply does not render.
 *
 * The rooms named below get sections. Bathroom and office joined on 2026-12-26
 * (Crystal approved all nine borderline placements in
 * /home/team/shared/curation/bathroom-office-chips-proposal-2026-12-26.md). The
 * smaller rooms (laundry, patio) stay flat until they thicken up.
 */

export interface RoomBucket {
  /** Anchor id on the room page. Keep stable. */
  id: string;
  label: string;
  /** One warm editorial line shown under the section heading. */
  intro: string;
  /** First match wins, tested in array order. */
  match: RegExp;
}

export interface RoomBucketScheme {
  buckets: RoomBucket[];
  fallback: { id: string; label: string; intro: string };
}

const LIVING_ROOM: RoomBucketScheme = {
  buckets: [
    {
      id: "furniture",
      label: "Furniture",
      intro: "Seating, tables and stands that give the room its shape.",
      /* "table lamp" is lighting, not furniture, and "for Couch" in a pillow
         title is not a sofa, so neither word is matched bare. */
      match: /sofa|chair|ottoman|pouf|bench|tv stand|console table|\btable\b(?!\s*lamp)/i,
    },
    {
      id: "rugs",
      label: "Rugs",
      intro: "The layer underfoot that grounds a seating group.",
      /* "loloi" is here because two Loloi Darby rugs carry no "rug" in the
         title. Rug tape sits with the rugs it holds down. */
      match: /rug|loloi/i,
    },
    {
      id: "pillows-throws",
      label: "Pillows & Throws",
      intro: "Covers, inserts and throws that soften a sofa.",
      /* A blanket basket is storage, not a throw, so "blanket" only counts
         when it is not followed by "basket". One linen set is titled
         "Decorative Linen" with no "pillow" in the name. */
      match: /pillow|throw|knit|faux fur|decorative linen|blanket(?!\s*basket)/i,
    },
    {
      id: "lighting",
      label: "Lighting",
      intro: "Lamps and fixtures that warm a room after dark.",
      match: /lamp|sconce|chandelier|pendant|ceiling light|light fixture/i,
    },
    {
      id: "decor",
      label: "Decor",
      intro: "Vases, bowls, candles, mirrors and wall art.",
      match: /vase|bowl|candle|tray|plant|tree|greenery|stem|branch|flower|wall art|artwork|\bart\b|print|painting|mirror|frame|moss|sculpture|\bbook\b|decor/i,
    },
    {
      id: "storage",
      label: "Storage",
      intro: "Baskets, shelves and cabinets for the things you live with.",
      /* No bare "storage": the firewood stand says "storage rack" and belongs
         in the catch-all. */
      match: /basket|shelf|shelves|cabinet|sideboard|bookshelf|buffet|credenza/i,
    },
  ],
  fallback: {
    id: "more-living-room",
    label: "More Living Room",
    intro: "The rest of the room: a fan, a speaker and the record players.",
  },
};

const KITCHEN: RoomBucketScheme = {
  buckets: [
    {
      id: "cookware-appliances",
      label: "Cookware & Appliances",
      intro: "The tools that do the cooking: griddle, air fryer, kettle, toaster and mixer.",
      /* Ninja covers the SLUSHi, PREPi and BlendBOSS (the blender's "tumbler"
         would otherwise pull it into Dinnerware). A "bakeware rack" is storage,
         so bakeware only counts when no rack follows. Vacuum sealers and the
         salt block cook with the appliances (batch 12, 2026-12-25). */
      match: /griddler|grill|air fryer|\boven\b|kettle|toaster|mixer|nespresso|pie dish|skillet|saucepan|ninja|vacuum sealer|bakeware(?!\s*rack)|salt block|knife set/i,
    },
    {
      id: "dinnerware-glassware",
      label: "Dinnerware & Glassware",
      intro: "Plates, bowls, glasses and drinkware for the table.",
      /* Named glass types only: a glass jar, a glass soap dispenser and a
         glass butter dish belong to their own sections, not here. Pitchers,
         wine appetizer plates, a chip and dip server and the ice stamp tray
         serve at the table (batch 12, 2026-12-25). */
      match: /dinnerware|plates? (and|&) bowls?|wine glasses?|whiskey glasses?|shot glasses?|stemless|tumbler|drinking|yeti|flask|rambler|pitcher|wine appetizer|chip and dip|ice stamp|coaster/i,
    },
    {
      id: "storage-organization",
      label: "Storage & Organization",
      intro: "Containers, jars, racks and dividers that bring order to shelves and drawers.",
      /* "fridge organizer" rather than bare "fridge" keeps the magnetic fridge
         frames in the catch-all; "bakeware rack" rather than bare "rack" keeps
         the dish drying rack in Prep. */
      match: /storage|container|\bjars?\b|canister|cereal|spice|organizer|divider|shelf|shelves|drawer|turntable|lazy susan|basket|bread box|fridge organizer|bakeware rack|\bbin\b|island/i,
    },
    {
      id: "prep-countertop",
      label: "Prep & Countertop",
      intro: "Utensils, boards, butter dishes and the small tools that earn counter space.",
      /* Measuring cups and spoons, the garlic twister and the ice cream scoop
         are the hand tools that live by the board (batch 12, 2026-12-25). */
      match: /utensil|spoon rest|cutting board|knife block|olive oil|oil dispenser|vinegar|drying|butter|egg|can opener|countertop|measuring|garlic|ice cream scoop/i,
    },
    {
      id: "cleaning-sink",
      label: "Cleaning & Sink",
      intro: "Soap dispensers, sink accessories and a quiet step recycler.",
      /* Reusable paper towels wipe down the counter and the sink. A paper towel
         holder with a spice rack stays in Storage, which matches first. */
      match: /soap dispenser|sink|trash|recycler|step can|paper towel/i,
    },
  ],
  fallback: {
    id: "more-kitchen",
    label: "More Kitchen",
    intro: "Cookbooks, a kitchen sign, a meal planner and a few extras.",
  },
};

const DINING_ROOM: RoomBucketScheme = {
  buckets: [
    {
      id: "tables-seating",
      label: "Tables & Seating",
      intro: "Dining tables, chairs and bar stools for the room.",
      /* "Oven to Table" bakeware is serveware, not a table, so the word table
         only counts when the title is not a bakeware set. */
      match: /^(?!.*bakeware).*(\btable\b|chair|stool|bench|\bseat\b)/i,
    },
    {
      id: "lighting",
      label: "Lighting",
      intro: "Pendants, chandeliers and ceiling lights for the table.",
      match: /light|chandelier|pendant|sconce|lamp|flush mount/i,
    },
    {
      id: "tabletop-serveware",
      label: "Tabletop & Serveware",
      intro: "Bowls, trays, coasters, placemats and serving pieces.",
      /* Charcuterie toppers are appetizer plates, tablecloths sit with the
         placemats they cover, and oven to table bakeware is a serving piece.
         The ice stamp tray is barware (Glassware & Bar), not a serving tray,
         and a chip and dip server sits here with the bowls and trays. */
      match: /^(?!.*ice stamp).*(cake stand|ice cream cups|bowl|coaster|tray|placemat|pasta|salt and pepper|charcuterie|tablecloth|table linen|bakeware|casserole|baking dish|chip and dip)/i,
    },
    {
      id: "glassware-bar",
      label: "Glassware & Bar",
      intro: "Wine glasses and whiskey glasses for the table and the bar.",
      /* Named glass types only, so a "Glass Candle Dish" stays with the candles.
         Martini glasses, champagne barrels, wine coolers and drink dispensers
         are barware for the same table. Pitchers, the ice stamp tray and the
         wine appetizer plates sit here too (batch 12 cross-list, 2026-12-25). */
      match: /wine glass|wine appetizer|whiskey|stemless|tumbler|glassware|cocktail|\bbar\b|martini|champagne|ice bucket|ice stamp|wine cooler|drink dispenser|beverage dispenser|pitcher/i,
    },
    {
      id: "decor-candlelight",
      label: "Decor & Candlelight",
      intro: "Candle holders, vases and flowers for the centerpiece.",
      match: /candle|vase|tulip|pear|flower|stem|wreath|plant|greenery|artificial|fake|hydrangea|bouquet/i,
    },
  ],
  fallback: {
    id: "more-dining-room",
    label: "More Dining Room",
    intro: "The buffets and sideboards that finish the room.",
  },
};

const BEDROOM: RoomBucketScheme = {
  buckets: [
    {
      id: "bedding",
      label: "Bedding",
      intro: "Duvets, quilts, sheets and shams for a bed you sink into.",
      /* The bed sheet organizer is storage, so "organizer" keeps it out of
         Bedding even though its title says "Bed Sheet". */
      match: /^(?!.*organizer).*(bedding|duvet|comforter|quilt|sheet|sham|bed pillow|mattress pad|pillowcase|coverlet|bed in a bag)/i,
    },
    {
      id: "pillows-throws",
      label: "Pillows & Throws",
      intro: "Pillow covers, inserts and throws for the top of the bed.",
      match: /pillow|throw|blanket|knit|faux fur/i,
    },
    {
      id: "furniture",
      label: "Furniture",
      intro: "Nightstands, benches and the pieces around the bed.",
      /* A table lamp is lighting, so "table" only counts when no lamp follows. */
      match: /nightstand|bench|dresser|headboard|bed frame|chair|\btable\b(?!\s*lamp)/i,
    },
    {
      id: "lighting",
      label: "Lighting",
      intro: "Bedside lamps and wall sconces that dim to a glow.",
      match: /lamp|sconce|chandelier|pendant|ceiling light|light fixture/i,
    },
    {
      id: "rugs",
      label: "Rugs",
      intro: "A soft layer underfoot beside the bed.",
      match: /rug/i,
    },
    {
      id: "storage",
      label: "Storage",
      intro: "Sheet organizers that keep the linen closet in order.",
      match: /organizer|storage/i,
    },
  ],
  fallback: {
    id: "more-bedroom",
    label: "More Bedroom",
    intro: "A floor mirror, a valet tray and one lounge set.",
  },
};

const ENTRYWAY: RoomBucketScheme = {
  buckets: [
    {
      id: "furniture",
      label: "Furniture",
      intro: "Console tables, benches and the pieces that anchor the hall.",
      /* A shoe cabinet is storage, not furniture, so the lookahead keeps the
         shoe cabinets out while the hall tree with its shoe bench stays here.
         No bare "table": every table in the entryway is a console table, and
         the word would also catch "Retractable" and a key bowl's "Entryway
         Table" description. */
      match: /^(?!.*shoe (storage )?cabinet).*(console|bench|hall tree|cabinet|sideboard|buffet|credenza)/i,
    },
    {
      id: "storage-shoes",
      label: "Storage & Shoes",
      intro: "Baskets, shoe cabinets and shoe racks for the door.",
      match: /shoe|basket|storage box|organizer/i,
    },
    {
      id: "rugs-doormats",
      label: "Rugs & Doormats",
      intro: "Doormats and washable rugs for the threshold.",
      match: /rug|doormat|door mat|\bmat\b/i,
    },
    {
      id: "coat-racks-hooks",
      label: "Coat Racks & Hooks",
      intro: "Coat racks, hook rails and a key holder for the wall.",
      match: /coat|hook|hall tree|key holder/i,
    },
    {
      id: "mirrors",
      label: "Mirrors",
      intro: "A wall mirror to check the look on the way out.",
      match: /mirror/i,
    },
    {
      id: "decor-greenery",
      label: "Decor & Greenery",
      intro: "Bowls, trays, wreaths and greenery for the console.",
      match: /bowl|tray|wreath|pampas|planter|urn|greenery|eucalyptus|olive|plant|vase|flower/i,
    },
    {
      id: "lighting",
      label: "Lighting",
      intro: "A ceiling light to welcome the hall.",
      match: /light|lamp|sconce|chandelier|pendant|flush mount/i,
    },
  ],
  fallback: {
    id: "more-entryway",
    label: "More Entryway",
    intro: "The rest of the entryway.",
  },
};

const BATHROOM: RoomBucketScheme = {
  buckets: [
    {
      id: "mirrors-lighting",
      label: "Mirrors & Lighting",
      intro: "Bathroom mirrors and vanity lights for the room.",
      match: /mirror|vanity light|light fixture|lamp|sconce|pendant/i,
    },
    {
      id: "bath-shower",
      label: "Bath & Shower",
      intro: "Towel warmers, the shower head, caddy, bath tray and mat.",
      match: /towel warmer|towel|shower|bath mat|bath tray|bathtub|tub tray/i,
    },
    {
      id: "dispensers-soap",
      label: "Dispensers & Soap",
      intro: "Shampoo, mouthwash and hand soap dispensers for the counter.",
      match: /dispenser/i,
    },
    {
      id: "body-care",
      label: "Body Care",
      intro: "Body wash, body oil and eye patches for the routine.",
      match: /body wash|body oil|eye patch|gift set|lotion/i,
    },
    {
      id: "vanity-counter",
      label: "Vanity & Counter",
      intro: "Trays, jars, the accessory set and makeup storage for the vanity.",
      match: /tray|accessory set|apothecary|tissue box|makeup|brush holder|vanity|jar/i,
    },
    {
      id: "storage-organization",
      label: "Storage & Organization",
      intro: "Toilet paper storage, cabinets, the trash can and the holder stand.",
      match: /toilet paper|storage|cabinet|basket|trash|holder stand|shelf/i,
    },
  ],
  fallback: {
    id: "more-bathroom",
    label: "More Bathroom",
    intro: "The rest of the bathroom.",
  },
};

const OFFICE: RoomBucketScheme = {
  buckets: [
    {
      id: "lighting-tech",
      label: "Lighting & Tech",
      intro: "Desk lamp, picture light, keyboards, label maker and the screen.",
      match: /lamp|picture light|touch ?screen|skylight|label maker|cord holder|phone stand|keyboard|mouse pad|wrist rest|laptop sleeve/i,
    },
    {
      id: "paper-sticky-notes",
      label: "Paper & Sticky Notes",
      intro: "Sticky notes, tabs, stickers, file folders and legal pads.",
      match: /sticky|planner tabs|sticker|file folder|legal pad|notepad refill/i,
    },
    {
      id: "planners-notebooks",
      label: "Planners & Notebooks",
      intro: "Planners, journals, notebooks and the padfolio.",
      match: /planner|journal|notebook|notepad|padfolio|meeting/i,
    },
    {
      id: "writing-tools",
      label: "Writing Tools",
      intro: "Pens, highlighters and the calculator.",
      match: /gel pens|ballpoint|highlighter|calculator/i,
    },
    {
      id: "desk-organization",
      label: "Desk Organization",
      intro: "Desk organizers, the paper tray, clips and the bulletin board.",
      match: /organizer|paper clip|binder clip|paper tray|drawer|hanging file|bulletin board|desk accessories/i,
    },
    {
      id: "desks-furniture",
      label: "Desks & Furniture",
      intro: "The standing desk, desk pads, valet tray and bookshelf.",
      match: /standing desk|desk pad|valet tray|bookshelf/i,
    },
    {
      id: "books-calm",
      label: "Books & Calm",
      intro: "Two coloring books and a deck of affirmations.",
      match: /coloring book|affirmation/i,
    },
  ],
  fallback: {
    id: "more-office",
    label: "More Office",
    intro: "The rest of the office.",
  },
};


const FALL: RoomBucketScheme = {
  buckets: [
    {
      id: "wreaths-garland",
      label: "Wreaths & Garland",
      intro: "Wreaths and lit garlands for the door and the mantel.",
      match: /wreath|garland/i,
    },
    {
      id: "pumpkins-accents",
      label: "Pumpkins & Accents",
      intro: "Pumpkins, acorns, pheasants and stems for the shelf and the table.",
      match: /pumpkin|acorn|pheasant|pine cone|\bmum\b|mum stems|dried flower|babys breath|cattail|cocotte/i,
    },
    {
      id: "throws-pillows",
      label: "Throws & Pillows",
      intro: "Faux fur, plaid chenille and tartan wool to soften a chair.",
      match: /throw|pillow/i,
    },
    {
      id: "table-serveware",
      label: "Table & Serveware",
      intro: "Runners, boards, platters, glasses and napkins for the fall table.",
      match: /runner|charcuterie|board|platter|bread basket|salad server|napkin|cake stand|drink dispenser|glasses|coaster|placemat/i,
    },
    {
      id: "candlelight",
      label: "Candlelight",
      intro: "Tealight and hurricane holders for candles after dark.",
      match: /candle|tealight|hurricane/i,
    },
  ],
  fallback: {
    id: "more-fall",
    label: "More Fall",
    intro: "The rest of the season: mats and a few stems.",
  },
};

/** The rooms that carry category sections, keyed by /room/<slug>. */
export const ROOM_BUCKETS: Record<string, RoomBucketScheme> = {
  "living-room": LIVING_ROOM,
  kitchen: KITCHEN,
  "dining-room": DINING_ROOM,
  bedroom: BEDROOM,
  entryway: ENTRYWAY,
  bathroom: BATHROOM,
  office: OFFICE,
  fall: FALL,
};

/** The bucket scheme for a room, or null when the room stays a flat grid. */
export function getRoomBucketScheme(room: string): RoomBucketScheme | null {
  return ROOM_BUCKETS[room] ?? null;
}

/** The title a bucket is matched against: the clean card title when there is one. */
export function roomBucketTitle(product: {
  display_title?: string | null;
  name?: string | null;
}): string {
  return product.display_title || product.name || "";
}

/** Pure bucket assignment for one card, by id order of the room's buckets. */
export function roomBucketId(room: string, title: string | null | undefined): string {
  const scheme = getRoomBucketScheme(room);
  if (!scheme) return "";
  const value = title || "";
  for (const bucket of scheme.buckets) {
    if (bucket.match.test(value)) return bucket.id;
  }
  return scheme.fallback.id;
}

/** Bucket metadata (id, label, intro) for a bucket id in one room, including the fallback. */
export function roomBucketMeta(room: string, id: string) {
  const scheme = getRoomBucketScheme(room);
  if (!scheme) return null;
  return scheme.buckets.find((b) => b.id === id) ?? scheme.fallback;
}
