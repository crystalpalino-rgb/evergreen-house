import { useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { MENU_APPAREL_BUCKETS } from "~/lib/apparel";
import { ROOM_MENU_ITEMS } from "~/lib/rooms-list";

interface ShopSubItem {
  label: string;
  href: string;
}

interface ShopCategory {
  category: string;
  items: ShopSubItem[];
}

/* Top level nav. The three shop paths come first, then the Journal and About
   (owner rulings 2026-12-09): the Journal is one of our three shopping paths
   and was only reachable from the footer and the homepage, and About moves out
   of the SHOP THE EDITS dropdown into the nav proper. Holiday appears once,
   here, and not again inside the By Season group. */
const NAV_ITEMS = [
  { label: "SHOP THE EDITS", href: "/collections" },
  { label: "BY ROOM", href: "/rooms" },
  /* Ratified order (owner decision 115): JOURNAL comes before HOLIDAY. Both the
     desktop bar and the mobile drawer read this one list, so they cannot drift. */
  { label: "JOURNAL", href: "/blog" },
  { label: "HOLIDAY", href: "/collection/holiday" },
  { label: "ABOUT", href: "/about" },
];

const NAV_LINK_CLASS =
  "text-[0.78rem] font-semibold uppercase tracking-[0.14em] transition-colors";

/* The room dropdown reads the one canonical room list in ~/lib/rooms-list, so
   it can never disagree with the homepage, /rooms, /collections or the footer
   about how many rooms there are or what they are called. */
const ROOM_ITEMS: ShopSubItem[] = ROOM_MENU_ITEMS;

const SHOP_CATEGORIES: ShopCategory[] = [
  {
    category: "By Season",
    items: [
      /* Holiday is the top level link, so it is not repeated here. Spring and
         Summer are hidden until their season (owner ruling 2026-12-09); their
         pages stay live and keep their URLs, and they come back to this list
         when the season turns. */
      { label: "January Reset", href: "/seasonal" },
    ],
  },
  /* By Lifestyle is retired (owner decision 2026-12-10): the four /lifestyle
     pages stay live and keep their URLs, but they are noindex and no longer
     linked from the nav or the footer. */
];

/* Apparel keeps its /apparel groups as links, folded into the SHOP THE EDITS
   dropdown and the mobile drawer. The bucket ids come from ~/lib/apparel, which
   is also what the /apparel page renders its sections from, so the menu can
   never drift from the anchors that exist on the page. Shoes & Boots is back
   in the menu since 2026-12-25: 16 pairs of footwear arrived with the apparel
   batches 9 and 10, which is the condition owner ruling 102 set for it. */
const APPAREL_LINKS: ShopSubItem[] = [
  { label: "All Apparel", href: "/apparel" },
  ...MENU_APPAREL_BUCKETS.map((bucket) => ({
    label: bucket.label,
    href: `/apparel#${bucket.id}`,
  })),
];

const DROPDOWN_KEYS = ["SHOP THE EDITS", "BY ROOM"] as const;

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

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const hasDropdown = (DROPDOWN_KEYS as readonly string[]).includes(
              item.label,
            );

            if (!hasDropdown) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={linkClass(item.href)}
                >
                  {item.label}
                </a>
              );
            }

            const isShop = item.label === "SHOP THE EDITS";

            return (
              /* Both dropdown items link to their own index page and open the
                 full menu on hover or keyboard focus. The panel is in the DOM
                 even when closed, so every destination stays crawlable. */
              <div key={item.href} className="group relative">
                <a
                  href={item.href}
                  className={`${linkClass(item.href)} flex items-center gap-1.5`}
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

                <div className="absolute left-1/2 top-full hidden -translate-x-1/2 pt-3 group-hover:block group-focus-within:block">
                  {isShop ? (
                    <div className="w-[42rem] max-w-[calc(100vw_-_3rem)] rounded-xl border border-midnight/10 bg-soft-white p-6 shadow-lg shadow-midnight/10">
                      <div className="grid grid-cols-3 gap-x-6">
                        {SHOP_CATEGORIES.map((cat) => (
                          <div key={cat.category}>
                            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
                              {cat.category}
                            </h4>
                            <ul className="space-y-1">
                              {cat.items.map((it) => (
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
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-midnight/10 pt-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-burgundy">
                          Apparel
                        </span>
                        {APPAREL_LINKS.map((it) => (
                          <a
                            key={it.label}
                            href={it.href}
                            className="rounded-full border border-midnight/15 px-3 py-1 text-xs font-medium text-midnight/80 transition-colors hover:border-burgundy hover:text-burgundy"
                          >
                            {it.label}
                          </a>
                        ))}
                      </div>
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

      {/* Mobile menu: the three top level items, then every destination the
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

          {/* Shop accordion */}
          <div className="border-t border-midnight/10 pt-1">
            <p className="py-2 text-xs font-semibold uppercase tracking-wider text-burgundy">
              Shop by
            </p>
            {SHOP_CATEGORIES.map((cat) => (
              <div key={cat.category} className="mb-1">
                <button
                  onClick={() => toggleCategory(cat.category)}
                  className="flex w-full items-center justify-between py-2 text-sm font-medium text-midnight transition-colors hover:text-burgundy"
                  aria-expanded={expandedCategories[cat.category] || false}
                >
                  <span>{cat.category}</span>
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
                    className={`transition-transform duration-200 ${expandedCategories[cat.category] ? "rotate-180" : ""}`}
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {expandedCategories[cat.category] && (
                  <div className="ml-4 space-y-0.5 pb-1">
                    {cat.items.map((it) => (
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
            ))}
          </div>

          {/* Apparel accordion */}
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
