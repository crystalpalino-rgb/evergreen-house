import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { EmailSignup } from "~/components/EmailSignup";
import { trackAffiliateClick } from "~/lib/analytics";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";

/**
 * The owner's companion posts for a live "Shop the Edit" collection.
 *
 * The body is her draft, verbatim, in her order: title, standfirst, opening
 * paragraphs, then the draft's own sections, the pieces, and the closing
 * section. Only the figures the draft defers ("price per the edit page") are
 * filled from the edit's own card data, dated with the day of the live read;
 * every figure the draft prints is printed as she wrote it.
 *
 * Each post links its now-live edit inline (the drafts' own sentence) and every
 * outbound Amazon link carries the crystalcost09-20 tag from the product row.
 */

const AUTHOR_NAME = "Crystal Costa";

export type EditPostPiece = {
  asin: string;
  title: string;
  rating: number;
  reviewCount: number | null;
  countLabel: string | null;
  price: string;
  priceFromEdit: boolean;
  figuresAsDrafted: string;
  note: string;
  url: string;
  /** Optional group heading the card sits under, in the order first seen. */
  group?: string;
};

export type EditPostSection = {
  heading: string;
  paragraphs: string[];
};

export type EditPost = {
  slug: string;
  title: string;
  /** Standfirst. Empty on a post whose draft opens straight into its first paragraph. */
  dek: string;
  /** Meta description when there is no standfirst; falls back to the dek. */
  metaDescription?: string;
  opening: string[];
  editPath: string;
  editLabel: string;
  hero: {
    jpg: string;
    webp: string;
    width: number;
    height: number;
    alt: string;
  };
  verifiedDate: string;
  verifiedLabel: string;
  /** The post's own byline date. Defaults to the three December companion posts' date. */
  publishDate?: string;
  publishDateLabel?: string;
  sections: EditPostSection[];
  findsHeading: string;
  pieces: EditPostPiece[];
  /** Paragraphs after the cards inside the finds section (e.g. the link to the full page). */
  findsOutro?: string[];
  /** Sections that sit after the finds section and before the closing one. */
  afterFinds?: EditPostSection[];
  footnote: string;
};

const DEFAULT_DATE_PUBLISHED = "2026-12-01";
const DEFAULT_DATE_PUBLISHED_LABEL = "December 1, 2026";

const linkClass =
  "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

/** Splits a draft paragraph on its inline markdown links and renders each. */
function InlineText({ text }: { text: string }) {
  const parts: Array<string | { label: string; href: string }> = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push({ label: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));

  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === "string") return <span key={i}>{part}</span>;
        const internal = part.href.startsWith(SITE_URL);
        const href = internal ? part.href.slice(SITE_URL.length) || "/" : part.href;
        return (
          <a
            key={i}
            href={href}
            {...(internal
              ? {}
              : { target: "_blank", rel: "noopener noreferrer sponsored" })}
            className={linkClass}
          >
            {part.label}
          </a>
        );
      })}
    </>
  );
}

function Prose({ lines }: { lines: string[] }) {
  /* A run of draft lines that start with "- " renders as one list; every other
     line is a paragraph, in the draft's own order. */
  const blocks: Array<{ kind: "p"; text: string } | { kind: "ul"; items: string[] }> = [];
  for (const line of lines) {
    if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (last && last.kind === "ul") last.items.push(line.slice(2));
      else blocks.push({ kind: "ul", items: [line.slice(2)] });
    } else {
      blocks.push({ kind: "p", text: line });
    }
  }
  return (
    <>
      {blocks.map((block, i) =>
        block.kind === "p" ? (
          <p
            key={i}
            className="mt-5 text-lg leading-relaxed text-warm-gray"
          >
            <InlineText text={block.text} />
          </p>
        ) : (
          <ul key={i} className="mt-5 list-disc space-y-2 pl-6 text-lg leading-relaxed text-warm-gray">
            {block.items.map((item) => (
              <li key={item.slice(0, 60)}>
                <InlineText text={item} />
              </li>
            ))}
          </ul>
        ),
      )}
    </>
  );
}

/** Rating stars, the same markup the other journal posts use. */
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
  piece,
  slug,
  verifiedLabel,
}: {
  piece: EditPostPiece;
  slug: string;
  verifiedLabel: string;
}) {
  const countText =
    piece.countLabel ??
    (piece.reviewCount === null
      ? null
      : piece.reviewCount === 1
        ? "1 rating"
        : `${piece.reviewCount.toLocaleString("en-US")} ratings`);

  return (
    <div
      id={`find-${piece.asin}`}
      className="flex h-full flex-col rounded-2xl border border-beige/20 bg-white p-5 shadow-sm ring-1 ring-beige/10 sm:p-6"
    >
      <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
        {piece.title}
      </h3>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <RatingStars rating={piece.rating} />
        {countText && <span className="text-sm text-warm-gray">{countText}</span>}
        <span className="text-sm font-semibold text-terracotta">{piece.price}</span>
      </div>
      <p className="mt-1 text-xs text-taupe">{`Verified ${verifiedLabel}`}</p>
      <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
        {piece.note}
      </p>
      <a
        href={piece.url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
        onClick={() =>
          trackAffiliateClick({
            productId: piece.asin,
            name: piece.title,
            price: Number(piece.price.replace(/[^0-9.]/g, "")),
            context: `blog:${slug}`,
            destinationUrl: piece.url,
            eventId: `amz-click-${slug}-${piece.asin}`,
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

/** `head()` for one of these posts: canonical, social tags and article meta. */
export function editPostHead(post: EditPost) {
  return generateStaticMetadata(
    post.title,
    post.dek || post.metaDescription || post.title,
    `/blog/${post.slug}`,
    {
      image: post.hero.jpg,
      imageWidth: post.hero.width,
      imageHeight: post.hero.height,
      ogType: "article",
      publishedTime: post.publishDate ?? DEFAULT_DATE_PUBLISHED,
      author: AUTHOR_NAME,
    },
  );
}

export function EditCompanionPost({ post }: { post: EditPost }) {
  const DATE_PUBLISHED = post.publishDate ?? DEFAULT_DATE_PUBLISHED;
  const DATE_PUBLISHED_LABEL = post.publishDateLabel ?? DEFAULT_DATE_PUBLISHED_LABEL;
  const path = `/blog/${post.slug}`;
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
    description: post.dek || post.metaDescription || post.title,
    datePublished: DATE_PUBLISHED,
    dateModified: DATE_PUBLISHED,
    inLanguage: "en-US",
    image: `${SITE_URL}${post.hero.jpg}`,
    author: { "@type": "Person", name: AUTHOR_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}${path}` },
  };

  /* The drafts walk: the edit itself, why this many, the checks, then the
     pieces, then any sections the draft puts after the pieces (afterFinds),
     then what to do first. The last section is the closing one and sits after
     the cards. */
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
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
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
              <source srcSet={post.hero.webp} type="image/webp" />
              <img
                src={post.hero.jpg}
                alt={post.hero.alt}
                width={post.hero.width}
                height={post.hero.height}
                loading="eager"
                decoding="async"
                className="mt-8 aspect-[3/1] w-full rounded-2xl object-cover"
              />
            </picture>
            {post.dek ? (
              <p className="mt-7 text-lg leading-relaxed text-warm-gray">{post.dek}</p>
            ) : null}
            <Prose lines={post.opening} />
          </header>

          {/* The post's single Amazon disclosure, before the first shoppable
              link. The cards carry no second one. */}
          <div className="mt-6 border-t border-beige/30 pt-5">
            <AmazonDisclosure variant="inline" checked={post.verifiedDate} />
          </div>

          {before.map((section) => (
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
              {post.pieces.map((piece, i) => (
                <div key={piece.asin}>
                  {piece.group && piece.group !== post.pieces[i - 1]?.group ? (
                    <h3 className="mb-4 font-serif text-xl font-semibold text-warm-dark">
                      {piece.group}
                    </h3>
                  ) : null}
                  <FindCard
                    piece={piece}
                    slug={post.slug}
                    verifiedLabel={post.verifiedLabel}
                  />
                </div>
              ))}
            </div>
            {post.findsOutro?.length ? (
              <Prose lines={post.findsOutro} />
            ) : null}
          </section>

          {post.afterFinds?.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              <Prose lines={section.paragraphs} />
            </section>
          ))}

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {closing.heading}
            </h2>
            <Prose lines={closing.paragraphs} />
          </section>

          <p className="mt-12 border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe">
            {post.footnote}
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
