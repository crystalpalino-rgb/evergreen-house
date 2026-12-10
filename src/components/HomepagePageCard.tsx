import type { HomepagePageCard as HomepagePageCardData } from "~/data/homepage-schedule";

/**
 * A card for one of this site's own pages, in the homepage feature row.
 *
 * It sits beside the storefront list cards and is deliberately just as quiet:
 * one heading, one editorial line, one link. No stars, no review count, no
 * price, no "Price set by hand" label, no image. The one difference from a list
 * card is where the link goes: this card stays on the site, so it carries no
 * affiliate tag and no sponsored rel, and the page it opens carries its own
 * Amazon disclosure for whatever it shows.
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

  return (
    <div
      id={`page-card-${page.key}`}
      className={`flex flex-col rounded-2xl border border-beige/40 bg-cream-dark/60 px-5 py-5 sm:px-8 sm:py-7 ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-center">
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
