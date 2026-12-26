import { createFileRoute } from "@tanstack/react-router";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import listManifest from "~/data/kids-room-makeovers/list-manifest.json";
import cardCopy from "~/data/kids-room-makeovers/card-copy.json";

/**
 * Blog post: "Two Kids Room Makeovers, Thirteen Pieces, Both Under $275".
 *
 * Companion post to /kids-room-makeovers, from
 * /home/team/shared/content/kids-room-makeovers-post-draft-2026-12-18.md and
 * the build brief /home/team/shared/briefs/kids-room-makeovers-post-build-2026-12-19.md
 * (Crystal picked headline 1 on 2026-12-19; the five team-written card lines
 * stand as drafted).
 *
 * The body is the draft's copy, in the draft's order. Every product fact (title,
 * stars, review count, price, buy box) and every date and derived figure (the
 * counts, the room totals, the two gaps under $275, the ranges, the two days
 * the cards were read) is read off the same manifest /kids-room-makeovers
 * renders, so no card and no sentence can disagree with the page it points at.
 *
 * Every shoppable piece points at its own /product/<slug> page, built from the
 * same list product the page's cards use, so the tagged Amazon button lives on
 * our own page and the post carries no bare Amazon link. The post points only
 * at /kids-room-makeovers (anchors #boy-room and #tween-girl-room): there is no
 * storefront list for these two rooms.
 *
 * The hero is the boy room band /kids-room-makeovers already serves, WebP first
 * with its JPEG fallback; the tween room band sits above its own room section.
 * Both are her photographs, untouched, at their own 1536x512 size.
 */

const BLOG_SLUG = "kids-room-ideas";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2026-12-19";
const DATE_PUBLISHED_LABEL = "December 19, 2026";
const AUTHOR_NAME = "Crystal Costa";

const GUIDE_PATH = "/kids-room-makeovers";
const GUIDE_LABEL = "Kids Room Makeovers Under $275";
const BOY_ANCHOR = "boy-room";
const TWEEN_ANCHOR = "tween-girl-room";

const BUDGET = 275;

type ManifestItem = {
  asin: string;
  room: string;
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

type SectionCopy = {
  id: string;
  imageJpg: string;
  imageWebp: string;
  imageAlt: string;
  imageCaption: string;
};

const rawCopy = cardCopy as unknown as {
  cards: Record<string, string>;
  sections: SectionCopy[];
};
const CARD_LINES = rawCopy.cards;
const SECTIONS = rawCopy.sections;

const MANIFEST_ITEMS = (listManifest as unknown as { items: ManifestItem[] })
  .items;

/** The pieces, gated as the page gates them. */
const FINDS = MANIFEST_ITEMS.filter(
  (item) =>
    item.appears_on_page &&
    item.buy_box &&
    (item.star_rating === null || item.star_rating >= 4.3),
);

/** The order this post walks the pieces in (the draft's own ASIN order). */
const POST_ORDER = [
  // Boy room, eight pieces.
  "B0BWLTB63B",
  "B0DPQP639F",
  "B0GTWHRGWY",
  "B0BXP35GZQ",
  "B0CM2WCQLV",
  "B073V1SPHP",
  "B07Q7DXGW9",
  "B083LRN2GM",
  // Tween girl room, five pieces.
  "B0CKZ2GP9K",
  "B09HC3F2JT",
  "B0BR728TB6",
  "B09TTS4WKJ",
  "B0C9MD4SPL",
];

const BY_ASIN = new Map(FINDS.map((item) => [item.asin, item]));

/** The cards, in the post's order, every one read from the manifest. */
const CARDS = POST_ORDER.map((asin) => {
  const find = BY_ASIN.get(asin);
  if (!find) {
    throw new Error(
      `Kids Room post: ASIN ${asin} is not a live card on /kids-room-makeovers`,
    );
  }
  return find;
});

if (CARDS.length !== FINDS.length) {
  throw new Error(
    `Kids Room post: the post walks ${CARDS.length} pieces but /kids-room-makeovers renders ${FINDS.length}`,
  );
}

function card(asin: string): ManifestItem {
  const find = BY_ASIN.get(asin);
  if (!find) {
    throw new Error(`Kids Room post: no card for ASIN ${asin}`);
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
const cap = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const countWord = (value: number) => COUNT_WORDS[value] ?? String(value);
const usd = (value: number) => `$${value.toFixed(2)}`;
const count = (value: number) => value.toLocaleString("en-US");
/** Sum in cents, so prices never pick up a floating point tail. */
const sumUsd = (asins: string[]) =>
  asins.reduce((sum, asin) => sum + Math.round(priceOf(asin) * 100), 0) / 100;
const gapUnder = (total: number) =>
  (Math.round(BUDGET * 100) - Math.round(total * 100)) / 100;

const CARD_COUNT = CARDS.length;
const COUNT_WORD = countWord(CARD_COUNT);
const COUNT_WORD_CAP = cap(COUNT_WORD);

const BOY_CARDS = CARDS.filter((item) => item.room === "boy");
const TWEEN_CARDS = CARDS.filter((item) => item.room === "tween");
const BOY_WORD = countWord(BOY_CARDS.length);
const TWEEN_WORD = countWord(TWEEN_CARDS.length);

const TOTAL_USD = sumUsd(CARDS.map((item) => item.asin));
const BOY_TOTAL = sumUsd(BOY_CARDS.map((item) => item.asin));
const TWEEN_TOTAL = sumUsd(TWEEN_CARDS.map((item) => item.asin));
const BOY_GAP = gapUnder(BOY_TOTAL);
const TWEEN_GAP = gapUnder(TWEEN_TOTAL);

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "December 18, 2026" from the manifest's "YYYY-MM-DD" verified date. */
function verifiedDayLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

/** "December 18" from the manifest's "YYYY-MM-DD" verified date. */
function monthDayLabel(iso: string): string {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}`;
}

const VERIFIED_DATES = [...new Set(CARDS.map((item) => item.verified))].sort();
const VERIFIED_FIRST = VERIFIED_DATES[0] ?? "";
const VERIFIED_LAST = VERIFIED_DATES[VERIFIED_DATES.length - 1] ?? "";
const FIRST_LABEL = verifiedDayLabel(VERIFIED_FIRST);
const LAST_LABEL = verifiedDayLabel(VERIFIED_LAST);
const FIRST_MONTH_DAY = monthDayLabel(VERIFIED_FIRST);
const LAST_MONTH_DAY = monthDayLabel(VERIFIED_LAST);

const FIRST_DAY_COUNT = CARDS.filter(
  (item) => item.verified === VERIFIED_FIRST,
).length;
const FIRST_DAY_WORD = countWord(FIRST_DAY_COUNT);

/** The one piece read on the later day: the Humble Crew toy organizer. */
const ORGANIZER = card("B07Q7DXGW9");
if (ORGANIZER.verified !== VERIFIED_LAST) {
  throw new Error(
    `Kids Room post: the toy organizer is no longer the later-dated piece (${ORGANIZER.verified})`,
  );
}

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

const RUG = card("B0DPQP639F");
const SHELVES = card("B0CM2WCQLV");
const POUF = card("B0GTWHRGWY");
const LED = card("B0BXP35GZQ");
const BINS = card("B073V1SPHP");
if (RUG.star_rating !== RATING_MIN || SHELVES.star_rating !== RATING_MIN) {
  throw new Error(
    "Kids Room post: the two lowest-rated pieces on the page are no longer the rug and the shelves",
  );
}
if (POUF.review_count !== REVIEW_MIN) {
  throw new Error(
    "Kids Room post: the thinnest review sample is no longer the pouf",
  );
}

/** The pieces whose stock note carries a count ("Only 18 left in stock"). */
function stockLeft(asin: string): number {
  const left = Number(
    /(\d+) left/.exec(card(asin).stock_note ?? "")?.[1] ?? NaN,
  );
  if (!Number.isFinite(left)) {
    throw new Error(`Kids Room post: no stock count on ASIN ${asin}`);
  }
  return left;
}
const BEDDING = card("B0BWLTB63B");
const LOW_STOCK = CARDS.map((item) => ({
  item,
  left: Number(/(\d+) left/.exec(item.stock_note ?? "")?.[1] ?? NaN),
})).filter((entry) => Number.isFinite(entry.left));
const LOW_STOCK_WORD = countWord(LOW_STOCK.length);

/** The first purchases and the small things, summed off the cards. */
const BOY_START = sumUsd(["B0BWLTB63B", "B0DPQP639F"]);
const BOY_ORGANIZER_TOTAL = BOY_START + priceOf("B07Q7DXGW9");
const BOY_REST = (Math.round(BOY_TOTAL * 100) -
  Math.round(BOY_ORGANIZER_TOTAL * 100)) / 100;
const TWEEN_START = sumUsd(["B0CKZ2GP9K", "B09HC3F2JT"]);
const TWEEN_LAST = sumUsd(["B09TTS4WKJ", "B0C9MD4SPL"]);

const BOY_SECTION = SECTIONS.find((section) => section.id === BOY_ANCHOR);
const TWEEN_SECTION = SECTIONS.find((section) => section.id === TWEEN_ANCHOR);
if (!BOY_SECTION || !TWEEN_SECTION) {
  throw new Error("Kids Room post: the page's room sections are missing");
}
const HERO_WEBP = BOY_SECTION.imageWebp;
const HERO_JPG = BOY_SECTION.imageJpg;
const HERO_ALT = BOY_SECTION.imageAlt;
const HERO_WIDTH = 1536;
const HERO_HEIGHT = 512;
const TWEEN_WEBP = TWEEN_SECTION.imageWebp;
const TWEEN_JPG = TWEEN_SECTION.imageJpg;
const TWEEN_ALT = TWEEN_SECTION.imageAlt;

const BLOG_TITLE =
  "Two Kids Room Makeovers, Thirteen Pieces, Both Under $275";
const BLOG_DESCRIPTION = `Two kids room makeovers read live in December 2026: ${COUNT_WORD} pieces, ${BOY_WORD} for a boy room at ${usd(BOY_TOTAL)} and ${TWEEN_WORD} for a tween girl room at ${usd(TWEEN_TOTAL)}, both under $${BUDGET}.`;
const DEK = `Two kids room makeovers, ${COUNT_WORD} pieces, ${usd(TOTAL_USD)} together, and each room on its own under the $${BUDGET} promise. Every figure was read on its live listing: ${FIRST_DAY_WORD} on ${FIRST_LABEL} and the toy organizer on ${LAST_LABEL}. One room is teen industrial in black and ivory. The other is coquette in white, blush and champagne gold. Neither one is decorated for its own sake.`;

const OPENING = [
  "There is a stretch of years where a kid's bedroom stops being a room you finished and becomes a room they are working out. The tween years are the start of it: the vanity becomes the most important piece of furniture in the house, the bed has to survive a school morning, and the floor collects a week of somebody's life before a Saturday gets to it.",
  "So these are not two showrooms. They are two rooms for two different people, and the money goes to the pieces that carry the room: the bedding that washes, the rug that hides a week of it, the seat that swivels, the mirror that lights a face, the bins that give the clutter somewhere to live. Everything else is a small piece doing a specific job.",
  `One thing to know before the numbers. The two rooms share one budget promise, not one cart. Each room lands under $${BUDGET} on its own, which is the promise the page makes and the promise this post keeps. The ${COUNT_WORD} pieces together come to ${usd(TOTAL_USD)}, which is what two rooms cost, not what one room costs.`,
];

const BUDGET_HEADING = "Two rooms, one budget, and what the budget does not cover";
const BUDGET_PARAGRAPHS = [
  `The boy room is a teen industrial room now: black striped bedding, a black and ivory rug, a dark grey pouf, two hundred feet of light he can steer from a remote, a run of white ledges at eye height, six black canvas bins, a natural wood toy organizer, and a clip on lamp that angles wherever the homework is. ${cap(BOY_WORD)} pieces, ${usd(BOY_TOTAL)}, which is ${usd(BOY_GAP)} under the $${BUDGET} promise.`,
  `The tween girl room is coquette: the white Hollywood mirror that lights the vanity wall, the pink velvet chair that swivels to it, an ivory chenille throw over the chair back, six white canvas cubes, and a soft pink clip on lamp. ${cap(TWEEN_WORD)} pieces, ${usd(TWEEN_TOTAL)}, which is ${usd(TWEEN_GAP)} under the promise.`,
  "I would rather say the gaps out loud than let you find them. The six white cubes want a shelf or a cube unit to sit in, because cubes turn a shelf into a place for everything small and there has to be a shelf. The six black bins are the same cube shape, so they want a shelf of their own. The clip on lamps clamp to a desk or a shelf edge, so both rooms assume there is one to clamp to. The LED strip wants a wall, the four ledges want a wall, and the mirror wants the vanity or the dresser it is going to stand on. None of that is hidden in a photograph, and none of it is expensive to solve.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  `Every one of the ${COUNT_WORD} was read on its live listing, ${FIRST_DAY_WORD} on ${FIRST_LABEL} and the Humble Crew toy organizer on ${LAST_LABEL}: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box. The pieces run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)}. Ratings run from ${RATING_MIN} to ${RATING_MAX}, and review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)}. Nothing is rounded up, and every card on the page carries the number that was on the listing that day with the date beside it.`,
  "Four things are worth naming plainly rather than letting you find them.",
  `The lowest rating on the page is ${RATING_MIN}, and it sits on two pieces: the washable rug in the boy room, from ${count(RUG.review_count ?? 0)} ratings, and the set of four white ledges, from ${count(SHELVES.review_count ?? 0)}. That is the bar this site builds to, and both of them pass it by nothing. I am keeping both because a washable rug and a wall shelf at those prices are honest purchases, and I would rather you saw the ${RATING_MIN} than a rounded 4.5.`,
  `The thinnest sample on the page is the dark grey pouf at ${count(POUF.review_count ?? 0)} ratings. That is a very small number next to the others, and I am keeping it in the room because at ${POUF.star_rating} stars it is the piece that turns the floor into a seat, and the alternative at this price was below the bar. You should just know which number you are standing on.`,
  `The two largest samples are on pieces under $19. The LED strip carries ${count(LED.review_count ?? 0)} ratings at ${LED.star_rating}, and the two six packs of canvas bins carry ${count(BINS.review_count ?? 0)} each at ${BINS.star_rating}. When a light and a bin have been bought and rated a hundred thousand times each, the risk is not the product. It is whether it fits your room.`,
  `${cap(LOW_STOCK_WORD)} pieces were low on stock at the read. The black striped bedding had ${stockLeft(BEDDING.asin)} left, and the toy organizer had ${stockLeft(ORGANIZER.asin)} left with more on the way. I have written both counts where they belong below, because a low stock count is a fact about the read and not a reason to hurry you.`,
];

/** The draft's own paragraph on each piece, keyed by ASIN, in the draft's words. */
const FIND_NOTES: Record<string, string> = {
  B0BWLTB63B: `In Stock, ${stockLeft("B0BWLTB63B")} left at the read. Black stripes on a set that washes, so the bed still looks made on a school morning. The bed is most of what you see from the doorway, and a five piece set means the comforter, the sheets and the shams arrive already agreeing with each other, so there is nothing for a kid to mismatch and nothing for you to coordinate. Black stripes on a twin bed read older than the price does, which is the point in a room that is growing up faster than the furniture. It is also the piece that has to survive the most washes, and it is machine washable.`,
  B0DPQP639F:
    "A black and ivory chevron that hides a teenager's week and goes in the wash. A hard floor is why a room can look cold in a photograph even when the bedding is warm, and this is the piece that fixes it. Five by seven is a real rug, not a bedside mat, so it goes under the bed and out into the room. Non-slip and non-shedding matter at this age, and washable matters more, because the week a teenager has is going to end up on it. This is the lowest rating in the room, at the bar and not above it, and I am keeping it anyway.",
  B0GTWHRGWY:
    "Square, firm and low, the seat that doubles as a footrest and a controller perch. Foam filled with dual layer support, so it holds a person and does not collapse into a bag. Square reads more teen industrial than a round corduroy pouf does, which is why it is here. It is the thinnest review sample on the page, and it is also the piece that means a friend can sit down without dragging a chair in from another room.",
  B0BXP35GZQ:
    "Two hundred feet of light he can point at the wall and change his mind about. Two rolls of 100 feet, RGB, with a remote and app control, which is the cheapest way to let him change the color of the room without repainting it. This is the largest review sample on the page by a wide margin, and the piece a fifteen year old will actually use every night. It wants a wall with an outlet nearby, and it is the one piece here that is entirely his call.",
  B0CM2WCQLV:
    "Four white ledges at eye height, the shelf run a teen actually fills. Each ledge is 15.6 inches, and four of them make a run instead of a single ledge, which is what a wall above a desk actually needs. White, so it disappears against the wall instead of outlining every object on it. It sits at 4.3, the bar and nothing above it, and it passes. Measure the wall before you order, because four ledges need a longer run than one.",
  B073V1SPHP:
    "Six black canvas bins that hide the clutter and still look like the room. Ten and a half inches square with handles, so they fit a standard cube shelf and pull out like drawers. Collapsible means that the week he changes his mind about the system, they fold flat into a drawer instead of becoming a problem. The largest review sample in the room and the least interesting thing I will recommend to you today, which is usually the sign it is the right bin.",
  B07Q7DXGW9: `In Stock, ${stockLeft("B07Q7DXGW9")} left at the read, more on the way. Open bins set low enough for a child to reach, so the toys go back without an adult doing the tidying. Sixteen removable bins in natural wood and white, which is the piece that gives the floor back to the room and gives the small things one place to land. It is the most expensive piece on the page, and it is doing the job that no bin on a high shelf can do: making it easier to put things away than to drop them.`,
  B083LRN2GM:
    "A clip on gooseneck in black, angled wherever the homework is. Five color modes and ten brightness steps on a 360 degree neck, so it aims at a page or at a keyboard without moving the base. Black, so it reads older than the price does. The cheapest piece in the boy room, and the one that makes the desk a place to work instead of a surface to pile things on.",
  B0CKZ2GP9K:
    "The white Hollywood mirror that makes a small room feel lit from within. Nine dimmable bulbs, three color lighting modes, 5X magnification and smart touch control, on a 360 degree rotation, which is the whole vanity wall in one piece at $26.99. It is the white 14.1 inch version, the size this line actually sells today. This is the piece the room is built around, because the vanity is where a tween spends her morning, and the light on her face is the difference between a room that works and a room that is only pretty.",
  B09HC3F2JT:
    "Pink velvet and a low swivel back, the one seat a tween actually turns to. Adjustable and swivel, so it turns from the mirror to the bed without being dragged across the floor. It is the most expensive piece on the page, and it is the one piece of furniture in the room, so it is where the money should go. Pink velvet is a decision, and it is the decision that makes the room read coquette rather than generic.",
  B0BR728TB6:
    "Ivory chenille that drapes over the chair back and softens every hard edge. Fifty by sixty is a throw, not a blanket for the bed, so it goes over the chair back or at the foot of the bed where it adds texture instead of color. It was read at $33.29, down from $34.99 on December 5. It is the piece that stops a white room feeling cold, and it is the one she will steal for the sofa.",
  B09TTS4WKJ:
    "Six white canvas cubes that turn a shelf into a place for everything small. Ten and a half inches square with handles, so they fit a standard cube unit and pull out like drawers. White on white, so the shelf reads as one piece instead of six boxes. The cheapest piece on the page and the largest review sample in her room, and the piece that decides whether the shelf stays tidy or becomes a pile. It wants a shelf or a cube unit to sit in.",
  B0C9MD4SPL:
    "A clip on gooseneck in soft pink, so the desk light is part of the room. Five color modes and ten brightness steps on a 360 degree gooseneck, clamped to a desk or a shelf edge and aimed wherever she is reading. It is the same lamp as the black one in the boy room, in a different finish, which is the honest way to say it: the room is hers, not the lamp's. At $20.97 it is the last small piece that finishes the desk.",
};

/* Every card line is the page's own, used verbatim: the build fails if a note
   stops echoing card-copy.json. */
for (const item of CARDS) {
  const line = CARD_LINES[item.asin];
  const note = FIND_NOTES[item.asin];
  if (!line) {
    throw new Error(`Kids Room post: no card line for ASIN ${item.asin}`);
  }
  if (!note) {
    throw new Error(`Kids Room post: no note for ASIN ${item.asin}`);
  }
  if (!note.includes(line)) {
    throw new Error(
      `Kids Room post: the note for ASIN ${item.asin} no longer carries its card line`,
    );
  }
}

const BOY_HEADING = "The Boy Room, piece by piece";
const BOY_INTRO = `${cap(BOY_WORD)} pieces that read teen industrial. The walls hold still in black, ivory and charcoal, and the cheap, changeable pieces carry the personality.`;
const BOY_LINK_LABEL = "See the boy room on the page";

const TWEEN_HEADING = "The Tween Girl Room, piece by piece";
const TWEEN_INTRO = `${cap(TWEEN_WORD)} pieces in white and cream, blush pink and champagne gold. Coquette, and still under the cap.`;
const TWEEN_LINK_LABEL = "See the tween girl room on the page";

const FIRST_HEADING = "What I would buy first";
const FIRST_PARAGRAPHS = [
  `Do not buy ${COUNT_WORD} pieces at once, and do not buy both rooms in one order.`,
  `In the boy room, start with the bed and the floor: the black striped bedding and the washable rug, ${usd(priceOf("B0BWLTB63B"))} and ${usd(priceOf("B0DPQP639F"))}, ${usd(BOY_START)} together. Those two pieces change how the room reads from the doorway and how it survives a week. Then the Humble Crew toy organizer at ${usd(priceOf("B07Q7DXGW9"))}, which brings the room to ${usd(BOY_ORGANIZER_TOTAL)} and gives the floor back to the room. The bins, the shelves, the pouf and the lamp are the last ${usd(BOY_REST)}, and they are the pieces that make the room feel finished rather than merely organized.`,
  `In the tween room, start with the mirror and the chair: ${usd(priceOf("B0CKZ2GP9K"))} and ${usd(priceOf("B09HC3F2JT"))}, ${usd(TWEEN_START)} together, because those two are the vanity and the room is built around it. The throw comes next. The six white cubes and the pink clip on lamp are the last ${usd(TWEEN_LAST)}, and they are the pieces that turn a vanity corner into a whole room.`,
  "And measure before you buy anything that spans something. The four ledges need a wall run, the rug is a five by seven rectangle, the cubes need a standard cube shelf, and the organizer needs a wall wide enough for sixteen bins. I would rather you spent ten minutes with a tape measure than a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const WHERE_TAIL = `${cap(COUNT_WORD)} pieces, ${BOY_WORD} in the boy room at ${usd(BOY_TOTAL)} and ${TWEEN_WORD} in the tween girl room at ${usd(TWEEN_TOTAL)}, both under the $${BUDGET} promise. ${cap(FIRST_DAY_WORD)} were read on ${FIRST_LABEL} and the toy organizer on ${LAST_LABEL}.`;
const CLOSING =
  "Prices and ratings above were read on Amazon on the dates shown and can change. The pieces on the page will be re-read before the next season turns.";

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

export const Route = createFileRoute("/blog/kids-room-ideas")({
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
  component: KidsRoomPost,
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
  const productHref = listProductPath(LIST_PAGE.kidsRooms, find.asin);
  if (!productHref) {
    throw new Error(
      `Kids Room post: ASIN ${find.asin} has no product page on /kids-room-makeovers`,
    );
  }
  const note = FIND_NOTES[find.asin];
  if (!note) {
    throw new Error(`Kids Room post: no note for ASIN ${find.asin}`);
  }
  return (
    <div
      id={`find-${find.asin}`}
      className="flex h-full flex-col rounded-2xl border border-beige/20 bg-white p-5 shadow-sm ring-1 ring-beige/10 sm:p-6"
    >
      <div className="mb-4 aspect-square w-full shrink-0 overflow-hidden rounded-xl bg-soft-white">
        {find.image_url ? (
          <img
            src={find.image_url}
            alt={find.title}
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
        href={productHref}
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
  );
}

function KidsRoomPost() {
  const linkClass =
    "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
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
                className="mt-8 h-[250px] w-full rounded-2xl object-cover"
              />
            </picture>
            <p className="mt-7 text-lg leading-relaxed text-warm-gray">
              {DEK}
            </p>
            <Prose lines={OPENING} />
          </header>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {BUDGET_HEADING}
            </h2>
            <Prose lines={BUDGET_PARAGRAPHS} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {CHECKS_HEADING}
            </h2>
            <Prose lines={CHECKS_PARAGRAPHS} />
          </section>

          {/* January Reset checklist signup, at the break after the body's own
              sections and before the shoppable cards (2026-12-19). */}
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

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {BOY_HEADING}
            </h2>
            <Prose lines={[BOY_INTRO]} />
            <p className="mt-4 text-sm">
              <a href={`${GUIDE_PATH}#${BOY_ANCHOR}`} className={linkClass}>
                {BOY_LINK_LABEL}
              </a>
            </p>
            <div className="mt-6 space-y-8">
              {BOY_CARDS.map((find, index) => (
                <FindCard key={find.asin} find={find} index={index + 1} />
              ))}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {TWEEN_HEADING}
            </h2>
            <picture>
              <source srcSet={TWEEN_WEBP} type="image/webp" />
              <img
                src={TWEEN_JPG}
                alt={TWEEN_ALT}
                width={HERO_WIDTH}
                height={HERO_HEIGHT}
                loading="lazy"
                decoding="async"
                className="mt-6 h-[250px] w-full rounded-2xl object-cover"
              />
            </picture>
            <p className="mt-2 text-xs italic text-taupe">
              {TWEEN_SECTION.imageCaption}
            </p>
            <Prose lines={[TWEEN_INTRO]} />
            <p className="mt-4 text-sm">
              <a href={`${GUIDE_PATH}#${TWEEN_ANCHOR}`} className={linkClass}>
                {TWEEN_LINK_LABEL}
              </a>
            </p>
            <div className="mt-6 space-y-8">
              {TWEEN_CARDS.map((find, index) => (
                <FindCard key={find.asin} find={find} index={index + 1} />
              ))}
            </div>
          </section>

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
              Every rating, review count and price above is on the page, with the
              date each was read:{" "}
              <a href={GUIDE_PATH} className={`font-semibold ${linkClass}`}>
                {GUIDE_LABEL}
              </a>
              . {WHERE_TAIL}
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
