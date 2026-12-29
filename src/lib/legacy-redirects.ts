/**
 * Retired collection URLs: old short paths to their live "-edit" pages.
 *
 * Each of these paths was a published collection page before the edits were
 * renamed to `/collections/<slug>-edit`. Live Pinterest pins still point at the
 * short form, so every one of them has to answer a permanent redirect instead of
 * a 404. The mapping is one to one: the short path only ever had one page
 * behind it. One short path (thanksgiving-welcome) now lands on Entryway, where
 * its set was folded in 2026-11-15, rather than on its own edit page.
 *
 * This map is the single source for the two places the app answers from:
 * - `src/routes/collections/$editSlug.tsx` beforeLoad, which covers the vite
 *   dev server and any request that reaches the app;
 * - `LEGACY_REDIRECTS` at the top of `serve.ts`, which covers the published
 *   server before the app is reached.
 *
 * The same thirteen redirects are also written into the "redirects" block of
 * `vercel.json` and of `.vercel/output/config.json` (build-vercel.sh), so
 * production answers them at the edge, before any function runs.
 */
export const LEGACY_COLLECTION_REDIRECTS: Record<string, string> = {
  "/collections/luxe-christmas-tree":
    "/collections/luxe-christmas-tree-edit",
  "/collections/cozy-christmas-bedroom":
    "/collections/cozy-christmas-bedroom-edit",
  "/collections/heritage-christmas": "/collections/heritage-christmas-edit",
  "/collections/holiday-hosting": "/collections/holiday-hosting-edit",
  "/collections/thanksgiving-table": "/collections/thanksgiving-table-edit",
  "/collections/moody-thanksgiving": "/collections/moody-thanksgiving-edit",
  "/collections/thanksgiving-hosting":
    "/collections/thanksgiving-hosting-edit",
  /* 2026-11-15, shop audit item 4: the Welcome set is folded into Entryway, so
     this short path goes straight to Entryway instead of taking a second hop
     through the edit page below. */
  "/collections/thanksgiving-welcome": "/room/entryway",
  /* 2026-12-02: five more short paths that were still answering 404 while pins
     and old links pointed at them, including the Kitchen Organization pin sent
     that day. Every target is the published edit page, read live on 12-02. */
  "/collections/kitchen-organization":
    "/collections/kitchen-organization-edit",
  "/collections/cozy-bedroom": "/collections/cozy-bedroom-edit",
  "/collections/entryway": "/collections/entryway-edit",
  "/collections/timeless-bedroom": "/collections/timeless-bedroom-edit",
  "/collections/vintage-christmas": "/collections/vintage-christmas-edit",
};

/**
 * A published edit that is retired as a page, with the URL it now lands on.
 *
 * Separate from the short-path map above because these are not renames: the
 * edit itself stops being published, so there is no `-edit` page behind the
 * URL any more. Every one of them still has a live pin pointing at it, and a
 * pin that lands on a 404 is worse than no pin, so each answers a permanent
 * redirect to the page that now carries the same products.
 *
 * Read by `src/routes/collections/$editSlug.tsx` beforeLoad (dev server and any
 * request that reaches the app) and by `LEGACY_REDIRECTS` in `serve.ts`.
 */
export const RETIRED_EDIT_REDIRECTS: Record<string, string> = {
  /* 2026-11-15, shop audit item 4: The Thanksgiving Welcome Edit is folded
     into Entryway. Its 12 products (wreaths, doormat, urn planters, baskets,
     dried stems, cattail pumpkins) now list on /room/entryway, and the tile
     comes off Shop the Edits. The live pin on the
     THANKSGIVING WELCOME board points here, so the URL redirects rather than
     404s. The edit row stays in the table as a draft, so the fold is
     reversible. */
  "/collections/thanksgiving-welcome-edit": "/room/entryway",
};

/**
 * By Style is retired (owner decision 37, 2026-11-14): the site has one point
 * of view, not five styles, so Rooms and the Edits carry the shopping.
 *
 * Both halves of every style URL answer a permanent redirect, and they all land
 * on /collections. No style maps cleanly onto one room page: each style mixes
 * products across rooms (Coastal carries coolers, garden tools and bedding), so
 * a room target would drop most of the set and show a shopper a different
 * collection from the one the URL promised. Organic Modern holds 0 products, so
 * it must land on /collections and never on an empty page.
 *
 * The style pages the app used to serve are /style/<style> (from the hardcoded
 * style list, which also carried modern, boho, glam and traditional) and the
 * /collection/<style> rows in the collections table, plus the /styles index.
 */
export const RETIRED_STYLE_REDIRECTS: Record<string, string> = {
  "/styles": "/collections",
  "/style/organic-modern": "/collections",
  "/style/minimalist": "/collections",
  "/style/farmhouse": "/collections",
  "/style/coastal": "/collections",
  "/style/cozy": "/collections",
  "/style/modern": "/collections",
  "/style/boho": "/collections",
  "/style/glam": "/collections",
  "/style/traditional": "/collections",
  "/collection/organic-modern": "/collections",
  "/collection/minimalist": "/collections",
  "/collection/farmhouse": "/collections",
  "/collection/coastal": "/collections",
  "/collection/cozy": "/collections",
};

/**
 * Outdoor Living and Patio & Outdoor were two tiles over the same 18 products
 * and the same photo (owner decision 37, 2026-11-14). "Patio & Outdoor" is the
 * survivor: its slug is the room value every one of the 18 rows carries, and
 * /room/patio is already the page the header links. The Outdoor Living tile and
 * the empty /room/outdoor page (0 rows carry room = 'outdoor') redirect here.
 */
export const MERGED_COLLECTION_REDIRECTS: Record<string, string> = {
  "/collection/outdoor": "/room/patio",
  "/room/outdoor": "/room/patio",
  /* 2026-11-15, shop audit item 4: the Laundry Room and Home Essentials tiles
     come off /collections, and their pages follow them.
     Laundry held 3 products and all 3 now list on the pages they belong to (the
     storage basket on Bathroom, the storage bins and the pedal bin on Kitchen),
     so the room resolves 0 products. Home Essentials was a room = 'storage'
     rule over one product, a pantry basket, which now lists on Pantry.
     Both rows stay in the collections table: nothing is deleted, the tile and
     the page simply stop being offered, and Bathroom and Kitchen are the pages
     a shopper looking for a laundry room is actually after. */
  "/collection/laundry": "/room/bathroom",
  "/room/laundry": "/room/bathroom",
  "/collection/home-essentials": "/room/kitchen",
  "/room/home-essentials": "/room/kitchen",
  /* 2026-11-15, shop audit item 9: the Home Office room page has always lived at
     /room/office (the slug every office row carries, and the URL the header, the
     footer and the homepage Explore tile link). /room/home-office was never a
     page and answered 404, so the obvious guess redirects to the real one. */
  "/room/home-office": "/room/office",
};

/**
 * Old addresses that never had a redirect, so they answered 404 while old links
 * and pins still pointed at them (site audit package 3, 2026-12-26): /journal is
 * the Journal index, which lives at /blog, and /christmas-holiday is the
 * Christmas hub, which lives at /collection/holiday. /room/baby (owner call,
 * 2026-12-26) was never a public room page; it sends a shopper to the Kids Room
 * Makeovers room page at /kids-room-makeovers.
 *
 * Read by the route files (src/routes/journal.tsx, src/routes/christmas-holiday.tsx
 * and src/routes/room/baby.tsx) beforeLoad, which covers the vite dev server and
 * any request that reaches the app, and by LEGACY_REDIRECTS in serve.ts. The
 * same redirects sit in the "redirects" block of vercel.json and of
 * .vercel/output/config.json (build-vercel.sh), so production answers them at
 * the edge with a 301 and the query string intact.
 */
export const RETIRED_PAGE_REDIRECTS: Record<string, string> = {
  "/journal": "/blog",
  "/christmas-holiday": "/collection/holiday",
  "/room/baby": "/kids-room-makeovers",
  /* Audit D2 (owner, 2026-12-26): five old addresses that answered 404 while
     links and pins still pointed at them. Each lands on the live page it
     describes. */
  "/journal/pantry-organization-ideas": "/blog/pantry-organization-ideas",
  "/blog/teen-room-ideas": "/blog/teen-rooms-ideas",
  "/blog/the-reset-list-17-finds-for-a-home-that-runs-itself":
    "/blog/the-reset-list-17-finds",
  "/january-reset": "/seasonal",
  "/reset-list": "/blog/the-reset-list-17-finds",
};

/**
 * One route per room (shop audit item 5, 2026-11-15).
 *
 * Every room used to answer on two URLs, /room/<slug> and /collection/<slug>,
 * with a different sort on each. That split the room's products, its ranking
 * and its search signal across two pages that said the same thing.
 *
 * The canonical route is /room/<slug>: it is the URL the header nav, the footer
 * and the homepage Explore block already link, it is the one the room sitemap
 * lists, and it is the one the Room Card Standard and the room editorial copy
 * were written for. /collection/<slug> answers a permanent redirect (301) to it
 * for the ten shopping rooms below.
 *
 * Holiday is the one exception, and it points the other way. /collection/holiday
 * is the Christmas hub every entry point uses (the HOLIDAY nav item, the
 * homepage banner, the hero button, the four Holiday edit tiles), so it stays
 * where it is and /room/holiday redirects to it.
 *
 * Seasons (fall, spring, summer) keep both routes: this item names the nine
 * rooms and holiday, and the seasonal pages are a separate question.
 *
 * Every target below answers 200. A redirect to a redirect is never written
 * here: the merged-room entries above already point straight at /room/<slug>.
 */
export const ROOM_ROUTE_REDIRECTS: Record<string, string> = {
  "/collection/bedroom": "/room/bedroom",
  "/collection/bathroom": "/room/bathroom",
  "/collection/kitchen": "/room/kitchen",
  "/collection/dining-room": "/room/dining-room",
  "/collection/living-room": "/room/living-room",
  "/collection/office": "/room/office",
  "/collection/patio": "/room/patio",
  "/collection/entryway": "/room/entryway",
  "/collection/nursery": "/room/nursery",
  /* 2026-11-15, shop audit item 9: Pantry becomes the tenth shopping room. Its
     page has been live at /room/pantry all along, but there was no collections
     row behind it, so /collection/pantry answered 404 and the room was missing
     from /collections. The row and its room rule are added by
     scripts/add-pantry-collection-item9.mjs, and the collection URL answers the
     same permanent redirect as every other room. */
  "/collection/pantry": "/room/pantry",
  "/room/holiday": "/collection/holiday",
};

/** The ten room slugs whose canonical page is /room/<slug>. */
export const CANONICAL_ROOM_SLUGS: readonly string[] = Object.keys(
  ROOM_ROUTE_REDIRECTS
)
  .filter((path) => path.startsWith("/collection/"))
  .map((path) => path.slice("/collection/".length));

/**
 * The one URL a shopper should be sent to for a collection slug, so a tile, a
 * card or a related-collection link never points at a page that only redirects.
 * Rooms go to /room/<slug>, everything else (seasons, holiday) keeps
 * /collection/<slug>.
 */
export function collectionPageHref(slug: string): string {
  return CANONICAL_ROOM_SLUGS.includes(slug)
    ? `/room/${slug}`
    : `/collection/${slug}`;
}

/**
 * Collection slugs whose /collection/<slug> page is retired and answers a
 * redirect. The /collections index reads this so it can never link a tile the
 * shopper cannot land on. Derived from the two maps above, so adding a redirect
 * also takes the tile off the index.
 */
export const RETIRED_COLLECTION_SLUGS: readonly string[] = [
  ...Object.keys(RETIRED_STYLE_REDIRECTS),
  ...Object.keys(MERGED_COLLECTION_REDIRECTS),
]
  .filter((path) => path.startsWith("/collection/"))
  .map((path) => path.slice("/collection/".length));

/**
 * Retired duplicate product listings, and the live twin each one lands on.
 *
 * A product row that was imported twice, or re-imported under a new slug, leaves
 * its first slug behind. Deactivating the duplicate takes it off every page, but
 * the old /product/<slug> URL then answers 404 while old links, pins and indexed
 * results keep arriving on it.
 *
 * Every entry below was read from the live database on 2026-12-01: the retired
 * row is `is_active = false`, its live twin is `is_active = true`, and the two
 * rows carry the same Amazon ASIN, so the redirect lands the shopper on the same
 * product and never on a near neighbor. A pair that shares no ASIN, or whose
 * live twin is not unique, is left out of this map on purpose.
 *
 * Read by `src/routes/product/$slug.tsx` in its loader (the dev server and any
 * request that reaches the app), by `LEGACY_REDIRECTS` in `serve.ts`, and by the
 * redirects block in `vercel.json` and `build-vercel.sh`. Every target is the
 * canonical slug of a live row, so no entry here redirects to another redirect.
 */
export const RETIRED_PRODUCT_REDIRECTS: Record<string, string> = {
  /* Organization batch: the same product imported a second time under a
     "-organization" slug, which is now the inactive row. */
  // ASIN B08KGXM179, DWËLLZA KITCHEN cereal containers.
  "/product/dwllza-kitchen-cereal-containers-storage-organization":
    "/product/dwllza-kitchen-cereal-containers-storage",
  // ASIN B00AYUMB4O, iDesign clear plastic egg holder.
  "/product/idesign-clear-plastic-egg-holder-organization":
    "/product/idesign-clear-plastic-egg-holder",
  /* Seasonal duplicates: the fall and summer copies of a product that already
     had a room page. The seasonal row is inactive, the year-round row is live. */
  // ASIN B0D3LL9T12, Bedsure oversized queen duvet cover.
  "/product/bedsure-duvet-cover-oversized-queen-fall":
    "/product/bedsure-duvet-cover-oversized-queen",
  // ASIN B0CDJS8CZG, Hyde Lane faux rabbit fur throw.
  "/product/hyde-lane-soft-faux-rabbit-fall":
    "/product/hyde-lane-soft-faux-rabbit",
  // ASIN B0BYMDX598, Foindtower camel boucle pillow covers.
  "/product/foindtower-pack-of-2-textured-boucle-fall":
    "/product/foindtower-pack-of-2-textured-boucle-78oc",
  // ASIN B0BN5VRGS6, MIULEE 12x20 pillow insert.
  "/product/miulee-pillow-insert-12x20-inch-decorative-fall":
    "/product/miulee-pillow-insert-12x20-inch-decorative-c2w7",
  // ASIN B0B4D8S5XL, portable mini handheld rechargeable fan.
  "/product/portable-mini-handheld-fan-small-rechargeable":
    "/product/portable-mini-handheld-fan-small-rechargeable-summer",
  // ASIN B098YP7M5L, YETI Rambler 20 oz.
  "/product/yeti-rambler-20-oz-stainless-steel-summer":
    "/product/yeti-rambler-20-oz-stainless-steel",
  /* Spring and kitchen leftovers from the same re-import passes. */
  // ASIN B0DRLD15K8, gold bunny figurines, set of 3.
  "/product/easter-decorations-for-home-3pcs-gold":
    "/product/easter-decorations-for-home-3pcs-gold-jqxu",
  // ASIN B00S1TC442, Utopia Bedding queen comforter duvet insert.
  "/product/utopia-bedding-queen-comforter-duvet-insert":
    "/product/utopia-bedding-queen-comforter-duvet-insert-3d2v",
  // ASIN B0BXYFFXZ6, spill-free flexible cocktail funnel.
  "/product/durable-flexible-easy-to-use-spill-dining-room":
    "/product/durable-flexible-easy-to-use-spill",
  /* 2026-12-24, Pinterest catalog warning: two parked rows whose product pages
     still took links from the homepage and the journal. Row 34 (ASIN
     B0C14TLV13, LOMANTO olive tree) lost its buy box, and row 114 (ASIN
     B0CCJNRTRK, JOBOSI door bell) has no live buy box either, so both stay
     parked and each old URL lands on the live replacement wired that day:
     row 821 (ASIN B0D5YLKY54, VIVATREES 7 ft faux olive tree) and row 822
     (ASIN B0B4PLTJV7, Deco 79 gold cow bell). Both targets are active rows. */
  "/product/artificial-olive-trees-7-ft-tall":
    "/product/vivatrees-olive-trees-artificial-indoor-7ft-tall-faux-olive-tree-with-white-tall-planter",
  "/product/bell-door-decor-bells-christmas-bells":
    "/product/deco-79-gold-cow-bell-4-bells-on-jute-hanging-rope",
  /* 2026-12-29, Search Console 404 cleanup: eleven dead product URLs read back
     from the Not found (404) report (last updated 2026-12-24). Every row was
     read from the live database on 2026-12-29 and is parked (is_active =
     false). Nine land on a room or category page because there is no live
     replacement, and two land on the active row of the same product under its
     stored slug. Every target answered 200 live on 2026-12-29. */
  // Row 412, fall terracotta pumpkins, 2.9 stars; no live replacement.
  "/product/geelin-3-pcs-fall-decoration-terracotta-pumpkins-outdoor-3-size-orange":
    "/room/fall",
  // Row 381, glass apothecary jars, 3.9 stars; no live replacement.
  "/product/mimorou-6-sets-glass-apothecary-jars-with-lid-scoop-candy-jars-novel":
    "/room/kitchen",
  // Row 174 parked; live replacement row 473, SMEG 2-Slice Retro Toaster, Champagne.
  "/product/smeg-2-slice-toaster":
    "/product/smeg-2-slice-retro-toaster-champagne",
  // Row 498, Mopio Blake entertainment center, 4.1 stars; no live replacement.
  "/product/mopio-blake-entertainment-center-tv-stand-black-oak-4-units-with-hutch":
    "/room/living-room",
  // Row 549, Christmas bell kitchen towels; the holiday page carries the season.
  "/product/xph-christmas-bell-kitchen-towels-set-of-2":
    "/collection/holiday",
  // Row 341, Tempus fall bead wreath; no live replacement.
  "/product/tempus-16-artificial-fall-wooden-beads-wreath-with-leaves-chrysanthemums-mini-pumpkins-handcrafted-harvest-decor-for-fro":
    "/room/fall",
  // Row 362, BodyHealth PerfectAmino; supplements parked off Bathroom and Pantry.
  "/product/bodyhealth-perfectamino-powder-bcaa-and-eaa-powder-for-pre-and-post-workout-amino-acid-energy-drink-for-men-and-women-to":
    "/collections",
  // Row 391, Astylelish gingham ruffle top; the apparel page is the live target.
  "/product/astylish-women-2026-gingham-shirts-ruffle-tops-fall-clothes":
    "/apparel",
  // Row 233, Bedsure washed cotton duvet cover, fall; no live same-ASIN twin.
  "/product/bedsure-100-washed-cotton-duvet-cover-fall": "/room/bedroom",
  // Row 173 is active under the stored slug smeg-mini-50s-retro-style.
  "/product/smeg-mini-50-s-retro-style": "/product/smeg-mini-50s-retro-style",
  // Row 47 is active under the stored slug dwllza-kitchen-cereal-containers-storage.
  "/product/dw-llza-kitchen-cereal-containers-storage":
    "/product/dwllza-kitchen-cereal-containers-storage",
};
