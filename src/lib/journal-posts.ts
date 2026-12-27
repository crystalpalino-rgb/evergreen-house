import { SCHEDULED_POSTS } from "~/lib/blog-schedule";
import { siteDate } from "~/lib/homepage-season";
import { LAUNDRY_POST_ASINS } from "~/lib/laundry-post-sections";
import teenRoomsPostData from "~/data/teen-rooms-posts/teen-rooms-ideas.json";
import laundryRoomManifest from "~/data/laundry-room/list-manifest.json";

export interface JournalPost {
  title: string;
  description: string;
  href: string;
  /** The date the card prints. */
  date: string;
  /** The post's own hero, if it has one. */
  image?: string;
  /** Room, edit or season, for the related row. */
  topics: string[];
  /** Staged posts only: they join the index and the related row on this day. */
  publishDate?: string;
}

/**
 * The three staged December depth posts, read from the staging list so a staged
 * post has one description and one date in one place. They are filtered out of
 * the index until their own day arrives.
 */
const STAGED_POSTS: JournalPost[] = SCHEDULED_POSTS.map((post) => ({
  title: post.title,
  description: post.description,
  href: post.href,
  date: post.dateLabel,
  image: post.image,
  topics: post.topics ?? [],
  publishDate: post.publishDate,
}));

/** The Teen Rooms post's own data, typed for the card the index prints. */
const teenRoomsPost = teenRoomsPostData as unknown as {
  slug: string;
  title: string;
  dek: string;
  datePublishedLabel: string;
  heroJpg: string;
};

/**
 * The Laundry Room post's card, read off the same manifest /laundry-room and
 * the post render, gated the same way and limited to the same eleven pieces the
 * post lists (LAUNDRY_POST_ASINS, the sections the post walks): the count, the
 * total and the read dates are derived here so the card can never disagree with
 * the post it points at. /laundry-room keeps its own 35 through the full
 * manifest.
 */
const laundryRoomPost = (() => {
  type LaundryItem = {
    asin: string;
    star_rating: number | null;
    price_usd: number;
    buy_box: boolean;
    verified: string;
    appears_on_page: boolean;
  };
  const cards = (
    laundryRoomManifest as unknown as { items: LaundryItem[] }
  ).items.filter(
    (item) =>
      LAUNDRY_POST_ASINS.includes(item.asin) &&
      item.appears_on_page &&
      item.buy_box &&
      (item.star_rating === null || item.star_rating >= 4.3),
  );
  const words = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
    "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
    "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
  ];
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const count = cards.length;
  const countLabel = words[count]
    ? words[count].charAt(0).toUpperCase() + words[count].slice(1)
    : String(count);
  const dates = [...new Set(cards.map((item) => item.verified))].sort();
  const monthDay = (iso: string) => {
    const [, month, day] = iso.split("-").map(Number);
    return `${months[month - 1]} ${day}`;
  };
  const groups = dates.map((iso) => ({
    iso,
    n: cards.filter((item) => item.verified === iso).length,
  }));
  const lastYear = (dates[dates.length - 1] ?? "").split("-")[0];
  const breakdown = `${groups
    .map((group) => `${words[group.n] ?? group.n} on ${monthDay(group.iso)}`)
    .join(", ")
    .replace(/, ([^,]*)$/, " and $1")}, ${lastYear}`;
  const total = cards.reduce((sum, item) => sum + item.price_usd, 0);
  return {
    title: `${countLabel} Pieces That Take the Laundry Off the Floor`,
    description: `${countLabel} pieces, $${total.toFixed(2)} together, every figure read live on Amazon: ${breakdown}. This is not a pretty room pretending to be a pretty room. It is the room that has to work on the worst day of the week, and every piece here takes a job off the floor.`,
  };
})();

/** Newest first, staged posts included; `liveJournalPosts` gates those. */
export const JOURNAL_POSTS: JournalPost[] = [
  ...STAGED_POSTS,
  {
    /* The Small Bathroom companion post (Crystal's pick 2026-12-20: headline
       1). Eight pieces on /small-bathroom-organization, all read live on
       December 5, 2026. Gated to join the index on Monday, December 21, 2026. */
    title: "Eleven Pieces, No Holes in the Wall, $268.89",
    description:
      "Eleven pieces, $268.89 together, every figure read live on Amazon on December 5, 23 and 24, 2026. Nothing drilled, nothing screwed in, and nothing to undo when you move. A small bathroom asks for storage that does not take up floor you do not have, and a rented one asks for storage that leaves the walls as they were.",
    href: "/blog/small-bathroom-ideas",
    date: "December 21, 2026",
    image: "/images/small-bathroom-hero-2026-12.jpg",
    topics: ["bathroom", "organization"],
    publishDate: "2026-12-21",
  },
  {
    /* The Kids Room Makeovers companion post (Crystal's ruling 2026-12-19:
       headline 1). Thirteen pieces on /kids-room-makeovers, twelve read on
       December 7, 2026 and the Humble Crew toy organizer on December 16,
       2026. */
    title: "Two Kids Room Makeovers, Thirteen Pieces, Both Under $275",
    description:
      "Two kids room makeovers, thirteen pieces, $456.28 together, and each room on its own under the $275 promise. Every figure was read on its live listing: twelve on December 7, 2026 and the toy organizer on December 16, 2026. One room is teen industrial in black and ivory. The other is coquette in white, blush and champagne gold. Neither one is decorated for its own sake.",
    href: "/blog/kids-room-ideas",
    date: "December 19, 2026",
    image: "/images/kids-room-makeovers-boy.jpg",
    topics: ["bedroom", "kids"],
  },
  {
    /* The Laundry Room companion post (Crystal's ruling 2026-12-19): the card
       is read off the same manifest the post and /laundry-room render, so the
       count, the total and the read dates cannot drift from the page. */
    title: laundryRoomPost.title,
    description: laundryRoomPost.description,
    href: "/blog/laundry-room-ideas",
    date: "December 19, 2026",
    image: "/images/laundry-room-hero-2026-12.jpg",
    topics: ["laundry", "organization"],
  },
  {
    /* The Teen Rooms companion post (owner decision 127, 2026-12-16). Its card
       is read from the post's own data file, so the title, the dek and the hero
       thumbnail on the index are the ones the post itself carries. */
    title: teenRoomsPost.title,
    description: teenRoomsPost.dek,
    href: `/blog/${teenRoomsPost.slug}`,
    date: teenRoomsPost.datePublishedLabel,
    image: teenRoomsPost.heroJpg,
    topics: ["bedroom"],
  },
  {
    title: "Entryway Ideas: Ten Pieces That Turn a Drop Zone Into a System",
    description:
      "Ten pieces from my own entryway list, read on their live listings on November 30, 2026. The test was not whether the entry photographs well. It was whether the shoes are still off the floor in February.",
    href: "/blog/entryway-ideas",
    date: "December 1, 2026",
    image: "/images/edit-entryway-edit-hero-hallway.jpg",
    topics: ["entryway"],
  },
  {
    title: "Kitchen Organization Ideas: Eleven Pieces That Give Every Cabinet a System",
    description:
      "Eleven pieces from my own kitchen organization list, read on their live listings on November 30, 2026. Not one of them is decorative, and that is exactly why the kitchen still works in February.",
    href: "/blog/kitchen-organization-ideas",
    date: "December 1, 2026",
    image: "/images/edit-kitchen-organization-hero-bamboo-drawer.jpg",
    topics: ["kitchen", "organization"],
  },
  {
    title: "Cozy Bedroom Ideas: 29 Pieces for a Bed You Want to Fall Into",
    description:
      "29 pieces in my own cozy bedroom edit, the ten I would buy first read here on their live listings in November 2026. The test was not whether the bed photographs well. It was whether it still feels like the calmest room in the house on a Wednesday night in February.",
    href: "/blog/cozy-bedroom-ideas",
    date: "December 1, 2026",
    image: "/images/edit-cozy-bedroom-hero-linen-morning.jpg",
    topics: ["bedroom"],
  },
  {
    title: "Valentine Decor: Eleven Pieces for a Blush and Cream Mantel",
    description:
      "Eleven pieces from my own Valentine list, read on their live listings between November 23 and December 17, 2026. One warm mantel, two heights of candlelight, and the hearts kept to the details where they belong.",
    href: "/blog/valentine-decor-ideas",
    date: "November 29, 2026",
    image: "/images/blog-valentine-decor-v3.jpg",
    topics: ["valentine", "holiday"],
  },
  {
    title: "Self-Care Gifts for Her: Eleven Pieces for an Evening Bath",
    description:
      "Eleven self-care gifts from my own list, read on their live listings on November 23 and December 24, 2026. The test was not whether they look like a present. It was whether they are still in use in April.",
    href: "/blog/self-care-gifts-for-her",
    date: "November 29, 2026",
    image: "/images/blog-self-care-gifts-v3.jpg",
    topics: ["gifts", "valentine"],
  },
  {
    title: "Galentine's Day Gifts: Twelve Pieces for a Table of Friends",
    description:
      "Twelve gifts from my own Galentine's list, read on their live listings between November 23 and December 12, 2026. A gift that needs no explaining, costs less than dinner, and is still in a bag in March.",
    href: "/blog/galentines-day-gifts",
    date: "November 29, 2026",
    image: "/images/blog-galentines-day-v3.jpg",
    topics: ["valentine", "gifts"],
  },
  {
    title: "Closet Organization Ideas: Twelve Finds That Keep a Closet Tidy",
    description:
      "Twelve pieces from my own closet list, read on their live listings in December 2026. Not one of them is decorative, and that is exactly why the closet still looks right in February.",
    href: "/blog/closet-organization-ideas",
    date: "November 23, 2026",
    image: "/images/closet-hero-2026-12-21.jpg",
    topics: ["closet", "organization"],
  },
  {
    title: "Pantry Organization Ideas: Nineteen Finds That Make a Shelf Legible",
    description:
      "Nineteen pieces from my own pantry list, read on their live listings in December 2026. Once you can see everything you own, another organizer is just another thing to move.",
    href: "/blog/pantry-organization-ideas",
    date: "November 23, 2026",
    image: "/images/blog-pantry-organization-v3.jpg",
    topics: ["pantry", "organization"],
  },
  {
    title: "A Grown-Up Countdown at Home: Eleven Black and Gold Pieces for 2027",
    description:
      "Eleven black and gold pieces, all read on their live listings on November 23, 2026, for a quieter New Year's Eve at home, the champagne bucket included.",
    href: "/blog/new-years-eve-at-home",
    date: "November 23, 2026",
    image: "/images/new-years-eve-hero.jpg",
    topics: ["holiday"],
  },
  {
    title: "Secret Santa Gifts They Will Actually Want: Eight Finds Under $25",
    description:
      "Eight Secret Santa gifts under $25, all read on their live listings on November 22, 2026: the waffle iron, the power bank, the throw and five more that get used.",
    href: "/blog/secret-santa-gifts-under-25",
    date: "November 22, 2026",
    image: "/images/blog-secret-santa-hero.jpg",
    topics: ["gifts", "holiday"],
  },
  {
    title: "The Reset List: 17 Finds for a Home That Runs Itself",
    description:
      "One list that resets the systems instead of the house: 17 planners, meal prep pieces and small organizers that make a home run itself.",
    href: "/blog/the-reset-list-17-finds",
    date: "November 14, 2026",
    image: "/images/blog-reset-list-v2.jpg",
    topics: ["organization"],
  },
  {
    title: "The Sunday Reset: Meal Plan + Tidy House in 2 Hours",
    description:
      "The 2-hour Sunday reset: a step-by-step plan to walk into Monday with meals planned and the house under control.",
    href: "/blog/sunday-reset-meal-plan-tidy",
    date: "October 18, 2026",
    image: "/images/blog-sunday-reset-v3.jpg",
    topics: ["kitchen", "organization"],
  },
  {
    title:
      "How to Cut Your Grocery Bill by $200 a Month Without Clipping a Single Coupon",
    description:
      "Cut your grocery bill by $200 a month with these 9 practical strategies, no coupons, no extreme frugality, just smarter shopping.",
    href: "/blog/cut-grocery-bill-200",
    date: "October 18, 2026",
    image: "/images/blog-cut-grocery-bill-v3.jpg",
    topics: ["budget", "kitchen"],
  },
  {
    title: "15 Cheap High-Protein Meals That Actually Taste Good",
    description:
      "15 high-protein meals under $2.50 per serving. Real food, real flavor, no sad plain chicken breast.",
    href: "/blog/cheap-high-protein-meals",
    date: "October 18, 2026",
    image: "/images/blog-high-protein-meals.jpg",
    topics: ["budget", "kitchen"],
  },
  {
    title: "The 20-Minute ADHD Home Reset That Actually Works",
    description:
      "The 20-minute ADHD home reset: a cleaning system designed for how ADHD brains actually work, timers, visible progress, and zero shame.",
    href: "/blog/20-minute-adhd-home-reset",
    date: "October 18, 2026",
    image: "/images/blog-adhd-home-reset-v2.jpg",
    topics: ["organization", "adhd"],
  },
  {
    title: "10 Cleaning Systems Designed for ADHD Brains",
    description:
      "10 cleaning systems built for ADHD, body doubling, visible cues, and low-friction routines that work with your brain instead of against it.",
    href: "/blog/cleaning-systems-adhd-brains",
    date: "October 18, 2026",
    image: "/images/blog-cleaning-systems-adhd-v2.jpg",
    topics: ["organization", "adhd"],
  },
  {
    title:
      "Getting Organized During Divorce: The Paperwork System That Kept Me Sane",
    description:
      "Divorce comes with a mountain of paperwork, deadlines, and details. Here's the organization system one mom used to keep track of it all, from legal documents to financial records.",
    href: "/blog/divorce-organization-paperwork-system",
    date: "October 12, 2026",
    image: "/images/blog-divorce-organization-v1.jpg",
    topics: ["organization", "life-admin"],
  },
  {
    title:
      "How I Feed Two Kids on a Tight Grocery Budget (Without Losing My Mind)",
    description:
      "A busy full-time working mom shares the exact meal planning system that keeps her grocery bill under control: one planning session, real food, no coupons required.",
    href: "/blog/meal-planning-tight-grocery-budget",
    date: "October 12, 2026",
    image: "/images/blog-tight-grocery-budget-v1.jpg",
    topics: ["budget", "kitchen"],
  },
  {
    title:
      "The 90-Minute Life Admin Day: My Monthly Reset for Bills, Inbox, and Paperwork",
    description:
      "Drowning in bills, emails, and paperwork? This 90-minute monthly life admin reset is how one busy working mom of two clears the backlog and stays on top of it all.",
    href: "/blog/90-minute-life-admin-reset",
    date: "October 12, 2026",
    image: "/images/blog-life-admin-reset-v1.jpg",
    topics: ["life-admin", "organization"],
  },
  {
    title: "The 20-Minute Home Reset for Moms Whose Brains Won't Cooperate",
    description:
      "A realistic cleaning system for busy moms and ADHD brains: 20 minutes, four rounds, zero shame. How to reset your home when you're overwhelmed and short on time.",
    href: "/blog/20-minute-home-reset-adhd-moms",
    date: "October 12, 2026",
    image: "/images/blog-home-reset-moms-v1.jpg",
    topics: ["organization", "adhd"],
  },
  {
    title: "13 Things That Make Your Bed Look Expensive",
    description:
      "Thirteen bedroom finds - deep pocket sheets, an oversized duvet, layered pillows and a knit throw - that make a bed look expensive without a new mattress.",
    href: "/blog/how-to-make-your-bed-look-expensive",
    date: "October 10, 2026",
    topics: ["bedroom"],
  },
  {
    title: "Cozy Fall Decor Finds That Feel Like Autumn",
    description:
      "Thirteen cozy fall decor finds - knit textures, felt pumpkins, terracotta and warm light - that make a home feel like autumn without one plastic prop.",
    href: "/blog/cozy-fall-decor-finds",
    date: "October 8, 2026",
    image: "/images/blog-cozy-fall-decor-v1.jpg",
    topics: ["fall", "decor"],
  },
  {
    title: "Cozy Neutral Holiday Decor Finds for a Calm Home",
    description:
      "Fourteen neutral holiday decor finds - a knit tree skirt, cedar garland, ceramic trees, pearl ornaments - for a warm Christmas without the tinsel.",
    href: "/blog/cozy-neutral-holiday-decor-finds",
    date: "October 8, 2026",
    topics: ["holiday", "decor"],
  },
  {
    title: "Cheap Things That Make Your Home Look Expensive",
    description:
      "Fourteen budget home decor finds - mirrors, lamps, trays, candlelight - that make a room look considered, not costly. Editor-picked, all under $85.",
    href: "/blog/cheap-things-that-make-your-home-look-expensive",
    date: "October 3, 2026",
    topics: ["decor"],
  },
];

/* The two Christmas posts come off the Journal index and the More from the
   Journal strip for the season (owner call 2026-12-26): Secret Santa Gifts and
   Cozy Neutral Holiday Decor. Cozy Fall Decor Finds joins them the same day
   (owner call 2026-12-26, Phase 6): autumn comes off the listing the way
   Christmas did. Listing-only: this list lives here and nowhere else, so the
   posts stay published at their own URLs with no redirect and nothing is
   deleted. They return to the rotation next fall: delete an href from this
   list and the post is back on both surfaces. */
const LISTING_HIDDEN_POST_HREFS: readonly string[] = [
  "/blog/secret-santa-gifts-under-25",
  "/blog/cozy-neutral-holiday-decor-finds",
  "/blog/cozy-fall-decor-finds",
];

/**
 * The posts that are published right now, newest first. A staged post joins on
 * its own day, with no deploy. The two posts in LISTING_HIDDEN_POST_HREFS are
 * left off the index and the related strip.
 */
export function liveJournalPosts(): JournalPost[] {
  const today = siteDate();
  const live = JOURNAL_POSTS.filter(
    (post) =>
      (!post.publishDate || post.publishDate <= today) &&
      !LISTING_HIDDEN_POST_HREFS.includes(post.href),
  );
  // Staged posts sort ahead of the hand-dated ones by their publish date.
  return [...live].sort((a, b) => {
    if (!a.publishDate && !b.publishDate) return 0;
    if (!a.publishDate) return 1;
    if (!b.publishDate) return -1;
    return a.publishDate < b.publishDate ? 1 : -1;
  });
}

/**
 * Three posts for the foot of a post: the same room, edit or season first,
 * then the most recent. Never the post being read.
 */
export function relatedJournalPosts(href: string, limit = 3): JournalPost[] {
  const posts = liveJournalPosts().filter((post) => post.href !== href);
  const current = JOURNAL_POSTS.find((post) => post.href === href);
  const topics = new Set(current?.topics ?? []);
  const sameTopic = posts.filter((post) =>
    post.topics.some((topic) => topics.has(topic)),
  );
  const rest = posts.filter((post) => !sameTopic.includes(post));
  return [...sameTopic, ...rest].slice(0, limit);
}
