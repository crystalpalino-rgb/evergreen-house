import { trackAffiliateClick } from "~/lib/analytics";

/**
 * One product card on a Journal post: the listing photo, the product's own
 * figures and the post's editorial line.
 *
 * The shape is the card /blog/small-bathroom-ideas shipped (owner, 2026-12-24)
 * and the audit's template pass (2026-12-25) carries it to the other blog
 * posts: a square photo frame on soft white with the listing image contained
 * inside it, the title clamped to two lines, the stars, review count, price
 * and read date under it, the note clamped to three lines, and the link pinned
 * to the bottom of the card. Every figure is passed in by the post, read from
 * the same manifest or verified list the post's own page renders, so a card
 * can never disagree with the page it points at.
 */
export function RatingStars({ rating }: { rating: number }) {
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

export type JournalFindCardProps = {
  asin: string;
  /** Clean human title. */
  title: string;
  /** 1-based position in the post, printed as "3. Title". Omit for no number. */
  index?: number;
  rating: number | null;
  reviews: number | null;
  /** The formatted price, e.g. "$12.99". */
  price: string;
  /** "December 5, 2026" - the day the card's figures were read. */
  verifiedLabel: string;
  /** The post's editorial line. */
  note: string;
  href: string;
  imageUrl?: string | null;
  imageAlt?: string | null;
  /** True when href leaves the site (an Amazon link with the affiliate tag). */
  external?: boolean;
  /** "View this piece" on an internal product page, "Shop on Amazon" on an outbound one. */
  linkLabel: string;
  /** The affiliate click context, e.g. "blog:the-reset-list-17-finds". */
  affiliateContext?: string;
  /** The price as a number for the affiliate_click payload. */
  priceNumber?: number;
  /** Event id for the affiliate_click push, e.g. "amz-click-<slug>-<asin>". */
  eventId?: string;
  /** The odd card in a section: it takes the full row, photo beside the text. */
  wide?: boolean;
};

export function JournalFindCard({
  asin,
  title,
  index,
  rating,
  reviews,
  price,
  verifiedLabel,
  note,
  href,
  imageUrl,
  imageAlt,
  external = false,
  linkLabel,
  affiliateContext,
  priceNumber,
  eventId,
  wide = false,
}: JournalFindCardProps) {
  const heading = index === undefined ? title : `${index}. ${title}`;
  return (
    <div
      id={`find-${asin}`}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10 ${
        wide ? "sm:col-span-2 sm:flex-row" : ""
      }`}
    >
      <div
        className={`shrink-0 bg-soft-white ${
          wide
            ? "aspect-square w-full sm:aspect-auto sm:w-64 lg:w-72"
            : "aspect-square w-full"
        }`}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={imageAlt ?? title}
            width={1000}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span aria-hidden="true" className="font-serif text-4xl italic text-warm-gray">
              {title.charAt(0)}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
          {heading}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          {rating !== null && (
            <>
              <RatingStars rating={rating} />
              <span className="text-sm text-warm-gray">
                {reviews === null
                  ? "Review count not shown on the listing"
                  : `${reviews.toLocaleString("en-US")} ratings`}
              </span>
            </>
          )}
          <span className="text-sm font-semibold text-terracotta">{price}</span>
        </div>
        <p className="mt-1 text-xs text-taupe">{`Verified ${verifiedLabel}`}</p>
        <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
          {note}
        </p>
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer sponsored" } : {})}
          className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
          onClick={
            external && affiliateContext
              ? () =>
                  trackAffiliateClick({
                    productId: asin,
                    name: title,
                    ...(priceNumber !== undefined ? { price: priceNumber } : {}),
                    context: affiliateContext,
                    destinationUrl: href,
                    eventId: eventId ?? `amz-click-${affiliateContext}-${asin}`,
                  })
              : undefined
          }
        >
          {linkLabel}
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
    </div>
  );
}
