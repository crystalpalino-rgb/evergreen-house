import { createFileRoute } from "@tanstack/react-router";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalFindCard } from "~/components/JournalFindCard";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import postData from "~/data/blog/entryway-reset.json";

/**
 * Blog post: "Reset the Entryway in 30 Minutes: Hooks, Trays, and a Place for
 * Everything".
 *
 * Built from the approved draft
 * /home/team/shared/content/entryway-reset-post-draft-2026-12-25.md (Crystal's
 * approval, 2026-12-26, decision 187) with the fresh live reads of 2026-12-26
 * in /home/team/shared/content/blog-posts-price-refresh-2026-12-26.md: every
 * card's stars, review count and price is that read, restamped as
 * December 26, 2026, and every total, group sum, range and median below is
 * derived from those same figures so no card and no sentence can disagree.
 *
 * The leather valet tray prints its $24.99 list price (the owner's call for
 * this build) and the card's line names the $21.98 Prime member price the
 * listing also shows. The entryway total of $506.90 is the sum at that list
 * price.
 *
 * The post is live at its URL now and joins the Journal index by itself on
 * Friday, January 1, 2027, through src/lib/blog-schedule.ts.
 *
 * Every shoppable piece points at its own /product/<slug> page, so the tagged
 * Amazon button lives on our own page and the post carries no bare Amazon
 * link. The one storefront list link is the Entryway Edit's own list, with the
 * crystalpalino-20 tag, and the post does not claim the ten pieces are on it.
 * The hero is the entryway edit's own art, WebP first with its JPEG fallback.
 * One AmazonDisclosure sits before the first shoppable link.
 */

const BLOG_SLUG = "entryway-reset";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2027-01-01";
const DATE_PUBLISHED_LABEL = "January 1, 2027";
const AUTHOR_NAME = "Crystal Costa";

const READ_DATE_LABEL = "December 26, 2026";

const TITLE = "Entryway Reset in 30 Minutes: Hooks, Trays, a Place";
const H1 =
  "Reset the Entryway in 30 Minutes: Hooks, Trays, and a Place for Everything";

const HERO_JPG = "/images/edit-entryway-edit-hero-hallway.jpg";
const HERO_WEBP = "/images/edit-entryway-edit-hero-hallway.webp";
const HERO_WIDTH = 1600;
const HERO_HEIGHT = 533;
const HERO_ALT =
  "A bright entryway hallway with a narrow console table, a round mirror above it, hooks with coats by the door and a runner mat on the floor.";

const GUIDE_PATH = "/room/entryway";
const GUIDE_LABEL = "Entryway";
const EDIT_PATH = "/collections/entryway-edit";
const EDIT_LABEL = "The Entryway Edit";
const EDIT_POST_PATH = "/blog/entryway-ideas";
const EDIT_POST_LABEL =
  "Entryway Ideas: Ten Pieces That Turn a Drop Zone Into a System";
const STOREFRONT_LIST_URL =
  "https://www.amazon.com/shop/evergreenhouseco/list/C6XBQF2037CQ?tag=crystalpalino-20";
const STOREFRONT_LIST_LABEL =
  "Entryway Reset: Consoles, Hooks, Mats and Shoe Storage";

type PostItem = {
  asin: string;
  title: string;
  star_rating: number;
  review_count: number;
  price: string;
  price_usd: number;
  verified: string;
  product_path: string;
  image_url: string;
};

const ITEMS = (postData as unknown as { items: PostItem[] }).items;
const BY_ASIN = new Map(ITEMS.map((item) => [item.asin, item]));

const priceOf = (asin: string) => BY_ASIN.get(asin)?.price_usd ?? 0;
const usd = (value: number) => `$${value.toFixed(2)}`;
const count = (value: number) => value.toLocaleString("en-US");

const COUNT_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
];
const CARD_COUNT = ITEMS.length;
const COUNT_WORD = COUNT_WORDS[CARD_COUNT] ?? String(CARD_COUNT);
const COUNT_WORD_CAP = COUNT_WORD.charAt(0).toUpperCase() + COUNT_WORD.slice(1);

const TOTAL_USD = ITEMS.reduce((sum, item) => sum + item.price_usd, 0);
const PRICE_MIN = Math.min(...ITEMS.map((item) => item.price_usd));
const PRICE_MAX = Math.max(...ITEMS.map((item) => item.price_usd));
const RATING_MIN = Math.min(...ITEMS.map((item) => item.star_rating));
const RATING_MAX = Math.max(...ITEMS.map((item) => item.star_rating));
const REVIEW_MIN = Math.min(...ITEMS.map((item) => item.review_count));
const REVIEW_MAX = Math.max(...ITEMS.map((item) => item.review_count));
const UNDER_35_COUNT = ITEMS.filter((item) => item.price_usd < 35).length;
const UNDER_35_WORD = COUNT_WORDS[UNDER_35_COUNT] ?? String(UNDER_35_COUNT);

/** Median of the printed prices, in whole cents; a half cent rounds down, the
    figure the 2026-12-26 price refresh records. */
function medianOf(values: number[]): number {
  const cents = values.map((v) => Math.round(v * 100)).sort((a, b) => a - b);
  const mid = Math.floor(cents.length / 2);
  const total =
    cents.length % 2 === 0 ? cents[mid - 1] + cents[mid] : cents[mid] * 2;
  return Math.floor(total / 2) / 100;
}
const MEDIAN_USD = medianOf(ITEMS.map((item) => item.price_usd));

/** The short name the prose calls each piece by, keyed by ASIN. */
const PROSE_NAMES: Record<string, string> = {
  B0G3FC19DC: "the outside mat",
  B08ZYC549T: "the grey doormat",
  B0C3R76MWB: "the bamboo shoe rack",
  B0CBRBVL61: "the shoe cabinet",
  B083B9Z9V1: "the WEBI coat rack",
  B01NAWARK3: "the BIRDROCK rack",
  B07NS5NSPV: "the console",
  B0CXXHRXYT: "the gold key bowl",
  B0922F9F5Z: "the leather valet tray",
  B00EV5AT6A: "the round mirror",
};
const proseName = (item: PostItem) => PROSE_NAMES[item.asin] ?? item.title;

/** The pieces at the lowest rating, in the post's order. */
const LOW_RATED = ITEMS.filter((item) => item.star_rating === RATING_MIN);
const LOW_RATED_LINE = `${LOW_RATED.map(
  (item) => `${proseName(item)} from ${count(item.review_count)} ratings`,
)
  .join(", ")
  .replace(/, ([^,]*)$/, " and $1")}`;

const BY_REVIEWS = [...ITEMS].sort((a, b) => b.review_count - a.review_count);
const [BIGGEST, SECOND_BIGGEST] = BY_REVIEWS;
const THINNEST = BY_REVIEWS[BY_REVIEWS.length - 1];
const SECOND_THINNEST = BY_REVIEWS[BY_REVIEWS.length - 2];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "December 26, 2026" from the item's "YYYY-MM-DD" verified date. */
function verifiedDayLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

/** The draft's own editorial line on each piece, keyed by ASIN, with the
    December 26, 2026 read's prices and counts. */
const FIND_NOTES: Record<string, string> = {
  B0G3FC19DC:
    "Outside the door, where the grit should stop. A black diamond-pattern rubber mat, 29.5 by 17 inches, waterproof and heavy duty, and the piece in this reset that does the most quiet work, because grit that never crosses the threshold never reaches the inside mat. Put it on the outside of the door and the other mat has half the job to do. At $14.99 it is one of the cheapest pieces on the list, and the one I would order first.",
  B08ZYC549T:
    "Just inside the door, where the dirt actually lands. A grey Moroccan trellis mat, 32 by 20 inches, low profile with an anti-slip back and machine washable, so a wet January week does not turn it into a project. It is the cheapest piece on the list at $9.99, and one of the two lowest ratings at 4.4. It is here because a washable mat is the difference between a hallway you vacuum and a hallway you scrub.",
  B0C3R76MWB:
    "Three tiers of natural bamboo that turn the pile by the door into one row. At $18.98 it is the piece that makes the five minute shoe step possible, because a shoe rack does not ask you to decide anything: the everyday pairs go on the bottom tier and the rest goes up. One of the two lowest ratings on the list, 4.4, and still the cheapest way to get every shoe off the floor.",
  B0CBRBVL61:
    "The version of the shoe rack for a hallway that cannot look at shoes. A freestanding white cabinet, 47.2 inches tall, with three flip drawers that close the whole pile behind one flat front. It is the second most expensive piece here and the one that replaces furniture rather than adding to it, so measure the wall and the door swing before you order. If the bamboo rack is enough, keep the $119.99.",
  B083B9Z9V1:
    "Five triple hooks in a rustic brown finish, on the wall where a floor stand would be in the way. Triple hooks mean a coat, a bag and a leash can share one peg, which is the difference between a rack that holds a family and a rack that holds a family's first coat. At $25.99, the cheapest coat rack on the entryway page.",
  B01NAWARK3:
    "Two oval racks, six hooks each, in black. Twelve hooks for $33.99, which is the answer for the house where the coats outnumber the hooks and every jacket ends up on the bench. One of the two highest ratings on the list. Hang one by the door for the everyday coats and the second wherever the bags and hats actually land, because a hook in the wrong place is a hook nobody uses.",
  B07NS5NSPV:
    "Forty inches of console with three open tiers in rustic brown and black, narrow enough that the hallway stays a hallway. The top is where the bowl and the tray go, and the two open shelves take the basket, the mail and the bag you will need again in ten minutes. It is the piece that turns the wall by the door into a landing spot. Measure the walkway before you order it.",
  B0CXXHRXYT:
    "A 7.4 inch gold bowl, small enough to sit on a console and deep enough that the keys actually stay in it. It is the thinnest review sample on the list at 215 ratings, and I am telling you that number rather than hiding it. It is also $12.99, one of the cheapest pieces on the list, and the one that ends the search for keys every morning. Put it down and drop the keys in.",
  B0922F9F5Z:
    "A khaki green leather tray with a gilded metal rim, for everything the bowl cannot hold: the wallet, the phone, the watch and the stack of mail you have not opened yet. The listing sells it as a key tray for entryway tables and as a catchall, so it earns its place beside the bowl instead of replacing it. The list price is $24.99, and Prime members see $21.98 on the listing. Put it down, empty your pockets into it, and the console stays tidy on a Tuesday.",
  B00EV5AT6A:
    "A 37 inch round mirror in a black frame, generous enough to check a whole coat and not just a collar, and bright enough to bounce some light back down a hallway that has none. Hang it low enough to actually use, which is the mistake people make with a mirror this size. It is the most expensive piece on the list at $155.00, and the last thing you look at before you walk out.",
};

const META_DESCRIPTION = `A 30 minute entryway reset for the new year: ${COUNT_WORD} pieces read live on ${READ_DATE_LABEL}, ${usd(TOTAL_USD)} together, from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)}, all rated ${RATING_MIN} or better.`;

const OPENING = [
  "Thirty minutes is what the entryway gets in the first week of January, and it has to be enough, because by the second week nobody is thinking about the hallway anymore. Thirty minutes is enough when each of the five things that happen at the door gets one place to land.",
  `So this is not a makeover. It is the five jobs that happen at the door, put back where they belong, in the order that actually holds: the floor, the shoes, the coats, the keys and the mail, and one look in the mirror before you walk out. ${COUNT_WORD_CAP} pieces, ${usd(TOTAL_USD)} together, and ${UNDER_35_WORD} of the ten are under $35. Every price and rating below was read on Amazon on ${READ_DATE_LABEL}, and every one of these pieces is on the entryway page today.`,
];

const RESET_HEADING = "What a 30 minute reset is, and what it is not";
const RESET_PARAGRAPHS = [
  "A reset is not a makeover. It is putting the five things that happen at the door back where they belong: shoes come off, coats go up, keys and mail land in one spot, the floor takes the weather, and you get one look in the mirror before you leave. You do not need a new hallway for that. You need one home for each thing and thirty minutes to clear out what has been living in the wrong one since November.",
  "The order matters more than the pieces. Floor first, because you cannot put shoes away on a wet mat. Shoes next, because they are the pile. Coats after that, because once the shoes are off the floor you can reach the hooks. Keys and mail next, because that is the pile you touch every single day. And the mirror last, because it is the one thing that makes you look up on your way out.",
  "What I left out: the wreaths and the planters, because that is a spring job. The sideboards, the storage benches and the big furniture, because that is a decision, not a thirty minute reset. And anything I have not read live. There are 44 pieces on the entryway page and this is the ten I would start with.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  `All ${COUNT_WORD} were read on their live Amazon listings on ${READ_DATE_LABEL}: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box, and this list ships at ${COUNT_WORD} with nothing padded to get there. The pieces run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)} and come to ${usd(TOTAL_USD)} together. The median price is ${usd(MEDIAN_USD)}. Ratings run from ${RATING_MIN} to ${RATING_MAX}. Review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)}. Nothing is rounded up, and every figure below is the number that was on the listing that day.`,
  "Three things worth saying plainly rather than letting you find them.",
  `The thinnest review sample here is ${proseName(THINNEST)} at ${count(THINNEST.review_count)} ratings, and it is on the list because it is the only dedicated key bowl on the entryway page, it is $12.99, and 7.4 inches is exactly the size of the job. Next thinnest is ${proseName(SECOND_THINNEST)} at ${count(SECOND_THINNEST.review_count)} ratings, which is the piece that holds the wallet and the mail the bowl will not.`,
  `The lowest rating here is ${RATING_MIN}, and it sits on ${COUNT_WORDS[LOW_RATED.length] ?? LOW_RATED.length} pieces: ${LOW_RATED_LINE}. Both are on the list because they are the cheapest way to do the job they do, and both carry thousands of ratings behind them.`,
  `The largest sample is ${proseName(BIGGEST)} at ${count(BIGGEST.review_count)}, and the next is ${proseName(SECOND_BIGGEST)} at ${count(SECOND_BIGGEST.review_count)}. When a shoe rack and a doormat have been bought and rated thousands of times, the risk is not the product. It is whether they fit the gap by your door.`,
  "All ten read In Stock with nothing low. There are no stock counts to write into this post, and nothing here is a reason to hurry you.",
];

const PIECE_SECTIONS: { heading: string; intro?: string; asins: string[] }[] = [
  {
    heading: "Minute 0 to 5: the floor, on both sides of the door",
    intro:
      "Two mats, one outside and one inside, and this is the five minutes that makes the other twenty five worth doing.",
    asins: ["B0G3FC19DC", "B08ZYC549T"],
  },
  {
    heading: "Minute 5 to 10: the shoes get one home",
    asins: ["B0C3R76MWB", "B0CBRBVL61"],
  },
  {
    heading: "Minute 10 to 18: the coats go up, not on the bench",
    asins: ["B083B9Z9V1", "B01NAWARK3"],
  },
  {
    heading: "Minute 18 to 25: the keys and the mail land in one spot",
    asins: ["B07NS5NSPV", "B0CXXHRXYT", "B0922F9F5Z"],
  },
  {
    heading: "Minute 25 to 30: the mirror check",
    asins: ["B00EV5AT6A"],
  },
];

/** The group sums the order section states, read off the same cards. */
const FLOOR_GROUP = priceOf("B0G3FC19DC") + priceOf("B08ZYC549T");
const HOOKS_GROUP = priceOf("B083B9Z9V1") + priceOf("B01NAWARK3");
const AFTER_HOOKS = FLOOR_GROUP + HOOKS_GROUP;
const KEYS_GROUP =
  priceOf("B07NS5NSPV") + priceOf("B0CXXHRXYT") + priceOf("B0922F9F5Z");
const AFTER_KEYS = AFTER_HOOKS + KEYS_GROUP;
const AFTER_SHOE_RACK = AFTER_KEYS + priceOf("B0C3R76MWB");
const AFTER_MIRROR = AFTER_SHOE_RACK + priceOf("B00EV5AT6A");
const AFTER_CABINET = AFTER_MIRROR + priceOf("B0CBRBVL61");

const FIRST_HEADING = "What I would do first";
const FIRST_PARAGRAPHS = [
  "Do not buy ten pieces. Buy in this order.",
  `The floor first, because it is the cheapest and it is the one that keeps the rest of the house clean: the outside mat and the inside mat, ${usd(priceOf("B0G3FC19DC"))} and ${usd(priceOf("B08ZYC549T"))}, ${usd(FLOOR_GROUP)} together.`,
  `Then the hooks: the WEBI rack and the BIRDROCK two-pack, ${usd(priceOf("B083B9Z9V1"))} and ${usd(priceOf("B01NAWARK3"))}, ${usd(HOOKS_GROUP)} together, which brings you to ${usd(AFTER_HOOKS)}. Count the coats before you buy. Five triple hooks is five coats if everyone behaves, and the two-pack is twelve hooks for the house where nobody does.`,
  `Then the keys: the console, the bowl and the tray, ${usd(priceOf("B07NS5NSPV"))}, ${usd(priceOf("B0CXXHRXYT"))} and ${usd(priceOf("B0922F9F5Z"))}, ${usd(KEYS_GROUP)} together, and ${usd(AFTER_KEYS)} running. If you already have a table or a console by the door, skip the console and put that ${usd(priceOf("B07NS5NSPV"))} toward the shoe cabinet instead.`,
  `Then the shoe rack at ${usd(priceOf("B0C3R76MWB"))}, which brings you to ${usd(AFTER_SHOE_RACK)}. The mirror at ${usd(priceOf("B00EV5AT6A"))} comes next, and only if the wall above the console is empty, which brings you to ${usd(AFTER_MIRROR)}. The shoe cabinet at ${usd(priceOf("B0CBRBVL61"))} is the last piece, for the house where three tiers of bamboo are not enough, and it is the ${usd(AFTER_CABINET)}.`,
  "And measure before you order anything that has to fit. The outside mat is 29.5 by 17 inches and the inside mat is 32 by 20, so check the width of the landing and where the door swings. The console is 40 inches wide and the mirror is 37 inches across, so measure the wall and not just the space above the table. The shoe cabinet is 47.2 inches tall, which is taller than most people expect. I would rather you spent ten minutes with a tape measure than a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const WHERE_TAIL = "Forty four pieces in seven sections, prices and ratings checked December 2026.";
const WHERE_CLOSING =
  "By the first Monday of January the entryway is five small systems instead of one pile: shoes on the rack, coats on the hooks, keys in the bowl, mail in the tray, and one look in the mirror on the way out.";
const CLOSING = `Prices and ratings above were read on Amazon on ${READ_DATE_LABEL} and can change. The pieces on the page will be re-read before the next season turns.`;

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Journal", href: "/blog" },
  { label: H1 },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  name: TITLE,
  headline: H1,
  description: META_DESCRIPTION,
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

export const Route = createFileRoute("/blog/entryway-reset")({
  head: () => {
    const seo = generateStaticMetadata(TITLE, META_DESCRIPTION, BLOG_PATH, {
      image: HERO_JPG,
      imageWidth: HERO_WIDTH,
      imageHeight: HERO_HEIGHT,
      ogType: "article",
      publishedTime: DATE_PUBLISHED,
      author: AUTHOR_NAME,
    });
    return { meta: seo.meta, links: seo.links };
  },
  component: EntrywayResetPost,
});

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

function EntrywayResetPost() {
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
              {H1}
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
            <Prose lines={OPENING} />
          </header>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {RESET_HEADING}
            </h2>
            <Prose lines={RESET_PARAGRAPHS} />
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
              dates={ITEMS.map((item) => item.verified)}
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
                  const item = BY_ASIN.get(asin);
                  if (!item) return null;
                  const index =
                    ITEMS.findIndex((card) => card.asin === asin) + 1;
                  return (
                    <JournalFindCard
                      key={asin}
                      asin={item.asin}
                      title={item.title}
                      index={index}
                      rating={item.star_rating}
                      reviews={item.review_count}
                      price={item.price}
                      verifiedLabel={verifiedDayLabel(item.verified)}
                      note={FIND_NOTES[item.asin] ?? ""}
                      href={item.product_path}
                      imageUrl={item.image_url}
                      linkLabel="View this piece"
                    />
                  );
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
              Every piece above is on the entryway page, with the date the page
              carries:{" "}
              <a href={GUIDE_PATH} className={linkClass}>
                {GUIDE_LABEL}
              </a>
              . {WHERE_TAIL}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              If you want the whole hallway as one edit, that is{" "}
              <a href={EDIT_PATH} className={linkClass}>
                {EDIT_LABEL}
              </a>{" "}
              and the post that goes with it,{" "}
              <a href={EDIT_POST_PATH} className={linkClass}>
                {EDIT_POST_LABEL}
              </a>
              . The two lists share one piece, the mirror, because the entryway
              page has one mirror and the last step of the reset is the mirror
              check. The edit also has a list on my Amazon storefront:{" "}
              <a
                href={STOREFRONT_LIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                {STOREFRONT_LIST_LABEL}
              </a>
              .
            </p>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              {WHERE_CLOSING}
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
