import { createFileRoute } from "@tanstack/react-router";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { trackAffiliateClick } from "~/lib/analytics";
import { SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { GIFT_BASKETS_FOR_HER_LIST, isListReady } from "~/lib/storefront-lists";
import pageData from "~/data/gifts-for-her/manifest.json";
import pageCopy from "~/data/gifts-for-her/copy.json";

/**
 * Gift guide: "Gifts for Her" (built 2026-12-05).
 *
 * Every product fact on this page is read from src/data/gifts-for-her/
 * manifest.json, which is the merchandiser's live read of the Amazon listings on
 * 2026-12-05 (curation/gifts-for-her-2026-11-30/
 * gifts-for-her-verified-manifest-2026-12-05.json). Nothing here is typed by
 * hand and nothing is rounded: the lounge set prints its honest 4.2 because the
 * owner named it the exception to the 4.3 bar.
 *
 * The page copy, the editorial line on each card and the alt text on each
 * product photo come from src/data/gifts-for-her/copy.json, which is
 * page-copy-2026-12-05.json from the same folder. The two files are the only
 * sources for this page.
 *
 * Shape: the twelve-piece grid is rows 2, 3 and 5 to 14 of the manifest in that
 * order; the lounge set (row 1) sits in its own small section beneath, so the
 * page never asks it to pass a bar the owner has already ruled it does not meet.
 * The Thymes Frasier Fir candle (row 4) is parked until it has a buy box and is
 * not on this page.
 *
 * The storefront list card is wired in ~/lib/storefront-lists with the
 * gift-baskets-for-her key and this page as its pageHref. The owner has not sent
 * the list URL yet, so the card is gated on isListReady() and renders nothing
 * until it is: no guessed, invented or re-tagged link. The day the link arrives
 * it is one line in that file and the card appears here.
 */

const PAGE_PATH = "/gifts-for-her";
const HERO_JPG = "/images/gifts-for-her-hero-2026-12.jpg";
const HERO_WEBP = "/images/gifts-for-her-hero-2026-12.webp";
const HERO_ALT =
  "A chunky brown knit throw draped over a cream boucle armchair beside a small side table and a framed line drawing.";

type CardItem = {
  asin: string;
  order: number;
  title: string;
  editorial_line: string;
  image_alt: string;
  image_url: string;
  star_rating: number;
  review_count: number;
  price: string;
  price_usd: number;
  buy_box: boolean;
  url: string;
  verified: string;
};

type PageData = {
  verified: string;
  verified_label: string;
  grid_asins: string[];
  secondary_asin: string;
  items: CardItem[];
};

type PageCopy = {
  h1: string;
  eyebrow: string;
  intro: string[];
  grid_heading: string;
  grid_line: string;
  secondary_heading: string;
  secondary_line: string;
  list_card: { heading: string; line: string };
  email_capture: { heading: string; line: string };
  seo_title: string;
  seo_description: string;
  cards: Record<string, string>;
};

const data = pageData as unknown as PageData;
const copy = pageCopy as unknown as PageCopy;

const byAsin = new Map(data.items.map((item) => [item.asin, item]));

/* The three Christmas pieces this page leaves off for the season (owner call
   2026-12-26): the Pine Tartan throw (B07TZL35QZ), A Christmas Carol Deluxe
   Gift Edition (1441339701) and the Lenox Holiday dinner plates (B00E8HTRZ0).
   Page-only: the manifest and its copy stay as they are, the three rows stay in
   the catalog and on the holiday collection, and they return to this page next
   fall: delete an ASIN from this list and its card is back. */
const PAGE_HIDDEN_ASINS: readonly string[] = [
  "B07TZL35QZ",
  "1441339701",
  "B00E8HTRZ0",
];

/** The grid cards, in the manifest's own order. */
const GRID = data.grid_asins
  .filter((asin) => !PAGE_HIDDEN_ASINS.includes(asin))
  .map((asin) => byAsin.get(asin))
  .filter((item): item is CardItem => Boolean(item));

/** The lounge set, in its own section under the grid. */
const SECONDARY = byAsin.get(data.secondary_asin);

/** Every card on the page, for the schema and the footer date. */
const ALL_CARDS = [...GRID, ...(SECONDARY ? [SECONDARY] : [])];

const breadcrumbItems = [{ label: "Home", href: "/" }, { label: copy.h1 }];

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: copy.h1,
  description: copy.seo_description,
  inLanguage: "en-US",
  numberOfItems: ALL_CARDS.length,
  image: `${SITE_URL}${HERO_JPG}`,
  itemListElement: ALL_CARDS.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.title,
    url: item.url,
  })),
};

export const Route = createFileRoute("/gifts-for-her")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 1600,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: GiftsForHerPage,
});

/** Rating stars - same markup and styling as every other gift guide. */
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

function GiftCard({ item }: { item: CardItem }) {
  return (
    <div
      id={`gift-${item.asin}`}
      className="mx-auto flex h-full w-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10 lg:max-w-[320px]"
    >
      {/* The product photo, same treatment as every other gift card: a square
          frame on soft white, the listing image contained inside it, lazily
          loaded. Not a second outbound link. */}
      <div className="aspect-square w-full shrink-0 bg-soft-white">
        <img
          src={item.image_url}
          alt={item.image_alt}
          width={1000}
          height={1000}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain p-3"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
          {item.title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <RatingStars rating={item.star_rating} />
          <span className="text-sm text-warm-gray">
            {item.review_count === 1
              ? "1 rating"
              : `${item.review_count.toLocaleString("en-US")} ratings`}
          </span>
          <span className="text-sm font-semibold text-terracotta">
            {item.price}
          </span>
        </div>
        <p className="mt-1 text-xs text-taupe">
          {`Verified ${data.verified_label}`}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
          {copy.cards[item.asin]}
        </p>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
          onClick={() =>
            trackAffiliateClick({
              productId: item.asin,
              name: item.title,
              price: item.price_usd,
              context: "guide:gifts-for-her",
              destinationUrl: item.url,
              eventId: `amz-click-gifts-for-her-${item.asin}`,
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

function GiftsForHerPage() {
  /* Site chrome (audit, 2026-12-10): the guide template carries the page, not
     the header and footer, so a visitor arriving from a pin had no way to move
     around the site. The chrome goes here, around the page, so the shared
     template and the pages already carrying it render exactly as before. */
  return (
    <>
      <Header />
      <main>
      <Breadcrumbs items={breadcrumbItems} />
      <div className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <header>
            <div className="mx-auto max-w-5xl">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
                {copy.eyebrow}
              </p>
              <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
                {copy.h1}
              </h1>
            </div>
            <picture>
              {/* The 250px band in the room page's 1600px column (owner sizing
                  audit, 2026-12-30), the same band /self-care-gifts carries.
                  The declared size stays the file's real 1600x1600, so the crop
                  is the frame's and never a claim about the art. */}
              <source srcSet={HERO_WEBP} type="image/webp" />
              <img
                src={HERO_JPG}
                alt={HERO_ALT}
                width={1600}
                height={1600}
                loading="eager"
                decoding="async"
                className="mt-8 h-[250px] w-full rounded-2xl object-cover"
              />
            </picture>
            <div className="mx-auto max-w-5xl">
              {copy.intro.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-7 text-lg leading-relaxed text-warm-gray"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </header>

          {/* The gift edit: nine pieces while the three Christmas cards are held. */}
          <section className="mt-12 border-t border-beige/30 pt-10">
            <div className="mx-auto max-w-5xl">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {copy.grid_heading}
              </h2>
              <p className="mt-3 max-w-2xl text-lg leading-relaxed text-warm-gray">
                {copy.grid_line}
              </p>
            </div>
            <div className={`mt-8 ${ROOM_GRID}`}>
              {GRID.map((item) => (
                <div key={item.asin} className={ROOM_GRID_CELL}>
                  <GiftCard item={item} />
                </div>
              ))}
            </div>
          </section>

          {/* The lounge set, in its own section: the owner's named exception to
              the 4.3 star bar, printing its honest 4.2. */}
          {SECONDARY ? (
            <section className="mt-14 border-t border-beige/30 pt-10">
              <div className="mx-auto max-w-5xl">
                <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                  {copy.secondary_heading}
                </h2>
                <p className="mt-3 max-w-2xl text-lg leading-relaxed text-warm-gray">
                  {copy.secondary_line}
                </p>
              </div>
              <div className={`mt-8 ${ROOM_GRID}`}>
                <div className={ROOM_GRID_CELL}>
                  <GiftCard item={SECONDARY} />
                </div>
              </div>
            </section>
          ) : null}

          {/* The list card, once the owner's list URL is in hand. It is gated on
              isListReady() so no guessed link can ever ship: today the card is
              not rendered at all. */}
          {isListReady(GIFT_BASKETS_FOR_HER_LIST) ? (
            <section className="mx-auto max-w-5xl mt-12 border-t border-beige/30 pt-8">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                The whole list in one place
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-warm-gray sm:text-base">
                {copy.list_card.line}
              </p>
              <StorefrontListCard
                list={GIFT_BASKETS_FOR_HER_LIST}
                level={3}
                toPage={false}
                className="mt-6"
              />
            </section>
          ) : null}

          {/* The page's single Amazon Associates disclosure, at the bottom. */}
          <div className="mx-auto max-w-5xl mt-12 border-t border-beige/30 pt-6">
            <AmazonDisclosure variant="inline" checked={data.verified} />
          </div>

          <p className="mx-auto max-w-5xl mt-4 text-xs italic leading-relaxed text-taupe">
            {`Prices and ratings above were read on Amazon on ${data.verified_label} and can change.`}
          </p>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
          />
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
