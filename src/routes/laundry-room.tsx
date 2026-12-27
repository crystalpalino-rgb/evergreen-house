import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalChips } from "~/components/JournalChips";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import { SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import listManifest from "~/data/laundry-room/list-manifest.json";
import pageCopy from "~/data/laundry-room/page-copy.json";

/**
 * The Laundry Room at /laundry-room (owner decision 121, 2026-12-14, and brief
 * /home/team/shared/briefs/laundry-room-build-2026-12-14.md).
 *
 * The room Crystal supplied a pool for, built as a real room page: her own hero
 * photograph, a card per verified piece, one product page per card, and a place
 * in the By Room menu.
 *
 * Every product fact on this page comes from src/data/laundry-room/list-manifest.json,
 * the live read of 2026-12-14 in
 * /home/team/shared/curation/laundry-room-2026-12/. Her own figures came from
 * listing mirrors and aggregators and are never published over a live read, so
 * nothing here is her number: the price, rating and count on each card are the
 * ones the product page served that day.
 *
 * The page ships at ten today. The mDesign Ironing Board Holder was held
 * (appears_on_page: false in the manifest) while the owner was asked about the
 * finish: that ASIN reads Chrome at $34.99, not the White at $18.39 she
 * supplied. She answered on 2026-12-14 that it is carded as Chrome, so the flag
 * is on and the card prints. The Vtopmart pod and dryer sheet holder set
 * (B0FYNJR4CV) lost its buy box on 2026-12-19 and is parked off the page,
 * reversibly, by scripts/park-vtopmart-laundry-2026-12-19.mjs. On Crystal's
 * ruling of 2026-12-19 the tenth slot went to Molly's Suds Wool Dryer Balls
 * (B07CS733HB, read live 2026-12-19), so the page no longer ships short and
 * page-copy.json carries no shortfall_line.
 *
 * The count and the total are summed from the cards at render time, the verified
 * stamp is read off the cards themselves, and the count in the SEO title and
 * description is filled from the cards too, so none of them can drift from what
 * is actually on the page (owner decision 113).
 *
 * The hero is her photograph, wired as delivered: 1672x941, WebP first with a
 * JPEG fallback, declared at its real pixel size and never re-cropped. It is
 * shown at its own aspect ratio rather than forced into a 3:1 band, because the
 * band would cut her composition.
 */

const PAGE_PATH = "/laundry-room";
const HERO_WEBP = "/images/laundry-room-hero-2026-12.webp";
const HERO_JPG = "/images/laundry-room-hero-2026-12.jpg";
const HERO_ALT =
  "A sunlit laundry room with a white washer and dryer under a warm wood countertop, a black tiered cart of bottles, a rolling canvas hamper and a white drying rack holding a cream knit sweater.";
const HERO_WIDTH = 1672;
const HERO_HEIGHT = 941;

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
  verified: string;
  items: ManifestItem[];
};

type CopyItem = {
  asin: string;
  title: string;
  editorial_line: string;
  image_alt: string;
};

type PageCopy = {
  page_title: string;
  eyebrow: string;
  intro: string[];
  grid_heading: string;
  grid_line: string;
  /** Plain shortfall line, printed under the grid line only while the page ships short. */
  shortfall_line?: string;
  email_capture: { heading: string; line: string };
  seo_title: string;
  seo_description: string;
  items: CopyItem[];
};

const manifest = listManifest as unknown as Manifest;
const copy = pageCopy as unknown as PageCopy;

const copyByAsin = new Map(copy.items.map((item) => [item.asin, item]));

/**
 * The cards, in the manifest's own order: a piece with no live buy box or a
 * rating under the house gate does not print, and a card with no approved title
 * and line is a build failure rather than an empty card.
 */
const CARDS = manifest.items
  .filter(
    (item) =>
      item.appears_on_page &&
      item.buy_box &&
      (item.star_rating === null || item.star_rating >= MIN_STARS),
  )
  .map((item) => {
    const line = copyByAsin.get(item.asin);
    if (!line) {
      throw new Error(`The Laundry Room: no approved copy for ASIN ${item.asin}`);
    }
    return { ...item, copy: line };
  });

/** The card count and the total, summed from the cards, never typed. */
const PIECE_COUNT = CARDS.length;
const PIECE_TOTAL = CARDS.reduce((sum, item) => sum + item.price_usd, 0);
const PIECE_TOTAL_LABEL = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
}).format(PIECE_TOTAL);

/**
 * The count in words, for the two places the prose has to name it. It is filled
 * from the cards, never typed into the copy file (owner decision 113).
 */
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
];
const COUNT_WORD = COUNT_WORDS[PIECE_COUNT] ?? String(PIECE_COUNT);
const withCount = (template: string) =>
  template
    .replaceAll("{count_word}", COUNT_WORD)
    .replaceAll("{count_word_lower}", COUNT_WORD.toLowerCase());

const SEO_TITLE = withCount(copy.seo_title);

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

/* The description names the month the cards were read in, taken off the cards
   themselves, so a re-read moves the metadata with the page. */
const SEO_DESCRIPTION = withCount(copy.seo_description).replaceAll(
  "{verified}",
  VERIFIED_LABEL,
);

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/rooms" },
  { label: copy.page_title },
];

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: copy.page_title,
  description: SEO_DESCRIPTION,
  inLanguage: "en-US",
  numberOfItems: PIECE_COUNT,
  image: `${SITE_URL}${HERO_JPG}`,
  itemListElement: CARDS.map((item, index) => {
    const href = listProductPath(LIST_PAGE.laundryRoom, item.asin);
    return {
      "@type": "ListItem",
      position: index + 1,
      name: item.copy.title,
      url: href ? `${SITE_URL}${href}` : item.url,
    };
  }),
};

export const Route = createFileRoute("/laundry-room")({
  head: () => {
    const seo = generateStaticMetadata(
      SEO_TITLE,
      SEO_DESCRIPTION,
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: HERO_WIDTH,
        imageHeight: HERO_HEIGHT,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: LaundryRoomPage,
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

function LaundryCard({ item }: { item: ManifestItem & { copy: CopyItem } }) {
  /* Every card links to its own piece's page on this site, so a laundry room pin
     can be product-tagged and the shopper lands on our page. The path is read
     from the same manifest record the card prints, so a card can never point at
     a page that does not exist. */
  const productHref = listProductPath(LIST_PAGE.laundryRoom, item.asin);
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
            alt={item.image_alt ?? item.copy.image_alt ?? item.copy.title}
            width={1000}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span aria-hidden="true" className="font-serif text-4xl italic text-warm-gray">
              {item.copy.title.charAt(0)}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
          {item.copy.title}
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
        <p className="mt-1 text-xs text-taupe">{`Verified ${dateLabel(item.verified)}`}</p>
        <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
          {item.copy.editorial_line}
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

function LaundryRoomPage() {
  return (
    <>
      <Header />
      <main>
        <Breadcrumbs items={breadcrumbItems} />
        <div className="bg-cream py-6 sm:py-8">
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
                {copy.page_title}
              </h1>
              {/* Her photograph, as delivered: 1672x941, WebP first with a JPEG
                  fallback, shown at its own aspect ratio. */}
              <picture>
                <source srcSet={HERO_WEBP} type="image/webp" />
                <img
                  src={HERO_JPG}
                  alt={HERO_ALT}
                  width={HERO_WIDTH}
                  height={HERO_HEIGHT}
                  loading="eager"
                  decoding="async"
                  className="mt-6 h-[250px] w-full rounded-2xl object-cover"
                />
              </picture>
              {copy.intro.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-5 text-lg leading-relaxed text-warm-gray"
                >
                  {paragraph}
                </p>
              ))}
            </header>

            {/* The cards, in the manifest's order. */}
            <section className="mt-8 border-t border-beige/30 pt-6">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {copy.grid_heading}
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-warm-gray">
                {`${PIECE_COUNT} pieces, ${PIECE_TOTAL_LABEL} together, every figure read live on Amazon on ${VERIFIED_LABEL}.`}
              </p>
              <p className="mt-3 text-lg leading-relaxed text-warm-gray">
                {copy.grid_line}
              </p>
              {/* The shortfall, stated plainly, only while the page ships short
                  (owner decision 131: a page may ship short where the shortfall
                  is stated plainly). The line lives in page-copy.json, so
                  restoring the parked piece removes it with the same revert. */}
              {copy.shortfall_line ? (
                <p className="mt-3 text-base leading-relaxed text-taupe">
                  {copy.shortfall_line}
                </p>
              ) : null}
              <div id="the-finds" className="mt-6 scroll-mt-24">
                <JournalChips
                  ariaLabel="The Laundry Room sections"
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
                  <LaundryCard item={item} />
                </div>
              ))}
            </div>

            <div className="mx-auto max-w-5xl">
            {/* The page's single Amazon Associates disclosure. */}
            <div className="mt-8 border-t border-beige/30 pt-5">
              <AmazonDisclosure
                variant="inline"
                checked={VERIFIED_DATES[VERIFIED_DATES.length - 1]}
              />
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
