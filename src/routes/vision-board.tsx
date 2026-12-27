import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalChips } from "~/components/JournalChips";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import { SITE_URL, getFAQSchema } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import listManifest from "~/data/vision-board/list-manifest.json";
import cardCopy from "~/data/vision-board/card-copy.json";

/**
 * "The 2027 Vision Board" at /vision-board
 * (brief /home/team/shared/briefs/vision-board-2026-12-25-engineer.md).
 *
 * Crystal approved a new page for the vision board pieces she sent on December
 * 24. The page sits in the same family as /new-years-eve (a thin route reading
 * its own list-manifest.json and card-copy.json) and carries the page-level
 * copy the laundry and small-bathroom pages carry: eyebrow, two-paragraph
 * intro, grid heading and line, the cards, the FAQ block with its FAQPage
 * JSON-LD, one disclosure, the email capture and a verified stamp read off the
 * cards.
 *
 * Every product fact comes from src/data/vision-board/list-manifest.json: rows
 * 1 to 18 with status fit in the wiring batch of 2026-12-24, with the DreamCraft
 * 2027 edition (B0HRPFPYHK, read live 2026-12-25) swapped in for the 2025
 * edition on Crystal's call of 2026-12-25. The editorial lines and the
 * page-level copy come from card-copy.json, keyed by ASIN.
 *
 * No storefront list card: this batch came from her screenshots, not an Amazon
 * storefront list, so there is no list_url and none is wired.
 *
 * Every count, total and date on the page is summed from the cards at render
 * time, so none of them can drift from what is actually on the page.
 */

const PAGE_PATH = "/vision-board";
const HERO_JPG = "/images/vision-board-hero-band.jpg";
const HERO_WEBP = "/images/vision-board-hero-band.webp";
const HERO_ALT =
  "A large oat linen pinboard pinned with cream cards, torn paper scraps, sage fabric swatches and small warm photographs hangs on a cream wall above a light oak table with a stoneware mug, a ceramic vase of dried grasses, brass scissors and a folded linen cloth beside a sunlit window.";
const HERO_WIDTH = 1600;
const HERO_HEIGHT = 900;

/** House gates: 4.3 stars or better, a live buy box, no padding. */
const MIN_STARS = 4.3;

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
  url: string;
  appears_on_page: boolean;
  image_url?: string | null;
  image_alt?: string | null;
};

type Manifest = {
  list_name: string;
  list_url: string | null;
  verified: string;
  items: ManifestItem[];
};

type PageCopy = {
  h1: string;
  eyebrow: string;
  intro: string[];
  grid_heading: string;
  grid_line: string;
  email_capture: { heading: string; line: string };
  seo_title: string;
  seo_description: string;
  faq: { heading: string; items: { question: string; answer: string }[] };
  /** The approved editorial line for each piece, keyed by ASIN. */
  cards: Record<string, string>;
};

const manifest = listManifest as unknown as Manifest;
const copy = cardCopy as unknown as PageCopy;

/**
 * The seventeen cards, in the manifest's own order: a piece with no live buy
 * box or a rating under the house gate does not print, and a card with no
 * approved line is a build failure rather than an empty card.
 */
const CARDS = manifest.items
  .filter(
    (item) =>
      item.appears_on_page &&
      item.buy_box &&
      (item.star_rating === null || item.star_rating >= MIN_STARS),
  )
  .map((item) => {
    const line = copy.cards[item.asin];
    if (!line) {
      throw new Error(`The 2027 Vision Board: no approved copy for ASIN ${item.asin}`);
    }
    return { ...item, line };
  });

/** The card count and the total, summed from the cards, never typed. */
const PIECE_COUNT = CARDS.length;
const PIECE_TOTAL = CARDS.reduce((sum, item) => sum + item.price_usd, 0);
const PIECE_TOTAL_LABEL = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format(PIECE_TOTAL);

/** The count in words, filled from the cards, never typed into the copy file. */
const COUNT_WORDS = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
  "Twenty",
];
const COUNT_WORD = COUNT_WORDS[PIECE_COUNT] ?? String(PIECE_COUNT);

/** The dates the cards were actually read, read off the cards themselves. */
const VERIFIED_DATES = [...new Set(CARDS.map((item) => item.verified))].sort();

function dateLabel(iso: string): string {
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

const VERIFIED_LABEL = VERIFIED_DATES.map(dateLabel).join(" and ");
const VERIFIED_LATEST = VERIFIED_DATES[VERIFIED_DATES.length - 1] ?? manifest.verified;

/** Fills the copy's tokens from the cards (owner decision 113). */
function fill(text: string): string {
  return text
    .replaceAll("{count_word}", COUNT_WORD)
    .replaceAll("{count_word_lower}", COUNT_WORD.toLowerCase())
    .replaceAll("{count}", String(PIECE_COUNT))
    .replaceAll("{total}", PIECE_TOTAL_LABEL)
    .replaceAll("{verified}", VERIFIED_LABEL);
}

const PAGE_TITLE = fill(copy.h1);
const SEO_TITLE = fill(copy.seo_title);
const SEO_DESCRIPTION = fill(copy.seo_description);

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Shop the Edits", href: "/collections" },
  { label: PAGE_TITLE },
];

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: PAGE_TITLE,
  description: SEO_DESCRIPTION,
  inLanguage: "en-US",
  numberOfItems: PIECE_COUNT,
  image: `${SITE_URL}${HERO_JPG}`,
  itemListElement: CARDS.map((item, index) => {
    const href = listProductPath(LIST_PAGE.visionBoard, item.asin);
    return {
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      url: href ? `${SITE_URL}${href}` : item.url,
    };
  }),
};

export const Route = createFileRoute("/vision-board")({
  head: () => {
    const seo = generateStaticMetadata(SEO_TITLE, SEO_DESCRIPTION, PAGE_PATH, {
      image: HERO_JPG,
      imageWidth: HERO_WIDTH,
      imageHeight: HERO_HEIGHT,
    });
    return { meta: seo.meta, links: seo.links };
  },
  component: VisionBoardPage,
});

/** Rating stars - same markup and styling as every other guide card. */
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
            strokeWidth="1.5"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        ))}
      </div>
      <span className="sr-only">{rating} out of 5 stars</span>
    </div>
  );
}

function VisionBoardCard({ item }: { item: ManifestItem & { line: string } }) {
  /* Every card links to its own piece's page on this site (owner decision 97),
     so a vision board pin can be product-tagged and the shopper lands on our
     page. The path is read from the same record the card prints, so a card can
     never point at a page that does not exist. */
  const productHref = listProductPath(LIST_PAGE.visionBoard, item.asin);
  return (
    <div
      id={`find-${item.asin}`}
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10"
    >
      {/* The product photo, same treatment as every other list page: square
          frame on soft white, the listing image contained inside it, lazily
          loaded. The photo is not a second outbound link: the one affiliate
          anchor is on the product page. */}
      <div className="aspect-square w-full shrink-0 bg-soft-white">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.image_alt ?? item.title}
            width={1000}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span aria-hidden="true" className="font-serif text-4xl italic text-warm-gray">
              {item.title.charAt(0)}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
          {item.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          {item.star_rating !== null ? (
            <>
              <RatingStars rating={item.star_rating} />
              <span className="text-sm text-warm-gray">
                {item.review_count === null
                  ? "Review count not shown on the listing"
                  : item.review_count === 1
                    ? "1 rating"
                    : `${item.review_count.toLocaleString("en-US")} ratings`}
              </span>
            </>
          ) : (
            <span className="text-sm italic text-warm-gray">
              No star rating on the listing yet
            </span>
          )}
          <span className="text-sm font-semibold text-terracotta">
            {item.price}
          </span>
        </div>
        <p className="mt-1 text-xs text-taupe">
          {`Verified ${dateLabel(item.verified)}`}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
          {item.line}
        </p>
        <a
          href={productHref ?? item.url}
          {...(productHref
            ? {}
            : { target: "_blank", rel: "noopener noreferrer sponsored" })}
          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
        >
          {productHref ? "View this piece" : "Shop on Amazon"}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width={13}
            height={13}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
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

function VisionBoardPage() {
  const faqSchema = getFAQSchema(copy.faq.items);
  return (
    <>
      <Header />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
        <Breadcrumbs items={breadcrumbItems} />
        <div className="bg-cream py-8 sm:py-12">
          {/* The article reads in its 5xl column; the product grid runs at the
              room page width (1600px), so every card is the room card size
              and a lone last card sits left-aligned (owner, 2026-12-27). */}
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl">
            <header>
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
                {copy.eyebrow}
              </p>
              <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
                {PAGE_TITLE}
              </h1>
              {/* Her own art, wired as delivered: 1600x900, WebP first with a
                  JPEG fallback, shown at its own 16:9 shape. */}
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
              {copy.intro.map((paragraph) => (
                <p
                  key={fill(paragraph)}
                  className="mt-7 text-lg leading-relaxed text-warm-gray"
                >
                  {fill(paragraph)}
                </p>
              ))}
            </header>

            {/* The pieces, in the manifest's order. */}
            <section className="mt-12 border-t border-beige/30 pt-10">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {fill(copy.grid_heading)}
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-warm-gray">
                {`${PIECE_COUNT} pieces, ${PIECE_TOTAL_LABEL} together, every figure read live on Amazon on ${VERIFIED_LABEL}.`}
              </p>
              <p className="mt-3 text-lg leading-relaxed text-warm-gray">
                {fill(copy.grid_line)}
              </p>
              <div id="the-finds" className="mt-8 scroll-mt-24">
                <JournalChips
                  ariaLabel="The 2027 Vision Board sections"
                  chips={[
                    {
                      label: "Shop All",
                      href: "#the-finds",
                      count: PIECE_COUNT,
                      current: true,
                    },
                  ]}
                />
              </div>
            </section>
            </div>

            {/* The room-page product grid: four across at the room card size,
                a lone last card left-aligned (owner, 2026-12-27). */}
            <div className={ROOM_GRID}>
              {CARDS.map((item) => (
                <div key={item.asin} className={ROOM_GRID_CELL}>
                  <VisionBoardCard item={item} />
                </div>
              ))}
            </div>

            <div className="mx-auto max-w-5xl">
            {/* The two questions, with the FAQPage schema above. */}
            <section
              aria-labelledby="faq-heading"
              className="mt-12 border-t border-beige/30 pt-8"
            >
              <h2
                id="faq-heading"
                className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
              >
                {copy.faq.heading}
              </h2>
              <dl className="mt-6 space-y-6">
                {copy.faq.items.map((faq) => (
                  <div
                    key={faq.question}
                    className="rounded-xl border border-beige/20 bg-white p-5 shadow-sm"
                  >
                    <dt className="font-serif text-base font-semibold text-warm-dark">
                      {faq.question}
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-warm-gray">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* The page's single Amazon Associates disclosure. */}
            <div className="mt-12 border-t border-beige/30 pt-6">
              <AmazonDisclosure variant="inline" checked={VERIFIED_LATEST} />
            </div>

            <p className="mt-4 text-xs italic leading-relaxed text-taupe">
              {`Prices and ratings above were read on Amazon on ${VERIFIED_LABEL} and can change.`}
            </p>

            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
            />
          </div>
          </div>
        </div>
        <EmailSignup
          heading={copy.email_capture.heading}
          line={copy.email_capture.line}
        />
      </main>
      <Footer />
    </>
  );
}
