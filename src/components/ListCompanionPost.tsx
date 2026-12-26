import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { trackAffiliateClick } from "~/lib/analytics";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import type { StorefrontList } from "~/lib/storefront-lists";

/**
 * The companion post to a storefront-list page, in the shape the Closet and
 * Pantry posts shipped (2026-11-23): one list card, one disclosure before the
 * first shoppable link, the prose in the approved draft's order, one card per
 * piece read from the merchandiser's manifest, then one email capture band.
 *
 * The prose is data, not JSX: each post's approved draft is parsed into
 * src/data/valentine-posts/<slug>.json, so three posts cannot drift from one
 * another. Every product fact (title, stars, review count, price, URL) is read
 * from that list's manifest, never retyped here.
 */

export type CompanionFind = { asin: string; note: string };

export type CompanionPost = {
  slug: string;
  pagePath: string;
  title: string;
  dek: string;
  datePublished: string;
  datePublishedLabel: string;
  heroJpg: string;
  heroWebp: string;
  heroAlt: string;
  /** "eight" or "nine", for the sentences that name the number in words. */
  countWord: string;
  opening: string[];
  sections: { heading: string; paragraphs: string[] }[];
  findsHeading: string;
  finds: CompanionFind[];
  skipHeading: string;
  skip: string[];
};

export type CompanionManifestItem = {
  asin: string;
  title: string;
  star_rating: number | null;
  review_count: number | null;
  price: string;
  price_usd: number;
  buy_box: boolean;
  appears_on_page: boolean;
  /** The day this piece was read on Amazon, e.g. "2026-12-12". */
  verified?: string;
  url: string;
};

const AUTHOR_NAME = "Crystal Costa";
/** Day every rating, review count and price on these posts was read on Amazon. */
const VERIFIED_DATE = "2026-11-23";
const VERIFIED_DATE_LABEL = "November 23, 2026";

/** "November 23, 2026" from the manifest's read date, so a card added by a
 *  later batch names the day it was actually read and not the post's first day. */
function verifiedLabel(date: string | undefined): string {
  if (!date) return VERIFIED_DATE_LABEL;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return VERIFIED_DATE_LABEL;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

const COUNT_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight",
  "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];

/** The number in words, for the sentences that name it. */
function countInWords(count: number): string {
  return COUNT_WORDS[count] ?? String(count);
}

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
  item,
  slug,
}: {
  find: CompanionFind;
  item: CompanionManifestItem;
  slug: string;
}) {
  return (
    <div
      id={`find-${item.asin}`}
      className="flex h-full flex-col rounded-2xl border border-beige/20 bg-white p-5 shadow-sm ring-1 ring-beige/10 sm:p-6"
    >
      <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
        {item.title}
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {item.star_rating !== null && (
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
        )}
        <span className="text-sm font-semibold text-terracotta">
          {item.price}
        </span>
      </div>
      <p className="mt-1 text-xs text-taupe">
        {`Verified ${verifiedLabel(item.verified)}`}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
        {find.note}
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
            context: `blog:${slug}`,
            destinationUrl: item.url,
            eventId: `amz-click-${slug}-${item.asin}`,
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

export function listCompanionHead(post: CompanionPost) {
  const seo = generateStaticMetadata(
    post.title,
    post.dek,
    `/blog/${post.slug}`,
    {
      image: post.heroJpg,
      imageWidth: 1600,
      imageHeight: 1100,
      ogType: "article",
      publishedTime: post.datePublished,
      author: AUTHOR_NAME,
    },
  );
  return { meta: seo.meta, links: seo.links };
}

export function ListCompanionPost({
  post,
  manifest,
  list,
  guideLabel,
}: {
  post: CompanionPost;
  manifest: { items: CompanionManifestItem[] };
  list: StorefrontList;
  /** How the post names the list page, e.g. "the self-care edit". */
  guideLabel: string;
}) {
  const blogPath = `/blog/${post.slug}`;
  const byAsin = new Map(manifest.items.map((item) => [item.asin, item]));
  const finds = post.finds
    .map((find) => ({ find, item: byAsin.get(find.asin) }))
    .filter(
      (pair): pair is { find: CompanionFind; item: CompanionManifestItem } =>
        Boolean(pair.item && pair.item.buy_box && pair.item.appears_on_page),
    );

  /* The count and the read dates are read off the cards this post actually
     renders, never off a hand-typed word: a piece that loses its buy box takes
     its number out of the sentence with it (Site Standard: counts and stamps
     are derived from the cards). */
  const printedCount = countInWords(finds.length);
  const findDates = finds
    .map(({ item }) => item.verified ?? VERIFIED_DATE)
    .sort();
  const firstRead = verifiedLabel(findDates[0]);
  const lastRead = verifiedLabel(findDates.at(-1));
  const readSpan =
    firstRead === lastRead ? `on ${firstRead}` : `between ${firstRead} and ${lastRead}`;

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Journal", href: "/blog" },
    { label: post.title },
  ];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    name: post.title,
    headline: post.title,
    description: post.dek,
    datePublished: post.datePublished,
    dateModified: post.datePublished,
    inLanguage: "en-US",
    image: `${SITE_URL}${post.heroJpg}`,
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
      "@id": `${SITE_URL}${blogPath}`,
    },
  };

  const linkClass =
    "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
              {post.title}
            </h1>
            <p className="mt-5 text-xs font-medium uppercase tracking-wide text-taupe">
              <time dateTime={post.datePublished}>{post.datePublishedLabel}</time>
              <span className="mx-2 text-beige" aria-hidden="true">
                /
              </span>
              <span>By {AUTHOR_NAME}</span>
            </p>
            <picture>
              <source srcSet={post.heroWebp} type="image/webp" />
              <img
                src={post.heroJpg}
                alt={post.heroAlt}
                width={1600}
                height={1100}
                loading="eager"
                decoding="async"
                className="mt-8 aspect-[16/11] w-full rounded-2xl object-cover"
              />
            </picture>
            <p className="mt-7 text-lg leading-relaxed text-warm-gray">
              {post.dek}
            </p>
            <Prose lines={post.opening} />
          </header>

          {/* The post's single Amazon disclosure, before the first shoppable
              link. The cards and the list card carry no second one. */}
          <div className="mt-6 border-t border-beige/30 pt-5">
            <AmazonDisclosure
              variant="inline"
              dates={finds.map(({ item }) => item.verified ?? VERIFIED_DATE)}
            />
          </div>

          <div className="mt-8">
            <StorefrontListCard list={list} level={2} toPage={false} />
          </div>

          <p className="mt-8 text-lg leading-relaxed text-warm-gray">
            If you want the whole list in one place, it lives on my storefront:{" "}
            <a
              href={list.href}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className={linkClass}
            >
              {list.name}
            </a>
            . If you want the version with a note on each piece, that is the
            page:{" "}
            <a href={post.pagePath} className={linkClass}>
              {guideLabel}
            </a>
            .
          </p>

          {post.sections.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              <Prose lines={section.paragraphs} />
            </section>
          ))}

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {post.findsHeading}
            </h2>
            <div className="mt-6 space-y-8">
              {finds.map(({ find, item }) => (
                <FindCard key={item.asin} find={find} item={item} slug={post.slug} />
              ))}
            </div>
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {post.skipHeading}
            </h2>
            <Prose lines={post.skip} />
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              The full list with every rating, count and price is here:{" "}
              <a href={post.pagePath} className={linkClass}>
                {guideLabel}
              </a>
              . The storefront version is here:{" "}
              <a
                href={list.href}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className={linkClass}
              >
                {list.name}
              </a>
              . Both carry the same {printedCount} pieces, read {readSpan}, and
              both will be re-read before February.
            </p>
          </section>

          <p className="mt-12 border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe">
            {`Prices and ratings above were read on Amazon ${readSpan} and can change.`}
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
