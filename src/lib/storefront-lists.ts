/**
 * Storefront list cards: pointers to a list on the owner's own Amazon
 * storefront (2026-11-13).
 *
 * A list card is NOT a product card. It carries the list name as its heading,
 * one editorial line and one link. No star rating, no review count, no price,
 * no "Price set by hand" label, no image. If it read as a product at a glance
 * it would be wrong, because nothing on it is verified product data.
 *
 * The links below are the owner's own, byte for byte, including the storefront
 * tag `crystalpalino-20`. Do not rewrite, shorten or re-tag them.
 *
 * Seasonal placements:
 *   homepage THE CURRENT EDIT       the dated table in ~/data/homepage-schedule
 *                                   decides which cards show, and from which day
 *                                   (the Under $19 card comes off 2026-12-25)
 *   SHOW_UNDER19_ON_HOLIDAY_ROOM    one flag, flipped by hand in January
 * The Heritage edit card has no switch-off date (owner, 2026-11-13).
 */

export interface StorefrontList {
  /** Stable key, used for the element id and nothing else. */
  key: string;
  /** The list name, exactly as it stands on the storefront. */
  name: string;
  /** One editorial line, owner-approved copy, verbatim. */
  line: string;
  /** The owner's storefront list URL, byte for byte. */
  href: string;
  /**
   * The list's own page on this site, when it has one (owner, 2026-11-14).
   * Where it is set, the card opens that page instead of Amazon, and the page
   * itself carries the link out to the storefront list.
   */
  pageHref?: string;
}

/** Secret Santa and Stocking Stuffers Under $19. */
export const UNDER19_LIST: StorefrontList = {
  key: "under19",
  name: "Secret Santa & Stocking Stuffers Under $19",
  line: "Everything on this list is under $19, and none of it looks it.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/3PLWY2F3JA9TR?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  // The list has its own page since 2026-11-14 (owner decision 34). Both
  // placements open the page; the page carries the Amazon link.
  pageHref: "/stocking-stuffers",
};

/**
 * The three stocking lists that got their own pages on 2026-11-22
 * (owner decision 48). Each page leads with its own list card, which is the one
 * link out to the storefront; the hub and the other pages open the page.
 */
export const MEN_STOCKING_LIST: StorefrontList = {
  key: "stocking-men",
  name: "Stocking Stuffers for Men He Will Actually Use (All Under $25)",
  line: "Sixteen small gifts for the man who needs nothing, all under $25 and all of them things he will actually use.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/36P8XO4LU4JFW?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/stocking-men",
};

/**
 * Secret Santa Gifts They Will Actually Want, the eighth storefront list to get
 * a page of its own (owner decision 61, 2026-11-22). The list URL and its tag
 * come from the merchandiser's manifest for that list, byte for byte.
 */
export const SECRET_SANTA_LIST: StorefrontList = {
  key: "secret-santa",
  name: "Secret Santa Gifts They Will Actually Want (All Under $25)",
  line: "Eight Secret Santa gifts under $25, chosen so the person who opens one actually uses it.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/3FUPDWOF4IBK3?tag=crystalpalino-20",
  pageHref: "/secret-santa",
};

/**
 * New Year's Eve at Home, the ninth storefront list to get a page of its own
 * (owner decision 64, 2026-11-23). The list URL and its tag come from the
 * merchandiser's manifest for that list, byte for byte.
 */
export const NEW_YEARS_EVE_LIST: StorefrontList = {
  key: "new-years-eve",
  name: "New Year's Eve at Home: Black and Gold Party Finds for a Grown-Up Countdown",
  line: "27 black and gold pieces for a grown-up countdown at home, with the year where you can see it.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/26YM6D7RDM1CD?tag=crystalpalino-20",
  pageHref: "/new-years-eve",
};

/** Stocking Stuffers for Teen Boys. */
export const TEEN_BOYS_STOCKING_LIST: StorefrontList = {
  key: "stocking-teen-boys",
  name: "Stocking Stuffers for Teen Boys: Tech, Games and Gear Under $25",
  line: "Twenty things for a teen boy's stocking, all under $25: earbuds, gear and the card games that actually get played.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1FOFL50K23O31?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/stocking-teen-boys",
};

/** Stocking Stuffers for Teen Girls. */
export const TEEN_GIRLS_STOCKING_LIST: StorefrontList = {
  key: "stocking-teen-girls",
  name: "Stocking Stuffers for Teen Girls: Beauty, Jewelry and Hair Favorites Under $25",
  line: "Twenty-one small things for a teen girl's stocking, all under $25, and all of it beauty, hair and jewelry she will use.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/2FOMRFZ0JOQHZ?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/stocking-teen-girls",
};

/**
 * The four January lists, one page each (owner decisions 48 and 49, 2026-11-22).
 * The list URLs and names are the merchandiser's live read of the four lists on
 * 2026-11-22 (curation/january-reset-lists-four-2026-11-22); the tag is the
 * storefront tag, byte for byte. New Year, Organized Home is the featured one
 * for January: the homepage schedule names it from 2026-12-28.
 */
export const NEW_YEAR_ORGANIZED_HOME_LIST: StorefrontList = {
  key: "new-year-organized-home",
  name: "New Year, Organized Home: Home Organization Finds for a Fresh Start",
  line: "Fourteen pieces for the January reset: containers, labels and drawers that make the shelves finally make sense.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1C0RC9SUR9SST?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/new-year-organized-home",
};

/** Meal Prep Kitchen Reset. */
export const MEAL_PREP_KITCHEN_RESET_LIST: StorefrontList = {
  key: "meal-prep-kitchen-reset",
  name: "Meal Prep Kitchen Reset: Containers, Tools and Gadgets That Make Weeknights Easier",
  line: "Eight kitchen pieces that shorten the distance between getting home and eating something good.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1BOWI8N1Q76O4?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/meal-prep-kitchen-reset",
};

/** Small-Space Home Fitness. */
export const SMALL_SPACE_HOME_FITNESS_LIST: StorefrontList = {
  key: "small-space-home-fitness",
  name: "Small-Space Home Fitness: Apartment Friendly Workout Gear That Stores Away",
  line: "Seven pieces of workout gear that store away, for the room that has to be a living room the rest of the day.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1MXA4U6MM1SQH?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/small-space-home-fitness",
};

/** Wellness at Home. */
export const WELLNESS_AT_HOME_LIST: StorefrontList = {
  key: "wellness-at-home",
  name: "Wellness at Home: Sleep, Calm and Self-Care Favorites for a Softer New Year",
  line: "Seven quiet pieces for the part of January that is not about doing more.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/32XY2XVINP1G7?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
  pageHref: "/wellness-at-home",
};

/**
 * Closet Organization Ideas, the tenth storefront list to get a page of its own
 * (owner decision 54, 2026-11-22). The list URL and its tag come from the
 * merchandiser's manifest for that list
 * (curation/closet-pantry-2026-11-23/closet-list-manifest.json), byte for byte.
 */
export const CLOSET_ORGANIZATION_LIST: StorefrontList = {
  key: "closet-organization",
  name: "Closet Organization Ideas",
  line: "Twelve closet organizers chosen to keep a closet visible and easy to put back, all read and dated on December 12, 2026.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/4VIW04EDDKTP?tag=crystalpalino-20",
  pageHref: "/closet-organization",
};

/** Pantry Organization Ideas, built in the same pass. */
export const PANTRY_ORGANIZATION_LIST: StorefrontList = {
  key: "pantry-organization",
  name: "Pantry Organization Ideas",
  line: "Nineteen pantry organizers chosen to make a shelf legible, read and dated December 24, 2026.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/56861249GMTD?tag=crystalpalino-20",
  pageHref: "/pantry-organization",
};

/**
 * The three Valentine-season lists, one page each (owner decision 61, 2026-11-22;
 * pages built 2026-11-29). The list URLs and tags come from the merchandiser's
 * manifests for those lists (curation/valentine-2026-11-23), byte for byte, and
 * each line is that page's own approved list_card_line.
 */
export const VALENTINE_DECOR_LIST: StorefrontList = {
  key: "valentine-decor",
  name: "Valentine Decor for a Romantic Home",
  line: "Eleven Valentine decor pieces for a warm blush room, every rating and price read and dated on December 17, 2026.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/LDOGE44G9WL4?tag=crystalpalino-20",
  pageHref: "/valentine-decor",
};

/** Self-Care Gifts for Her, built in the same pass. */
export const SELF_CARE_GIFTS_LIST: StorefrontList = {
  key: "self-care-gifts",
  name: "Self-Care Gifts for Her (Under $30)",
  line: "Eleven self-care gifts chosen for the evening they belong to, every rating and price read and dated on December 24, 2026.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/3Q4TGQ17XFL5Y?tag=crystalpalino-20",
  pageHref: "/self-care-gifts",
};

/** Galentine's Day Gifts, nine pieces, built in the same pass. */
export const GALENTINES_DAY_GIFTS_LIST: StorefrontList = {
  key: "galentines-day-gifts",
  name: "Galentine's Day Gifts for Your Favorite Women",
  line: "Twelve Galentine's Day gifts for a table of friends, every rating and price read and dated on December 17, 2026.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1PYCU02KUM65N?tag=crystalpalino-20",
  pageHref: "/galentines-day-gifts",
};

/**
 * The party itself, separate from the Galentine's gifts list (owner,
 * 2026-12-05). It is the SECOND card on /galentines-day-gifts, not a swap: the
 * gifts list stays where it is and this one gets its own labelled placement
 * further down the page. The owner built the list herself and gave this link
 * byte for byte.
 */
export const GALENTINES_PARTY_NIGHT_IN_LIST: StorefrontList = {
  key: "galentines-party-night-in",
  name: "Galentine's Party Night In: Decor, Drinks and Treats",
  line: "Decor, drinks and treats for the table, for the night itself rather than the gifts.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/19M9V5R2W5FS9?tag=crystalpalino-20",
};

/** Heritage Nativity and Mantel Gifts. */
export const HERITAGE_NATIVITY_LIST: StorefrontList = {
  key: "heritage-nativity",
  name: "Heritage Nativity and Mantel Gifts",
  line: "For the mantel that gets dressed properly: a nativity, and the quiet pieces around it.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1Y71DS50M16G8?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
};

/**
 * The shopping home behind the Kitchen Organization edit (owner, 2026-12-05).
 * Fourteen finds. The owner built the list herself and gave this link byte for byte.
 */
export const KITCHEN_ORGANIZATION_LIST: StorefrontList = {
  key: "kitchen-organization",
  name: "Kitchen Organization Finds That Actually Work",
  line: "Fourteen pieces that earn their drawer space, chosen for a kitchen that has to work on a weekday.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/2R57LZ7S4VZD6?tag=crystalpalino-20",
};

/**
 * The morning side of the same kitchen (owner, 2026-12-06). It is the SECOND
 * card on /collections/kitchen-organization-edit, not a swap: the kitchen
 * organization list stays where it is and this one gets its own labelled
 * placement below the grid, because the two are different jobs.
 *
 * The link is hers, byte for byte, and the lead opened it in a browser on
 * 2026-12-06: it resolves to the list itself, ten items. The name below is the
 * name the list carries on her storefront. The card line is team-written, since
 * she gave none for it, and is flagged as such where the card is declared.
 */
export const COFFEE_STATION_LIST: StorefrontList = {
  key: "coffee-station",
  name: "Coffee Station and Morning Kitchen",
  line: "The whole station, saved on her storefront, so you can keep it and come back to it.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/2JGEOMTUO5Z7Z?tag=crystalpalino-20",
};

/**
 * The shopping home behind the Cozy Bedroom edit (owner, 2026-12-05).
 * The owner built the list herself and gave this link byte for byte.
 */
export const COZY_BEDROOM_LIST: StorefrontList = {
  key: "cozy-bedroom",
  name: "Cozy Bedroom Layers: Bedding, Throws and Blackout Curtains",
  line: "Bedding, throws and blackout curtains that make the same room sleep darker and softer.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/5P17KZ2G0B6M?tag=crystalpalino-20",
};

/**
 * The shopping home behind the Entryway edit (owner, 2026-12-05).
 * The owner built the list herself and gave this link byte for byte.
 */
export const ENTRYWAY_RESET_LIST: StorefrontList = {
  key: "entryway-edit",
  name: "Entryway Reset: Consoles, Hooks, Mats and Shoe Storage",
  line: "Consoles, hooks, mats and shoe storage for the five feet between the front door and the rest of the house.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/C6XBQF2037CQ?tag=crystalpalino-20",
};

/**
 * The shopping home behind the Spring Garden edit (2026-12-19).
 * The owner built the list herself and gave this link byte for byte.
 */
export const SPRING_GARDEN_EDIT_LIST: StorefrontList = {
  key: "spring-garden-edit",
  name: "Spring Garden Starter",
  line: "Everything for the first raised bed and the first tray of seeds, gathered for bright mornings in the garden.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/1O0OY21AIDCCH?tag=crystalpalino-20",
};

/**
 * The linen and laundry side of the closet job (owner, 2026-12-05). It is the
 * SECOND card on /closet-organization, not a swap: the wardrobe list stays where
 * it is and this one gets its own labelled placement further down the page.
 * The owner built the list herself and gave this link byte for byte.
 */
export const LINEN_LAUNDRY_RESET_LIST: StorefrontList = {
  key: "linen-laundry-reset",
  name: "Linen Closet and Laundry Room Reset",
  line: "For the linen shelf and the laundry room: what to keep, what to fold and where it all goes back.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/3TA8Z4WTIXA39?tag=crystalpalino-20",
};

/**
 * The shopping home behind the Dining Room page (owner, 2026-12-05).
 * The owner built the list herself and gave this link byte for byte.
 */
export const DINING_ROOM_REFRESH_LIST: StorefrontList = {
  key: "dining-room-refresh",
  name: "Dining Room Refresh: Table, Chairs, Lighting and Storage",
  line: "A table, chairs, lighting and storage chosen so the room feels finished before the first guest sits down.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/SXMAJ2N41EGT?tag=crystalpalino-20",
};

/**
 * Small Bathroom Organization, the list card and shopping home behind
 * /small-bathroom-organization (owner, 2026-12-05). The owner built the list
 * herself and the lead opened this link in a real browser on 2026-12-05: it
 * opens the list itself and carries the list name. Byte for byte.
 *
 * The list holds eight pieces; the page holds eight too, but only seven of them
 * are hers: the eucalyptus came off at 3.9 stars and the eighth card is a piece
 * the lead read live on 2026-12-05. Nothing on the card counts either way.
 */
export const SMALL_BATHROOM_LIST: StorefrontList = {
  key: "small-bathroom",
  name: "Small Bathroom Organization, No Drilling Required",
  line: "The whole list, saved on her storefront, so you can keep it and come back to it.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/28WPM0ZYIN6IX?tag=crystalpalino-20",
  pageHref: "/small-bathroom-organization",
};

/**
 * The two teen room lists, the shopping home behind each section of
 * /teen-rooms (owner, 2026-12-09). Her links, byte for byte, with the storefront
 * tag `crystalpalino-20`.
 *
 * Each card sits under its own room's grid and carries no product data at all:
 * the list holds nine pieces, the page holds eight, because the ropoda mini
 * hoop and the VIFULIN neon heart came off by her decision on 2026-12-09. The
 * card counts nothing either way.
 *
 * The list names below are the section headings, because the storefront list
 * names were not supplied with the links.
 */
export const TEEN_BOYS_ROOM_LIST: StorefrontList = {
  key: "teen-boys-room",
  name: "Teen Boys Room (Ages 13 to 18)",
  line: "Every piece in this room, in one list",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/398HMRV0O2GWW?tag=crystalpalino-20",
  pageHref: "/teen-rooms",
};

export const TEEN_GIRLS_ROOM_LIST: StorefrontList = {
  key: "teen-girls-room",
  name: "Teen Girls Room (Ages 13 to 18)",
  line: "Her whole room, saved to shop later",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/3M1U1GU3710WJ?tag=crystalpalino-20",
  pageHref: "/teen-rooms",
};

/**
 * Gift Baskets for Her, the list card behind /gifts-for-her (owner, 2026-12-05).
 *
 * The list URL is not in hand yet: it is not among the lists on the owner's
 * storefront index today and she is being asked for it, so `href` is empty
 * rather than guessed, invented or re-tagged. The card is wired with its key,
 * its name, its line and its page, and isListReady() keeps it out of what the
 * page renders until the link arrives. Filling `href` with the link the owner
 * sends, byte for byte, is the whole follow-up.
 */
export const GIFT_BASKETS_FOR_HER_LIST: StorefrontList = {
  key: "gift-baskets-for-her",
  name: "Gift Baskets for Her: Build a Basket She Will Actually Keep",
  line: "Our running list of the small pieces worth tucking in, one at a time.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/R556C8FXROGQ?tag=crystalpalino-20",
  pageHref: "/gifts-for-her",
};

/**
 * Whether a list can be rendered at all. A list with no href is a list whose
 * link the owner has not sent yet: rendering it would put an empty anchor, or a
 * guessed one, in front of a shopper.
 */
export function isListReady(list: StorefrontList): boolean {
  return list.href.trim().length > 0;
}

/** The Reset List. Not seasonal: it stays up all year. */
export const RESET_LIST: StorefrontList = {
  key: "reset-list",
  name: "The Reset List: Planners, Meal Prep and a Home that Runs Itself",
  line: "Planners, meal prep, and a home that runs itself.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/2166TVSTETD4A?tag=crystalpalino-20",
};

/**
 * The Reset List is not seasonal, so it has ONE flag with no switch-off date.
 * It governs every placement: homepage THE CURRENT EDIT, /room/kitchen and
 * /room/office.
 */
export const SHOW_RESET_LIST = true;

/**
 * The Paper Planner and Binder Setup (Crystal, 2026-12-16). Her new storefront
 * list, 12 items, verified live in a browser the same day. The link is hers
 * byte for byte, tag `crystalpalino-20` included: do not rewrite, shorten or
 * re-tag it. It has no page on this site yet, so the card is the one link out.
 */
export const PAPER_PLANNER_LIST: StorefrontList = {
  key: "paper-planner-binder",
  name: "The Paper Planner and Binder Setup",
  line: "A paper planner and binder setup that actually gets used, for the desk where the week gets decided.",
  href: "https://www.amazon.com/shop/evergreenhouseco/list/P0MWFS8XSUYI?ref_=aipsflist&tag=crystalpalino-20&originMarketplaceId=ATVPDKIKX0DER",
};

/**
 * Placement 3, the room pages, keyed by room slug the way
 * EDIT_STOREFRONT_LISTS is keyed by edit slug. A room with no entry renders no
 * card, and the next room list is one line here rather than another
 * conditional in the page.
 *
 * A null entry means the room's list is gated off: kitchen and office still
 * show the Reset List, and still only while SHOW_RESET_LIST is true, exactly
 * as the hardcoded rule did before this map existed.
 */
export const ROOM_STOREFRONT_LISTS: Record<string, StorefrontList | null> = {
  kitchen: SHOW_RESET_LIST ? RESET_LIST : null,
  office: SHOW_RESET_LIST ? RESET_LIST : null,
  "dining-room": DINING_ROOM_REFRESH_LIST,
};

/** The list card for a room, or null when the room has none or it is gated off. */
export function getRoomStorefrontList(room: string): StorefrontList | null {
  return ROOM_STOREFRONT_LISTS[room] ?? null;
}

/**
 * A second list on a room page, keyed by room slug (owner, 2026-12-16). Same
 * idea as `EDIT_SECOND_STOREFRONT_LISTS`: the room keeps the list it already
 * carries, and this one sits beside the desk pieces it belongs with, directly
 * under the grid, so neither replaces the other.
 */
export const ROOM_SECOND_STOREFRONT_LISTS: Record<string, StorefrontList> = {
  office: PAPER_PLANNER_LIST,
};

/** The second list for a room, or null when the room carries only one. */
export function getRoomSecondStorefrontList(
  room: string,
): StorefrontList | null {
  return ROOM_SECOND_STOREFRONT_LISTS[room] ?? null;
}

/**
 * Placement 1, the gifting area on /room/holiday. Seasonal: de-featured in
 * January. One edit turns it off.
 */
export const SHOW_UNDER19_ON_HOLIDAY_ROOM = true;

/** Every list defined above, by key. The registry the season table reads. */
const LISTS_BY_KEY: Record<string, StorefrontList> = {
  [UNDER19_LIST.key]: UNDER19_LIST,
  [HERITAGE_NATIVITY_LIST.key]: HERITAGE_NATIVITY_LIST,
  [RESET_LIST.key]: RESET_LIST,
  [NEW_YEAR_ORGANIZED_HOME_LIST.key]: NEW_YEAR_ORGANIZED_HOME_LIST,
  [MEAL_PREP_KITCHEN_RESET_LIST.key]: MEAL_PREP_KITCHEN_RESET_LIST,
  [SMALL_SPACE_HOME_FITNESS_LIST.key]: SMALL_SPACE_HOME_FITNESS_LIST,
  [WELLNESS_AT_HOME_LIST.key]: WELLNESS_AT_HOME_LIST,
  [CLOSET_ORGANIZATION_LIST.key]: CLOSET_ORGANIZATION_LIST,
  [PANTRY_ORGANIZATION_LIST.key]: PANTRY_ORGANIZATION_LIST,
};

/**
 * The list cards a season names, in its order.
 *
 * A key with no definition yet is skipped rather than rendered empty: the
 * January list pages are a separate build, so the 2026-12-28 row in the
 * homepage schedule names a list that does not exist until that build lands.
 * Until then the slot is filled from the lists that do exist, so the homepage
 * never renders a hole, and the card appears the day the list is defined.
 */
export function getListsByKey(keys: string[]): StorefrontList[] {
  const out: StorefrontList[] = [];
  for (const key of keys) {
    const list = LISTS_BY_KEY[key];
    if (list) out.push(list);
  }
  return out;
}

/**
 * Placement 2, inside a Shop the Edit collection, keyed by collection slug.
 * The card lives in the page template, not in the published snapshot: the
 * snapshot holds product rows only, and a list is not a product.
 * Removing an entry removes the card from that edit.
 */
export const EDIT_STOREFRONT_LISTS: Record<string, StorefrontList> = {
  "heritage-christmas-edit": HERITAGE_NATIVITY_LIST,
  "kitchen-organization-edit": KITCHEN_ORGANIZATION_LIST,
  "cozy-bedroom-edit": COZY_BEDROOM_LIST,
  "entryway-edit": ENTRYWAY_RESET_LIST,
  "spring-garden-edit": SPRING_GARDEN_EDIT_LIST,
};

/**
 * A second list inside the same Shop the Edit page, keyed by collection slug
 * (owner, 2026-12-06). It is the same idea as `secondList` on the guide pages:
 * the edit still opens on its own list card above the grid, and this one gets a
 * labelled section of its own below the grid, so a page can carry two lists
 * where they are two different jobs and neither replaces the other.
 *
 * The heading and the line are team-written, and `writtenBy` says so. The card
 * itself carries no product data: no rating, count, price or image.
 */
export interface EditSecondStorefrontList {
  /** The section label, telling a reader what this second list covers. */
  heading: string;
  /** One line that says how the two lists sit together. */
  line: string;
  /** Who wrote the heading and the line above. */
  writtenBy: "team" | "owner";
  list: StorefrontList;
}

export const EDIT_SECOND_STOREFRONT_LISTS: Record<
  string,
  EditSecondStorefrontList
> = {
  "kitchen-organization-edit": {
    heading: "The Morning Kitchen",
    line: "The corner of the counter that starts the day, kept to a tray and a few good tools.",
    writtenBy: "team",
    list: COFFEE_STATION_LIST,
  },
};

/** The second list for an edit, or null when the edit carries only one. */
export function getEditSecondStorefrontList(
  slug: string,
): EditSecondStorefrontList | null {
  return EDIT_SECOND_STOREFRONT_LISTS[slug] ?? null;
}

/**
 * One editorial scene per list, for the placements that show one
 * (owner, 2026-11-22).
 *
 * The scene belongs to the LIST, never to a product on it: it is the same art
 * the list's own page or post opens on, reused so a card cannot invent a look
 * the page does not have. It lives here rather than on the list object so a
 * placement asks for it by key: every placement that does not ask stays
 * text-only, exactly as it was.
 */
export interface StorefrontListImage {
  /** The jpg, which is what every browser can read. */
  src: string;
  /** The webp the same scene was exported to, served first where supported. */
  webp?: string;
  /** Describes the scene itself, not the list. */
  alt: string;
  /**
   * The art's own shape. Landscape is the default and the shipped behaviour;
   * portrait tells the card to hold a 4:5 scene whole rather than crop a flat
   * lay of products down to a landscape slot (owner, 2026-11-22).
   */
  aspect?: "landscape" | "portrait";
}

export const LIST_IMAGES: Record<string, StorefrontListImage> = {
  [UNDER19_LIST.key]: {
    src: "/images/stocking-stuffers-hero.jpg",
    webp: "/images/stocking-stuffers-hero.webp",
    alt: "Kraft wrapped gifts tied with red velvet ribbon and twine beside a cream cable knit stocking on a marble counter, with a lit Christmas tree and a candle behind them",
  },
  [RESET_LIST.key]: {
    src: "/images/blog-reset-list-v2.jpg",
    webp: "/images/blog-reset-list-v2.webp",
    alt: "A bright home office desk holding the Reset List finds: a paper file organizer, an open planner, a memory journal, a sunrise alarm clock and drawer organizers, with a plant at the edge of the desk in soft daylight",
  },
  /*
   * The four January lists' own 4:5 card crops, cut from the same art each
   * page opens on (owner decision 64, the January heroes). A card that links to
   * one of these pages shows that page's own scene, so cards and pages agree
   * (Site Standard rule 5). Portrait: the crop is 1000x1250 and is held whole.
   */
  [NEW_YEAR_ORGANIZED_HOME_LIST.key]: {
    src: "/images/january-new-year-organized-home-hero-card.jpg",
    webp: "/images/january-new-year-organized-home-hero-card.webp",
    alt: "A linen file organizer, an open planner and small oak trays on a light wood desk in a corner office, with a brass lamp and a trailing plant beside a sunlit window.",
    aspect: "portrait",
  },
  [MEAL_PREP_KITCHEN_RESET_LIST.key]: {
    src: "/images/january-meal-prep-kitchen-reset-hero-card.jpg",
    webp: "/images/january-meal-prep-kitchen-reset-hero-card.webp",
    alt: "Glass storage jars of grains and pasta, a wooden board and a bowl of fruit on a pale stone kitchen counter, with a folded linen towel and morning light from a side window.",
    aspect: "portrait",
  },
  [SMALL_SPACE_HOME_FITNESS_LIST.key]: {
    src: "/images/january-small-space-home-fitness-hero-card.jpg",
    webp: "/images/january-small-space-home-fitness-hero-card.webp",
    alt: "A rolled cork mat, small green weights and a resistance band in the corner of a living room, with a folded linen towel, an olive tree and a linen sofa in soft afternoon light.",
    aspect: "portrait",
  },
  [WELLNESS_AT_HOME_LIST.key]: {
    src: "/images/january-wellness-at-home-hero-card.jpg",
    webp: "/images/january-wellness-at-home-hero-card.webp",
    alt: "A lit candle, a stoneware mug and eucalyptus in a small vase on an oak nightstand beside rumpled linen bedding, in warm late afternoon light.",
    aspect: "portrait",
  },
  /*
   * The three stocking lists' own portrait flat lays, the art Crystal supplied
   * on 2026-11-22 (owner decision 60). Each is the same scene its own page's
   * list card carries, registered here so any placement asks for it by key and
   * the hub shows the art of the page it links to (owner fix, 2026-11-23).
   */
  [MEN_STOCKING_LIST.key]: {
    src: "/images/stocking-men-card-v2.jpg",
    webp: "/images/stocking-men-card-v2.webp",
    alt: "Flat lay of stocking gifts for men with a leather card wallet, hot sauce, beard balm and a Carhartt beanie",
    aspect: "portrait",
  },
  [TEEN_BOYS_STOCKING_LIST.key]: {
    src: "/images/stocking-teen-boys-card-v2.jpg",
    webp: "/images/stocking-teen-boys-card-v2.webp",
    alt: "Flat lay of teen stocking gifts with a Wilson football, patterned socks, a power bank, card games and hand warmers",
    aspect: "portrait",
  },
  /*
   * New Year's Eve at Home: the list's own scene is the page's 3:1 hero, which
   * is Crystal's crop of her own pin art (owner decision 64, 2026-11-23). The
   * list card carries no rating, count or price.
   */
  [NEW_YEARS_EVE_LIST.key]: {
    src: "/images/new-years-eve-hero.jpg",
    webp: "/images/new-years-eve-hero.webp",
    alt: "Black and gold New Year's Eve table with a champagne bucket of bottles on ice, gold foil fringe, black and gold balloons, white hydrangea and canapes",
  },
  [TEEN_GIRLS_STOCKING_LIST.key]: {
    src: "/images/stocking-teen-girls-card-v2.jpg",
    webp: "/images/stocking-teen-girls-card-v2.webp",
    alt: "Flat lay of teen stocking gifts with Burt's Bees sets, Tree Hut sugar scrub, a Laneige lip mask, claw clips and a pink hair brush",
    aspect: "portrait",
  },
  /*
   * Closet and Pantry Organization Ideas (owner decision 54, 2026-11-23): each
   * page's list card carries the 4:5 scene the designer exported for that page,
   * the same art its Journal card uses. It is the list's scene, not a product
   * photo, and the card carries no rating, count or price.
   */
  [CLOSET_ORGANIZATION_LIST.key]: {
    src: "/images/january-closet-organization-hero-card.jpg",
    webp: "/images/january-closet-organization-hero-card.webp",
    alt: "Two woven baskets and folded oatmeal linens on the top shelf of a pale oak closet, with a row of matching wooden hangers, a stack of sweaters and a shoe rack below, in warm morning light.",
    aspect: "portrait",
  },
  [PANTRY_ORGANIZATION_LIST.key]: {
    src: "/images/january-pantry-organization-hero-card.jpg",
    webp: "/images/january-pantry-organization-hero-card.webp",
    alt: "Plain glass jars of rice, oats, beans and pasta on pale oak pantry shelves, with a lazy susan of tins, a stack of clear containers and a woven basket of root vegetables below, in warm daylight.",
    aspect: "portrait",
  },
  /*
   * The three Valentine-season lists: each page's own 4:5 card crop, cut from
   * the same scene its hero opens on, so the list card and the page agree.
   */
  [VALENTINE_DECOR_LIST.key]: {
    src: "/images/valentine-decor-hero-card.jpg",
    alt: "A cream plaster mantel with a stoneware vase of pale blush roses, two lit tapers in brass candlesticks, a stack of books with a brass bowl and a knitted cream throw over the arm of a chair.",
    aspect: "portrait",
  },
  [SELF_CARE_GIFTS_LIST.key]: {
    src: "/images/self-care-gifts-hero-card.jpg",
    alt: "A stone bath ledge with a stack of folded waffle towels, a pillar candle in a brass dish, a stoneware tray holding a glass jar of bath salts and a folded linen cloth, and an olive branch beside it.",
    aspect: "portrait",
  },
  [GALENTINES_DAY_GIFTS_LIST.key]: {
    src: "/images/galentines-day-gifts-hero-card.jpg",
    alt: "An oak table in late afternoon light with a linen runner, three wine glasses, a stoneware bowl of blush roses and a plate of cheese and figs.",
    aspect: "portrait",
  },
};

/** The scene for a list, when one has been exported. Undefined renders no image. */
export function getListImage(key: string): StorefrontListImage | undefined {
  return LIST_IMAGES[key];
}

/**
 * Every list this file defines, in the order it defines them, for the one page
 * that collects them all (owner decision 127, 2026-12-16: `/amazon-lists`).
 *
 * This is an index into the definitions above, not a second copy of them: the
 * name, the line and the links stay owned by each list object, so the page can
 * never print a name or a line that its list does not carry. The order is the
 * file's own, which is already editorial: the stocking lists, then the January
 * reset, the closet and pantry, Valentine's, the edits' shopping lists, the two
 * teen rooms, and the Reset List.
 *
 * A list added to this file is added here too, or the page will not show it.
 */
export const ALL_STOREFRONT_LISTS: StorefrontList[] = [
  UNDER19_LIST,
  MEN_STOCKING_LIST,
  SECRET_SANTA_LIST,
  NEW_YEARS_EVE_LIST,
  TEEN_BOYS_STOCKING_LIST,
  TEEN_GIRLS_STOCKING_LIST,
  NEW_YEAR_ORGANIZED_HOME_LIST,
  MEAL_PREP_KITCHEN_RESET_LIST,
  SMALL_SPACE_HOME_FITNESS_LIST,
  WELLNESS_AT_HOME_LIST,
  CLOSET_ORGANIZATION_LIST,
  PANTRY_ORGANIZATION_LIST,
  VALENTINE_DECOR_LIST,
  SELF_CARE_GIFTS_LIST,
  GALENTINES_DAY_GIFTS_LIST,
  GALENTINES_PARTY_NIGHT_IN_LIST,
  HERITAGE_NATIVITY_LIST,
  KITCHEN_ORGANIZATION_LIST,
  COFFEE_STATION_LIST,
  COZY_BEDROOM_LIST,
  ENTRYWAY_RESET_LIST,
  SPRING_GARDEN_EDIT_LIST,
  LINEN_LAUNDRY_RESET_LIST,
  DINING_ROOM_REFRESH_LIST,
  SMALL_BATHROOM_LIST,
  TEEN_BOYS_ROOM_LIST,
  TEEN_GIRLS_ROOM_LIST,
  GIFT_BASKETS_FOR_HER_LIST,
  RESET_LIST,
  PAPER_PLANNER_LIST,
];
