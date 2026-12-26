/**
 * Which rooms are public.
 *
 * This is the one place that decides whether /room/<slug> exists. The database
 * does not decide: a product's `room` column is a merchandising label, so a
 * sourcing move can invent a room value that the owner has never approved a page
 * for. That is exactly what happened on 2026-11-04, when the bedroom clothing
 * (30 active rows) was moved to room = 'loungewear' so /apparel could keep
 * listing it, and a live /room/loungewear page appeared as a side effect.
 *
 * Every consumer of room slugs reads this list: the /room/$room route, the
 * /rooms index, the related-rooms block, the product page room links and
 * breadcrumbs, /collection/$collection and scripts/generate-sitemaps.ts.
 *
 * HIDDEN_ROOMS holds rooms whose products are real and active but whose page is
 * not approved. To publish one, delete its single line below and add its label,
 * photo and editorial copy in src/routes/room/$room.tsx. Nothing else changes.
 *
 * The data is already waiting: 30 rows carry room = 'loungewear' and
 * is_active = true, ready for the day the owner approves the loungewear
 * collection.
 *
 * 2026-11-04: the 52 Thanksgiving 2026 products carry room = 'thanksgiving'.
 * They are seasonal collection stock that lives on /collections/<slug>-edit,
 * not evergreen room stock, so the room stays hidden here and the room
 * sitemap stays at 16 rooms.
 */
export const HIDDEN_ROOMS: readonly string[] = [
  "loungewear", // 30 active clothing rows, waiting on owner approval
  "thanksgiving", // 52 seasonal collection rows, live on the Thanksgiving edits
  /* 2026-11-15, shop audit item 4: the books and the board game came off the
     Bedroom and Living Room pages. They are real, active, buyable rows with no
     room page of their own, so they park here until a books or games
     collection is approved. */
  "books",
  "games",
  /* 2026-11-15, shop audit item 9: the ingestible supplements that were sitting
     in Bathroom and Pantry (Force Factor hair growth, Ballerina Farm whey, and
     BodyHealth PerfectAmino) came off those pages. They stay active and buyable
     rows, so they park here until a supplements collection is approved. Applied
     by scripts/park-supplements-item9.mjs. */
  "held",
  /* 2026-12-09: the nine Valentine pieces are not products-table rows at all;
     their product pages read src/lib/list-products.ts. The room label is
     carried on those pages only, so it is not a room page and never will be.
     2026-12-10: the same is true of the closet list pieces, and of the kids
     rooms and Secret Santa pieces when their product pages ship. */
  "valentine-decor",
  "closet-organization",
  /* 2026-12-13: the same is true of the pantry list pieces. Their product pages
     read src/lib/list-products.ts, so the room label is carried on those pages
     only and is never a room page. */
  "pantry-organization",
  /* 2026-12-13: and the same for the self-care list pieces. Their product pages
     read src/lib/list-products.ts, so the room label is carried on those pages
     only and is never a room page. */
  "self-care-gifts",
  /* 2026-12-13: and the same for the small bathroom list pieces. Their product
     pages read src/lib/list-products.ts, so the room label is carried on those
     pages only and is never a room page. */
  "small-bathroom-organization",
  /* 2026-12-13: and the same for the kids room makeover pieces, the last of the
     four lists. Their product pages read src/lib/list-products.ts, so the room
     label is carried on those pages only and is never a room page. The page
     itself stays /kids-room-makeovers. */
  "kids-room-makeovers",
  /* 2026-12-14: and the same for the teen rooms pieces. Their product pages
     read src/lib/list-products.ts, so the room label is carried on those pages
     only and is never a /room/<slug> page. The page itself is /teen-rooms. */
  "teen-rooms",
  /* 2026-12-14: and the same for the laundry room pieces. Their product pages
     read src/lib/list-products.ts, so the room label is carried on those pages
     only and is never a /room/<slug> page. The room itself is the page at
     /laundry-room, which is its own route. */
  "laundry-room",
];

const HIDDEN_ROOM_SET = new Set<string>(HIDDEN_ROOMS);

/* Rooms whose pages stay live but which are listed nowhere for now (owner call
   2026-12-26, audit item A6). /room/spring still presents Easter stock as the
   current season and /room/summer holds the summer rows, and nothing links to
   either. /room/fall joined them the same day (owner call 2026-12-26, Phase 6):
   autumn comes off the menus, indexes, related strips and the sitemap display
   the way Christmas did, and its page stays live at its own URL. They come out
   of sitemap-rooms.xml and every room listing, and the pages themselves stay
   reachable at their own URLs (isRoomPublic is untouched), so no URL changes
   and no product row is touched. They return next season: delete a line below
   and the room is listed again. */
export const UNLISTED_ROOMS: readonly string[] = ["spring", "summer", "fall"];

const UNLISTED_ROOM_SET = new Set<string>(UNLISTED_ROOMS);

/** True when /room/<slug> is an approved, publicly reachable room page. */
export function isRoomPublic(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return !HIDDEN_ROOM_SET.has(slug);
}

/** True when /room/<slug> may be linked and listed (sitemap, /rooms, related
    rooms, product-page room links). The page still answers at its own URL when
    this is false; it is only kept out of the listings. */
export function isRoomListed(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return isRoomPublic(slug) && !UNLISTED_ROOM_SET.has(slug);
}

/** De-duplicated, sorted room slugs from a product list, public rooms only. */
export function publicRoomSlugs(rooms: readonly string[]): string[] {
  return [...new Set(rooms.filter(Boolean))].filter(isRoomPublic).sort();
}
