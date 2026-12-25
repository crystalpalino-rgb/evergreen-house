/**
 * Apparel merchandising groups for the /apparel landing page and its nav menu.
 *
 * The catalog already carries the clothing rows under `product_type = 'apparel'`,
 * so nothing about the data model had to change to give apparel a home: the page
 * selects that product type through the same resolver library the room, collection
 * and search pages use (`getAllProducts` in ~/lib/intelligence.ts), and this module
 * only decides which of those rows sits in which editorial group.
 *
 * Buckets are keyword matched against the product name (long and short names are the
 * same string in this catalog). Order matters: the first bucket that matches wins,
 * so outerwear is tested before knitwear and knitwear before tops, which keeps a
 * "sweatshirt" out of Tops and a "flannel shacket" out of Shirts.
 *
 * Keep bucket ids stable: they are the anchor ids on /apparel and the hrefs in the
 * header dropdown. Labels are display only.
 */

export interface ApparelBucket {
  /** Anchor id on /apparel, used by the nav dropdown links. */
  id: string;
  label: string;
  /** One warm editorial line shown under the bucket heading. */
  intro: string;
  /** First match wins, tested in array order. */
  match: RegExp;
}

export const APPAREL_BUCKETS: ApparelBucket[] = [
  {
    id: "shoes-boots",
    label: "Shoes & Boots",
    intro:
      "Footwear that still reads as quiet and considered: boots for the coldest weeks, loafers and flats for the days between, and the shoes we reach for first.",
    match: /boot|shoe|sneaker|sandal|slipper|heel|\bflats?\b|loafer|mule|clog|pump/i,
  },
  {
    id: "loungewear",
    label: "Loungewear & Sleepwear",
    intro:
      "Soft pieces for slow mornings and early nights: pajama sets, robes, and lounge sets in fabrics that only get better with washing.",
    match: /pajama|pyjama|pjs|robe|loungewear|lounge set|sweatsuit|sleepwear|nightgown|jogger/i,
  },
  {
    id: "jackets-outerwear",
    label: "Jackets & Outerwear",
    intro:
      "Layers with shape: quilted puffers, shackets, fleece vests, and jackets made for the coldest weeks of the year.",
    /* "blazer" and "denim shirt" joined 2026-12-25 with the apparel batches 9
       and 10: a corduroy blazer and a plaid blazer are outerwear, and the
       oversized denim shirt is worn open as a jacket, so the denim in its name
       must not drop it into Bottoms. */
    match: /jacket|shacket|coat|puffer|parka|vest|blazer|denim shirt/i,
  },
  {
    id: "sweaters-cardigans",
    label: "Sweaters & Cardigans",
    intro:
      "The layer you live in from October to March: cardigans, knit sweaters, hoodies, and fleece pullovers with a soft hand.",
    /* Bare "knit" is gone (2026-12-25): a knit poncho top is a top, and
       "knit" was pulling it into this group ahead of Tops. Every knit piece
       here is named a sweater or a cardigan anyway. */
    match: /sweater|cardigan|sweatshirt|hoodie|pullover/i,
  },
  /* 2026-11-15, shop audit item 7: the "Dresses, Skirts & Costumes" group is
     retired. Its two pieces were both Halloween costumes, they are parked
     (is_active = false, nothing deleted), and a group with no pieces gets no
     section and no header link. Restoring the two rows restores nothing here,
     so the group comes back by re-adding this block. */
  {
    id: "bottoms",
    label: "Bottoms & Leggings",
    intro:
      "Denim, leggings, tights, and skirts chosen for an easy line and a comfortable fit through a long day.",
    /* Skirts joined 2026-12-25 with apparel batch 9: three satin maxi skirts
       that used to fall to More Apparel. "pant" (singular) is here for the
       track pant. */
    match: /jeans|denim|pants|\bpant\b|trousers|legging|tights|shorts|skirt/i,
  },
  {
    id: "tops",
    label: "Tops & Shirts",
    intro:
      "Everyday tops that layer well under knitwear: long sleeve tees, shirts, and soft go-with-everything basics.",
    match: /t-shirt|tee|shirt|blouse|top|tank|bodysuit|leotard/i,
  },
  /* Accessories is the last group (2026-12-25, apparel batches 9 and 10): the
     bags, belts, watch, scarf and hat set, cap, earrings, necklace and brooch
     pins. It sits after Tops on purpose, so a top named with a word that also
     reads as an accessory ("Lace Cape Top") lands in Tops first, and the word
     boundaries keep "cap sleeve" from reading as a cap. */
  {
    id: "accessories",
    label: "Accessories",
    intro:
      "The finishing pieces: a woven bag, a leather belt, a scarf and hat set, and small jewelry that makes a plain outfit feel considered.",
    match: /bag|purse|belt|watch|scarf|\bhat\b|\bcap\b|earring|necklace|brooch|bracelet|\bpin\b|jewel/i,
  },
];

/** Rows that match no bucket still get a home rather than disappearing from the page. */
export const APPAREL_FALLBACK_BUCKET = {
  id: "more-apparel",
  label: "More Apparel",
  intro: "Other pieces our editors are loving right now.",
};

/**
 * The buckets the header dropdown and the mobile drawer link to.
 *
 * Shoes & Boots came back into the menu on 2026-12-25: owner ruling 102
 * (2026-12-09) held the group out until footwear stock arrived, and the
 * apparel batches 9 and 10 brought 16 pairs. Every bucket in APPAREL_BUCKETS
 * is now in the menu, so the list stays a straight pass-through.
 */
export const MENU_APPAREL_BUCKETS: ApparelBucket[] = APPAREL_BUCKETS;

/** Pure bucket assignment for one product, by id order of APPAREL_BUCKETS. */
export function apparelBucketId(name: string | null | undefined): string {
  const value = name || "";
  for (const bucket of APPAREL_BUCKETS) {
    if (bucket.match.test(value)) return bucket.id;
  }
  return APPAREL_FALLBACK_BUCKET.id;
}

/** Bucket id plus label for a product name (label is handy for cards and reports). */
export function apparelBucket(name: string | null | undefined): { id: string; label: string } {
  const id = apparelBucketId(name);
  const found = APPAREL_BUCKETS.find((b) => b.id === id) || APPAREL_FALLBACK_BUCKET;
  return { id, label: found.label };
}

/** Bucket metadata (id, label, intro) for a bucket id, including the fallback. */
export function apparelBucketMeta(id: string) {
  return APPAREL_BUCKETS.find((b) => b.id === id) || APPAREL_FALLBACK_BUCKET;
}

/**
 * The "Most Pinned Pieces" row is retired (shop audit item 7, 2026-11-15).
 *
 * The row existed so the three pieces whose Pinterest pins open /apparel sat at
 * the top of the page instead of inside their keyword group. All three (405, 406,
 * 407) were Halloween, the owner has taken Halloween off the site, and the three
 * rows are parked rather than deleted. With no pieces left the row can only ever
 * render empty, so the block is gone rather than hidden.
 *
 * The pinned pieces are still recorded in the database with their pin_rank, so
 * bringing the row back is a matter of restoring this function and its block on
 * the page, and un-parking the rows it names.
 */
