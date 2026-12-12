import type { HomepagePageCard as HomepagePageCardData } from "~/data/homepage-schedule";

/**
 * A card for one of this site's own pages, in the homepage feature row.
 *
 * It sits beside the storefront list cards and is deliberately just as quiet:
 * one heading, one editorial line, one link. No stars, no review count, no
 * price and no "Price set by hand" label. The one difference from a list card
 * is where the link goes: this card stays on the site, so it carries no
 * affiliate tag and no sponsored rel, and the page it opens carries its own
 * Amazon disclosure for whatever it shows.
 *
 * The scene, when the owner has supplied one, fills the card edge to edge above
 * the words, the way the storefront list cards in the same row do. Until a
 * scene exists the card reserves no image plate at all, so it never shows a
 * blank sand block where a picture should be (owner audit, 2026-12-12).
 */
export function HomepagePageCard({
  page,
  level = 3,
  className = "",
}: {
  page: HomepagePageCardData;
  /** Heading level: 3 under a section h2, which is where this card always sits. */
  level?: 2 | 3;
  className?: string;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  const image = page.image;

  return (
    <div
      id={`page-card-${page.key}`}
      className={`flex flex-col overflow-hidden rounded-2xl border border-beige/40 bg-cream-dark/60 ${className}`}
    >
      {image ? (
        <div className="w-full shrink-0 overflow-hidden bg-beige/20">
          <picture>
            {image.webp ? (
              <source srcSet={image.webp} type="image/webp" />
            ) : null}
            <img
              src={image.src}
              alt={image.alt}
              width={1200}
              height={750}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover"
            />
          </picture>
        </div>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col justify-center px-5 py-5 sm:px-8 sm:py-7">
        <Heading className="font-serif text-xl font-semibold leading-snug text-warm-dark sm:text-2xl">
          {page.title}
        </Heading>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-warm-gray sm:text-base">
          {page.line}
        </p>
        <a
          href={page.href}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-burgundy underline-offset-4 transition-colors hover:text-burgundy-deep hover:underline"
        >
          {page.ctaLabel}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 17 17 7" />
            <path d="M9 7h8v8" />
          </svg>
        </a>
      </div>
    </div>
  );
}
