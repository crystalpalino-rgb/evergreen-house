import { createFileRoute } from "@tanstack/react-router";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import listManifest from "~/data/small-bathroom-organization/list-manifest.json";
import pageCopy from "~/data/small-bathroom-organization/page-copy.json";

/**
 * Blog post: "Eight Pieces, No Holes in the Wall, $198.92".
 *
 * Companion post to /small-bathroom-organization, from
 * /home/team/shared/content/small-bathroom-post-draft-2026-12-18.md and the
 * build brief /home/team/shared/briefs/small-bathroom-post-build-2026-12-20.md
 * (Crystal picked headline 1 on 2026-12-20).
 *
 * The body is the draft's copy, in the draft's order. Every product fact (title,
 * stars, review count, price, buy box) and every date and derived figure (the
 * count, the total, the price and rating and review ranges, the read date, the
 * dropped ninth item) is read off the same manifest and page-copy files
 * /small-bathroom-organization renders, so no card and no sentence can disagree
 * with the page it points at.
 *
 * Every shoppable piece points at its own /product/<slug> page, built from the
 * same list product the page's cards use, so the tagged Amazon button lives on
 * our own page and the post carries no bare Amazon product link. The post points
 * at /small-bathroom-organization and repeats the storefront list URL from the
 * manifest byte for byte.
 *
 * The hero is the art /small-bathroom-organization already serves, WebP first
 * with its JPEG fallback, at its own 1600x900 size. No new art.
 */

const BLOG_SLUG = "small-bathroom-ideas";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2026-12-21";
const DATE_PUBLISHED_LABEL = "December 21, 2026";
const AUTHOR_NAME = "Crystal Costa";

const HERO_JPG = "/images/small-bathroom-hero-2026-12.jpg";
const HERO_WEBP = "/images/small-bathroom-hero-2026-12.webp";
const HERO_WIDTH = 1600;
const HERO_HEIGHT = 900;
const HERO_ALT =
  "A white vanity with a brass faucet and round mirror, a wicker basket of rolled towels and a glass shower with black wire shelves of bottles.";

const GUIDE_PATH = LIST_PAGE.smallBathroom;

type ManifestItem = {
  asin: string;
  title: string;
  star_rating: number | null;
  review_count: number | null;
  price: string;
  price_usd: number;
  buy_box: boolean;
  stock_note: string;
  verified: string;
  appears_on_page: boolean;
  url: string;
};

type Manifest = {
  list_name: string;
  list_url: string;
  list_item_count: number;
  items: ManifestItem[];
};

const MANIFEST = listManifest as unknown as Manifest;
const MANIFEST_ITEMS = MANIFEST.items;

const GUIDE_LABEL = MANIFEST.list_name;
const LIST_URL = MANIFEST.list_url;

/** The pieces, gated as the page gates them. */
const FINDS = MANIFEST_ITEMS.filter(
  (item) =>
    item.appears_on_page &&
    item.buy_box &&
    (item.star_rating === null || item.star_rating >= 4.3),
);

/** The ninth item on her list, off the page (the dried eucalyptus stems). */
const DROPPED_ITEMS = MANIFEST_ITEMS.filter((item) => !item.appears_on_page);
if (DROPPED_ITEMS.length !== 1) {
  throw new Error(
    `Small Bathroom post: expected one dropped item on the list, found ${DROPPED_ITEMS.length}`,
  );
}
const DROPPED_ITEM = DROPPED_ITEMS[0];
if (
  DROPPED_ITEM.star_rating === null ||
  DROPPED_ITEM.review_count === null
) {
  throw new Error(
    "Small Bathroom post: the dropped item no longer carries its rating and review count",
  );
}

/** The order this post walks the pieces in (the draft's own ASIN order). */
const POST_ORDER = [
  "B0CYZW6NZJ",
  "B0C7H999YC",
  "B08KXKVT4K",
  "B00AN8CTX0",
  "B0CRZ513SX",
  "B0759STY3V",
  "B0DQJGJXGL",
  "B07XGKZ2RC",
];

const BY_ASIN = new Map(FINDS.map((item) => [item.asin, item]));

/** The cards, in the post's order, every one read from the manifest. */
const CARDS = POST_ORDER.map((asin) => {
  const find = BY_ASIN.get(asin);
  if (!find) {
    throw new Error(
      `Small Bathroom post: ASIN ${asin} is not a live card on /small-bathroom-organization`,
    );
  }
  return find;
});

if (CARDS.length !== FINDS.length) {
  throw new Error(
    `Small Bathroom post: the post walks ${CARDS.length} pieces but /small-bathroom-organization renders ${FINDS.length}`,
  );
}

function card(asin: string): ManifestItem {
  const find = BY_ASIN.get(asin);
  if (!find) {
    throw new Error(`Small Bathroom post: no card for ASIN ${asin}`);
  }
  return find;
}

const priceOf = (asin: string) => card(asin).price_usd;

/* Every count, total and date this post states is read off the cards it
   renders, so the cards, the checks paragraph, the description, the disclosure
   and the footer cannot disagree with the manifest (Site Standard: a count
   stated anywhere is derived from the cards, never typed). */
const COUNT_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];
const ORDINALS = [
  "zeroth", "first", "second", "third", "fourth", "fifth", "sixth",
  "seventh", "eighth", "ninth", "tenth",
];
const cap = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const countWord = (value: number) => COUNT_WORDS[value] ?? String(value);
const usd = (value: number) => `$${value.toFixed(2)}`;
const count = (value: number) => value.toLocaleString("en-US");
/** Sum in cents, so prices never pick up a floating point tail. */
const sumUsd = (asins: string[]) =>
  asins.reduce((sum, asin) => sum + Math.round(priceOf(asin) * 100), 0) / 100;

const CARD_COUNT = CARDS.length;
const COUNT_WORD = countWord(CARD_COUNT);
const COUNT_WORD_CAP = cap(COUNT_WORD);
const LAST_ORDINAL = ORDINALS[CARD_COUNT] ?? String(CARD_COUNT);
const OTHER_COUNT_WORD = countWord(CARD_COUNT - 1);

const TOTAL_USD = sumUsd(CARDS.map((item) => item.asin));

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "December 5, 2026" from the manifest's "YYYY-MM-DD" verified date. */
function verifiedDayLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

const VERIFIED_DATES = [...new Set(CARDS.map((item) => item.verified))];
if (VERIFIED_DATES.length !== 1) {
  throw new Error(
    `Small Bathroom post: expected one read date for all cards, found ${VERIFIED_DATES.join(", ")}`,
  );
}
const VERIFIED = VERIFIED_DATES[0];
const VERIFIED_LABEL = verifiedDayLabel(VERIFIED);

/* The ranges the checks paragraph states, read off the cards. */
const RATED = CARDS.filter(
  (item): item is ManifestItem & {
    star_rating: number;
    review_count: number;
  } => item.star_rating !== null && item.review_count !== null,
);
if (RATED.length !== CARD_COUNT) {
  throw new Error(
    "Small Bathroom post: a card on the page no longer carries a rating and review count",
  );
}
const PRICE_MIN = Math.min(...CARDS.map((item) => item.price_usd));
const PRICE_MAX = Math.max(...CARDS.map((item) => item.price_usd));
const RATING_MIN = Math.min(...RATED.map((item) => item.star_rating));
const RATING_MAX = Math.max(...RATED.map((item) => item.star_rating));
const REVIEW_MIN = Math.min(...RATED.map((item) => item.review_count));
const REVIEW_MAX = Math.max(...RATED.map((item) => item.review_count));

/** The pieces at the lowest rating, in the post's order. */
const LOW_RATED = RATED.filter((item) => item.star_rating === RATING_MIN);
if (
  LOW_RATED.length !== 3 ||
  LOW_RATED[0]?.asin !== "B0CYZW6NZJ" ||
  LOW_RATED[1]?.asin !== "B0759STY3V" ||
  LOW_RATED[2]?.asin !== "B07XGKZ2RC"
) {
  throw new Error(
    "Small Bathroom post: the lowest-rated pieces are no longer the rack, the hooks and the plunger set",
  );
}

const THINNEST = RATED.reduce((a, b) =>
  b.review_count < a.review_count ? b : a,
);
if (THINNEST.asin !== "B0DQJGJXGL") {
  throw new Error(
    "Small Bathroom post: the thinnest review sample is no longer the woven rope basket",
  );
}

const BY_REVIEWS = [...RATED].sort((a, b) => b.review_count - a.review_count);
const MOST_REVIEWED = BY_REVIEWS[0];
const SECOND_MOST_REVIEWED = BY_REVIEWS[1];
if (
  MOST_REVIEWED?.asin !== "B07XGKZ2RC" ||
  SECOND_MOST_REVIEWED?.asin !== "B08KXKVT4K"
) {
  throw new Error(
    "Small Bathroom post: the two largest review samples are no longer the plunger set and the drawer organizer set",
  );
}

/** No card carries a low stock count: the checks line says so plainly. */
const LOW_STOCK = CARDS.filter((item) =>
  /(\d+) left/.test(item.stock_note ?? ""),
);
if (LOW_STOCK.length !== 0) {
  throw new Error(
    `Small Bathroom post: ${LOW_STOCK.length} card(s) now carry a low stock count`,
  );
}
if (CARDS.some((item) => (item.stock_note ?? "") !== "In Stock")) {
  throw new Error(
    "Small Bathroom post: a card's stock note is no longer In Stock",
  );
}

const RACK = card("B0CYZW6NZJ");
const UNDERSINK = card("B0C7H999YC");
const DRAWER_SET = card("B08KXKVT4K");
const DRAWER_INSERT = card("B00AN8CTX0");
const CADDY = card("B0CRZ513SX");
const HOOKS = card("B0759STY3V");
const BASKET = card("B0DQJGJXGL");
const PLUNGER = card("B07XGKZ2RC");

/** The purchase order the last section walks, summed off the cards. */
const STORAGE_FIRST = sumUsd([RACK.asin, UNDERSINK.asin]);
const DRAWERS_TOTAL = sumUsd([DRAWER_SET.asin, DRAWER_INSERT.asin]);
const TO_DRAWERS = (Math.round(STORAGE_FIRST * 100) +
  Math.round(DRAWERS_TOTAL * 100)) / 100;
const ADHESIVE_TOTAL = sumUsd([CADDY.asin, HOOKS.asin]);
const LAST_TOTAL = sumUsd([BASKET.asin, PLUNGER.asin]);
const ORDER_ROWS = [STORAGE_FIRST, DRAWERS_TOTAL, ADHESIVE_TOTAL, LAST_TOTAL];
const ORDER_TOTAL =
  ORDER_ROWS.reduce((sum, value) => sum + Math.round(value * 100), 0) / 100;
if (ORDER_TOTAL !== TOTAL_USD) {
  throw new Error(
    `Small Bathroom post: the purchase order adds up to ${usd(ORDER_TOTAL)}, not the page total ${usd(TOTAL_USD)}`,
  );
}

const BLOG_TITLE = "Eight Pieces, No Holes in the Wall, $198.92";
if (
  !BLOG_TITLE.startsWith(`${COUNT_WORD_CAP} Pieces,`) ||
  !BLOG_TITLE.includes(usd(TOTAL_USD))
) {
  throw new Error(
    `Small Bathroom post: the headline no longer matches the page's count and total (${COUNT_WORD_CAP}, ${usd(TOTAL_USD)})`,
  );
}
const BLOG_DESCRIPTION = `${COUNT_WORD_CAP} no-drill pieces for a small or rented bathroom, read live on ${VERIFIED_LABEL}: ${usd(TOTAL_USD)} together, from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)}, all rated ${RATING_MIN.toFixed(1)} or better.`;
const DEK = `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, every figure read live on Amazon on ${VERIFIED_LABEL}. Nothing drilled, nothing screwed in, and nothing to undo when you move. A small bathroom asks for storage that does not take up floor you do not have, and a rented one asks for storage that leaves the walls as they were.`;

const OPENING = [
  "A small bathroom is not really short of space. It is short of surfaces. There is one drawer under the vanity and it is full of the things that used to be on the counter. There is a cabinet under the sink with a pipe in the middle of it, and a strip of floor beside the toilet where nothing has a home. Everything else is a wall you are not allowed to drill into, because it is not your wall.",
  "So this page solves the problem where the space actually is. It stands a rack over the toilet on its own feet. It puts two sliding trays under the sink so the tall bottles stop being stacked sideways. It turns one vanity drawer into six compartments you can see into, and the cabinet into a set of bins in four sizes. It hangs the shower shelves and the hooks on adhesive instead of screws, so the whole bathroom goes back to how you found it the day you leave.",
  `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)}, and not one hole in the wall.`,
];

const CAVEAT_HEADING =
  "What no drilling actually means here, and the one caveat";
const CAVEAT_PARAGRAPHS = [
  "I am going to be exact about the promise, because a promise with a quiet exception in it is not a promise.",
  `${cap(OTHER_COUNT_WORD)} of the ${COUNT_WORD} touch nothing but the floor, the inside of a cabinet or a drawer, or a smooth wall with adhesive on it. The ${LAST_ORDINAL} is the rack that stands over the toilet: it carries itself on non-slip feet, and it is sold with wall fixing nails in the box that the listing calls out as an anti-tip step. You do not have to use them for it to stand. But they are in the box, and if you want the rack fixed to the wall for stability, that is a drill. The card says so, and I am saying so here, because a no-drill page cannot carry a piece that needs drilling and call it no-drill. What it can carry is a freestanding rack whose wall nails are optional, stated out loud.`,
  "The other thing I will not pretend about is the adhesive. The hooks need a smooth hard surface, which is the condition the card names, and the shower caddy goes on transparent adhesive in the same way. If your bathroom wall is textured or uneven, the two adhesive pieces are not for you, and I would rather you knew that before you ordered than after.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  `Every one of the ${COUNT_WORD} was read on its live listing on ${VERIFIED_LABEL}: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box, and the page ships at ${COUNT_WORD} with nothing padded to get there. The pieces run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)} and come to ${usd(TOTAL_USD)} together. Ratings run from ${RATING_MIN} to ${RATING_MAX}. Review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)}. Nothing is rounded up, and every card on the page carries the number that was on the listing that day with the date beside it.`,
  "Three things are worth naming plainly rather than letting you find them.",
  `The page ships at ${COUNT_WORD}, not ${countWord(MANIFEST_ITEMS.length)}. Her saved list has ${countWord(MANIFEST.list_item_count)} items, and one of them, a set of dried eucalyptus stems, came back at ${DROPPED_ITEM.star_rating} stars from ${count(DROPPED_ITEM.review_count)} ratings. That is under the bar this site builds to, and it was decor rather than storage anyway, so it is not on the page. The ${LAST_ORDINAL} card is the plunger and bowl brush set, which was read live on ${VERIFIED_LABEL} and added to the page to bring it to ${COUNT_WORD}. It is the only piece here that is not on the saved storefront list.`,
  `The thinnest sample on the page is the woven rope basket at ${count(THINNEST.review_count)} ratings. That is a small number next to the others, and I am keeping it in the room because at ${THINNEST.star_rating} stars it is the piece that gives the rolled towels a place beside the tub, and it is on her list. It is also, as the listing itself says, sold as a living room blanket basket. The piece is a 16 inch cotton rope basket with reinforced handles and the listing names towels among what it holds, so it reads as a towel basket in a bathroom. You should just know which number you are standing on.`,
  `The lowest rating on the page is ${RATING_MIN}, and it sits on ${countWord(LOW_RATED.length)} pieces: the over-the-toilet rack from ${count(RACK.review_count ?? 0)} ratings, the adhesive towel hooks from ${count(HOOKS.review_count ?? 0)}, and the plunger and bowl brush set from ${count(PLUNGER.review_count ?? 0)}. That is the bar this site builds to, and all ${countWord(LOW_RATED.length)} clear it. Nothing on this page is below ${RATING_MIN}. The largest review sample on the page is the plunger and brush set at ${count(MOST_REVIEWED.review_count)}, and the second largest is the 25 piece drawer organizer set at ${count(SECOND_MOST_REVIEWED.review_count)}. When a plunger and a drawer organizer have been bought and rated tens of thousands of times, the risk is not the product. It is whether it fits your drawer and your floor.`,
  `All ${COUNT_WORD} read In Stock with nothing low. There are no stock counts to write into this post, and nothing here is a reason to hurry you.`,
];

/** The page's own card lines, keyed by ASIN, used verbatim on the page and here. */
const CARD_LINES = Object.fromEntries(
  (
    pageCopy as unknown as {
      items: { asin: string; editorial_line: string }[];
    }
  ).items.map((item) => [item.asin, item.editorial_line]),
);

/** The draft's own paragraph on each piece, keyed by ASIN, in the draft's words. */
const FIND_NOTES: Record<string, string> = {
  B0CYZW6NZJ:
    "It stands on its own non-slip feet, and the wall nails in the box are there only if you want it fixed. Four tiers that straddle the tank, with three open shelves, one basket, three removable hooks and a toilet paper holder, rated at 30 lbs per shelf. It is the most expensive piece on the page and the one that takes the pressure off the floor, because the space above the toilet is the largest surface in a small bathroom that nobody is using. Measure the width of your toilet and the height of the tank before you order, because a rack that straddles the tank has to clear the tank lid and still fit between the wall and the door swing. Vintage brown, and the one piece here whose box includes wall fixing nails as an optional anti-tip step.",
  B0C7H999YC:
    "Two sliding tiers under the sink, with 10.3 inches of clearance so the tall bottles still fit. Two units in the pack, each with a pull-out sliding bottom drawer on steel tubes and ABS baskets, waterproof, and the listing says tool free installation, so nothing is fixed to a cabinet or a wall. Ten and three tenths inches of clearance is the number that matters, because the reason under-sink storage usually fails is a bottle that is taller than the gap under the pipe. Measure the pipe, then measure the tallest bottle you buy in the big size.",
  B08KXKVT4K:
    "Twenty five bins in four sizes for the vanity drawer, with 100 non-slip pads in the box. The bins run from 9 x 6 x 2 inches down to 3 x 3 x 2, so the tall and short pieces of a vanity drawer get the box they need instead of one big jumble. It is the highest rated piece on the page and the second largest review sample, and it is the one that makes a drawer readable in the morning when you are not awake yet.",
  B00AN8CTX0: `One clear insert turns a single vanity drawer into six sorted compartments you can see into. It is a single 11.9 x 11.9 x 1.7 inch clear six section insert, sold as a pack of one, for a vanity or a medicine drawer. The cheapest piece on the page, and the honest way to say it is that this is the ${usd(priceOf("B00AN8CTX0"))} version of the same idea as the set above, for one drawer instead of a whole cabinet. If your vanity has one drawer and a medicine cabinet above the toilet, this is the piece to buy first, and the 25 piece set is the one to buy when the clutter is in more than one place. Measure the drawer inside, because an insert that does not sit flat is worse than none.`,
  B0CRZ513SX:
    "A shower wall is where drilling would hurt most, and this five piece set holds 40 lbs without it. Five rustproof metal pieces on transparent adhesive, rated at 40 lbs, which is the piece that carries the no-drill promise hardest in this room, because a shower wall is the one place a hole would be both ugly and expensive to fix. It is the silver set, the 3 plus 2 layout that makes the five pieces. The adhesive wants a clean, smooth wall, and the shelf will hold the shampoo and the razor and not the whole shelf of bottles in one go, so put the weight on the two larger pieces.",
  B0759STY3V:
    "Fifteen pounds per hook on a smooth hard surface, with no nails and no marks left behind. Four brushed stainless steel adhesive hooks, 15 lbs each, and the listing states no nails, no drilling and no wall damage, which is the promise itself. Four hooks is a towel, a robe, a hand towel by the sink and one left over for the bag that always ends up on the floor. The one condition worth a line on the card is the surface: a smooth hard wall, cleaned and dried before the adhesive goes on. On a textured wall, these are not the hooks for you.",
  B0DQJGJXGL:
    "Soft rope and 16 inches wide, it holds rolled towels beside the tub or a whole linen hamper. Sixteen inches across and 14 inches high in white and brown, with reinforced handles, and the listing itself names towels and a hamper among what it holds. It is the piece that gives the rolled towels a place to live instead of the back of the toilet or the edge of the tub, and it is soft enough to sit beside a tub without looking like a storage bin in a bathroom. The thinnest review sample on the page, and the one piece the listing sells as a living room blanket basket. It reads as a towel basket in a bathroom, and it is on her list.",
  B07XGKZ2RC: `Plunger and brush in one freestanding holder, so the piece you never want to see stays tidy. A plunger and a bowl brush in one holder that stands on the floor beside the toilet, so nothing is fixed to a wall and nothing has to be hidden in a cabinet where it will be in the way. It is the largest review sample on the page by a wide margin, and the least glamorous piece in this post, and it is the one every small bathroom actually needs and almost nobody puts on a list. The ${LAST_ORDINAL} card, read live on ${VERIFIED_LABEL}, and the one piece here that is not on her saved storefront list.`,
};

/* Every card line is the page's own, used verbatim: the build fails if a note
   stops echoing page-copy.json. */
for (const item of CARDS) {
  const line = CARD_LINES[item.asin];
  const note = FIND_NOTES[item.asin];
  if (!line) {
    throw new Error(`Small Bathroom post: no card line for ASIN ${item.asin}`);
  }
  if (!note) {
    throw new Error(`Small Bathroom post: no note for ASIN ${item.asin}`);
  }
  if (!note.includes(line)) {
    throw new Error(
      `Small Bathroom post: the note for ASIN ${item.asin} no longer carries its card line`,
    );
  }
}

const UNDER_SINK_ASINS = ["B0C7H999YC", "B08KXKVT4K", "B00AN8CTX0"];

/** The sections the draft walks, each with its pieces in the draft's order. */
const PIECE_SECTIONS: {
  heading: string;
  intro?: string;
  asins: string[];
}[] = [
  {
    heading: "Over the toilet, and the one caveat",
    asins: ["B0CYZW6NZJ"],
  },
  {
    heading: "Under the sink and inside the drawers",
    intro: `${cap(countWord(UNDER_SINK_ASINS.length))} pieces that never leave the cabinet, and the two cheapest things on the page are in this group.`,
    asins: UNDER_SINK_ASINS,
  },
  {
    heading: "The wall, with adhesive instead of screws",
    asins: ["B0CRZ513SX", "B0759STY3V"],
  },
  {
    heading: "The basket, and the thing nobody photographs",
    asins: ["B0DQJGJXGL", "B07XGKZ2RC"],
  },
];

const FIRST_HEADING = "What I would buy first";
const FIRST_PARAGRAPHS = [
  `Do not buy ${COUNT_WORD} pieces at once. In a small bathroom, the order is storage first, then the small things.`,
  `Start with the two pieces that give you storage you do not have today: the over-the-toilet rack and the under-sink trays, ${usd(priceOf("B0CYZW6NZJ"))} and ${usd(priceOf("B0C7H999YC"))}, ${usd(STORAGE_FIRST)} together. Those two are the difference between a bathroom with things on the floor and a bathroom with things in it. Then the two drawer organizers, ${usd(priceOf("B08KXKVT4K"))} and ${usd(priceOf("B00AN8CTX0"))}, ${usd(DRAWERS_TOTAL)} together, which brings you to ${usd(TO_DRAWERS)} and makes the vanity drawer readable.`,
  `The adhesive pieces come next, the shower caddy and the hooks, ${usd(priceOf("B0CRZ513SX"))} and ${usd(priceOf("B0759STY3V"))}, ${usd(ADHESIVE_TOTAL)} together, and they are the ones that clear the shower floor and the back of the door. The basket and the plunger and brush set are the last ${usd(LAST_TOTAL)}, and they are the pieces that make the room feel finished rather than merely organized, so buy them once the rest is in place.`,
  "And measure before you buy anything that spans something. The rack spans the toilet, the under-sink trays need the clearance under the pipe, the drawer inserts need the inside of the drawer, and the adhesive pieces need a smooth hard wall. I would rather you spent ten minutes with a tape measure than a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const WHERE_TAIL = `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, read on ${VERIFIED_LABEL}.`;
const CLOSING = `Prices and ratings above were read on Amazon on ${VERIFIED_LABEL} and can change. The pieces on the page will be re-read before the next season turns.`;

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: BLOG_TITLE },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  name: BLOG_TITLE,
  headline: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  datePublished: DATE_PUBLISHED,
  dateModified: DATE_PUBLISHED,
  inLanguage: "en-US",
  image: `${SITE_URL}${HERO_JPG}`,
  author: {
    "@type": "Person",
    name: AUTHOR_NAME,
  },
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  },
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": `${SITE_URL}${BLOG_PATH}`,
  },
};

export const Route = createFileRoute("/blog/small-bathroom-ideas")({
  head: () => {
    const seo = generateStaticMetadata(BLOG_TITLE, BLOG_DESCRIPTION, BLOG_PATH, {
      image: HERO_JPG,
      imageWidth: HERO_WIDTH,
      imageHeight: HERO_HEIGHT,
      ogType: "article",
      publishedTime: DATE_PUBLISHED,
      author: AUTHOR_NAME,
    });
    return { meta: seo.meta, links: seo.links };
  },
  component: SmallBathroomPost,
});

/** Rating stars - same markup and styling as the other companion posts. */
function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      <span className="text-xs font-medium text-warm-dark">{rating}</span>
      <div className="flex" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg
            key={i}
            xmlns="http://www.w3.org/2000/svg"
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill={i < Math.round(rating) ? "#C9B99A" : "none"}
            stroke="#C9B99A"
            strokeWidth={1.5}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </div>
      <span className="sr-only">{rating} out of 5 stars</span>
    </div>
  );
}

/** A paragraph block, the same rhythm the other companion posts use. */
function Prose({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line) => (
        <p
          key={line.slice(0, 40)}
          className="mt-5 text-lg leading-relaxed text-warm-gray"
        >
          {line}
        </p>
      ))}
    </>
  );
}

/** One piece: the manifest's facts, the draft's note, and its own product page. */
function FindCard({ find, index }: { find: ManifestItem; index: number }) {
  const productHref = listProductPath(LIST_PAGE.smallBathroom, find.asin);
  if (!productHref) {
    throw new Error(
      `Small Bathroom post: ASIN ${find.asin} has no product page on /small-bathroom-organization`,
    );
  }
  const note = FIND_NOTES[find.asin];
  if (!note) {
    throw new Error(`Small Bathroom post: no note for ASIN ${find.asin}`);
  }
  return (
    <div
      id={`find-${find.asin}`}
      className="rounded-2xl border border-beige/20 bg-white p-5 shadow-sm ring-1 ring-beige/10 sm:p-6"
    >
      <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark">
        {`${index}. ${find.title}`}
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {find.star_rating !== null && (
          <>
            <RatingStars rating={find.star_rating} />
            <span className="text-sm text-warm-gray">
              {find.review_count === null
                ? "Review count not shown on the listing"
                : `${find.review_count.toLocaleString("en-US")} ratings`}
            </span>
          </>
        )}
        <span className="text-sm font-semibold text-terracotta">
          {find.price}
        </span>
      </div>
      <p className="mt-1 text-xs text-taupe">
        {`Verified ${verifiedDayLabel(find.verified)}`}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base">
        {note}
      </p>
      <a
        href={productHref}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
      >
        View this piece
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={13}
          height={13}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </a>
    </div>
  );
}

function SmallBathroomPost() {
  const linkClass =
    "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-5xl">
              {BLOG_TITLE}
            </h1>
            <p className="mt-5 text-xs font-medium uppercase tracking-wide text-taupe">
              <time dateTime={DATE_PUBLISHED}>{DATE_PUBLISHED_LABEL}</time>
              <span className="mx-2 text-beige" aria-hidden="true">
                /
              </span>
              <span>By {AUTHOR_NAME}</span>
            </p>
            <picture>
              <source srcSet={HERO_WEBP} type="image/webp" />
              <img
                src={HERO_JPG}
                alt={HERO_ALT}
                width={HERO_WIDTH}
                height={HERO_HEIGHT}
                loading="eager"
                decoding="async"
                className="mt-8 w-full rounded-2xl object-cover"
              />
            </picture>
            <p className="mt-7 text-lg leading-relaxed text-warm-gray">
              {DEK}
            </p>
            <Prose lines={OPENING} />
          </header>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {CAVEAT_HEADING}
            </h2>
            <Prose lines={CAVEAT_PARAGRAPHS} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {CHECKS_HEADING}
            </h2>
            <Prose lines={CHECKS_PARAGRAPHS} />
          </section>

          {/* January Reset checklist signup, at the break after the body's own
              prose and before the disclosure and the shoppable cards
              (owner decision 133, 2026-12-20). */}
          <div className="mt-12">
            <ChecklistSignup />
          </div>

          {/* The post's single Amazon disclosure, before the first shoppable
              link on the page. The cards carry no second one. */}
          <div className="mt-10 border-t border-beige/30 pt-5">
            <AmazonDisclosure
              variant="inline"
              dates={CARDS.map((find) => find.verified)}
            />
          </div>

          {PIECE_SECTIONS.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              {section.intro ? <Prose lines={[section.intro]} /> : null}
              <div className="mt-6 space-y-8">
                {section.asins.map((asin) => {
                  const find = BY_ASIN.get(asin);
                  if (!find) {
                    throw new Error(
                      `Small Bathroom post: ASIN ${asin} is not a live card on /small-bathroom-organization`,
                    );
                  }
                  const index =
                    CARDS.findIndex((item) => item.asin === asin) + 1;
                  return <FindCard key={asin} find={find} index={index} />;
                })}
              </div>
            </section>
          ))}

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {FIRST_HEADING}
            </h2>
            <Prose lines={FIRST_PARAGRAPHS} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {WHERE_HEADING}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              Every rating, review count and price above is on the page, with
              the date each was read:{" "}
              <a href={GUIDE_PATH} className={`font-semibold ${linkClass}`}>
                {GUIDE_LABEL}
              </a>
              . {WHERE_TAIL}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              The whole list is also saved on her storefront, so you can keep
              it and come back to it:{" "}
              <a
                href={LIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`font-semibold ${linkClass}`}
              >
                {GUIDE_LABEL}
              </a>
              .
            </p>
          </section>

          <p className="mt-12 border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe">
            {CLOSING}
          </p>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
          />
        </div>
      </article>
      <EmailSignup />
    </main>
  );
}
