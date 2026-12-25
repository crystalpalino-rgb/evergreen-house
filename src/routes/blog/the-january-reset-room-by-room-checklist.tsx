import { createFileRoute } from "@tanstack/react-router";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { generateStaticMetadata } from "~/lib/seo";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import postData from "~/data/blog/january-reset-room-by-room-checklist.json";
import organizedHomeManifest from "~/data/new-year-organized-home/list-manifest.json";
import organizedHomeCardCopy from "~/data/new-year-organized-home/card-copy.json";
import mealPrepManifest from "~/data/meal-prep-kitchen-reset/list-manifest.json";
import mealPrepCardCopy from "~/data/meal-prep-kitchen-reset/card-copy.json";
import smallSpaceManifest from "~/data/small-space-home-fitness/list-manifest.json";
import smallSpaceCardCopy from "~/data/small-space-home-fitness/card-copy.json";
import wellnessManifest from "~/data/wellness-at-home/list-manifest.json";
import wellnessCardCopy from "~/data/wellness-at-home/card-copy.json";

/**
 * Blog post: "The January Reset: A Room-by-Room Checklist for a Calmer Home".
 *
 * The owner's own essay, staged for December 23, 2026 (owner decision
 * 2026-12-20: moved from December 26, the homepage flip stays where it is). Her copy
 * arrives verbatim from /home/team/shared/content/january-reset-blog-2026-12-07.md
 * and is parsed into src/data/blog/january-reset-room-by-room-checklist.json by
 * scripts/parse-january-reset-post.py: not a word of it is edited here. The only
 * formatting decision taken is hers to allow (brief, 2026-12-07): each run-in
 * section title renders as a heading in her exact words.
 *
 * The page is live at its URL now and enters the Journal index by itself on its
 * date, through src/lib/blog-schedule.ts.
 *
 * Product cards added 2026-12-24 (Crystal's ask): the post names four January
 * Reset lists in its closing section, so below her copy sit the live cards of
 * those four lists, in the order she names them. Every figure (title, stars,
 * review count, price, verified date) is read off each list's list-manifest.json
 * and every card line off its card-copy.json, the same files the list pages
 * render, so no card here can disagree with the page it points at. Each card
 * links to its own /product/<slug> page through listProductPath (the tagged
 * Amazon button lives there), so the post carries no bare Amazon link. One
 * AmazonDisclosure sits before the first shoppable link.
 *
 * The checklist capture slot is the same component /seasonal renders
 * (src/components/ChecklistSignup.tsx). It sits after her copy and before the
 * disclosure and the cards, as on the other companion posts.
 */

interface PostData {
  title: string;
  slug: string;
  description: string;
  author: string;
  publishDate: string;
  publishDateLabel: string;
  intro: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    note: string | null;
  }>;
}

const post = postData as unknown as PostData;

const BLOG_PATH = `/blog/${post.slug}`;
const DATE_PUBLISHED = post.publishDate;
const DATE_PUBLISHED_LABEL = post.publishDateLabel;
const AUTHOR_NAME = post.author;

/**
 * The bright living room the owner chose for the January reset (2026-12-16):
 * her own photograph, already live as the site hero, wired as it stands at
 * 1600x900, WebP first with a JPEG fallback, never re-cropped or re-encoded.
 */
const HERO_JPG = "/images/hero-reset-january-desktop.jpg";
const HERO_WEBP = "/images/hero-reset-january-desktop.webp";
const HERO_ALT =
  "Bright living room with a linen sofa, green pillows, an oak shelf and winter light through tall windows.";

/**
 * The five pages her closing section names, linked on her exact words. The
 * labels are hers, not the pages' titles, because the sentence around them is
 * hers too; each href is the real page.
 */
const NAMED_LINKS: Array<{ phrase: string; href: string }> = [
  { phrase: "The January Reset page", href: "/seasonal" },
  { phrase: "Organized Home", href: "/new-year-organized-home" },
  { phrase: "Meal Prep Kitchen Reset", href: "/meal-prep-kitchen-reset" },
  { phrase: "Small-Space Home Fitness", href: "/small-space-home-fitness" },
  { phrase: "Wellness at Home", href: "/wellness-at-home" },
];

const LINK_CLASS =
  "underline decoration-beige decoration-2 underline-offset-4 transition-colors hover:text-terracotta";

/**
 * Her paragraph with the five links threaded onto her own words. A phrase that
 * no longer resolves is left as plain text rather than swallowing the sentence,
 * so the copy can never be broken by a renamed page.
 */
function withNamedLinks(text: string) {
  const marks: Array<{ start: number; end: number; href: string; phrase: string }> = [];
  for (const link of NAMED_LINKS) {
    const start = text.indexOf(link.phrase);
    if (start === -1) continue;
    marks.push({
      start,
      end: start + link.phrase.length,
      href: link.href,
      phrase: link.phrase,
    });
  }
  marks.sort((a, b) => a.start - b.start);

  const nodes: Array<string | React.ReactElement> = [];
  let cursor = 0;
  for (const mark of marks) {
    if (mark.start < cursor) continue;
    if (mark.start > cursor) nodes.push(text.slice(cursor, mark.start));
    nodes.push(
      <a key={mark.phrase} href={mark.href} className={LINK_CLASS}>
        {text.slice(mark.start, mark.end)}
      </a>,
    );
    cursor = mark.end;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

/* ---------------------------------------------------------------------------
   The four January Reset lists the post's closing section names, in the order
   it names them. Every figure and every card line comes from the same
   manifest and card-copy files each list page renders, gated the same way, so
   a card here cannot disagree with the card on its list page. Counts are
   derived from the cards, never typed.
   ------------------------------------------------------------------------- */

type ListManifestItem = {
  asin: string;
  title: string;
  star_rating: number | null;
  review_count: number | null;
  price: string;
  price_usd: number;
  buy_box: boolean;
  verified: string;
  appears_on_page: boolean;
};

type ListManifest = { items: ListManifestItem[] };
type ListCardCopy = { cards: Record<string, string> };

/** The star gate every list page applies. */
const MIN_STARS = 4.3;

type PostCard = ListManifestItem & { note: string; href: string };
type CardGroup = { heading: string; pagePath: string; cards: PostCard[] };

function buildGroup(
  heading: string,
  pagePath: string,
  manifest: ListManifest,
  cardCopy: ListCardCopy,
): CardGroup {
  const cards = manifest.items
    .filter(
      (item) =>
        item.appears_on_page &&
        item.buy_box &&
        (item.star_rating === null || item.star_rating >= MIN_STARS),
    )
    .map((item) => {
      const note = cardCopy.cards[item.asin];
      if (!note) {
        throw new Error(
          `January Reset post: no card line for ASIN ${item.asin} on ${pagePath}`,
        );
      }
      const href = listProductPath(pagePath, item.asin);
      if (!href) {
        throw new Error(
          `January Reset post: ASIN ${item.asin} has no product page on ${pagePath}`,
        );
      }
      return { ...item, note, href };
    });
  if (cards.length === 0) {
    throw new Error(`January Reset post: no live cards on ${pagePath}`);
  }
  return { heading, pagePath, cards };
}

const CARD_GROUPS: CardGroup[] = [
  buildGroup(
    "Organized Home",
    LIST_PAGE.januaryReset,
    organizedHomeManifest as unknown as ListManifest,
    organizedHomeCardCopy as unknown as ListCardCopy,
  ),
  buildGroup(
    "Meal Prep Kitchen Reset",
    LIST_PAGE.mealPrep,
    mealPrepManifest as unknown as ListManifest,
    mealPrepCardCopy as unknown as ListCardCopy,
  ),
  buildGroup(
    "Small-Space Home Fitness",
    LIST_PAGE.smallSpace,
    smallSpaceManifest as unknown as ListManifest,
    smallSpaceCardCopy as unknown as ListCardCopy,
  ),
  buildGroup(
    "Wellness at Home",
    LIST_PAGE.wellness,
    wellnessManifest as unknown as ListManifest,
    wellnessCardCopy as unknown as ListCardCopy,
  ),
];

/** Every card on the post, in the post's order, for the one disclosure. */
const ALL_CARDS = CARD_GROUPS.flatMap((group) => group.cards);

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "December 9, 2026" from the manifest's "YYYY-MM-DD" verified date. */
function verifiedDayLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: post.title },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  name: post.title,
  headline: post.title,
  description: post.description,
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

export const Route = createFileRoute(
  "/blog/the-january-reset-room-by-room-checklist",
)({
  head: () => {
    const seo = generateStaticMetadata(
      post.title,
      post.description,
      BLOG_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 900,
        ogType: "article",
        publishedTime: DATE_PUBLISHED,
        author: AUTHOR_NAME,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: JanuaryResetPost,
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

/** One piece: the manifest's facts, its card line, and its own product page. */
function FindCard({ card, index }: { card: PostCard; index: number }) {
  return (
    <div
      id={`find-${card.asin}`}
      className="flex h-full flex-col rounded-2xl border border-beige/20 bg-white p-5 shadow-sm ring-1 ring-beige/10 sm:p-6"
    >
      <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
        {`${index}. ${card.title}`}
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        {card.star_rating !== null && (
          <>
            <RatingStars rating={card.star_rating} />
            <span className="text-sm text-warm-gray">
              {card.review_count === null
                ? "Review count not shown on the listing"
                : `${card.review_count.toLocaleString("en-US")} ratings`}
            </span>
          </>
        )}
        <span className="text-sm font-semibold text-terracotta">
          {card.price}
        </span>
      </div>
      <p className="mt-1 text-xs text-taupe">
        {`Verified ${verifiedDayLabel(card.verified)}`}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
        {card.note}
      </p>
      <a
        href={card.href}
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

function JanuaryResetPost() {
  /* The last section is the one that names the January Reset page and the four
     lists, so it renders through withNamedLinks; everything before it is plain
     paragraphs in her words. */
  const closing = post.sections[post.sections.length - 1];
  const before = post.sections.slice(0, -1);

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-5xl">
              {post.title}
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
                height={900}
                loading="eager"
                decoding="async"
                className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
              />
            </picture>
            {post.intro.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-7 text-lg leading-relaxed text-warm-gray"
              >
                {paragraph}
              </p>
            ))}
          </header>

          {before.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="mt-5 text-lg leading-relaxed text-warm-gray"
                >
                  {paragraph}
                </p>
              ))}
              {section.note && (
                <p className="mt-5 border-l-2 border-beige pl-4 text-base leading-relaxed text-taupe">
                  {section.note}
                </p>
              )}
            </section>
          ))}

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {closing.heading}
            </h2>
            {closing.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-5 text-lg leading-relaxed text-warm-gray"
              >
                {withNamedLinks(paragraph)}
              </p>
            ))}
            {closing.note && (
              <p className="mt-5 border-l-2 border-beige pl-4 text-base leading-relaxed text-taupe">
                {closing.note}
              </p>
            )}
          </section>

          {/* January Reset checklist signup, at the break after her copy and
              before the disclosure and the shoppable cards (the pattern the
              other companion posts use, owner decision 133). */}
          <div className="mt-12">
            <ChecklistSignup />
          </div>

          {/* The post's single Amazon disclosure, before the first shoppable
              link on the page. The cards carry no second one. */}
          <div className="mt-10 border-t border-beige/30 pt-5">
            <AmazonDisclosure
              variant="inline"
              dates={ALL_CARDS.map((card) => card.verified)}
            />
          </div>

          {CARD_GROUPS.map((group) => (
            <section key={group.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {group.heading}
              </h2>
              <div className="mt-6 space-y-8">
                {group.cards.map((card, i) => (
                  <FindCard key={card.asin} card={card} index={i + 1} />
                ))}
              </div>
            </section>
          ))}

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
          />
        </div>
      </article>
    </main>
  );
}
