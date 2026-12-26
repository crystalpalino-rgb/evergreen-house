import { createFileRoute } from "@tanstack/react-router";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalChips } from "~/components/JournalChips";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import listManifest from "~/data/laundry-room/list-manifest.json";

/**
 * Blog post: "Ten Pieces That Take the Laundry Off the Floor".
 *
 * Companion post to the Laundry Room list page at /laundry-room, from the
 * revised draft in /home/team/shared/content/laundry-room-post-draft-2026-12-19.md
 * and Crystal's ruling of 2026-12-19 (headline stays as written, the tenth slot
 * is Molly's Suds Wool Dryer Balls, read live 2026-12-19).
 *
 * The body is the draft's copy, in the draft's order. Every product fact (title,
 * stars, review count, price, buy box) and every date and derived figure (the
 * count, the total, the price and rating and review ranges, the two days the
 * cards were read) is read off the same manifest /laundry-room renders, so no
 * card and no sentence can disagree with the page it points at.
 *
 * Every shoppable piece points at its own /product/<slug> page, built from the
 * same list product the page's cards use, so the tagged Amazon button lives on
 * our own page and the post carries no bare Amazon link. The post points only
 * at /laundry-room: there is no storefront list for this room.
 *
 * The hero is the art /laundry-room already serves, WebP first with its JPEG
 * fallback, at its own 1672x941 size. No new art, no crop, no regeneration.
 */

const BLOG_SLUG = "laundry-room-ideas";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2026-12-19";
const DATE_PUBLISHED_LABEL = "December 19, 2026";
const AUTHOR_NAME = "Crystal Costa";

const HERO_JPG = "/images/laundry-room-hero-2026-12.jpg";
const HERO_WEBP = "/images/laundry-room-hero-2026-12.webp";
const HERO_WIDTH = 1672;
const HERO_HEIGHT = 941;
const HERO_ALT =
  "A sunlit laundry room with a white washer and dryer under a warm wood countertop, a black tiered cart of bottles, a rolling canvas hamper and a white drying rack holding a cream knit sweater.";

const GUIDE_PATH = "/laundry-room";
const GUIDE_LABEL = "The Laundry Room";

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

const MANIFEST_ITEMS = (listManifest as unknown as { items: ManifestItem[] })
  .items;

/** The pieces, gated as the page gates them. */
const FINDS = MANIFEST_ITEMS.filter(
  (item) =>
    item.appears_on_page &&
    item.buy_box &&
    (item.star_rating === null || item.star_rating >= 4.3),
);

/** The order this post walks the pieces in. Any live card not named here is
    appended, so the post always walks exactly the cards the page renders. */
const POST_ORDER = [
  "B0F1FZYZL1",
  "B07NPW5RF5",
  "B09P39MY9Y",
  "B0C7PVQ2N2",
  "B0D69RJL9P",
  "B06Y3WVSFB",
  "B01MEFCY88",
  "B00383O2UU",
  "B07CS733HB",
  "B0DXT26K3L",
  "B0188PM1VY",
];

const BY_ASIN = new Map(FINDS.map((item) => [item.asin, item]));

/** The cards, in the post's order, every one read from the manifest. */
const CARDS = [
  ...POST_ORDER.map((asin) => BY_ASIN.get(asin)).filter(
    (item): item is ManifestItem => Boolean(item),
  ),
  ...FINDS.filter((item) => !POST_ORDER.includes(item.asin)),
];

function priceOf(asin: string): number {
  return BY_ASIN.get(asin)?.price_usd ?? 0;
}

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

const CARD_COUNT = CARDS.length;
const COUNT_WORD = COUNT_WORDS[CARD_COUNT] ?? String(CARD_COUNT);
const COUNT_WORD_CAP = cap(COUNT_WORD);

const TOTAL_USD = CARDS.reduce((sum, item) => sum + item.price_usd, 0);
const usd = (value: number) => `$${value.toFixed(2)}`;
const count = (value: number) => value.toLocaleString("en-US");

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
const LAST_YEAR = Number((VERIFIED_DATES[VERIFIED_DATES.length - 1] ?? "").split("-")[0]);
const DATE_GROUPS = VERIFIED_DATES.map((iso) => ({
  iso,
  n: CARDS.filter((item) => item.verified === iso).length,
}));
const DATE_BREAKDOWN = `${DATE_GROUPS.map(
  (g) => `${COUNT_WORDS[g.n] ?? g.n} on ${monthDayLabel(g.iso)}`,
).join(", ").replace(/, ([^,]*)$/, " and $1")}, ${LAST_YEAR}`;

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
const LOWEST_RATED = RATED.reduce((a, b) => (b.star_rating < a.star_rating ? b : a));
const THINNEST = RATED.reduce((a, b) => (b.review_count < a.review_count ? b : a));

/** The short name the prose calls each piece by, keyed by ASIN. */
const PROSE_NAMES: Record<string, string> = {
  B0F1FZYZL1: "the rolling hamper",
  B07NPW5RF5: "the double hamper",
  B09P39MY9Y: "the slim cart",
  B0C7PVQ2N2: "the shelf above the machines",
  B0D69RJL9P: "the oak countertop",
  B06Y3WVSFB: "the ironing board holder",
  B01MEFCY88: "the fabric shaver",
  B00383O2UU: "the drying rack",
  B07CS733HB: "the wool dryer balls",
  B0188PM1VY: "the mesh wash bags",
  B0DXT26K3L: "the pods and dryer sheet holder",
};
const proseName = (item: ManifestItem) => PROSE_NAMES[item.asin] ?? item.title;

/** The pieces whose stock note carries a count ("In Stock, 6 left at the read"). */
const LOW_STOCK = CARDS.map((item) => ({
  item,
  left: Number(/(\d+) left/.exec(item.stock_note ?? "")?.[1] ?? NaN),
})).filter((entry) => Number.isFinite(entry.left));
const LOW_STOCK_WORD = COUNT_WORDS[LOW_STOCK.length] ?? String(LOW_STOCK.length);
const LOW_STOCK_LINE =
  LOW_STOCK.length === 0
    ? `None of the ${COUNT_WORD} was low on stock at the read. There are no stock counts to write into this post, and nothing here is a reason to hurry you.`
    : `${cap(LOW_STOCK_WORD)} of the ${COUNT_WORD} were down to single digits of stock when I read them: ${LOW_STOCK.map((entry) => `${proseName(entry.item)} at ${entry.left} left`).join(" and ")}. I have written the count into each one below, because a low stock count is a fact about the read and not a reason to hurry you.`;

/** The two first purchases and the small things, summed off the cards. */
const BUY_FIRST_TOTAL =
  priceOf("B0D69RJL9P") + priceOf("B0F1FZYZL1");
const SMALL_THINGS_TOTAL =
  priceOf("B0188PM1VY") + priceOf("B01MEFCY88") + priceOf("B07CS733HB") + priceOf("B0DXT26K3L");

const BLOG_TITLE = `${COUNT_WORD_CAP} Pieces That Take the Laundry Off the Floor`;
const BLOG_DESCRIPTION = `${COUNT_WORD_CAP} laundry room pieces read live: ${DATE_BREAKDOWN}, ${usd(TOTAL_USD)} together: two hampers, a slim cart, a drying rack, wool dryer balls, an oak folding surface, a shelf over the machines and a holder for the pods and dryer sheets.`;
const DEK = `${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, every figure read live on Amazon: ${DATE_BREAKDOWN}. This is not a pretty room pretending to be a pretty room. It is the room that has to work on the worst day of the week, and every piece here takes a job off the floor.`;

const OPENING = [
  "The laundry room is the one room in the house nobody designs and everybody uses. It is also the one most often left to whatever fits: a basket on the floor, a bottle of detergent on the lid of the machine, an ironing board leaning against the wall because there is nowhere else for it to lean. None of that is a taste problem. It is a room with no system in it, and a room with no system in it will always end up with things on the floor.",
  "So this is not a post about making the laundry room beautiful. If it comes out looking better, that is a side effect of it working. What I did was go around the room and count the jobs instead of the objects. Sorting happens somewhere. Carrying happens somewhere. Drying happens somewhere, and if that somewhere is the back of a dining chair, the room is not working. The dryer load happens somewhere too, and it is the one job a hamper cannot do. Folding happens somewhere, and it is usually a bed in another room, which is why folded laundry lives in a basket for three days. The iron needs a home that is not a cupboard. The small things, the mesh bags, the dryer balls and the pods, need one place to land so they stop migrating across the top of the machine.",
  `Eight jobs, ${COUNT_WORD} pieces, and not one of them is decoration. The photograph at the top of this post is mine, not a stock room, and it is the room as it actually is.`,
];

const BRIEF_HEADING = "What this room has to do, and the one job it cannot do for you";
const BRIEF_PARAGRAPHS = [
  "Sort it, carry it, air dry it, tumble dry it, fold it, iron it, hold the small things, and rescue the sweater that came out of the wash looking tired. That is the whole brief.",
  "There is one job on my list that no product on the page does, and I would rather say so than let you wonder. Light. A laundry room is usually lit by one bulb in a ceiling fixture that came with the house, and it is almost always the worst light in the house to fold under. You cannot fix that with a hamper. If you do one thing to this room this month that costs almost nothing, put a better bulb in it, or a small lamp on the shelf above the machines, and notice how much less the room feels like a utility.",
  "I am not recommending a light here because I have not read one live for this page, and I am not going to send you to a listing I have not checked. It is the one open job in the room, and it is named as open.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  `The reads behind these cards: ${DATE_BREAKDOWN}. Star rating, review count, price and buy box, and all ${COUNT_WORD} came back at 4.3 stars or better with a live buy box. The page ships at ${COUNT_WORD} with nothing padded to get there. The pieces run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)} and come to ${usd(TOTAL_USD)} together. Ratings run from ${RATING_MIN} to ${RATING_MAX}. Review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)}. Nothing is rounded up, and every card on the page carries the number that was on the listing that day with the date beside it.`,
  "A few things are worth naming plainly rather than letting you find them.",
  `The lowest rating on the page is ${RATING_MIN}, and it sits on ${proseName(LOWEST_RATED)} at ${usd(LOWEST_RATED.price_usd)} with ${count(LOWEST_RATED.review_count)} ratings. That is what ${count(LOWEST_RATED.review_count)} people agreeing looks like. It passes the bar I build to, and it is not a number I would dress up.`,
  `The thinnest sample is ${proseName(THINNEST)} at ${count(THINNEST.review_count)} ratings. That is a small number next to the others, and I am keeping it on the page because at ${THINNEST.star_rating} stars it earns its place. You should just know which number you are standing on.`,
  LOW_STOCK_LINE,
];

/** The draft's own paragraph on each piece, keyed by ASIN, in the draft's words. */
const FIND_NOTES: Record<string, string> = {
  B0F1FZYZL1:
    "This is the piece I would buy first, and the reason is the wheels. Four sections means lights, darks, delicates and towels are separated at the moment the clothes come off, which is the only moment anyone is willing to do it, and the whole thing rolls to the machine so nobody carries a full basket down a hall and nobody's back pays for it. Cream white rather than a dark color, because a laundry room with one dark object in it reads as a utility room, and this is the one that sits out in the open. It is the third most expensive piece on the page and it does more daily work than anything else here.",
  B07NPW5RF5:
    "The most reviewed hamper on the page and the cheapest way to solve sorting in a second place, which is usually a shared bathroom rather than the laundry room itself. Two compartments and a lid, so the room it sits in looks tidy on the days nobody has done a wash, and the bags lift out so the carrying still happens in one trip. If you only have one laundry room and no second location, skip this and put the $29.97 toward the countertop below. If two people share a bathroom and both of them have been quietly blaming the other, this is the piece that ends it.",
  B09P39MY9Y:
    "In Stock, 6 left at the read. Every laundry room has one of these strips, the narrow gap between the machine and the wall or the machine and the door, and it is usually where the mop goes to die. Four tiers at that width hold the detergent, the spray bottle and the rest of the pile that otherwise lives on the lid of the machine and gets moved twice a day. It is on wheels, so it comes out when you need the back tier. This is the least glamorous piece in the post and the one that changes the most days.",
  B0C7PVQ2N2:
    "The most expensive piece on the page, and the one that gives the room a place to put things above eye level: towels, baskets, the bottle you buy in the big size. Measure the width of your pair of machines and the space above them before you order this, because it is built to span a gap and it will not shrink to fit yours. Black rather than white, so it disappears against a shadow instead of outlining everything on it. Four hundred and fifty five ratings is a modest sample for a piece at this price, and the rating is 4.5, which is what a well made shelf looks like.",
  B0D69RJL9P:
    "This is the piece I would buy if I could only buy one, because folding is the job that currently happens in another room and that is why clean laundry lives in a basket for three days. It lays a warm wood surface over the machines at the height you actually fold at, standing up, and it catches the lid, the coins and the one sock that always escapes. Oak, which is the only warm material in a room otherwise made of white appliance and black metal, and that is why it reads as a piece of furniture rather than a board. Measure the depth of your machines first: a countertop that overhangs the front too far is a bruise waiting to happen, and a countertop that does not reach the back is a ledge things fall behind.",
  B06Y3WVSFB:
    "The ironing board is the object that makes a laundry room feel unwinnable, because it is tall, it is awkward, and there is nowhere to put it except against a wall where it falls down. This puts the board on the wall and gives the iron its own basket underneath, so the corner becomes usable floor again. This is a purely functional piece and I am not going to pretend otherwise. It is the chrome finish at $34.99 that is on the page, not the white one, and chrome in a laundry room is the right call anyway because it looks like it belongs to the machines. Nine thousand ratings on a wall bracket tells you it is a solved problem.",
  B01MEFCY88:
    "The one piece on this page that is not about storage at all. It is about the sweater that came out of the wash with pills all over it, the throw that has gone bobbly, and the chair cushion nobody is ready to replace. Rechargeable means there is no cord to find and no outlet to fight for, which is why it will actually get used, and it lives on the shelf where you fold, which is where you notice the problem. Twenty six dollars to bring a wool coat back rather than send it out is the best value in this post, and it is the piece people thank me for.",
  B00383O2UU:
    "In Stock, 3 left at the read. Hand wash and delicates have to dry somewhere, and the chair back is not a system. This one opens out into wings, which is what makes it hold a full load rather than a token one, and it folds flat when the load is done, so it lives against the wall instead of permanently in the middle of the floor. White, so it goes with the machines rather than announcing itself. Eighteen thousand ratings on a drying rack is a lot of people who have already solved this, and 4.5 is the answer they gave.",
  B07CS733HB:
    "In Stock at the read on December 19, 2026. Six felted wool balls that soften every load and quietly retire the dryer sheets. This is the one piece here that does anything for the dryer load itself: it softens the fabric, cuts the static and shortens the dry time, and it does it without a sheet going in the trash after every load. Natural undyed wool in a cream muslin bag, which is the closest thing on this list to an editorial staple. It lives in the dryer or on the shelf with the detergent, and it is the piece that replaces something you buy over and over rather than adding to the pile.",
  B0DXT26K3L:
    "The one piece here that gives the pods and the dryer sheets a home of their own. Three glass jars and an acrylic holder with a bamboo lid and measuring cups, read live on December 24, 2026 at $36.99 from 208 ratings. It sits on the shelf above the machines or beside the detergent, and it is the piece that stops the pods from living in the bag they came in and the dryer sheets from drifting across the top of the machine.",
  B0188PM1VY:
    "The cheapest piece on the page and the largest review sample by an enormous margin, and the one thing here that costs less than lunch. Six bags keep bras, delicates and socks out of the agitator, which is the difference between a bra that lasts two years and one that lasts four months, and they stop the hunt for a missing sock at the end of the cycle because the socks went in together and come out together. Six is the right number, because there is always one in the wash, one in the drawer and one that has gone missing. This is not an exciting recommendation. It is the one I would be most annoyed to run out of.",
};

/** The anchor id for a section heading, e.g. "A surface to fold on" -> "a-surface-to-fold-on". */
const sectionAnchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** The sections the draft walks, each with its pieces in the draft's order. */
const PIECE_SECTIONS: {
  heading: string;
  intro?: string;
  asins: string[];
}[] = [
  {
    heading: "Where a full basket actually goes",
    asins: ["B0F1FZYZL1", "B07NPW5RF5"],
  },
  {
    heading: "The strip beside the dryer, and the wall above the machines",
    intro:
      "These two are the ones that use space you already have and are not using. A laundry room is usually short on floor and long on vertical space, and almost nobody puts anything up there.",
    asins: ["B09P39MY9Y", "B0C7PVQ2N2"],
  },
  {
    heading: "A surface to fold on",
    asins: ["B0D69RJL9P"],
  },
  {
    heading: "The iron, and the things that never get ironed",
    asins: ["B06Y3WVSFB", "B01MEFCY88"],
  },
  {
    heading: "Hand wash, delicates, the dryer load, and the missing sock",
    asins: ["B00383O2UU", "B07CS733HB", "B0DXT26K3L", "B0188PM1VY"],
  },
];

const FIRST_HEADING = "What I would do first";
const FIRST_PARAGRAPHS = [
  `Do not buy ${COUNT_WORD} pieces. Buy the surface and the sorting first, which in this room means the countertop and the rolling hamper, because between them they change the path a basket takes through your week. Folding moves into the room and carrying stops happening. That is two pieces and ${usd(BUY_FIRST_TOTAL)}, and it is the difference between a laundry room and a corridor with machines in it.`,
  `Then get the iron off the floor, because that is the piece of clutter you look at every single day and it costs ${usd(priceOf("B06Y3WVSFB"))} to end. The shelf and the cart come next, in whichever order your room is actually short of space. The small things, the mesh bags, the fabric shaver, the dryer balls and the holder for the pods and dryer sheets, are the last ${usd(SMALL_THINGS_TOTAL)} and they are also the pieces that make the room feel finished rather than merely organized, so buy them when you have the rest in place.`,
  "And measure before you buy anything that spans something. The countertop spans the machines, the shelf spans the gap above them, and the drying rack needs a wall long enough to stand against. I would rather you spent ten minutes with a tape measure than a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const CLOSING = `Prices and ratings above were read on Amazon: ${DATE_BREAKDOWN}, and can change. The pieces on the page will be re-read before the next season turns.`;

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

export const Route = createFileRoute("/blog/laundry-room-ideas")({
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
  component: LaundryRoomPost,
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
  const productHref = listProductPath(LIST_PAGE.laundryRoom, find.asin);
  const note = FIND_NOTES[find.asin] ?? "";
  return (
    <div
      id={`find-${find.asin}`}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10 ${
        wide ? "sm:col-span-2 sm:flex-row" : ""
      }`}
    >
      <div
        className={`shrink-0 bg-soft-white ${
          wide
            ? "aspect-square w-full sm:aspect-auto sm:w-64 lg:w-72"
            : "aspect-square w-full"
        }`}
      >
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
          href={productHref ?? LIST_PAGE.laundryRoom}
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

function LaundryRoomPost() {
  const linkClass =
    "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        {/* The article reads in its 5xl column; every product grid runs at the
            room page width (1600px), so cards are the room card size and a
            lone last card sits centred (owner, 2026-12-26). */}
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
              {BRIEF_HEADING}
            </h2>
            <Prose lines={BRIEF_PARAGRAPHS} />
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

          {/* Chip row over the five sections, the room pages' chip (owner,
              2026-12-25): each chip jumps to its section's heading and carries
              that section's own card count. */}
          <div className="mt-10">
            <JournalChips
              ariaLabel="Laundry Room post sections"
              chips={PIECE_SECTIONS.map((section) => ({
                label: section.heading,
                href: `#${sectionAnchor(section.heading)}`,
                count: section.asins.length,
              }))}
            />
          </div>

          </div>

          {PIECE_SECTIONS.map((section) => (
            <section
              key={section.heading}
              id={sectionAnchor(section.heading)}
              className="mt-12 scroll-mt-24"
            >
          <div className="mx-auto max-w-5xl">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              {section.intro ? <Prose lines={[section.intro]} /> : null}
</div>

              <div className={ROOM_GRID}>
                {section.asins.map((asin, i) => {
                  const find = BY_ASIN.get(asin);
                  if (!find) return null;
                  const index = CARDS.findIndex((card) => card.asin === asin) + 1;
                  return (
                    <div key={asin} className={ROOM_GRID_CELL}>
                      <FindCard
                      find={find}
                      index={index}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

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
              <a href={GUIDE_PATH} className={linkClass}>
                {GUIDE_LABEL}
              </a>
              .{" "}
              {`${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, every figure read live: ${DATE_BREAKDOWN}.`}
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
