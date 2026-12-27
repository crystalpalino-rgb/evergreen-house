import { useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { MENU_APPAREL_BUCKETS } from "~/lib/apparel";
import { ROOM_MENU_ITEMS } from "~/lib/rooms-list";

interface ShopSubItem {
  label: string;
  href: string;
}

interface ShopEditsGroup {
  heading: string;
  links: ShopSubItem[];
}

/* Top level nav. The three shop paths come first, then the Journal and About
   (owner rulings 2026-12-09): the Journal is one of our three shopping paths
   and was only reachable from the footer and the homepage, and About moves out
   of the SHOP THE EDITS dropdown into the nav proper. January Reset took the
   HOLIDAY slot when the Christmas surfaces came off the homepage (owner call
   2026-12-25; /collection/holiday stays live, and came off the /collections
   index on 2026-12-26, back next fall).
   Apparel is its own top level item since 2026-12-26, after BY ROOM and before
   JOURNAL, with its buckets in its own dropdown.
   BY ROOM comes before SHOP THE EDITS (owner punch list, 2026-12-26): rooms
   first, then the edits. The rest of the order is unchanged. */
const NAV_ITEMS = [
  { label: "BY ROOM", href: "/rooms" },
  { label: "SHOP THE EDITS", href: "/collections" },
  { label: "APPAREL", href: "/apparel" },
  /* Ratified order (owner decision 115): JOURNAL comes before the seasonal
     link. Both the desktop bar and the mobile drawer read this one list, so
     they cannot drift. */
  { label: "JOURNAL", href: "/blog" },
  { label: "JANUARY RESET", href: "/seasonal" },
  { label: "ABOUT", href: "/about" },
];

const NAV_LINK_CLASS =
  "text-[0.78rem] font-semibold uppercase tracking-[0.14em] transition-colors";

/* The room dropdown reads the one canonical room list in ~/lib/rooms-list, so
   it can never disagree with the homepage, /rooms, /collections or the footer
   about how many rooms there are or what they are called. */
const ROOM_ITEMS: ShopSubItem[] = ROOM_MENU_ITEMS;

/* The SHOP THE EDITS dropdown lists the real edits and collections (owner,
   2026-12-26): until then it carried the apparel buckets, which was a mislabel
   because a shopper clicking Shop the Edits expects the edits. It now holds the
   ten live edits in the order /collections lists them (All Edits first), the
   seasonal collections listed on /collections, the January Reset hub and its
   list pages the way /seasonal presents them, and the live gift edits. Every
   href here returned 200 on the live site on 2026-12-26. Spring and Summer
   collections stay hidden until their season (owner ruling 2026-12-09); By
   Lifestyle stays retired (owner decision 2026-12-10). Labels are the site's
   own card titles. The five Christmas edits, the Christmas & Holiday
   collection link, Secret Santa Gifts and the four Stocking Stuffers lists
   came off this menu (owner call 2026-12-26); those pages stay live. The five
   Christmas edits and the Christmas & Holiday tile also came off the
   /collections index the same day, and come back there next fall. Autumn
   Warmth came off this menu in the same day's Phase 6 autumn pull, page live. */
const EDITS_GROUP: ShopEditsGroup = {
  heading: "Edits",
  links: [
    { label: "All Edits", href: "/collections" },
    { label: "The Entryway Edit", href: "/collections/entryway-edit" },
    {
      label: "The Kitchen Organization Edit",
      href: "/collections/kitchen-organization-edit",
    },
    { label: "The Cozy Bedroom Edit", href: "/collections/cozy-bedroom-edit" },
    {
      label: "The Timeless Bedroom Edit",
      href: "/collections/timeless-bedroom-edit",
    },
    {
      label: "The Spring Garden Edit",
      href: "/collections/spring-garden-edit",
    },
  ],
};

const COLLECTIONS_GROUP: ShopEditsGroup = {
  heading: "Collections",
  /* Autumn Warmth (/collection/fall) came off this menu for the season (owner
     call 2026-12-26, Phase 6): autumn comes off the menus, indexes, related
     strips and the sitemap display the way Christmas did. Menu-only: the page
     stays live at its own URL with no redirect, nothing is deleted, and it
     returns next fall: put the line back and the link is in the menu again. */
  links: [
    { label: "Spring Refresh", href: "/collection/spring" },
  ],
};

const JANUARY_RESET_GROUP: ShopEditsGroup = {
  heading: "January Reset",
  links: [
    { label: "January Reset", href: "/seasonal" },
    {
      label: "The Reset List: 17 Finds for a Home That Runs Itself",
      href: "/blog/the-reset-list-17-finds",
    },
    {
      label: "New Year, Organized Home",
      href: "/new-year-organized-home",
    },
    { label: "Meal Prep Kitchen Reset", href: "/meal-prep-kitchen-reset" },
    { label: "Small Space Home Fitness", href: "/small-space-home-fitness" },
    { label: "Wellness at Home", href: "/wellness-at-home" },
    { label: "New Year's Eve at Home", href: "/new-years-eve" },
    { label: "The 2027 Vision Board", href: "/vision-board" },
  ],
};

const GIFTS_GROUP: ShopEditsGroup = {
  heading: "Gifts",
  links: [
    { label: "Gifts for Her", href: "/gifts-for-her" },
    { label: "Galentine's Day Gifts", href: "/galentines-day-gifts" },
    { label: "Valentine Decor", href: "/valentine-decor" },
    { label: "Self-Care Gifts for Her", href: "/self-care-gifts" },
  ],
};

/* The mobile drawer lists the groups in this order. The desktop panel lays them
   out in three columns so the panel stays short: Edits | Collections and Gifts
   | January Reset. Both read the same group objects, so they cannot drift. */
const SHOP_EDITS_GROUPS: ShopEditsGroup[] = [
  EDITS_GROUP,
  COLLECTIONS_GROUP,
  JANUARY_RESET_GROUP,
  GIFTS_GROUP,
];

const SHOP_EDITS_COLUMNS: ShopEditsGroup[][] = [
  [EDITS_GROUP],
  [COLLECTIONS_GROUP, GIFTS_GROUP],
  [JANUARY_RESET_GROUP],
];

/* Apparel is its own top level item (owner, 2026-12-26) and its dropdown
   carries the owner's list: All Apparel first, then every bucket in the order
   the /apparel page's category chips (audit C8, 2026-12-26: the chips now
   narrow one grid through ?category=<bucket id>, the room-page model). The
   bucket ids come from ~/lib/apparel, which is also what the /apparel page
   reads its chips from, so the menu can never drift from the page.
   Shoes & Boots is in the menu since 2026-12-25: 16 pairs of footwear arrived
   with the apparel batches 9 and 10, which is the condition owner ruling 102
   set for it. The "More Apparel" fallback is not in the menu. */
const APPAREL_LINKS: ShopSubItem[] = [
  { label: "All Apparel", href: "/apparel" },
  ...MENU_APPAREL_BUCKETS.map((bucket) => ({
    label: bucket.label,
    href: `/apparel?category=${bucket.id}`,
  })),
];

const DROPDOWN_KEYS = ["SHOP THE EDITS", "BY ROOM", "APPAREL"] as const;

export function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({});

  /* The button always navigates: an empty box opens the search page with no
     query rather than shutting the overlay and doing nothing. */
  const handleSearchSubmit = () => {
    const q = searchValue.trim();
    navigate({ to: "/search", search: q ? { q } : {} });
    setSearchOpen(false);
    setSearchValue("");
  };

  /* Active state: exact match, or a path below the destination. Oxblood on soft
     white is 11.6:1, so it carries both the hover and the active state. */
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    `${NAV_LINK_CLASS} ${isActive(href) ? "text-burgundy" : "text-midnight hover:text-burgundy"}`;

  const toggleCategory = (cat: string) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <header className="sticky top-0 z-50 border-b border-midnight/10 bg-soft-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo is the way home now that HOME left the nav */}
        <a
          href="/"
          className="font-serif text-2xl font-semibold tracking-tight text-midnight transition-colors hover:text-burgundy sm:text-3xl"
        >
          Evergreen House
        </a>

        {/* Desktop Nav. The gap is tighter at lg (1024px) so the six top level
            items fit beside the logo and the search button without wrapping
            (owner, 2026-12-26), and opens back up at xl. */}
        <nav
          className="hidden items-center gap-4 lg:flex xl:gap-7"
          aria-label="Main"
        >
          {NAV_ITEMS.map((item) => {
            const hasDropdown = (DROPDOWN_KEYS as readonly string[]).includes(
              item.label,
            );

            if (!hasDropdown) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`${linkClass(item.href)} whitespace-nowrap`}
                >
                  {item.label}
                </a>
              );
            }

            const isShop = item.label === "SHOP THE EDITS";
            const isApparel = item.label === "APPAREL";

            return (
              /* All three dropdown items link to their own index page and open
                 the full menu on hover or keyboard focus. The panel is in the
                 DOM even when closed, so every destination stays crawlable. The
                 SHOP THE EDITS panel opens from the item's left edge so the wide
                 panel never runs off the left of the viewport at lg. */
              <div key={item.href} className="group relative">
                <a
                  href={item.href}
                  className={`${linkClass(item.href)} flex items-center gap-1.5 whitespace-nowrap`}
                  aria-haspopup="true"
                >
                  {item.label}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                    aria-hidden="true"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </a>

                <div
                  className={`absolute top-full hidden pt-3 group-hover:block group-focus-within:block ${
                    isShop ? "left-0" : "left-1/2 -translate-x-1/2"
                  }`}
                >
                  {isShop ? (
                    <div className="w-[44rem] max-w-[calc(100vw_-_3rem)] rounded-xl border border-midnight/10 bg-soft-white p-6 shadow-lg shadow-midnight/10 xl:w-[52rem]">
                      <div className="grid grid-cols-[13rem_13rem_minmax(0,1fr)] gap-x-6 xl:grid-cols-[15rem_15rem_minmax(0,1fr)]">
                        {SHOP_EDITS_COLUMNS.map((column, index) => (
                          <div key={index} className="space-y-5">
                            {column.map((group) => (
                              <div key={group.heading}>
                                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
                                  {group.heading}
                                </h4>
                                <ul className="space-y-0.5">
                                  {group.links.map((it) => (
                                    <li key={it.href}>
                                      <a
                                        href={it.href}
                                        className="block py-1 text-sm font-medium text-midnight/80 transition-colors hover:text-burgundy"
                                      >
                                        {it.label}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : isApparel ? (
                    <div className="w-[20rem] max-w-[calc(100vw_-_3rem)] rounded-xl border border-midnight/10 bg-soft-white p-6 shadow-lg shadow-midnight/10">
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
                        Apparel
                      </h4>
                      <ul className="grid grid-cols-1 gap-y-1">
                        {APPAREL_LINKS.map((it) => (
                          <li key={it.href}>
                            <a
                              href={it.href}
                              className="block py-1 text-sm font-medium text-midnight/80 transition-colors hover:text-burgundy"
                            >
                              {it.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="w-[24rem] max-w-[calc(100vw_-_3rem)] rounded-xl border border-midnight/10 bg-soft-white p-6 shadow-lg shadow-midnight/10">
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
                        By Room
                      </h4>
                      <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                        {ROOM_ITEMS.map((it) => (
                          <li key={it.label}>
                            <a
                              href={it.href}
                              className="block py-1 text-sm font-medium text-midnight/80 transition-colors hover:text-burgundy"
                            >
                              {it.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                      <a
                        href="/rooms"
                        className="mt-4 inline-block border-t border-midnight/10 pt-3 text-xs font-semibold uppercase tracking-wider text-midnight/70 transition-colors hover:text-burgundy"
                      >
                        All Rooms
                      </a>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Right side: search + hamburger */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            {searchOpen ? (
              <form
                className="flex items-center"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSearchSubmit();
                }}
                onBlur={(e) => {
                  /* Close only when focus leaves the whole control. Closing on
                     the input's own blur killed the submit: the button
                     unmounted before its click landed, so the overlay shut
                     without navigating (owner audit, 2026-12-12). */
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setSearchOpen(false);
                  }
                }}
              >
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="w-36 rounded-full border border-midnight/20 bg-white px-3 py-1.5 text-sm text-midnight placeholder-midnight/50 outline-none transition-all focus:w-48 focus:border-burgundy sm:w-48 sm:focus:w-64"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearchOpen(false);
                  }}
                />
                <button
                  type="submit"
                  /* Keep the input focused on mousedown so the button cannot be
                     blurred away from under the click. */
                  onMouseDown={(e) => e.preventDefault()}
                  className="ml-1 rounded-full p-2 text-midnight transition-colors hover:text-burgundy"
                  aria-label="Submit search"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="rounded-full p-2 text-midnight transition-colors hover:text-burgundy"
                aria-label="Open search"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-full p-2 text-midnight transition-colors hover:text-burgundy lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {mobileOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu: every top level item, then the accordion groups the
          dropdowns carry on desktop, then the footer-only pages. */}
      {mobileOpen && (
        <nav
          className="max-h-[calc(100vh_-_5rem)] overflow-y-auto border-t border-midnight/10 bg-soft-white px-4 pb-6 pt-2 lg:hidden"
          aria-label="Mobile"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`block py-2 text-sm font-semibold uppercase tracking-[0.12em] transition-colors ${
                isActive(item.href)
                  ? "text-burgundy"
                  : "text-midnight hover:text-burgundy"
              }`}
            >
              {item.label}
            </a>
          ))}

          {/* Rooms accordion */}
          <div className="border-t border-midnight/10 pt-1">
            <button
              onClick={() => toggleCategory("By Room")}
              className="flex w-full items-center justify-between py-2 text-sm font-medium text-midnight transition-colors hover:text-burgundy"
              aria-expanded={expandedCategories["By Room"] || false}
            >
              <span>By Room</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 ${expandedCategories["By Room"] ? "rotate-180" : ""}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {expandedCategories["By Room"] && (
              <div className="ml-4 space-y-0.5 pb-1">
                {ROOM_ITEMS.map((it) => (
                  <a
                    key={it.label}
                    href={it.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-1.5 text-sm text-midnight/80 transition-colors hover:text-burgundy"
                  >
                    {it.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Shop the Edits accordion: the same groups and links the desktop
              panel carries, in the same order. */}
          <div className="border-t border-midnight/10 pt-1">
            <button
              onClick={() => toggleCategory("Shop the Edits")}
              className="flex w-full items-center justify-between py-2 text-sm font-medium text-midnight transition-colors hover:text-burgundy"
              aria-expanded={expandedCategories["Shop the Edits"] || false}
            >
              <span>Shop the Edits</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 ${expandedCategories["Shop the Edits"] ? "rotate-180" : ""}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {expandedCategories["Shop the Edits"] && (
              <div className="ml-4 space-y-3 pb-2">
                {SHOP_EDITS_GROUPS.map((group) => (
                  <div key={group.heading}>
                    <p className="pb-0.5 pt-1 text-xs font-semibold uppercase tracking-wider text-burgundy">
                      {group.heading}
                    </p>
                    {group.links.map((it) => (
                      <a
                        key={it.href}
                        href={it.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1.5 text-sm text-midnight/80 transition-colors hover:text-burgundy"
                      >
                        {it.label}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Apparel accordion: the same eight links as the APPAREL dropdown. */}
          <div className="border-t border-midnight/10 pt-1">
            <button
              onClick={() => toggleCategory("Apparel")}
              className="flex w-full items-center justify-between py-2 text-sm font-medium text-midnight transition-colors hover:text-burgundy"
              aria-expanded={expandedCategories["Apparel"] || false}
            >
              <span>Apparel</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 ${expandedCategories["Apparel"] ? "rotate-180" : ""}`}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {expandedCategories["Apparel"] && (
              <div className="ml-4 space-y-0.5 pb-1">
                {APPAREL_LINKS.map((it) => (
                  <a
                    key={it.href}
                    href={it.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-1.5 text-sm text-midnight/80 transition-colors hover:text-burgundy"
                  >
                    {it.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Pages that are not shop destinations. Journal and About moved up
              into the top level nav (owner rulings 2026-12-09), so only Contact
              is left here. */}
          <div className="border-t border-midnight/10 pt-1">
            {[{ label: "Contact", href: "/contact" }].map((it) => (
              <a
                key={it.label}
                href={it.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-midnight transition-colors hover:text-burgundy"
              >
                {it.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
