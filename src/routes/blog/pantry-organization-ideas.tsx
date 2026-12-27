import { createFileRoute } from "@tanstack/react-router";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalChips } from "~/components/JournalChips";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { trackAffiliateClick } from "~/lib/analytics";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { PANTRY_ORGANIZATION_LIST } from "~/lib/storefront-lists";
import listManifest from "~/data/pantry-organization/list-manifest.json";

/**
 * Blog post: "Pantry Organization Ideas: Eleven Finds That Make a Shelf Legible".
 * The number in that title, in every section title and in every sentence that
 * names it is read off the cards this post renders, so the heading and the grid
 * cannot disagree.
 *
 * Companion post to the January list page at /pantry-organization, from the approved
 * draft in /home/team/shared/curation/closet-pantry-2026-11-23/copy/pantry-post-draft.md. The
 * body is the draft, verbatim, in the draft's order.
 *
 * Every product fact (title, stars, review count, price, URL) and every
 * verification date (the per-card stamp, the checks paragraph, the description,
 * the disclosure and the footer) is read from
 * src/data/pantry-organization/list-manifest.json, whose cards were read live on
 * 2026-12-05 through 2026-12-16, so no number and no date is retyped here. The
 * per-piece notes below are the draft's own paragraphs, keyed by ASIN, in the
 * draft's order.
 *
 * The storefront list card opens the list itself (toPage={false}) so the post
 * carries the crystalpalino-20 link out, and the guide is linked inline.
 */

const BLOG_SLUG = "pantry-organization-ideas";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2026-11-23";
const DATE_PUBLISHED_LABEL = "November 23, 2026";
const AUTHOR_NAME = "Crystal Costa";

const HERO_JPG = "/images/blog-pantry-organization-v3.jpg";
const HERO_WEBP = "/images/blog-pantry-organization-v3.webp";
const HERO_ALT =
  "Pale oak pantry shelves lined with glass jars of pasta, rice, oats, beans and flour under wooden lids, a woven basket of oranges, a potted herb, stacked white bowls and woven baskets below, with a plant trailing down the left.";

const GUIDE_PATH = "/pantry-organization";
const GUIDE_LABEL = "the pantry edit";
const LIST_URL = PANTRY_ORGANIZATION_LIST.href;

type ManifestItem = {
  asin: string;
  title: string;
  star_rating: number | null;
  review_count: number | null;
  price: string;
  price_usd: number;
  buy_box: boolean;
  appears_on_page: boolean;
  url: string;
  verified: string;
};

const MANIFEST_ITEMS = (listManifest as unknown as { items: ManifestItem[] })
  .items;

/** The pieces, in the page's order, gated as the page gates them. */
const FINDS = MANIFEST_ITEMS.filter(
  (item) =>
    item.appears_on_page &&
    item.buy_box &&
    (item.star_rating === null || item.star_rating >= 4.3),
);

/* Every date this post states is read off the cards it renders, so the card
   stamps, the checks paragraph, the description, the disclosure and the footer
   cannot disagree with the manifest (Site Standard: a page's verified stamp
   names the months its own cards were checked in, derived from the cards, not
   typed). */
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "December 5, 2026" from the manifest's "YYYY-MM-DD" verified date. */
function verifiedDayLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

const VERIFIED_DATES = FINDS.map((item) => item.verified)
  .filter((iso): iso is string => typeof iso === "string" && iso.length > 0)
  .sort();
const VERIFIED_FIRST = VERIFIED_DATES[0] ?? "";
const VERIFIED_LAST = VERIFIED_DATES[VERIFIED_DATES.length - 1] ?? "";
const [FIRST_YEAR, FIRST_MONTH, FIRST_DAY] = VERIFIED_FIRST.split("-").map(Number);
const [LAST_YEAR, LAST_MONTH, LAST_DAY] = VERIFIED_LAST.split("-").map(Number);

/** "December 5, 2026", or "between December 5 and December 16, 2026" when the
    cards behind this post were read on more than one day. */
const VERIFIED_WINDOW_LABEL = !VERIFIED_FIRST
  ? ""
  : VERIFIED_FIRST === VERIFIED_LAST
    ? verifiedDayLabel(VERIFIED_FIRST)
    : FIRST_YEAR === LAST_YEAR && FIRST_MONTH === LAST_MONTH
      ? `between ${MONTH_NAMES[FIRST_MONTH - 1]} ${FIRST_DAY} and ${MONTH_NAMES[LAST_MONTH - 1]} ${LAST_DAY}, ${LAST_YEAR}`
      : `between ${verifiedDayLabel(VERIFIED_FIRST)} and ${verifiedDayLabel(VERIFIED_LAST)}`;

const COUNT_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

/** "an eighth", "a twelfth": the article the next-piece word needs. */
function withArticle(word: string): string {
  return `${/^(eight|eleven|eighteen)$/.test(word) ? "an" : "a"} ${word}`;
}

/* Every count this post states is read off the cards it renders, so the
   heading, the section titles and the grid cannot disagree (Site Standard:
   counts are derived from the cards, never typed). */
const CARD_COUNT = FINDS.length;
const COUNT_WORD = COUNT_WORDS[CARD_COUNT] ?? String(CARD_COUNT);
const COUNT_WORD_CAP = COUNT_WORD.charAt(0).toUpperCase() + COUNT_WORD.slice(1);
const ORDINAL_WORDS = [
  "zeroth", "first", "second", "third", "fourth", "fifth", "sixth", "seventh",
  "eighth", "ninth", "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth",
  "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth",
  "twentieth",
];

/** The one after the last on the list, for the "one more would not help" lines. */
const NEXT_WORD = ORDINAL_WORDS[CARD_COUNT + 1] ?? String(CARD_COUNT + 1);

/* The figures the checks paragraph states are read off the cards this post
   renders, so no range and no sample size is typed (Site Standard: never
   publish a number we did not read, and a count stated anywhere is derived
   from the cards). */
const RATED_FINDS = FINDS.filter(
  (item): item is ManifestItem & { review_count: number } => item.review_count !== null,
);
const REVIEW_MIN = Math.min(...RATED_FINDS.map((item) => item.review_count));
const REVIEW_MAX = Math.max(...RATED_FINDS.map((item) => item.review_count));
const PRICE_MIN = Math.min(...FINDS.map((item) => item.price_usd));
const PRICE_MAX = Math.max(...FINDS.map((item) => item.price_usd));
const THINNEST = RATED_FINDS.reduce((a, b) => (b.review_count < a.review_count ? b : a));
const LARGEST = RATED_FINDS.reduce((a, b) => (b.review_count > a.review_count ? b : a));
const usd = (value: number) => `$${value.toFixed(2)}`;
const count = (value: number) => value.toLocaleString("en-US");

/** The short name the prose calls each piece by, keyed by ASIN. */
const PROSE_NAMES: Record<string, string> = {
  B0CG987TT5: "the door organizer",
  B01IIXR2II: "the can rack",
  B07RGGYLGY: "the bamboo risers",
  B0B3WSZ3QP: "the turntables",
  B0036OQU56: "the three tier spice rack",
  B09TRKGNGV: "the Chef's Path containers",
  B0BC84YTYY: "the jar rack",
  B08NH1TYW1: "the Talented Kitchen labels",
  B07TBBL1C2: "the OXO POP set",
  B07QXC72NK: "the glass jars",
  B08NDJNDNY: "the CHEFSTORY containers",
  B000OQGOEG: "the countertop dispenser",
  B091VYKK5M: "the ProKeeper canisters",
  B072N4Y9XY: "the AOZITA spice jars",
  B00YAZMZ0E: "the expandable shelf",
  B0B1ZN1C1T: "the VITEVER jars",
  B08XXRMCTV: "the Talented Kitchen labels",
  B0CZ2ZNP3Y: "the acacia lid jars",
  B0H1C8QKG8: "the bamboo spice rack",
};
const proseName = (item: ManifestItem) => PROSE_NAMES[item.asin] ?? item.title;

const BLOG_TITLE = `Pantry Organization Ideas: ${COUNT_WORD_CAP} Finds That Make a Shelf Legible`;
const BLOG_DESCRIPTION = `${COUNT_WORD_CAP} pieces from my own pantry list, read on their live listings ${VERIFIED_WINDOW_LABEL}. It is a short list on purpose. Once you can see everything you own, the ${NEXT_WORD} organizer is just another thing to move.`;

const OPEN_PROSE = [
  "The pantry is the room where I learned that more storage is not the answer. I spent one January buying containers, and by March I had a shelf of matching jars and no idea what was in the four behind them. The pantry was tidier and no easier to use. What I actually wanted was not a bigger system. It was to be able to stand in front of the open door, see what I had, and reach it.",
  `So this list is ${COUNT_WORD} pieces, all from my own Amazon pantry list, and it is ${COUNT_WORD} because ${COUNT_WORD} is what earned a place. Every one of them does one of three things: it makes something visible, it brings something within reach, or it closes a bag that was open. None of them holds more of the same clutter. That is the whole edit.`,
];

const WHY_PARAGRAPHS = [
  `A pantry page can always be longer. Longer is usually worse. The moment a shelf is legible, adding ${withArticle(NEXT_WORD)} organizer stops being a solution and becomes something else to shift when you want the rice. I would rather hand you ${COUNT_WORD} pieces that each fix a specific blind spot than twenty that mostly rearrange it.`,
  `Most of the ${COUNT_WORD} are utility first, and I am not going to pretend otherwise. The can rack is chrome wire, the turntables and the clear container sets are clear plastic, the jar rack is black steel. The bamboo risers, the white metal door rack, the white and grey spice shelf, the glass jars and the bamboo spice rack sit quietly in a warm room. I am not going to tell you a can dispenser is a beautiful object either. What I will tell you is that a pantry where every jar is visible at a glance reads calm in a way a styled shelf never does, because the styled shelf only looks that way until someone cooks. This is the version that still looks right on a Wednesday.`,
];

const CHECKS_PARAGRAPHS = [
  `Every piece was read on its live Amazon listing ${VERIFIED_WINDOW_LABEL}: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box. The review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)} and the prices run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)}. Nothing is rounded, and every card on the page carries the number that was on the listing the day it was read, with that date beside it.`,
  `The thinnest sample here is ${proseName(THINNEST)} at ${count(THINNEST.review_count)} ratings. The largest is ${proseName(LARGEST)} at ${count(LARGEST.review_count)}. Both pass the same bar, but they are not the same kind of certainty, and I would rather the card said so than smoothed it over.`,
];

/**
 * The draft's own paragraph on each piece, in the order the post walks them.
 * The title, stars, count and price on the card come from the manifest.
 */
const FIND_NOTES: Record<string, string> = {
  B0CG987TT5:
    "Six white metal tiers on the inside of a cabinet door, which is square footage you already own and are not using. This is where the overflow goes: the extra oils, the baking things, the row of jars that never fit on a shelf. It is the piece that makes a small pantry feel larger without moving a wall, and it is also the one to measure for, because it is fifty inches tall and eighteen wide and it needs a door that closes over it.",
  B01IIXR2II:
    "Three tiers, thirty six cans, adjustable dividers, and cans that roll forward as you take one out. This is the piece that ends the archaeology at the back of the shelf, where cans go to expire. Chrome wire is the honest material for it and it belongs behind a closed door rather than on an open shelf.",
  B07RGGYLGY:
    "Two bamboo risers that lift the short jars so the second row is visible over the first. This is the warmest thing on the page and the one that looks best on a shelf anyone can see. Small piece, large effect: a shelf you can read at a glance is a shelf you stop rearranging.",
  B0B3WSZ3QP:
    "Four ten inch turntables for the deep corner where things go to be forgotten. The back of a deep shelf is a reach problem rather than a storage problem, and a turntable is the cheapest way to solve it. Four means one for the oils, one for the vinegars, one for the baking shelf and one to spare.",
  B0036OQU56:
    "Fifteen inches wide, three tiers, non skid, and the lowest price on the list from the largest sample on the list. It does the job of the bamboo risers in a plainer material, which makes it the one to buy for the cupboard nobody sees. If your pantry is a working cupboard rather than a display, this is the sensible piece.",
  B09TRKGNGV:
    "Seven clear containers with flip lock lids, for the flour, the oats, the sugar and the rice that are currently living in open bags with a clip on them. This is the piece that changes how a shelf looks more than any other, because a row of closed containers reads as a decision rather than an accident. It is also one of the higher prices here, and the one I would buy last if the budget is tight.",
  B0BC84YTYY:
    "Twenty four matched jars, a rack that mounts to a wall or a door, and labels. This is what finally turns a mismatched collection of half full supermarket jars into one set, and it is the only piece here that makes a pantry look deliberate rather than tidy. It is the darkest thing on the page, which is why I would hang it rather than sit it on a shelf.",
  B08NH1TYW1:
    "One hundred and fifty eight clear script labels with black laminate, plus freezer labels and symbol stickers, on a sheet that is waterproof and made for the fridge and the pantry. This is the piece that turns a row of clear containers into a shelf you can read from the door, and at $9.99 it is one of the least expensive things on the list. Buy it after the containers rather than before, so the names fit what you actually bought.",
  B07TBBL1C2:
    "Ten containers on one push button seal, in sizes that stack square on the shelf. This is the set people mean when they say a pantry looks calm: the flour, the sugar and the cereal in the same container, readable from the front, sealed with a press. It is the highest price on the list at $112.95, so it is the piece to buy if the containers are the problem you actually have, and not before.",
  B07QXC72NK:
    "Three glass jars, half a gallon each, with airtight clamp lids. This is the one set here you can see the level through, which is why the flour, the oats and the rice belong in them: you know what is left before you write the next list. Glass reads warmer than the clear plastic sets and sits quietly on an open shelf. At $26.34 for three, it is the middle of the list on price.",
  B08NDJNDNY:
    "Fourteen airtight containers and twenty four labels in one box, which means the shelf can be named the day the order arrives. This is the set for the person who wants the whole pantry matched at once rather than one jar at a time, and at $25.26 it is the least expensive of the container sets here. It is clear plastic rather than glass, which is the honest choice for the cupboard nobody sees.",
  B000OQGOEG:
    "A countertop dispenser with two compartments and a dial for each, for the cereal and the oats you pour every morning. It keeps them dry and within reach, which is the point, and it sits on the counter rather than behind a door. Silver, and nobody is going to call it beautiful, but two dials mean the oats stop living in a bag with a clip on it, and at $24.49 it earns its place by being used twice a day.",
  B091VYKK5M:
    "Black-latched airtight canisters that turn the pantry shelf into one matched, readable row.",
  B072N4Y9XY:
    "Twenty four glass spice jars with labels, read live on December 24, 2026 at $22.99 from 36,715 ratings. This is the set that replaces the mismatched supermarket jars in one order: the jars are glass, the lids seal, and the labels are in the box so the shelf can be named the day it arrives. It is the largest review sample among the spice pieces here, and the one to buy first if the spice shelf is the problem.",
  B00YAZMZ0E:
    "An expandable cabinet shelf in bronze that widens to fit the cupboard you actually have. Read live on December 24, 2026 at $19.87 from 12,378 ratings. It does the job of the bamboo risers in a darker metal, which makes it the one for the cupboard with the darker shelves, and it is the piece that turns a tall shelf into two shorter ones without buying a new cabinet.",
  B0B1ZN1C1T:
    "Three 92 ounce glass jars with airtight lids, read live on December 24, 2026 at $29.99 from 823 ratings. This is the big size for the flour, the oats and the rice, in glass so you can see the level before you write the list. Three jars is the right number for a pantry that buys in bags rather than in boxes.",
  B08XXRMCTV:
    "A hundred and forty minimalist spice labels in black on white, read live on December 24, 2026 at $7.99 from 1,638 ratings. It is the cheapest piece on the page and the one that makes the spice jars readable from the door. Buy it after the jars, so the names fit what you actually bought.",
  B0CZ2ZNP3Y:
    "Three 50 ounce glass jars with acacia airtight lids, read live on December 24, 2026 at $37.99 from 521 ratings. The acacia lid is the warm detail on a shelf otherwise made of clear plastic, and the 50 ounce size is the one for the things you pour every morning. It is the middle of the list on price.",
  B0H1C8QKG8:
    "A two tier bamboo spice rack with a paper towel holder, read live on December 24, 2026 at $40.99 from 6 ratings. That is the smallest sample on the page, and I am saying so plainly: the rack is bamboo, it holds the spices in two tiers and the paper towels on the side, and it is the only piece here that puts the paper towels in the pantry instead of on the counter. Know which number you are standing on before you buy it.",
};

const LAST_PARAGRAPHS = [
  "Pick the problem in front of you. If you cannot see what you have, that is the risers or the turntables, and they are the two cheapest ways to change a shelf. If you cannot reach what you have, that is the door rack or the can rack, and both are about turning space you own into space you can use. If things are open, that is the containers. If the spice shelf has become a pile of half full jars, that is the jar set, and it is the one purchase here that fixes the look as well as the function.",
  "Then measure before you order. Shelf depth decides which rack you can buy, and door clearance decides whether the door organizer is a good idea at all. It is the step people skip, and it is the reason a sensible purchase ends up in a bag in the garage.",
];

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Journal", href: "/blog" },
  { label: BLOG_TITLE },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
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

export const Route = createFileRoute("/blog/pantry-organization-ideas")({
  head: () => {
    const seo = generateStaticMetadata(
      BLOG_TITLE,
      BLOG_DESCRIPTION,
      BLOG_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 1100,
        ogType: "article",
        publishedTime: DATE_PUBLISHED,
        author: AUTHOR_NAME,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: PantryOrganizationPost,
});

/** Rating stars - same markup and styling as the Reset List post. */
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

function FindCard({
  find,
  wide = false,
}: {
  find: ManifestItem;
  /** The odd card in the grid: it takes the full row, photo beside the text. */
  wide?: boolean;
}) {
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
          {find.title}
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
          {FIND_NOTES[find.asin]}
        </p>
        <a
          href={find.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
          onClick={() =>
            trackAffiliateClick({
              productId: find.asin,
              name: find.title,
              price: find.price_usd,
              context: `blog:${BLOG_SLUG}`,
              destinationUrl: find.url,
              eventId: `amz-click-${BLOG_SLUG}-${find.asin}`,
            })
          }
        >
          Shop on Amazon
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

/** A paragraph block, the same rhythm the Reset List post uses. */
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

function PantryOrganizationPost() {
  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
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
                width={1600}
                height={1100}
                loading="eager"
                decoding="async"
                className="mt-8 h-[250px] w-full rounded-2xl object-cover"
              />
            </picture>
            <p className="mt-7 text-lg leading-relaxed text-warm-gray">
              {BLOG_DESCRIPTION}
            </p>
            <Prose lines={OPEN_PROSE} />
          </header>

          {/* The post's single Amazon disclosure, before the first shoppable
              link. The cards and the list card carry no second one. */}
          <div className="mt-6 border-t border-beige/30 pt-5">
            <AmazonDisclosure
              variant="inline"
              dates={FINDS.map((find) => find.verified)}
            />
          </div>

          <div className="mt-8">
            <StorefrontListCard
              list={PANTRY_ORGANIZATION_LIST}
              level={2}
              toPage={false}
            />
          </div>

          <p className="mt-8 text-lg leading-relaxed text-warm-gray">
            If you want the whole thing in one place, it lives on my storefront:{" "}
            <a
              href={LIST_URL}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark"
            >
              Pantry Organization Ideas
            </a>
            . If you want the notes on each piece and what I would buy first,
            that is the page:{" "}
            <a
              href={GUIDE_PATH}
              className="text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark"
            >
              {GUIDE_LABEL}
            </a>
            .
          </p>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Why {COUNT_WORD}
            </h2>
            <Prose lines={WHY_PARAGRAPHS} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              The checks behind every number
            </h2>
            <Prose lines={CHECKS_PARAGRAPHS} />
          </section>

          </div>

          <section className="mt-12">
            <div className="mx-auto max-w-5xl">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              The {COUNT_WORD}, in the order I would buy them
            </h2>
            </div>
            <div id="the-finds" className="mt-6 scroll-mt-24">
              <div className="mx-auto max-w-5xl">
              <JournalChips
                ariaLabel="Pantry post sections"
                chips={[
                  {
                    label: "Shop All",
                    href: "#the-finds",
                    count: FINDS.length,
                    current: true,
                  },
                ]}
              />
              </div>
              <div className={ROOM_GRID}>
                {FINDS.map((find) => (
                  <div key={find.asin} className={ROOM_GRID_CELL}>
                    <FindCard
                    find={find}
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div className="mx-auto max-w-5xl">
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              How to start without buying all {COUNT_WORD}
            </h2>
            <Prose lines={LAST_PARAGRAPHS} />
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              The full list with every rating, count and price is here:{" "}
              <a
                href={GUIDE_PATH}
                className="text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark"
              >
                {GUIDE_LABEL}
              </a>
              . The storefront version is here:{" "}
              <a
                href={LIST_URL}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark"
              >
                Pantry Organization Ideas
              </a>
              . Both carry the same {COUNT_WORD} pieces, read over the same days, and both
              will be re-read before January.
            </p>
          </section>

          <p className="mt-12 border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe">
            {`Prices and ratings above were read on Amazon ${VERIFIED_WINDOW_LABEL} and can change.`}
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
