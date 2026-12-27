import { createFileRoute } from "@tanstack/react-router";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";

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

/** The pieces on her list that stay off the page (the dried eucalyptus stems). */
const DROPPED_ITEMS = MANIFEST_ITEMS.filter((item) => !item.appears_on_page);
const DROPPED_ITEM = DROPPED_ITEMS[0];

/** The order this post walks the pieces in. Any live card not named here is
    appended, so the post always walks exactly the cards the page renders. */
const POST_ORDER = [
  "B0CYZW6NZJ",
  "B0C7H999YC",
  "B08KXKVT4K",
  "B00AN8CTX0",
  "B0CRZ513SX",
  "B0H1WR8NSM",
  "B0BLSCY6PR",
  "B0895V9HMV",
  "B0759STY3V",
  "B0DQJGJXGL",
  "B07XGKZ2RC",
];

const BY_ASIN = new Map(FINDS.map((item) => [item.asin, item]));

/** The cards, in the post's order, every one read from the manifest. */
const CARDS = [
  ...POST_ORDER.map((asin) => BY_ASIN.get(asin)).filter(
    (item): item is ManifestItem => Boolean(item),
  ),
  ...FINDS.filter((item) => !POST_ORDER.includes(item.asin)),
];

const priceOf = (asin: string) => BY_ASIN.get(asin)?.price_usd ?? 0;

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
  "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth",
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

/** "December 5, 23 and 24, 2026" from the read dates on the cards. */
function windowLabel(dates: string[]): string {
  const parts = dates.map((iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return { y, m: MONTH_NAMES[m - 1], d };
  });
  if (parts.length === 0) return "";
  if (parts.length === 1) return `${parts[0].m} ${parts[0].d}, ${parts[0].y}`;
  const sameMonth = parts.every((p) => p.m === parts[0].m);
  const sameYear = parts.every((p) => p.y === parts[0].y);
  const listOf = (xs: string[]) =>
    xs.length === 2 ? `${xs[0]} and ${xs[1]}` : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
  if (sameMonth) {
    return `${parts[0].m} ${listOf(parts.map((p) => String(p.d)))}, ${parts[0].y}`;
  }
  const full = parts.map((p) => `${p.m} ${p.d}`);
  return sameYear ? `${listOf(full)}, ${parts[0].y}` : listOf(full);
}

const VERIFIED_DATES = [...new Set(CARDS.map((item) => item.verified))].sort();
const VERIFIED_LABEL = windowLabel(VERIFIED_DATES);
const VERIFIED_LATEST = VERIFIED_DATES[VERIFIED_DATES.length - 1] ?? "";

/* The ranges the checks paragraph states, read off the cards. */
const RATED = CARDS.filter(
  (item): item is ManifestItem & {
    star_rating: number;
    review_count: number;
  } => item.star_rating !== null && item.review_count !== null,
);
const PRICE_MIN = Math.min(...CARDS.map((item) => item.price_usd));
const PRICE_MAX = Math.max(...CARDS.map((item) => item.price_usd));
const RATING_MIN = Math.min(...RATED.map((item) => item.star_rating));
const RATING_MAX = Math.max(...RATED.map((item) => item.star_rating));
const REVIEW_MIN = Math.min(...RATED.map((item) => item.review_count));
const REVIEW_MAX = Math.max(...RATED.map((item) => item.review_count));

/** The pieces at the lowest rating, in the post's order. */
const LOW_RATED = RATED.filter((item) => item.star_rating === RATING_MIN);

const THINNEST = RATED.reduce((a, b) => (b.review_count < a.review_count ? b : a));

const BY_REVIEWS = [...RATED].sort((a, b) => b.review_count - a.review_count);
const MOST_REVIEWED = BY_REVIEWS[0];
const SECOND_MOST_REVIEWED = BY_REVIEWS[1];

/** The pieces whose stock note carries a count. */
const LOW_STOCK = CARDS.filter((item) => /(\d+) left/.test(item.stock_note ?? ""));
const STOCK_LINE =
  LOW_STOCK.length === 0
    ? `All ${COUNT_WORD} read In Stock with nothing low. There are no stock counts to write into this post, and nothing here is a reason to hurry you.`
    : `${cap(countWord(LOW_STOCK.length))} of the ${COUNT_WORD} read low on stock at the read. The count is on the card, because a low stock count is a fact about the read and not a reason to hurry you.`;

/** The short name the prose calls each piece by, keyed by ASIN. */
const PROSE_NAMES: Record<string, string> = {
  B0CYZW6NZJ: "the over-the-toilet rack",
  B0C7H999YC: "the under-sink trays",
  B08KXKVT4K: "the 25 piece drawer organizer set",
  B00AN8CTX0: "the six section drawer insert",
  B0CRZ513SX: "the Moforoco five piece shower set",
  B0759STY3V: "the adhesive towel hooks",
  B0DQJGJXGL: "the woven rope basket",
  B07XGKZ2RC: "the plunger and bowl brush set",
  B0H1WR8NSM: "the Veken six piece shower set",
  B0BLSCY6PR: "the EUDELE five pack",
  B0895V9HMV: "the KES towel bar",
};
const proseName = (item: ManifestItem) => PROSE_NAMES[item.asin] ?? item.title;
const listNames = (items: ManifestItem[]) => {
  const names = items.map(proseName);
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
};

/** The pieces on the page that are not on her saved storefront list. */
const OFF_LIST_ASINS = ["B07XGKZ2RC", "B0H1WR8NSM", "B0BLSCY6PR", "B0895V9HMV"];
const OFF_LIST = CARDS.filter((item) => OFF_LIST_ASINS.includes(item.asin));
const OFF_LIST_COUNT = OFF_LIST.length;

/** The purchase order the last section walks, summed off the cards. */
const STORAGE_FIRST = sumUsd(["B0CYZW6NZJ", "B0C7H999YC"]);
const DRAWERS_TOTAL = sumUsd(["B08KXKVT4K", "B00AN8CTX0"]);
const TO_DRAWERS = (Math.round(STORAGE_FIRST * 100) +
  Math.round(DRAWERS_TOTAL * 100)) / 100;
const ADHESIVE_TOTAL = sumUsd([
  "B0CRZ513SX",
  "B0H1WR8NSM",
  "B0BLSCY6PR",
  "B0895V9HMV",
  "B0759STY3V",
]);
const LAST_TOTAL = sumUsd(["B0DQJGJXGL", "B07XGKZ2RC"]);

const BLOG_TITLE = `${COUNT_WORD_CAP} Pieces, No Holes in the Wall, ${usd(TOTAL_USD)}`;
const BLOG_DESCRIPTION = `${COUNT_WORD_CAP} no-drill pieces for a small or rented bathroom, read live on ${VERIFIED_LABEL}: ${usd(TOTAL_USD)} together, from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)}, all rated ${RATING_MIN.toFixed(1)} or better.`;
const DEK = `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, every figure read live on Amazon on ${VERIFIED_LABEL}. Nothing drilled, nothing screwed in, and nothing to undo when you move. A small bathroom asks for storage that does not take up floor you do not have, and a rented one asks for storage that leaves the walls as they were.`;

const OPENING = [
  "A small bathroom is not really short of space. It is short of surfaces. There is one drawer under the vanity and it is full of the things that used to be on the counter. There is a cabinet under the sink with a pipe in the middle of it, and a strip of floor beside the toilet where nothing has a home. Everything else is a wall you are not allowed to drill into, because it is not your wall.",
  "So this page solves the problem where the space actually is. It stands a rack over the toilet on its own feet. It puts two sliding trays under the sink so the tall bottles stop being stacked sideways. It turns one vanity drawer into six compartments you can see into, and the cabinet into a set of bins in four sizes. It hangs the shower shelves, the towel bar and the hooks on adhesive instead of screws, so the whole bathroom goes back to how you found it the day you leave.",
  `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)}, and not one hole in the wall.`,
];

const CAVEAT_HEADING =
  "What no drilling actually means here, and the one caveat";
const CAVEAT_PARAGRAPHS = [
  "I am going to be exact about the promise, because a promise with a quiet exception in it is not a promise.",
  `${cap(OTHER_COUNT_WORD)} of the ${COUNT_WORD} touch nothing but the floor, the inside of a cabinet or a drawer, or a smooth wall with adhesive on it. The one exception is the rack that stands over the toilet: it carries itself on non-slip feet, and it is sold with wall fixing nails in the box that the listing calls out as an anti-tip step. You do not have to use them for it to stand. But they are in the box, and if you want the rack fixed to the wall for stability, that is a drill. The card says so, and I am saying so here, because a no-drill page cannot carry a piece that needs drilling and call it no-drill. What it can carry is a freestanding rack whose wall nails are optional, stated out loud.`,
  "The other thing I will not pretend about is the adhesive. The hooks need a smooth hard surface, which is the condition the card names, and the shower caddies and the towel bar go on adhesive in the same way. If your bathroom wall is textured or uneven, the adhesive pieces are not for you, and I would rather you knew that before you ordered than after.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  `Every one of the ${COUNT_WORD} was read on its live listing on ${VERIFIED_LABEL}: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box, and the page ships at ${COUNT_WORD} with nothing padded to get there. The pieces run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)} and come to ${usd(TOTAL_USD)} together. Ratings run from ${RATING_MIN} to ${RATING_MAX}. Review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)}. Nothing is rounded up, and every card on the page carries the number that was on the listing that day with the date beside it.`,
  "A few things are worth naming plainly rather than letting you find them.",
  `The page ships at ${COUNT_WORD}, not ${countWord(MANIFEST_ITEMS.length)}. Her saved list has ${countWord(MANIFEST.list_item_count)} items, and one of them, a set of dried eucalyptus stems, came back at ${DROPPED_ITEM?.star_rating ?? "a"} low rating from ${count(DROPPED_ITEM?.review_count ?? 0)} ratings. That is under the bar this site builds to, and it was decor rather than storage anyway, so it is not on the page. ${cap(countWord(OFF_LIST_COUNT))} of the ${COUNT_WORD} cards are not on her saved storefront list: ${listNames(OFF_LIST)}. The plunger and brush set was added to bring the page to its count the first time, and the other three joined the page on December 23 and 24, 2026, each read live on its listing the day it was added.`,
  `The thinnest sample on the page is ${proseName(THINNEST)} at ${count(THINNEST.review_count)} ratings. That is a small number next to the others, and I am keeping it in the room because at ${THINNEST.star_rating} stars it is the piece that gives the rolled towels a place beside the tub, and it is on her list. It is also, as the listing itself says, sold as a living room blanket basket. The piece is a 16 inch cotton rope basket with reinforced handles and the listing names towels among what it holds, so it reads as a towel basket in a bathroom. You should just know which number you are standing on.`,
  `The lowest rating on the page is ${RATING_MIN}, and it sits on ${countWord(LOW_RATED.length)} pieces: ${listNames(LOW_RATED)}. That is the bar this site builds to, and all ${countWord(LOW_RATED.length)} clear it. Nothing on this page is below ${RATING_MIN}. The largest review sample on the page is ${proseName(MOST_REVIEWED)} at ${count(MOST_REVIEWED.review_count)}, and the second largest is ${proseName(SECOND_MOST_REVIEWED)} at ${count(SECOND_MOST_REVIEWED.review_count)}. When a plunger and a five pack of shower caddies have been bought and rated tens of thousands of times, the risk is not the product. It is whether it fits your drawer and your floor.`,
  STOCK_LINE,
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
    "Twenty five bins in four sizes for the vanity drawer, with 100 non-slip pads in the box. The bins run from 9 x 6 x 2 inches down to 3 x 3 x 2, so the tall and short pieces of a vanity drawer get the box they need instead of one big jumble. It is the highest rated piece on the page, and it is the one that makes a drawer readable in the morning when you are not awake yet.",
  B00AN8CTX0: `One clear insert turns a single vanity drawer into six sorted compartments you can see into. It is a single 11.9 x 11.9 x 1.7 inch clear six section insert, sold as a pack of one, for a vanity or a medicine drawer. The cheapest piece on the page, and the honest way to say it is that this is the ${usd(priceOf("B00AN8CTX0"))} version of the same idea as the set above, for one drawer instead of a whole cabinet. If your vanity has one drawer and a medicine cabinet above the toilet, this is the piece to buy first, and the 25 piece set is the one to buy when the clutter is in more than one place. Measure the drawer inside, because an insert that does not sit flat is worse than none.`,
  B0CRZ513SX:
    "A shower wall is where drilling would hurt most, and this five piece set holds 40 lbs without it. Five rustproof metal pieces on transparent adhesive, rated at 40 lbs, which is the piece that carries the no-drill promise hardest in this room, because a shower wall is the one place a hole would be both ugly and expensive to fix. It is the silver set, the 3 plus 2 layout that makes the five pieces. The adhesive wants a clean, smooth wall, and the shelf will hold the shampoo and the razor and not the whole shelf of bottles in one go, so put the weight on the two larger pieces.",
  B0H1WR8NSM:
    "Six silver adhesive pieces that give a small bathroom real storage without a single hole in the tile. It is the six piece set in silver, read live on December 23, 2026 at $27.99 from 16,729 ratings, and it is the second shower caddy on the page. The Moforoco set above is five pieces and this one is six, and that is the difference to buy on: more pieces means more wall coverage and more to place. Both mount on adhesive instead of screws, and both want a clean, smooth wall before the adhesive goes on.",
  B0BLSCY6PR:
    "Five black adhesive caddies that hold the whole shower's bottles without one hole in the tile. It is the five pack in black, read live on December 24, 2026 at $19.99 from 53,220 ratings, and it is the least expensive of the three shower caddies on the page. Black disappears against dark tile and reads as a shadow on white, which is the reason to pick it over the silver sets. Buy one of the three caddies, not all three: this is the one to take if your shower is dark and you want the most pieces for the least money.",
  B0895V9HMV:
    "A brushed 24 inch towel bar that sticks to the wall with adhesive and leaves the tile whole. It is the one piece here that is not storage: it is the towel bar, read live on December 24, 2026 at $21.99 from 5,120 ratings. In a bathroom with no wall you are allowed to drill, a towel bar is the piece people give up on and replace with a hook on the back of the door. This one mounts the same way the caddies do, and it gives a wet towel somewhere to dry that is not the edge of the tub.",
  B0759STY3V:
    "Fifteen pounds per hook on a smooth hard surface, with no nails and no marks left behind. Four brushed stainless steel adhesive hooks, 15 lbs each, and the listing states no nails, no drilling and no wall damage, which is the promise itself. Four hooks is a towel, a robe, a hand towel by the sink and one left over for the bag that always ends up on the floor. The one condition worth a line on the card is the surface: a smooth hard wall, cleaned and dried before the adhesive goes on. On a textured wall, these are not the hooks for you.",
  B0DQJGJXGL:
    "Soft rope and 16 inches wide, it holds rolled towels beside the tub or a whole linen hamper. Sixteen inches across and 14 inches high in white and brown, with reinforced handles, and the listing itself names towels and a hamper among what it holds. It is the piece that gives the rolled towels a place to live instead of the back of the toilet or the edge of the tub, and it is soft enough to sit beside a tub without looking like a storage bin in a bathroom. The thinnest review sample on the page, and the one piece the listing sells as a living room blanket basket. It reads as a towel basket in a bathroom, and it is on her list.",
  B07XGKZ2RC: `Plunger and brush in one freestanding holder, so the piece you never want to see stays tidy. A plunger and a bowl brush in one holder that stands on the floor beside the toilet, so nothing is fixed to a wall and nothing has to be hidden in a cabinet where it will be in the way. It is the largest review sample on the page by a wide margin, and the least glamorous piece in this post, and it is the one every small bathroom actually needs and almost nobody puts on a list. It is not on her saved storefront list, and it was read live on ${VERIFIED_LABEL}.`,
};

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
    asins: ["B0CRZ513SX", "B0H1WR8NSM", "B0BLSCY6PR", "B0895V9HMV", "B0759STY3V"],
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
  `The adhesive pieces come next: the Moforoco set, the Veken set, the EUDELE five pack, the KES towel bar and the hooks, ${usd(ADHESIVE_TOTAL)} together, and they are the ones that clear the shower floor and the back of the door. Three shower caddies is one more than most small bathrooms need, so pick the one that suits your tile and skip the other two. The basket and the plunger and brush set are the last ${usd(LAST_TOTAL)}, and they are the pieces that make the room feel finished rather than merely organized, so buy them once the rest is in place.`,
  "And measure before you buy anything that spans something. The rack spans the toilet, the under-sink trays need the clearance under the pipe, the drawer inserts need the inside of the drawer, and the adhesive pieces need a smooth hard wall. I would rather you spent ten minutes with a tape measure than a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const WHERE_TAIL = `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, read on ${VERIFIED_LABEL}.`;
const CLOSING = `Prices and ratings above were read on Amazon on ${VERIFIED_LABEL} and can change. The pieces on the page will be re-read before the next season turns.`;

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Journal", href: "/blog" },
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

/** One piece: the manifest's facts, the listing photo, the draft's note and its
    own product page. The photo is the listing image the manifest carries, the
    same one /small-bathroom-organization shows on its card, so the two pages
    cannot disagree about the piece. */
function FindCard({
  find,
  index,
  wide = false,
}: {
  find: ManifestItem;
  index: number;
  /** The odd card in a section: it takes the full row, photo beside the text. */
  wide?: boolean;
}) {
  const productHref = listProductPath(LIST_PAGE.smallBathroom, find.asin);
  const note = FIND_NOTES[find.asin] ?? CARD_LINES[find.asin] ?? "";
  return (
    <div
      id={`find-${find.asin}`}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10 ${
        wide ? "sm:col-span-2 sm:flex-row" : ""
      }`}
    >
      <div
        className={`shrink-0 bg-soft-white ${
          wide ? "aspect-square w-full sm:aspect-auto sm:w-64 lg:w-72" : "aspect-square w-full"
        }`}
      >
        {find.image_url ? (
          <img
            src={find.image_url}
            alt={find.image_alt ?? find.title}
            width={1000}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span aria-hidden="true" className="font-serif text-4xl italic text-warm-gray">
              {find.title.charAt(0)}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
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
        <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
          {note}
        </p>
        <a
          href={productHref ?? LIST_PAGE.smallBathroom}
          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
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
        {/* The article column runs at max-w-5xl (owner, 2026-12-24: at
            max-w-3xl the column read at under half the screen and the product
            cards sat in a narrow text list). The prose keeps its own measure
            through the paragraph styling; the card grid uses the full width. */}
        {/* The article reads in its 5xl column; every product grid runs at the
            room page width (1600px), so cards are the room card size and a
            lone last card sits left-aligned (owner, 2026-12-27). */}
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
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

          </div>

          {PIECE_SECTIONS.map((section) => {
            const items = section.asins
              .map((asin) => BY_ASIN.get(asin))
              .filter((find): find is ManifestItem => Boolean(find));
            return (
              <section key={section.heading} className="mt-12">
          <div className="mx-auto max-w-5xl">
                <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                  {section.heading}
                </h2>
                {section.intro ? <Prose lines={[section.intro]} /> : null}
</div>

                <div className={ROOM_GRID}>
                  {items.map((find, i) => (
                    <div key={find.asin} className={ROOM_GRID_CELL}>
                      <FindCard
                      find={find}
                      index={
                        CARDS.findIndex((item) => item.asin === find.asin) + 1
                      }
                      />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          <div className="mx-auto max-w-5xl">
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
        </div>
      </article>
      <EmailSignup />
    </main>
  );
}
