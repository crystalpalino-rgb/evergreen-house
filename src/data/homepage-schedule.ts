/**
 * The homepage season switch, as a table.
 *
 * Owner decision 47 (the flip calendar) says the homepage changes on fixed
 * dates: the Moody Thanksgiving Edit comes off on 2026-11-27 with the Heritage
 * Christmas Edit taking its place, the Christmas hero comes down on 2026-12-25
 * (owner call 2026-12-25: moved up from 2026-12-26) with the Reset hero up the
 * same day, and the January lists are featured from
 * 2026-12-28. Nobody should have to remember any of that, and none of it should
 * live in the route as an `if`.
 *
 * So the whole calendar is this one checked-in table. `resolveHomepage()` in
 * `~/lib/homepage-season` reads it with the request's date in the site's own
 * timezone (US Eastern) and returns the state of the page for that day. Adding
 * a future flip is one row here and no new code anywhere.
 *
 * How the rows combine: a row is a CHANGE, not a snapshot. Every row whose
 * `from` is on or before today is applied in date order, later rows winning:
 *
 *   announcement   replaced whole when a row sets it (null removes the strip)
 *   hero           replaced whole (art direction plus the four lines of copy)
 *   featuredEdits  `lead` replaces the leading order, `exclude` ACCUMULATES:
 *                  an edit taken off the featured row stays off, because the
 *                  later rows in the calendar have no reason to restate it.
 *                  A slug a later row names in `lead` is put back on the row,
 *                  so no exclusion can hold a card off for good.
 *   featuredLists  replaced whole (the storefront list cards under THE CURRENT
 *                  EDIT), by list key
 *   featuredPages  replaced whole (the page cards under THE CURRENT EDIT), by
 *                  href. A page is not a list: a storefront list card links out
 *                  to Amazon on the owner's tag, a page card is a link to one of
 *                  this site's own pages and carries no product data at all, so
 *                  the two live in separate fields rather than one shared slot.
 *
 * What a row can never do is retire a page. `exclude` only decides what the
 * homepage features: the edit keeps its URL, keeps its card in /collections and
 * keeps rendering, exactly like the other de-featured holiday pages.
 *
 * Every list and edit a row names is looked up, never assumed: a key with no
 * definition yet (the January list pages are a separate build) is skipped and
 * the slot is filled from what does exist, so an unfilled slot never renders a
 * hole.
 *
 * Dates are US Eastern calendar days, written YYYY-MM-DD. They compare as
 * strings, which is why they are written in that order.
 */

/** The four lines of hero copy, owned by the season rather than the component. */
export interface HeroCopy {
  /** Small caps line above the headline. */
  eyebrow: string;
  /** The h1. */
  headline: string;
  /** One line under the headline. */
  sub: string;
  ctaLabel: string;
  ctaHref: string;
  /**
   * Art direction, by key: see HERO_CONCEPTS in ~/components/Hero. A new season
   * points at art that already exists; no row invents an image.
   */
  concept: "a" | "b" | "c" | "reset";
}

/** The announcement strip above the hero. */
export interface Announcement {
  text: string;
  label: string;
  href: string;
}

/**
 * A card for one of this site's own pages, under THE CURRENT EDIT.
 *
 * Same restraint as a storefront list card (Room Card Standard): one heading,
 * one line, one link. No stars, no review count, no price, no "Price set by
 * hand" label. The difference is the destination: a page card stays on this
 * site, so its link carries no affiliate tag and no sponsored rel.
 */
export interface HomepagePageCard {
  /** Stable key, used for the element id and nothing else. */
  key: string;
  /** The card heading: the page's own name, never a truncated title. */
  title: string;
  /** One editorial line under the heading. */
  line: string;
  /** The page's own path on this site. */
  href: string;
  /** The one link's text. */
  ctaLabel: string;
  /**
   * The card's scene, edge to edge above the words. Owner-supplied art only:
   * the team never sources, generates or substitutes one (owner decision 112).
   * Left off until the file exists, and the card then reserves no image plate.
   */
  image?: {
    src: string;
    webp?: string;
    alt: string;
  };
}

export interface HomepageChange {
  /** First US Eastern day this change is live, YYYY-MM-DD. */
  from: string;
  /** What this row does, for whoever reads the table next. */
  note: string;
  announcement?: Announcement | null;
  hero?: HeroCopy;
  featuredEdits?: {
    /** Slugs to lead the SHOP THE EDITS row with, in this order. */
    lead?: string[];
    /** Slugs off the homepage row. Their pages stay live and in /collections. */
    exclude?: string[];
  };
  /** Storefront list cards under THE CURRENT EDIT, by key, in order. */
  featuredLists?: string[];
  /** Page cards under THE CURRENT EDIT, in order, after the list cards. */
  featuredPages?: HomepagePageCard[];
}

export const HOMEPAGE_SCHEDULE: HomepageChange[] = [
  {
    /* The season as it stands before the first flip. Everything below is a
       change against this row, so this is also what any earlier date renders. */
    from: "2026-11-01",
    note: "Holiday season: Heritage Christmas hero, holiday shop strip, seven edits, Under $19 and Reset list cards.",
    announcement: {
      text: "The Holiday Shop is live. Warm, curated finds for the season.",
      label: "Shop Holiday",
      href: "/collection/holiday",
    },
    hero: {
      eyebrow: "THE HOLIDAY EDIT \u00B7 2026",
      headline: "A Season, Beautifully Collected.",
      sub: "Timeless finds for a home worth coming back to.",
      ctaLabel: "SHOP THE HOLIDAY EDIT",
      ctaHref: "/collection/holiday",
      concept: "a",
    },
    featuredEdits: {
      /* The Timeless Bedroom Edit is live in /collections with no homepage card
         yet (owner, 2026-11-20). Taking it off this list gives it its card. */
      exclude: ["timeless-bedroom-edit"],
      /* The Vintage Christmas Edit stayed on the row through November and
         December (owner, 2026-11-22). Superseded on 2026-12-25: the owner moved
         all five Christmas edits off the featured row once the January Reset
         flip went live. Their pages stay live and stay listed in /collections. */
    },
    featuredLists: ["under19", "reset-list"],
    /* The holiday gifting area is where the Gifts for Her guide sits (owner,
       2026-12-05): a page card under the two list cards, since the page is on
       this site and carries no affiliate tag. The 2026-12-25 row clears it. */
    featuredPages: [
      {
        key: "gifts-for-her",
        title: "Gifts for Her",
        line: "Pieces chosen for the rooms she actually lives in, not for the moment of unwrapping.",
        href: "/gifts-for-her",
        ctaLabel: "See the gift guide",
        /* Crystal's own card art, delivered 2026-12-13 at the card's size
           (1200 by 750) and placed byte for byte. */
        image: {
          src: "/images/gifts-for-her-home-card.jpg",
          webp: "/images/gifts-for-her-home-card.webp",
          alt: "A chunky brown knit throw draped over a cream armchair in a bright room with a framed line drawing above it",
        },
      },
    ],
  },
  {
    /* Owner decision 47: the Moody Thanksgiving Edit comes off the homepage on
       the Friday after Thanksgiving. The page stays live and in /collections;
       the Heritage Christmas Edit takes the slot it leaves. */
    from: "2026-11-27",
    note: "Moody Thanksgiving off the featured row, Heritage Christmas leads it. Moody's page stays live.",
    featuredEdits: {
      lead: ["heritage-christmas-edit"],
      exclude: ["moody-thanksgiving-edit"],
    },
  },
  {
    /* Owner decision 47: the Christmas hero comes down the day after Christmas
       and the Reset hero goes up the same day. Owner call 2026-12-25: the flip
       moved up to the evening of December 25, since everything it was waiting
       on (the room template fixes and the batch 12 load) is live. Since
       2026-12-02 the art is the owner's own living room photograph, cut to the
       hero crops by the designer (the "reset" concept), so one scene carries
       the flip. */
    from: "2026-12-25",
    note: "Christmas hero down, Reset hero up, holiday strip to the Reset List, Under $19 card off, the three January edits lead SHOP THE EDITS and the five Christmas edits come off the row.",
    announcement: {
      text: "The Reset is here. Planners, meal prep, and a home that runs itself.",
      label: "Read the Reset List",
      href: "/blog/the-reset-list-17-finds",
    },
    hero: {
      eyebrow: "THE JANUARY EDIT \u00B7 2027",
      headline: "A Fresh Start, Beautifully Collected.",
      sub: "Calm, considered finds for a home that runs itself.",
      ctaLabel: "READ THE RESET LIST",
      ctaHref: "/blog/the-reset-list-17-finds",
      concept: "reset",
    },
    /* Owner call 2026-12-25, right after the flip went live: SHOP THE EDITS
       leads with the January edits and the five Christmas edits come off the
       featured row. They stay published, on /collections and at their own
       URLs. The 2026-12-28 row names no featuredEdits, so this lead and these
       exclusions carry into January. */
    featuredEdits: {
      lead: ["entryway-edit", "kitchen-organization-edit", "cozy-bedroom-edit"],
      exclude: [
        "heritage-christmas-edit",
        "cozy-christmas-bedroom-edit",
        "holiday-hosting-edit",
        "luxe-christmas-tree-edit",
        "vintage-christmas-edit",
      ],
    },
    featuredLists: ["reset-list"],
    /* The holiday gifting area goes with the Christmas hero: the Gifts for Her
       page card comes off the row on this day and the page itself stays live
       and in the sitemap. De-featured here, not by editing a component. */
    featuredPages: [],
  },
  {
    /* Owner decisions 48 and 49: the four January list pages go live this day
       and New Year, Organized Home is the featured one for January. That build
       is separate, so the featured slot names the list now: until the list
       exists it is skipped and the Reset List card stays in place, and the
       January card appears the day the list is defined with no code change. */
    from: "2026-12-28",
    note: "January season: New Year, Organized Home featured in the list slot, Kids Room Makeovers card under the lists, January strip.",
    announcement: {
      text: "The January Reset is here. Organized home finds lead the season.",
      label: "Shop the Reset List",
      href: "/blog/the-reset-list-17-finds",
    },
    featuredLists: ["new-year-organized-home", "reset-list"],
    /* Owner, 2026-12-05: Kids Room Makeovers is a page, not a storefront list,
       so it gets a page card of its own under the two list cards and leaves
       them exactly as they stand. It stays on the row from this day on. */
    featuredPages: [
      {
        key: "kids-room-makeovers",
        title: "Kids Room Makeovers Under $275",
        line: "Two rooms, one budget, thirteen finds, and both rooms land under $275. Every piece was checked live in December 2026.",
        href: "/kids-room-makeovers",
        ctaLabel: "See the room makeovers",
        image: {
          src: "/images/kids-room-makeovers-home-card.jpg",
          webp: "/images/kids-room-makeovers-home-card.webp",
          alt: "A boy's bedroom in blue gingham bedding with a teddy bear on the bed, a bright window with blue curtains and a low wooden bookshelf with toy bins",
        },
      },
    ],
  },
];
