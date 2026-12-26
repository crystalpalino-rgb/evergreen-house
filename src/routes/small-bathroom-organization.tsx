import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import { SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { SMALL_BATHROOM_LIST } from "~/lib/storefront-lists";
import listManifest from "~/data/small-bathroom-organization/list-manifest.json";
import pageCopy from "~/data/small-bathroom-organization/page-copy.json";

/**
 * "Small Bathroom Organization" at /small-bathroom-organization (brief
 * 2026-12-05, /home/team/shared/briefs/small-bathroom-build-2026-12-05.md).
 *
 * A bathroom that organizes itself with no holes in the wall: eight pieces,
 * every one read live on 2026-12-05.
 *
 * Every product fact on this page comes from
 * src/data/small-bathroom-organization/list-manifest.json, the merchandiser's
 * live read of her storefront list that day, and the clean card title and the
 * editorial line come from page-copy.json, keyed by ASIN. Nothing here is typed
 * by hand and nothing is rounded.
 *
 * The page holds eight. Seven of them are hers, from the list: the eucalyptus
 * came off at 3.9 stars and stays off. The eighth is the MR.SIGA plunger and
 * brush set the lead read live on 2026-12-05, which is not on her list, so the
 * list card below the grid names no count at all and the two never have to
 * agree on one.
 *
 * The list card is not a product card: one heading, one line, one link out to
 * her own storefront list, byte for byte, and no rating, count or price.
 *
 * The hero is the site's own bathroom photograph (the 1254x836 original she
 * supplied), exported at 1600x900 under new filenames because /images is
 * immutable-cached. No new art was generated for this page. Since 2026-12-14
 * the frame holds that 16:9 shape rather than the old 3:1 band, so none of the
 * photograph is cropped away (owner).
 */

const PAGE_PATH = "/small-bathroom-organization";
const HERO_JPG = "/images/small-bathroom-hero-2026-12.jpg";
const HERO_WEBP = "/images/small-bathroom-hero-2026-12.webp";
const HERO_ALT =
  "A white vanity with a brass faucet and round mirror, a wicker basket of rolled towels and a glass shower with black wire shelves of bottles.";
const HERO_WIDTH = 1600;
const HERO_HEIGHT = 900;

/** Fallback read date, used only if a card ever carries none of its own. */
const VERIFIED_DATE = "2026-12-05";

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
  list_url: string;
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
  list_card: { heading: string; line: string };
  email_capture: { heading: string; line: string };
  seo_title: string;
  seo_description: string;
  items: CopyItem[];
};

const manifest = listManifest as unknown as Manifest;
const copy = pageCopy as unknown as PageCopy;

const copyByAsin = new Map(copy.items.map((item) => [item.asin, item]));

/**
 * The eight cards, in the manifest's own order: a piece with no live buy box or
 * a rating under the house gate does not print, and a card with no approved
 * title and line is a build failure rather than an empty card.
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
      throw new Error(
        `Small Bathroom Organization: no approved copy for ASIN ${item.asin}`,
      );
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

/** The count in words, filled from the cards, never typed into the copy file. */
const COUNT_WORDS = [
  "Zero", "One", "Two", "Three", "Four", "Five", "Six",
  "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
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
const VERIFIED_LATEST = VERIFIED_DATES[VERIFIED_DATES.length - 1] ?? VERIFIED_DATE;

/** Fills the copy's tokens from the cards (owner decision 113). */
function fill(text: string): string {
  return text
    .replaceAll("{count_word}", COUNT_WORD)
    .replaceAll("{count_word_lower}", COUNT_WORD.toLowerCase())
    .replaceAll("{total}", PIECE_TOTAL_LABEL)
    .replaceAll("{verified}", VERIFIED_LABEL);
}

/** Splits the filled intro into sentences (a period, question mark or
    exclamation point followed by a space or the end of the text). */
function splitSentences(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    current += ch;
    const next = text[i + 1];
    if ((ch === "." || ch === "!" || ch === "?") && (next === undefined || next === " ")) {
      if (current.trim()) parts.push(current.trim());
      current = "";
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length > 0 ? parts : [text.trim()];
}

/* Editorial-header intro (owner, 2026-12-25): the first three sentences print
   under the heading, the rest below the cards and before the list card and
   disclosure. An intro of three sentences or fewer prints no block below. */
const INTRO_SENTENCES = copy.intro.flatMap((paragraph) =>
  splitSentences(fill(paragraph)),
);
const INTRO_ABOVE = INTRO_SENTENCES.slice(0, 3).join(" ");
const INTRO_BELOW = INTRO_SENTENCES.length > 3 ? INTRO_SENTENCES.slice(3).join(" ") : "";

const SEO_TITLE = fill(copy.seo_title);
const SEO_DESCRIPTION = fill(copy.seo_description);

/** The list card: her own storefront list, on this page's own line. */
const LIST_CARD = { ...SMALL_BATHROOM_LIST, line: copy.list_card.line };

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: copy.page_title },
];

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: copy.page_title,
  description: SEO_DESCRIPTION,
  inLanguage: "en-US",
  numberOfItems: CARDS.length,
  image: `${SITE_URL}${HERO_JPG}`,
  itemListElement: CARDS.map((item, index) => {
    const href = listProductPath(LIST_PAGE.smallBathroom, item.asin);
    return {
      "@type": "ListItem",
      position: index + 1,
      name: item.copy.title,
      url: href ? `${SITE_URL}${href}` : item.url,
    };
  }),
};

export const Route = createFileRoute("/small-bathroom-organization")({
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
  component: SmallBathroomOrganizationPage,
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

function OrganizerCard({
  item,
}: {
  item: ManifestItem & { copy: CopyItem };
}) {
  /* Every card links to its own piece's page on this site (owner, 2026-12-13),
     so a small bathroom pin can be product-tagged and the shopper lands on our
     page. The path is read from the same manifest record the card prints, so a
     card can never point at a page that does not exist. */
  const productHref = listProductPath(LIST_PAGE.smallBathroom, item.asin);
  return (
    <div
      id={`find-${item.asin}`}
      className="mx-auto flex h-full w-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10 lg:max-w-[320px]"
    >
      {/* The product photo, same treatment as every other list page
          (src/components/StockingGiftGuide.tsx): square frame on soft white,
          the listing image contained inside it, lazily loaded. The photo is
          not a second outbound link: "Shop on Amazon" stays the card's only
          affiliate anchor. */}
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
        <p className="mt-1 text-xs text-taupe">
          {`Verified ${dateLabel(item.verified)}`}
        </p>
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

function SmallBathroomOrganizationPage() {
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
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              {copy.eyebrow}
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
              {copy.page_title}
            </h1>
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
              {INTRO_ABOVE}
            </p>
          </header>

          {/* The eight pieces, in the manifest's order. */}
          <section className="mt-12 border-t border-beige/30 pt-10">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {fill(copy.grid_heading)}
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-warm-gray">
              {fill(copy.grid_line)}
            </p>
            <div className="lone-md2 lone-lg3xl4 lone-xl4 mt-8 grid gap-6 [--lone-gap:1.5rem] md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {CARDS.map((item) => (
                <OrganizerCard key={item.asin} item={item} />
              ))}
            </div>
          </section>

          {/* The rest of the intro, after the cards and before the list card
              and disclosure (owner, 2026-12-25). */}
          {INTRO_BELOW ? (
            <section className="mt-12 border-t border-beige/30 pt-8">
              <p className="text-lg leading-relaxed text-warm-gray">
                {INTRO_BELOW}
              </p>
            </section>
          ) : null}

          {/* Her storefront list, the shopping home behind this page: one
              heading, one line, one link out to Amazon, and no product data. */}
          <section className="mt-12">
            <StorefrontListCard list={LIST_CARD} level={2} toPage={false} />
          </section>

          {/* The page's single Amazon Associates disclosure, at the bottom. */}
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
      <EmailSignup
        heading={copy.email_capture.heading}
        line={copy.email_capture.line}
      />
    </main>
      <Footer />
    </>
  );
}
