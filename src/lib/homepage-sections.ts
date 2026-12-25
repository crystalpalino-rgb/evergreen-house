import { getCuratedProducts, type EditProduct } from "~/lib/edits";
import homepageHiddenFile from "~/data/homepage/hidden-items.json";

/**
 * The two curated homepage merchandising sections that follow the SHOP THE EDITS
 * row: shop_the_look (The Entryway, Reset) and current_edit (The Current Edit).
 *
 * The copy, the order and the product ids are the checked-in curation from
 * /home/team/shared/collections/homepage-manifest-2026-10-10.json (marketing,
 * owner-approved direction 2026-10-10). The editor copy is reproduced verbatim:
 * short display titles for the long Amazon listing names, plus one hook per
 * item. Nothing is generated here and nothing is invented.
 *
 * The database owns the live product facts (image, affiliate URL, canonical
 * slug), fetched by integer id - never by slug, because 21 slugs in the catalog
 * are shared by more than one row.
 *
 * Rules the curated set already satisfies (verified at generation time and
 * re-checked by the proof script): every item is is_active in the DB, no item is
 * off-niche, no price/rating/urgency language, no em-dash, and the two sections
 * share no product (11 distinct ids).
 */

export interface HomepageItem {
  id: number;
  /** Canonical /product/<slug> segment, from the curation file. */
  slug: string;
  /** Short, card-shaped title (the catalog name for the short listings). */
  display_title: string;
  hook: string;
}

export interface HomepageSection {
  /** GA4 item_list_id for the grid, e.g. "shop_the_look". */
  key: string;
  eyebrow: string;
  title: string;
  subcopy: string;
  items: HomepageItem[];
  /** Optional single editorial link that closes the section. */
  link?: { href: string; label: string };
}

/**
 * SHOP THE LOOK: one scene, one hallway. The six pieces all sit in the entryway
 * scene the entryway edit hero shows (/images/edit-entryway-edit-hero-hallway),
 * so the section reads as a single styled photograph rather than a goods list.
 * Replaced The Holiday Hosting Table on 2026-12-25 (owner call: the Christmas
 * surfaces come off the homepage once the January Reset flip is live).
 */
export const SHOP_THE_LOOK: HomepageSection = {
  key: "shop_the_look",
  eyebrow: "Shop the Look",
  title: "The Entryway, Reset",
  subcopy:
    "One small hallway set right for January: a console for the keys, hooks for the coats, and a basket for the shoes by the door.",
  link: { href: "/collections/entryway-edit", label: "Shop the full edit" },
  items: [
    {
      id: 660,
      slug: "classic-console-table-46-inch-blonde",
      display_title: "Classic Console Table, 46 Inch, Blonde",
      hook: "A long blonde top that finally gives the keys, the mail and a lamp somewhere to land.",
    },
    {
      id: 688,
      slug: "webi-rustic-coat-rack-5-triple-hooks-brown",
      display_title: "WEBI Rustic Coat Rack, 5 Triple Hooks, Brown",
      hook: "Gives the entryway a place for coats and bags without a floor stand in the way.",
    },
    {
      id: 659,
      slug: "hall-tree-with-shoe-bench-9-hooks-rustic-brown-and-black",
      display_title: "Hall Tree with Shoe Bench, 9 Hooks, Rustic Brown and Black",
      hook: "Bench, hooks and shoe shelf in one narrow footprint, for the wall that does all the work.",
    },
    {
      id: 665,
      slug: "indressme-90l-woven-jute-basket-white",
      display_title: "INDRESSME 90L Woven Jute Basket, White",
      hook: "The basket that swallows the shoes by the door, in jute that warms the whole hall.",
    },
    {
      id: 276,
      slug: "black-beige-striped-rug-3-x5-front-door-rugs-outdoor-washable-area-rug-for-front-porch-spring-summer-welcome-mats-outdoo",
      display_title: "Striped Washable Front Door Rug, 3 x 5, Light Beige",
      hook: "Low pile, machine washable, and the first thing anyone steps on coming in.",
    },
    {
      id: 661,
      slug: "round-wall-mirror-37-inch-black",
      display_title: "Round Wall Mirror, 37 Inch, Black",
      hook: "Round and generous, hung low enough to check the whole coat on the way out the door.",
    },
  ],
};

/**
 * THE CURRENT EDIT: the five January Reset pieces we would buy again, all
 * already live in the catalog. Replaced the four Christmas pieces on 2026-12-25
 * (owner call: the Christmas surfaces come off the homepage once the January
 * Reset flip is live). A meal plan on the fridge, a label on everything, and a
 * place for the keys.
 *
 * Kicker: the curation file names "The Current Edit" as both the h2 and the
 * kicker, and explicitly allows a separate kicker from its alternatives list so
 * the same four words are not printed twice. "In the Edit" is that alternative;
 * the h2 stays exactly as approved.
 */
export const CURRENT_EDIT: HomepageSection = {
  key: "current_edit",
  eyebrow: "In the Edit",
  title: "The Current Edit",
  subcopy:
    "The pieces that make January feel handled: a meal plan on the fridge, a label on everything, and a place for the keys.",
  items: [
    {
      id: 763,
      slug: "neatsure-acrylic-magnetic-meal-planner-menu-board-for-kitchen-fridge-12-x-9-in",
      display_title: "Neatsure Acrylic Magnetic Meal Planner Menu Board",
      hook: "An acrylic menu board that clings to the fridge and sets the week out where everyone sees it.",
    },
    {
      id: 950,
      slug: "niimbot-b21-label-maker-white",
      display_title: "NIIMBOT B21 Label Maker, White",
      hook: "A white label maker that prints inkless labels from a phone, for pantry jars, school folders and file tabs.",
    },
    {
      id: 299,
      slug: "mr-pen-transparent-sticky-notes-set-1000-sheets-transparent-sticky-notes-tabs-with-marker-pen-for-bible-study-office-sch",
      display_title: "Transparent Sticky Notes Set with Marker",
      hook: "Clear sticky notes that mark a page without covering the words.",
    },
    {
      id: 305,
      slug: "farmhouse-key-holder-wall-mount-modern-key-holder-for-living-room-and-mail-organizer-with-shelf-hooks-for-apartment-esse",
      display_title: "Key Holder Wall Mount with Mail Shelf, Black",
      hook: "Hooks, a shelf and a mail slot on one 10 inch black rail by the door.",
    },
    {
      id: 913,
      slug: "stori-simplesort-drawer-organizers-18-piece",
      display_title: "STORi SimpleSort Drawer Organizers, 18 Piece",
      hook: "Eighteen clear stackable trays that sort a desk drawer into clips, cords, pens and the small things.",
    },
  ],
};

/**
 * A section-level hide list (owner request 2026-11-30). An item listed for a
 * section in `src/data/homepage/hidden-items.json` loses its card in that one
 * section and nothing else: the product row is untouched, so the same product
 * keeps its room card, its edit cards and its own page, and the cards that stay
 * keep their curated order. This is deliberately not a delete and not a park.
 * Removing the row from the data file puts the card back.
 *
 * The data file is written by scripts/homepage-section-visibility-2026-11-30.mjs,
 * which takes --dry-run and --revert.
 */
type HiddenItemRow = {
  section: string;
  id: number;
  asin?: string;
  hidden_at?: string;
  reason?: string;
};

/** Item ids kept off one homepage section, matched on the section key. */
export function hiddenSectionItemIds(key: string): Set<number> {
  const rows = homepageHiddenFile.hidden as HiddenItemRow[];
  return new Set(
    rows.filter((row) => row.section === key).map((row) => Number(row.id)),
  );
}

/** Live product rows for one homepage section, in curated order. */
export async function getSectionProducts(
  section: HomepageSection,
): Promise<EditProduct[]> {
  const hidden = hiddenSectionItemIds(section.key);
  return getCuratedProducts(section.items.filter((item) => !hidden.has(item.id)));
}
