/**
 * The one canonical room list (owner rulings, 2026-12-09, items 101 to 104).
 *
 * Before this file, four lists disagreed about how many rooms the house has:
 * the BY ROOM dropdown carried eleven, the homepage Explore by Room block nine,
 * /rooms eleven (two of them seasons, not rooms) and /collections whatever the
 * database happened to hold. Every one of those now reads this list, so a room
 * is added, renamed or reordered in exactly one place.
 *
 * Rules the order follows:
 * - Kids Room Makeovers sits immediately after Bedroom and Teen Rooms
 *   immediately after it (owner, 12-05 and 12-09, permanent).
 * - Seasons are not rooms, so January Reset and Holiday are not here: they live
 *   in the SHOP THE EDITS dropdown and the Holiday top level link.
 * - Laundry Room joined on 2026-12-14 (owner decision 123) when its page went
 *   live, and Pantry and Apparel came out of the list in the same pass. Both of
 *   those pages stay live and shoppable at their own URLs.
 * - One label per room everywhere it appears. The fuller label wins, so the
 *   room the header used to call "Outdoor" is "Patio & Outdoor" in every list,
 *   menu and page heading.
 *
 * No URL changed when this list was introduced: every href below is the page
 * that was already live.
 */

export interface RoomEntry {
  /** The label every list, menu and page heading uses. */
  label: string;
  /** The canonical page for the room. */
  href: string;
  /** The /room/<slug> slug, where the room has a room page. */
  slug?: string;
  /** The `collections` row behind the room, where one exists. */
  collectionSlug?: string;
  /** One editorial line, shown under the tile on the /rooms index. */
  description: string;
  /** Photo for the homepage tile. */
  image?: string;
  /** Fallback plate for a room with no photo of its own yet (Apparel). */
  gradient?: string;
}

export const CANONICAL_ROOMS: readonly RoomEntry[] = [
  {
    label: "Living Room",
    href: "/room/living-room",
    slug: "living-room",
    collectionSlug: "living-room",
    description:
      "The heart of the home - comfortable seating, warm lighting, and pieces that invite conversation",
    image: "/images/room-card-living-room-2026-12-25.jpg",
  },
  {
    label: "Bedroom",
    href: "/room/bedroom",
    slug: "bedroom",
    collectionSlug: "bedroom",
    description:
      "A restful retreat with layered bedding, soft textures, and calming neutrals",
    image: "/images/room-card-bedroom-2026-12-25.jpg",
  },
  {
    label: "Kids Room Makeovers",
    href: "/kids-room-makeovers",
    description:
      "Styled rooms to aim for, and the finds that build the look piece by piece",
    image: "/images/room-card-kids-room-makeovers-2026-12-25.jpg",
  },
  {
    label: "Teen Rooms",
    href: "/teen-rooms",
    description:
      "Two rooms, two points of view: eight pieces for a teen boy's room and thirty eight for a teen girl's",
    image: "/images/room-card-teen-rooms-2026-12-25.jpg",
  },
  {
    label: "Kitchen",
    href: "/room/kitchen",
    slug: "kitchen",
    collectionSlug: "kitchen",
    description:
      "Beautiful and functional - tools, serveware, and decor that earn their place",
    image: "/images/kitchen.jpg",
  },
  {
    label: "Bathroom",
    href: "/room/bathroom",
    slug: "bathroom",
    collectionSlug: "bathroom",
    description:
      "Spa-like touches, plush towels, and storage that feels intentional",
    image: "/images/room-card-bathroom-2026-12-25.jpg",
  },
  {
    /* Owner decision 123, 2026-12-14: Laundry Room joins the room list, and
       Pantry and Apparel come out of it. Both of those pages stay live and
       shoppable at their own URLs; they are out of this menu only. The tile
       photo is Crystal's own approved laundry room hero, the same file the room
       page carries. */
    label: "Laundry Room",
    href: "/laundry-room",
    description:
      "A room that works on the worst day of the week - sorting, drying, folding and a place for everything",
    image: "/images/laundry-room-hero-2026-12.jpg",
  },
  {
    label: "Dining Room",
    href: "/room/dining-room",
    slug: "dining-room",
    collectionSlug: "dining-room",
    description:
      "Tablescapes, lighting, and serveware for everyday meals and special gatherings",
    image: "/images/room-card-dining-room-2026-12-25.jpg",
  },
  {
    label: "Home Office",
    href: "/room/office",
    slug: "office",
    collectionSlug: "office",
    description:
      "A workspace that inspires focus and feels like part of the home",
    image: "/images/home-office.jpg",
  },
  {
    label: "Entryway",
    href: "/room/entryway",
    slug: "entryway",
    collectionSlug: "entryway",
    description:
      "First impressions matter - a collected, welcoming way in",
    image: "/images/edit-entryway-edit-hero-hallway.jpg",
  },
  {
    label: "Patio & Outdoor",
    href: "/room/patio",
    slug: "patio",
    collectionSlug: "patio",
    description:
      "Create an outdoor sanctuary with weather-worthy pieces that bring the indoors out",
    image: "/images/patio.jpg",
  },
];

/**
 * Label plus href for the dropdowns, the drawer and the footer.
 *
 * Pantry and Closet joined the menu on 2026-12-25 (owner decision, flip pass).
 * They are menu entries only: they stay out of CANONICAL_ROOMS so the homepage
 * Explore by Room grid and /rooms keep their eleven tiles. Both pages are live
 * and stocked at their own list URLs.
 */
const ROOM_MENU_EXTRAS: { label: string; href: string; after: string }[] = [
  { label: "Pantry", href: "/pantry-organization", after: "/laundry-room" },
  { label: "Closet", href: "/closet-organization", after: "/pantry-organization" },
];

export const ROOM_MENU_ITEMS: { label: string; href: string }[] = (() => {
  const items: { label: string; href: string }[] = CANONICAL_ROOMS.map(({ label, href }) => ({
    label,
    href,
  }));
  for (const extra of ROOM_MENU_EXTRAS) {
    const at = items.findIndex((item) => item.href === extra.after);
    const entry = { label: extra.label, href: extra.href };
    if (at === -1) items.push(entry);
    else items.splice(at + 1, 0, entry);
  }
  return items;
})();

/** Room label by /room/<slug> or collections slug, for headings and chips. */
export const ROOM_LABELS_BY_SLUG: Record<string, string> = CANONICAL_ROOMS.reduce(
  (acc, room) => {
    if (room.slug) acc[room.slug] = room.label;
    if (room.collectionSlug) acc[room.collectionSlug] = room.label;
    return acc;
  },
  {} as Record<string, string>
);
