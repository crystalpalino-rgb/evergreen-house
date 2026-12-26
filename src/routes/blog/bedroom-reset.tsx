import { createFileRoute } from "@tanstack/react-router";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalFindCard } from "~/components/JournalFindCard";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import postData from "~/data/blog/bedroom-reset.json";

/**
 * Blog post: "The Bedroom Reset: A Calmer Room Before the New Year".
 *
 * Built from the approved draft
 * /home/team/shared/content/bedroom-reset-post-draft-2026-12-25.md (Crystal's
 * approval, 2026-12-26, decision 187) with the fresh live reads of
 * 2026-12-26 in /home/team/shared/content/blog-posts-price-refresh-2026-12-26.md:
 * every card's stars, review count and price is that read, restamped as
 * December 26, 2026, and every total, group sum, range and median below is
 * derived from those same figures so no card and no sentence can disagree.
 *
 * The post is live at its URL now and joins the Journal index by itself on
 * Wednesday, December 30, 2026, through src/lib/blog-schedule.ts.
 *
 * Every shoppable piece points at its own /product/<slug> page, so the tagged
 * Amazon button lives on our own page and the post carries no bare Amazon link.
 * The hero is the bedroom room page's own art, WebP first with its JPEG
 * fallback. One AmazonDisclosure sits before the first shoppable link.
 */

const BLOG_SLUG = "bedroom-reset";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2026-12-30";
const DATE_PUBLISHED_LABEL = "December 30, 2026";
const AUTHOR_NAME = "Crystal Costa";

const READ_DATE_LABEL = "December 26, 2026";

const TITLE = "Bedroom Reset: A Calmer Room Before the New Year";
const H1 = "The Bedroom Reset: A Calmer Room Before the New Year";

const HERO_JPG = "/images/bedroom-hero-2026-12.jpg";
const HERO_WEBP = "/images/bedroom-hero-2026-12.webp";
const HERO_WIDTH = 1600;
const HERO_HEIGHT = 1600;
const HERO_ALT =
  "A calm bedroom in warm neutral tones with a made bed, layered pillows, a knit throw folded across the foot and soft light from a window.";

const GUIDE_PATH = "/room/bedroom";
const GUIDE_LABEL = "Bedroom";
const EDIT_PATH = "/collections/cozy-bedroom-edit";
const EDIT_LABEL = "Cozy Bedroom Edit";
const EDIT_POST_PATH = "/blog/cozy-bedroom-ideas";
const EDIT_POST_LABEL = "Cozy Bedroom Ideas";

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

const TOTAL_USD = ITEMS.reduce((sum, item) => sum + item.price_usd, 0);
const PRICE_MIN = Math.min(...ITEMS.map((item) => item.price_usd));
const PRICE_MAX = Math.max(...ITEMS.map((item) => item.price_usd));
const RATING_MIN = Math.min(...ITEMS.map((item) => item.star_rating));
const RATING_MAX = Math.max(...ITEMS.map((item) => item.star_rating));
const REVIEW_MIN = Math.min(...ITEMS.map((item) => item.review_count));
const REVIEW_MAX = Math.max(...ITEMS.map((item) => item.review_count));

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
  B00XK9CO16: "the fitted sheet",
  B00S1TC442: "the duvet insert",
  B0D3LL9T12: "the Bedsure duvet cover",
  B0FDQP5ZD7: "the MIULEE lumbar cover",
  B0D73Z5G2J: "the MoonRest insert",
  B0G1XHWXR1: "the waffle throw",
  B0GS5N19HF: "the Decofy nightstand set",
  B07TFJV9JJ: "the leather valet tray",
  B097XL8XS9: "the ceramic lamp",
  B0DSWC1HQM: "the area rug",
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
  B00XK9CO16:
    "Deep pocket, soft microfiber, white, sold as the fitted sheet only. It is the cheapest piece on the list and the layer that wears out first, so replacing it on its own keeps the rest of the set in service. Deep pockets are the point: a mattress with a topper or a thicker profile is where standard sheets give up and the corners pull loose by 2am.",
  B00S1TC442:
    "Box stitched so the fill stays where it belongs, corner tabs so it ties into a cover and nothing bunches at the foot, and 88 by 88 inches, which sits inside a standard queen cover. It is the quiet workhorse under everything else on the bed. It also works alone as a white comforter with a throw folded across the end, which is the cheapest version of this whole post.",
  B0D3LL9T12:
    "White, double brushed, zipper closure, and 98 by 98 inches, so the fabric falls past the mattress on three sides instead of stopping short at the corner. Two matching shams are in the box and there is no comforter in it, which is why the insert above is on this list. This is the piece that makes the bed look dressed rather than made.",
  B0FDQP5ZD7:
    "One long natural beige cover, 14 by 36 inches, and it is the cover only. One long lumbar across the width of the bed is the smallest change with the biggest effect on a made bed, and the woven texture stays quiet enough to sit over any duvet color. It is one of the three pieces at the lowest rating here, 4.4, and the only 14x36 cover on the bedroom page, so I am keeping it and telling you the number.",
  B0D73Z5G2J:
    "The insert for the cover above, and the reason a long sham sits up instead of collapsing into the duvet. Down alternative, so it has the soft give of feather without the quills, and it holds its rectangle through the night. It is also the back support when you are reading against the headboard, which is the second job nobody buys it for.",
  B0G1XHWXR1:
    "Cotton knit, 60 by 80 inches, in a tan that sits between warm and cool bedding. The waffle knit is dense enough to stay put over the foot of the bed and light enough to leave on the chair, and the texture catches afternoon light in a way a flat weave cannot. It is the only waffle throw on the bedroom page.",
  B0GS5N19HF:
    "Two walnut nightstands, two drawers each, and the listing names a charging station in the set. It is the most expensive piece on this list and the only one that replaces furniture. If your nightstands are fine, skip this and put the $116.99 toward the bed instead. If you are still using a plastic bin as a bedside table, this is the piece that makes the room look like a bedroom.",
  B07TFJV9JJ:
    "The highest rating on the list. A shallow brown leather rectangle that holds a watch, reading glasses and a phone without looking like a dish. It gives the everyday haul somewhere to land, which is the quiet reason a bedside table stays tidy. This is the smallest purchase here and the one that changes your morning.",
  B097XL8XS9:
    "One ceramic lamp, 21 inches tall, off white with a cream shade for warm bedside light. The bedroom page's own note says two low lamps beat one overhead light, and if you are starting from a ceiling fixture and nothing else, this is the one to put on the nightstand. It is the only ceramic lamp on the page.",
  B0DSWC1HQM:
    "The only rug on the bedroom page, and the last piece I would buy. A faded vintage floral in soft beige, low pile, non slip, washable, 8 by 10 feet. It grounds the room and gives you something soft underfoot beside the bed, which is a January thing more than a December thing. Measure the floor before you order, because 8 by 10 is a real rug and not a mat.",
};

const META_DESCRIPTION = `A bedroom reset before the new year: ${COUNT_WORD} pieces read live on ${READ_DATE_LABEL}, ${usd(TOTAL_USD)} together, from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)}, all rated ${RATING_MIN} or better.`;

const OPENING = [
  "The bedroom is the room that decides how the week starts, and the last week of December is when it usually looks like the room nobody got to. It is also the room where a short reset goes furthest, because it is the one you come back to at the end of every day.",
  `So before the new year I do the reset in the order that sticks: the bed, the layer that finishes it, the bedside, the light, the floor. ${COUNT_WORD.charAt(0).toUpperCase() + COUNT_WORD.slice(1)} pieces, ${usd(TOTAL_USD)} together, and every price and rating below was read on ${READ_DATE_LABEL}. No renovation, no new color scheme, and nothing Christmas that has to come back down on the 26th.`,
];

const RESET_HEADING = "What a bedroom reset is, and what it is not";
const RESET_PARAGRAPHS = [
  "A reset is not a makeover. It is putting the room back to the one thing it has to do: help you sleep and start the morning calm. That is why the order matters. The bed comes first because you touch it every night. Then the one layer that makes it look finished instead of flat. Then the two things you look at from the bed, the nightstand and the lamp. The floor last.",
  "What I left out of this list: anything that needs a drill, anything seasonal, and anything I have not read live. There are 45 pieces on the bedroom page and this is the ten I would start with.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  `All ${COUNT_WORD} were read on their live listings on ${READ_DATE_LABEL}: star rating, review count, price and buy box. All ${COUNT_WORD} came back at 4.3 stars or better with a live buy box, and this list ships at ${COUNT_WORD} with nothing padded to get there. The pieces run from ${usd(PRICE_MIN)} to ${usd(PRICE_MAX)} and come to ${usd(TOTAL_USD)} together. The median price is ${usd(MEDIAN_USD)}. Ratings run from ${RATING_MIN} to ${RATING_MAX}. Review counts run from ${count(REVIEW_MIN)} to ${count(REVIEW_MAX)}. Nothing is rounded up, and every figure below is the number that was on the listing that day.`,
  "Three things worth saying plainly rather than letting you find them.",
  `The thinnest review sample here is ${proseName(THINNEST)} at ${count(THINNEST.review_count)} ratings. That is a small number, and it is on the list because it is the only oversized queen cover on the bedroom page, and 98 by 98 inches is the whole reason a standard mattress starts looking properly dressed. Next thinnest is ${proseName(SECOND_THINNEST)} at ${count(SECOND_THINNEST.review_count)} ratings, which is the insert the lumbar cover needs. The lowest rating here is ${RATING_MIN}, and it sits on ${COUNT_WORDS[LOW_RATED.length] ?? LOW_RATED.length} pieces: ${LOW_RATED_LINE}. All ${COUNT_WORDS[LOW_RATED.length] ?? LOW_RATED.length} clear the 4.3 bar I build to.`,
  `The two biggest samples are ${proseName(BIGGEST)} at ${count(BIGGEST.review_count)} ratings and ${proseName(SECOND_BIGGEST)} at ${count(SECOND_BIGGEST.review_count)}. When a sheet and a duvet insert have been bought and rated six figures of times, the risk is not the product. It is whether it fits your mattress and your bed.`,
  "All ten read In Stock with nothing low. There are no stock counts to write into this post, and nothing here is a reason to hurry you.",
];

const PIECE_SECTIONS: { heading: string; asins: string[] }[] = [
  {
    heading: "The bed itself, bottom to top",
    asins: ["B00XK9CO16", "B00S1TC442", "B0D3LL9T12"],
  },
  {
    heading: "The layer that finishes the bed",
    asins: ["B0FDQP5ZD7", "B0D73Z5G2J", "B0G1XHWXR1"],
  },
  {
    heading: "The bedside, and the light",
    asins: ["B0GS5N19HF", "B07TFJV9JJ", "B097XL8XS9"],
  },
  {
    heading: "The floor",
    asins: ["B0DSWC1HQM"],
  },
];

/** The group sums the order section states, read off the same cards. */
const BED_GROUP =
  priceOf("B00XK9CO16") + priceOf("B00S1TC442") + priceOf("B0D3LL9T12");
const LAYER_GROUP = priceOf("B0FDQP5ZD7") + priceOf("B0D73Z5G2J");
const LAYER_AND_THROW = LAYER_GROUP + priceOf("B0G1XHWXR1");
const AFTER_BED_AND_LAYER = BED_GROUP + LAYER_AND_THROW;
const BEDSIDE_GROUP =
  priceOf("B0GS5N19HF") + priceOf("B07TFJV9JJ") + priceOf("B097XL8XS9");
const AFTER_BEDSIDE = AFTER_BED_AND_LAYER + BEDSIDE_GROUP;
const AFTER_RUG = AFTER_BEDSIDE + priceOf("B0DSWC1HQM");

const FIRST_HEADING = "What I would do first";
const FIRST_PARAGRAPHS = [
  "Do not buy ten pieces. Buy in this order.",
  `The bed first: the fitted sheet, the insert and the cover, ${usd(priceOf("B00XK9CO16"))} plus ${usd(priceOf("B00S1TC442"))} plus ${usd(priceOf("B0D3LL9T12"))}, ${usd(BED_GROUP)} together. That is the whole bed for under $70 and it is the reset.`,
  `Then the layer: the lumbar cover and its insert, ${usd(priceOf("B0FDQP5ZD7"))} and ${usd(priceOf("B0D73Z5G2J"))}, ${usd(LAYER_GROUP)} together, and the throw at ${usd(priceOf("B0G1XHWXR1"))}. That is ${usd(LAYER_AND_THROW)} more and brings you to ${usd(AFTER_BED_AND_LAYER)}.`,
  `The bedside comes next: the nightstand set, the tray and the lamp, ${usd(priceOf("B0GS5N19HF"))}, ${usd(priceOf("B07TFJV9JJ"))} and ${usd(priceOf("B097XL8XS9"))}, ${usd(BEDSIDE_GROUP)} together, which brings the total to ${usd(AFTER_BEDSIDE)}. Then the rug at ${usd(priceOf("B0DSWC1HQM"))}, which is the ${usd(AFTER_RUG)}.`,
  "And measure before you order anything that spans something. The cover is 98 by 98 for a queen, the insert is 88 by 88 and goes inside a standard queen cover, the lumbar cover and insert are both 14 by 36 and sold separately, and the rug is 8 by 10. I would rather you spent ten minutes with a tape measure than a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const WHERE_TAIL = "Forty five pieces in seven sections, prices and ratings checked December 2026.";
const WHERE_CLOSING =
  "By the first Monday of January the room is back to the one thing it has to do: help you sleep and start the morning calm. That is what the reset is for.";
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

export const Route = createFileRoute("/blog/bedroom-reset")({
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
  component: BedroomResetPost,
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

function BedroomResetPost() {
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
              Every piece above is on the bedroom page, with the date the page
              carries:{" "}
              <a href={GUIDE_PATH} className={linkClass}>
                {GUIDE_LABEL}
              </a>
              . {WHERE_TAIL}
            </p>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              If you want the softer version of this room, the one built for a
              Wednesday night in February, that is the{" "}
              <a href={EDIT_PATH} className={linkClass}>
                {EDIT_LABEL}
              </a>{" "}
              and the post that goes with it,{" "}
              <a href={EDIT_POST_PATH} className={linkClass}>
                {EDIT_POST_LABEL}
              </a>
              . The two lists share no products: this reset is ten different
              pieces, and it is the one that includes the floor and the bedside.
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
