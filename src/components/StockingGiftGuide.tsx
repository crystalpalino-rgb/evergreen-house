import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { DeepSections } from "~/components/DeepSections";
import { JournalChips } from "~/components/JournalChips";
import { EmailSignup } from "~/components/EmailSignup";
import { PrintableDownload } from "~/components/PrintableDownload";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { trackAffiliateClick } from "~/lib/analytics";
import { cardPrice, cardVerifiedMonths } from "~/lib/card-copy";
import { countWord, countWordCap } from "~/lib/count-words";
import { SITE_URL } from "~/lib/schema";
import type {
  StorefrontList,
  StorefrontListImage,
} from "~/lib/storefront-lists";

/**
 * The storefront-list page template, one page per storefront list: the three
 * stocking lists (owner decision 48) and the four January lists (decisions 48
 * and 49). One component for all seven, so the pages cannot drift.
 *
 * Same shape as /stocking-stuffers, which is the page this follows: the list
 * card comes first, then one card per product in the merchandiser's manifest
 * order, then one body disclosure for the whole page. Every product fact is
 * read from the manifest (the merchandiser's live read of the Amazon listing),
 * never typed by hand and never rounded. The editorial line on each card comes
 * from the card-copy JSON, keyed by ASIN.
 *
 * The list card is not a product card: the list name, one line, one link out to
 * the owner's own storefront list, and no rating, count or price.
 *
 * The eyebrow, the breadcrumb parent and the links block under the cards are
 * the only per-page differences; their defaults keep the stocking pages exactly
 * as they shipped.
 */

export type ManifestItem = {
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
  gate_status: string;
  flags: string[];
  appears_on_page: boolean;
  /** The listing's own main photo, read from the live Amazon page. */
  image_url?: string | null;
  /** Alt text for that photo: the product, then the list it belongs to. */
  image_alt?: string;
};

export type StockingManifest = {
  list_name: string;
  list_url: string;
  list_url_tag: string;
  list_item_count: number;
  verified: string;
  items: ManifestItem[];
};

export type StockingCardCopy = {
  h1: string;
  intro: string;
  seo_title: string;
  seo_description: string;
  /** The list card's own line, on the pages that open on a list card. */
  list_card_line: string;
  cards: Record<string, string>;
  /**
   * A second line on a single card, for the one thing that has to be said on
   * that card rather than in the intro (the tween vanity ships with its chair).
   */
  card_notes?: Record<string, string>;
  /** Section copy, when the page is built in anchored sections instead of one grid. */
  sections?: GuideSection[];
};

/**
 * One anchored section of a multi-section list page: a real id on its heading,
 * its own cards in its own order, and its own bundle total computed from those
 * cards at render time. The first page to use this is /kids-room-makeovers
 * (owner decision, 2026-12-04), whose two sections each print under $275.
 */
export type GuideSection = {
  /** The anchor id, on the section heading. A storefront list links to it. */
  id: string;
  heading: string;
  /**
   * The section's own 3:1 art, when a sectioned page carries one photograph per
   * section instead of a single page hero (owner, 2026-12-04). The band sits
   * above the section heading, so the section opens on its own room. A section
   * with no art renders exactly as before: heading first.
   */
  imageJpg?: string;
  imageWebp?: string;
  imageAlt?: string;
  /**
   * One line printed under the band, saying what the photograph is (owner,
   * 2026-12-05). The room art is a styled scene in the same palette, not a
   * photograph of the cards, and the page says so rather than implying it.
   */
  imageCaption?: string;
  intro?: string;
  /** An honest note printed under the cards, never hidden. */
  note?: string;
  /** The ASINs on this section, in the order they print. */
  asins: string[];
  /** The section's printed budget promise, in whole dollars, when it has one. */
  budget_usd?: number;
  /**
   * The section's own storefront list card, printed under its cards: the
   * shopping home behind this one room, not the whole page. The first page to
   * use it is /teen-rooms (owner, 2026-12-09), which has a list per room.
   */
  listCard?: StorefrontList;
  /**
   * The line the section's own list card carries, when the page supplies one
   * rather than using the line already on the StorefrontList.
   */
  listLine?: string;
  /**
   * What the section's own total is called. Defaults to "Bundle total", the
   * label every page before /teen-rooms ships with.
   */
  totalLabel?: string;
};

/** The page's own crumb, between Home and this page. */
export type GuideCrumb = { label: string; href: string };

/** Where a guide sends readers next, when it is not the stocking hub. */
export type GuideRelated = {
  heading: string;
  body: string;
  links: { label: string; href: string; line: string; image?: string }[];
};

export type StockingGuide = {
  /** The page's own path, for the canonical and the schema. */
  pagePath: string;
  /**
   * A wider content column with tighter section spacing (owner, 2026-12-24).
   * The editorial January pages (pantry, closet) read at max-w-7xl so the
   * page does not leave 350 to 500px of blank on each side; every page that
   * does not pass it keeps the max-w-5xl column it shipped with.
   */
  wideColumn?: boolean;
  /**
   * The small bathroom post grid template (audit C1): the max-w-5xl column,
   * two-across product cards with the odd last card wide, and a JournalChips
   * chip row over the one grid. Only /pantry-organization passes it; every
   * page that does not keeps the template it shipped with.
   */
  postGrid?: boolean;
  /** Small caps line above the h1. Defaults to "Gift Guide". */
  eyebrow?: string;
  /** The crumb above this page. Defaults to the Stocking Stuffers hub; pass null for none. */
  breadcrumbParent?: GuideCrumb | null;
  /**
   * The links block under the cards. Defaults to the line pointing at the
   * Stocking Stuffers hub; a page outside the stocking set passes its own.
   */
  related?: GuideRelated;
  /**
   * Hero art, one filename per page so distinct art can drop in later. Left off,
   * the page opens on its eyebrow, headline and intro with no band, which is the
   * shape of a page whose photographs live on its sections instead
   * (owner, 2026-12-04).
   */
  heroJpg?: string;
  heroWebp?: string;
  heroAlt?: string;
  /**
   * The hero art's own shape. Defaults to the 3:1 banner every page before the
   * Closet and Pantry pages ships; a page whose art is a different ratio passes
   * its own and the frame holds that ratio instead of cropping to 3:1.
   */
  heroWidth?: number;
  heroHeight?: number;
  /**
   * The real pixel size of the hero file when the frame keeps the 3:1 banner.
   * Declared on the img only, so the attributes tell the truth without the
   * frame changing shape.
   */
  heroIntrinsicSize?: { width: number; height: number };
  /** The date the manifest was read, in ISO and in words. */
  verifiedDate: string;
  verifiedDateLabel: string;
  /** GA4 context and event id prefix for the affiliate clicks on this page. */
  analyticsContext: string;
  analyticsPrefix: string;
  /**
   * The page's own storefront list card. Left off, the page opens on its cards
   * with no list card, which is the shape of a page built in sections.
   */
  list?: StorefrontList;
  /**
   * Anchored sections, when the page is two makeovers rather than one list.
   * Each section prints its own heading with a real id, its own cards in its
   * own order, and its own bundle total computed from those cards.
   */
  sections?: GuideSection[];
  /**
   * The list's own art for the list card at the top of the page, when the page
   * has one (owner, 2026-11-22). Left off, the card stays text-only exactly as
   * it shipped.
   */
  listImage?: StorefrontListImage;
  /**
   * A second list for the other side of the same job (owner, 2026-12-05). The
   * page still opens on its own list card above; this one gets its own labelled
   * placement below the card grid, so a page never opens on two cards and a
   * reader can see there are two lists, each for its own side of the work.
   */
  secondList?: {
    /** The label that tells a reader what the second list covers. */
    heading: string;
    /** One line that says how the two lists sit together. */
    line: string;
    list: StorefrontList;
    image?: StorefrontListImage;
  };
  /**
   * Where the page's one disclosure sits. Defaults to the header, above the
   * first shoppable link, which is what every page before /teen-rooms ships
   * with; "footer" prints it once at the foot of the page instead.
   */
  disclosurePlacement?: "header" | "footer";
  manifest: StockingManifest;
  copy: StockingCardCopy;
  /**
   * A card's link to that piece's own page on this site, when the piece has one
   * (owner decision, 2026-12-09: a Pinterest product tag can only point at our
   * own URL, so the Valentine cards hand the shopper to our product page and the
   * product page carries the one Amazon button). Pages that pass nothing keep
   * the Amazon card link they shipped with, byte for byte.
   */
  productHref?: (item: ManifestItem) => string | null;
  /**
   * The free Christmas Gift List printable (owner, 2026-11-23): below the card
   * grid, in the editorial area. Only the pages that carry it pass this, so
   * every other page renders exactly as it shipped.
   */
  printable?: boolean;
};

/** House gates: 4.3 stars or better, a live buy box, no padding. */
const MIN_STARS = 4.3;

/**
 * The date a card's figures were read, in words: "2026-11-30" becomes
 * "November 30, 2026". A manifest whose items were all read on the page's own
 * date keeps printing the page label, so nothing changes on those pages; a
 * page that took one piece in a later pass prints the later date on that card
 * only, because the date on a card is a claim about that card.
 */
function verifiedLabel(iso: string | undefined, fallback: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return fallback;
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * The cards, in the merchandiser's order. Exported because a page that prints a
 * count in its copy reads the number from the same list this component renders,
 * so the sentence and the grid cannot disagree (owner decision 113).
 */
export function cardsFor(manifest: StockingManifest): ManifestItem[] {
  return manifest.items.filter(
    (item) =>
      item.appears_on_page &&
      item.buy_box &&
      (item.star_rating === null || item.star_rating >= MIN_STARS)
  );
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

function GiftCard({
  item,
  note,
  cardNote,
  headingLevel = 2,
  guide,
  wide = false,
}: {
  item: ManifestItem;
  note: string | undefined;
  /** A second line on this card only, when the page passes one. */
  cardNote?: string;
  /** 2 in a single grid under the h1, 3 inside an anchored section. */
  headingLevel?: 2 | 3;
  guide: StockingGuide;
  /** The odd card in the grid: it takes the full row, photo beside the text. */
  wide?: boolean;
}) {
  const CardTitle = headingLevel === 2 ? "h2" : "h3";
  /**
   * The card's one link. A page that gives its pieces a product page of their
   * own sends the card there (an internal navigation, so no affiliate event and
   * no new tab); every other page keeps the direct Amazon link.
   */
  const pageHref = guide.productHref?.(item) ?? null;
  const linkClass =
    "mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark";
  return (
    <div
      id={`gift-${item.asin}`}
      className={`flex h-full flex-col overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10 ${
        wide ? "sm:col-span-2 sm:flex-row" : "mx-auto w-full lg:max-w-[320px]"
      }`}
    >
      {/* The product photo, same treatment as the edit cards
          (src/components/EditProductCard.tsx): square frame on soft white, the
          listing image contained inside it, sized for the layout and lazily
          loaded. The photo is not a second outbound link: "Shop on Amazon"
          stays the card's only affiliate anchor. */}
      <div
        className={`shrink-0 bg-soft-white ${
          wide
            ? "aspect-square w-full sm:aspect-auto sm:w-64 lg:w-72"
            : "aspect-square w-full"
        }`}
      >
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
        <CardTitle className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
          {item.title}
        </CardTitle>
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
          {`Verified ${verifiedLabel(item.verified, guide.verifiedDateLabel)}`}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
          {note}
        </p>
        {cardNote ? (
          <p className="mt-2 text-sm leading-relaxed text-taupe line-clamp-3">{cardNote}</p>
        ) : null}
        <a
          href={pageHref ?? item.url}
          {...(pageHref
            ? {}
            : { target: "_blank", rel: "noopener noreferrer sponsored" })}
          className={linkClass}
          onClick={
            pageHref
              ? undefined
              : () =>
                  trackAffiliateClick({
                    productId: item.asin,
                    name: item.title,
                    price: item.price_usd,
                    context: guide.analyticsContext,
                    destinationUrl: item.url,
                    eventId: `amz-click-${guide.analyticsPrefix}-${item.asin}`,
                  })
          }
        >
          {pageHref ? "View this piece" : "Shop on Amazon"}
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

/**
 * One anchored section of a sectioned page: a real id on the heading (a
 * storefront list links straight to it), the section's own cards in its own
 * order, a bundle total summed from those cards at render time, and its honest
 * note printed under the grid rather than hidden.
 */
function SectionBlock({
  section,
  items,
  copy,
  guide,
  first,
  postGrid = false,
}: {
  section: GuideSection;
  items: ManifestItem[];
  copy: StockingCardCopy;
  guide: StockingGuide;
  /** The first section sits under the disclosure; later ones get a rule above. */
  first: boolean;
  /** Audit C1: the small bathroom post grid template, two across, odd last wide. */
  postGrid?: boolean;
}) {
  const totalCents = items.reduce(
    (sum, item) => sum + Math.round(item.price_usd * 100),
    0,
  );
  const total = cardPrice(totalCents / 100);
  const budgetCents =
    section.budget_usd === undefined
      ? null
      : Math.round(section.budget_usd * 100);
  const remaining =
    budgetCents === null ? null : cardPrice((budgetCents - totalCents) / 100);
  const pieceCount = items.length === 1 ? "One piece" : `${items.length} pieces`;

  return (
    <section className={first ? "mt-10" : "mt-14 border-t border-beige/30 pt-10"}>
      {/* The section's own photograph, in the same 3:1 band the page heroes use,
          above the section heading so the section opens on its room. */}
      {section.imageJpg ? (
        <figure className="mb-8">
          <picture>
            {section.imageWebp ? (
              <source srcSet={section.imageWebp} type="image/webp" />
            ) : null}
            <img
              src={section.imageJpg}
              alt={section.imageAlt ?? section.heading}
              width={2000}
              height={667}
              loading={first ? "eager" : "lazy"}
              decoding="async"
              className="h-[250px] w-full rounded-2xl object-cover"
            />
          </picture>
          {section.imageCaption ? (
            <figcaption className="mt-3 text-sm italic text-warm-gray">
              {section.imageCaption}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
      <h2
        id={section.id}
        className="scroll-mt-24 font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
      >
        {section.heading}
      </h2>
      {section.intro ? (
        <p className="mt-4 text-base leading-relaxed text-warm-gray sm:text-lg">
          {section.intro}
        </p>
      ) : null}

      {postGrid ? (
        <div className={`mt-8 ${ROOM_GRID}`}>
          {items.map((item) => (
            <div key={item.asin} className={ROOM_GRID_CELL}>
              <GiftCard
                item={item}
                note={copy.cards[item.asin]}
                cardNote={copy.card_notes?.[item.asin]}
                headingLevel={3}
                guide={guide}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <GiftCard
              key={item.asin}
              item={item}
              note={copy.cards[item.asin]}
              cardNote={copy.card_notes?.[item.asin]}
              headingLevel={3}
              guide={guide}
            />
          ))}
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-beige/30 bg-white/70 p-5 sm:p-6">
        <p className="font-serif text-xl font-semibold text-warm-dark">
          {`${section.totalLabel ?? "Bundle total"} ${total ?? ""}`.trim()}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-warm-gray">
          {remaining && section.budget_usd !== undefined
            ? `${pieceCount}, ${remaining} under the $${section.budget_usd} promise.`
            : `${pieceCount}.`}
        </p>
      </div>

      {/* The section's own list card, when the room behind it has one: one
          name, one line, one link out to her storefront list, no product data. */}
      {section.listCard ? (
        <div className="mt-6">
          <StorefrontListCard list={section.listCard} level={3} toPage={false} />
        </div>
      ) : null}

      {section.note ? (
        <p className="mt-5 text-sm leading-relaxed text-taupe sm:text-base">
          {section.note}
        </p>
      ) : null}
    </section>
  );
}

/** Splits copy into sentences: a period, question mark or exclamation point
    followed by a space or the end of the text, the same rule the room page
    uses. */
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

export function StockingGiftGuide({ guide }: { guide: StockingGuide }) {
  const { copy, manifest } = guide;
  const pageCards = cardsFor(manifest);
  /**
   * A page built in sections prints each section's own cards in the section's
   * own order. Every card still comes from the manifest and still passes the
   * same house gates, so a piece that falls under 4.3 or loses its buy box
   * leaves the page and leaves that section's total with it.
   */
  const sections = guide.sections?.map((section) => ({
    section,
    items: section.asins
      .map((asin) => pageCards.find((item) => item.asin === asin))
      .filter((item): item is ManifestItem => Boolean(item)),
  }));
  const cards = sections ? sections.flatMap((entry) => entry.items) : pageCards;
  /* The card facts the long-form editorial copy below may quote, read off the
     cards this page renders so a sentence in that copy can never disagree with
     the grid above it (owner decision 113; the pantry count fix, 2026-12-24).
     Only the pages whose deep-section copy carries a token use them. */
  const ratedCards = cards.filter(
    (item): item is ManifestItem & { review_count: number } =>
      item.review_count !== null,
  );
  const cardDates = cards
    .map((item) => item.verified)
    .filter((iso) => /^\d{4}-\d{2}-\d{2}$/.test(iso))
    .sort();
  const cardPrices = cards
    .map((item) => Number(item.price_usd))
    .filter((value) => Number.isFinite(value));
  const cardTokens: Record<string, string> = {
    count: countWord(cards.length),
    Count: countWordCap(cards.length),
    review_min: ratedCards.length
      ? Math.min(...ratedCards.map((item) => item.review_count)).toLocaleString("en-US")
      : "",
    review_max: ratedCards.length
      ? Math.max(...ratedCards.map((item) => item.review_count)).toLocaleString("en-US")
      : "",
    price_min: cardPrices.length ? `$${Math.min(...cardPrices).toFixed(2)}` : "",
    price_max: cardPrices.length ? `$${Math.max(...cardPrices).toFixed(2)}` : "",
    read_first: verifiedLabel(cardDates[0], guide.verifiedDateLabel),
    read_last: verifiedLabel(cardDates[cardDates.length - 1], guide.verifiedDateLabel),
  };
  // When every card was read on one date the footer keeps the page's own date.
  // A page that took one piece in a later pass points at the card instead.
  const readDates = new Set(
    cards.map((item) => verifiedLabel(item.verified, guide.verifiedDate)),
  );
  const readOn =
    readDates.size > 1 ? "the date shown on each card" : guide.verifiedDateLabel;
  /**
   * The dates the page's one disclosure names. A sectioned page, or a grid whose
   * cards were read in different months, passes every card's date so the stamp
   * never claims one month for a card read in another.
   */
  const disclosureDates =
    sections || readDates.size > 1
      ? cards.map((item) => item.verified)
      : undefined;

  /* Owner, 2026-12-24: the editorial January pages pass wideColumn, which
     widens the column to the room pages' max-w-7xl and trims the gaps between
     sections. Every other page keeps exactly the column it shipped with.
     Owner, 2026-12-25: the editorial-header pages (no photo band, no wideColumn:
     /teen-rooms and /kids-room-makeovers) get the wider 1600px cap the room
     page carries, a capped h1 and an intro trimmed to its first three
     sentences, with the rest printed below the grid. */
  /* Audit C1: the small bathroom post grid template. A page that passes
     postGrid reads at max-w-5xl, whatever wideColumn would have given it. */
  const postGrid = guide.postGrid === true;
  const wide = guide.wideColumn === true && !postGrid;
  const editorial = !wide && !postGrid && !guide.heroJpg;
  const columnClass =
    wide || editorial || postGrid
      ? "mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8"
      : "mx-auto max-w-5xl px-4 sm:px-6 lg:px-8";
  /* A postGrid page reads at the room page width so its grid renders at the
     room card size; its prose stays in the 5xl column (owner, 2026-12-26). */
  const proseClass = postGrid ? "mx-auto max-w-5xl" : "";
  /* The editorial-header split: the first three sentences stay under the
     heading, the remaining sentences print below the cards and before the
     disclosure and related block. An intro of three sentences or fewer stays
     whole above and prints no block below. */
  const introSentences = editorial ? splitSentences(copy.intro) : [];
  const introAbove = editorial ? introSentences.slice(0, 3).join(" ") : copy.intro;
  const introBelow =
    editorial && introSentences.length > 3 ? introSentences.slice(3).join(" ") : "";
  const blockClass = wide ? "mt-6" : "mt-10";
  const gapClass = wide ? "mt-8" : "mt-12";
  const ruleClass = wide
    ? "border-t border-beige/30 pt-6"
    : "border-t border-beige/30 pt-8";

  /**
   * The months this page's own cards were read in, derived from the cards, so
   * the {{checked_months}} token in the deep sections below names the same
   * months the page's disclosure does and can never claim another one.
   */
  const checkedMonths =
    cardVerifiedMonths(cards.map((item) => item.verified)) ?? null;

  /** The hero frame: the 3:1 banner unless the page's own art is another shape. */
  const customHero =
    guide.heroWidth !== undefined || guide.heroHeight !== undefined;
  const heroWidth = guide.heroWidth ?? 2000;
  const heroHeight = guide.heroHeight ?? 667;

  const parent: GuideCrumb | null =
    guide.breadcrumbParent === undefined
      ? { label: "Stocking Stuffers", href: "/stocking-stuffers" }
      : guide.breadcrumbParent;

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    ...(parent ? [{ label: parent.label, href: parent.href }] : []),
    { label: copy.h1 },
  ];

  /**
   * The page's share art: its own hero when it has one, otherwise the first
   * section's photograph, so a page built in sections still shares a real room.
   */
  const shareImage = guide.heroJpg ?? guide.sections?.[0]?.imageJpg;

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: copy.h1,
    description: copy.seo_description,
    inLanguage: "en-US",
    numberOfItems: cards.length,
    ...(shareImage ? { image: `${SITE_URL}${shareImage}` } : {}),
    itemListElement: cards.map((item, index) => {
      // A piece with its own page lists that page, which is where the card goes.
      const href = guide.productHref?.(item) ?? null;
      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.title,
        url: href ? `${SITE_URL}${href}` : item.url,
      };
    }),
  };

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <div className={`bg-cream ${wide ? "py-6 sm:py-8" : "py-8 sm:py-12"}`}>
        <div className={columnClass}>
          <header className={postGrid ? "mx-auto max-w-5xl" : undefined}>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              {guide.eyebrow ?? "Gift Guide"}
            </p>
            <h1
              className={`mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl ${
                editorial ? "lg:text-[42px]" : "lg:text-[42px]"
              }`}
            >
              {copy.h1}
            </h1>
            {guide.heroJpg ? (
              <picture>
                {guide.heroWebp ? (
                  <source srcSet={guide.heroWebp} type="image/webp" />
                ) : null}
                <img
                  src={guide.heroJpg}
                  alt={guide.heroAlt ?? copy.h1}
                  width={guide.heroIntrinsicSize?.width ?? heroWidth}
                  height={guide.heroIntrinsicSize?.height ?? heroHeight}
                  loading="eager"
                  decoding="async"
                  className={`${wide ? "mt-6" : "mt-8"} h-[250px] w-full rounded-2xl object-cover`}
                />
              </picture>
            ) : null}
            <p className={`${wide ? "mt-5" : "mt-7"} text-lg leading-relaxed text-warm-gray`}>
              {introAbove}
            </p>
          </header>

          {/* The page's single body disclosure, before the first shoppable link.
              A page built in sections names every month its own cards were read
              in, exactly as the room pages do, so the stamp never claims one
              month for a card read in another. A single grid does the same the
              day one of its cards is read in a later pass; a grid whose cards
              were all read on one day keeps the page's own full date. */}
          <div className={`mt-6 border-t border-beige/30 pt-5 ${proseClass}`}>
            {guide.disclosurePlacement === "footer" ? null : (
              <AmazonDisclosure
                variant="inline"
                checked={guide.verifiedDate}
                dates={disclosureDates}
              />
            )}
          </div>

          {/* The list card comes first: one name, one line, one link out. */}
          {guide.list ? (
            <section className={`${blockClass} ${proseClass}`}>
              <StorefrontListCard
                list={guide.list}
                level={2}
                toPage={false}
                image={guide.listImage}
              />
            </section>
          ) : null}

          {sections ? (
            <>
              {postGrid ? (
                <div id="the-finds" className={`${blockClass} scroll-mt-24 ${proseClass}`}>
                  <JournalChips
                    ariaLabel={`${copy.h1.split(":")[0]} sections`}
                    chips={[
                      {
                        label: "Shop All",
                        href: "#the-finds",
                        count: cards.length,
                        current: true,
                      },
                      ...sections.map(({ section, items }) => ({
                        label: section.heading,
                        href: `#${section.id}`,
                        count: items.length,
                      })),
                    ]}
                  />
                </div>
              ) : null}
              {sections.map(({ section, items }, index) => (
                <SectionBlock
                  key={section.id}
                  section={section}
                  items={items}
                  copy={copy}
                  guide={guide}
                  first={index === 0}
                  postGrid={postGrid}
                />
              ))}
            </>
          ) : (
            <section className={blockClass}>
              {postGrid ? (
                <div id="the-finds" className="scroll-mt-24">
                  <JournalChips
                    ariaLabel={`${copy.h1.split(":")[0]} sections`}
                    chips={[
                      {
                        label: "Shop All",
                        href: "#the-finds",
                        count: cards.length,
                        current: true,
                      },
                    ]}
                  />
                  <div className={ROOM_GRID}>
                    {cards.map((item) => (
                      <div key={item.asin} className={ROOM_GRID_CELL}>
                        <GiftCard
                        item={item}
                        note={copy.cards[item.asin]}
                        guide={guide}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {cards.map((item) => (
                    <GiftCard
                      key={item.asin}
                      item={item}
                      note={copy.cards[item.asin]}
                      guide={guide}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* The rest of the editorial-header intro, after the cards and
              before the disclosure and related block (owner, 2026-12-25). */}
          {introBelow ? (
            <section className={`${gapClass} ${ruleClass} ${proseClass}`}>
              <p className="text-base leading-relaxed text-warm-gray sm:text-lg">
                {introBelow}
              </p>
            </section>
          ) : null}

          {guide.printable ? (
            <PrintableDownload className="mt-12" />
          ) : null}

          {/* The second list, when a page carries two: its own label, one line
              saying how the two sit together, then the card. It stays below the
              grid so the page never opens on two cards. */}
          {guide.secondList ? (
            <section className={`${gapClass} ${ruleClass}`}>
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe">
                A second list
              </p>
              <h2 className="mt-3 font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {guide.secondList.heading}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-warm-gray sm:text-base">
                {guide.secondList.line}
              </p>
              <StorefrontListCard
                list={guide.secondList.list}
                level={3}
                toPage={false}
                image={guide.secondList.image}
                className="mt-6"
              />
            </section>
          ) : null}

          {/* Long-form editorial sections, keyed by page path in
              src/data/deep-sections.json: below the card grid, in the order
              they were written. A page with no entry renders nothing, so the
              three stocking pages and the January pages are untouched. The
              page's one disclosure stays in the header and this block carries
              no links. */}
          <DeepSections
            page={guide.pagePath}
            verifiedMonths={checkedMonths}
            tokens={cardTokens}
            className={`border-t border-beige/30 ${wide ? "pt-6" : "pt-8"}`}
          />

          {/* The page's one disclosure, when the page puts it at the foot
              instead of in the header. Same component, same date logic. */}
          {guide.disclosurePlacement === "footer" ? (
            <div className={`${gapClass} border-t border-beige/30 pt-6 ${proseClass}`}>
              <AmazonDisclosure
                variant="inline"
                checked={guide.verifiedDate}
                dates={disclosureDates}
              />
            </div>
          ) : null}

          <p className={`${gapClass} border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe ${proseClass}`}>
            {`Prices and ratings above were read on Amazon on ${readOn} and can change.`}
          </p>
          {guide.related ? (
            <section className={`${gapClass} ${ruleClass}`}>
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {guide.related.heading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-warm-gray sm:text-base">
                {guide.related.body}
              </p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {guide.related.links.map((link) => (
                  <li
                    key={link.href}
                    className="overflow-hidden rounded-2xl border border-beige/20 bg-white shadow-sm ring-1 ring-beige/10"
                  >
                    {/* A related card carries its own photo when the page
                        supplies one (owner, 2026-12-24: the pantry and closet
                        cards were text only, with an empty bottom half). A link
                        with no photo renders exactly as it did before. */}
                    {link.image ? (
                      <img
                        src={link.image}
                        alt={link.label}
                        width={800}
                        height={450}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    ) : null}
                    <div className="p-5">
                      <a
                        href={link.href}
                        className="font-serif text-lg font-semibold text-warm-dark underline-offset-4 hover:text-burgundy hover:underline"
                      >
                        {link.label}
                      </a>
                      <p className="mt-1 text-sm leading-relaxed text-warm-gray">
                        {link.line}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : sections ? null : (
            <p className="mt-6 text-sm leading-relaxed text-warm-gray">
              The other stocking lists, and the Under $19 guide, are all on the{" "}
              <a
                href="/stocking-stuffers"
                className="font-medium text-burgundy underline-offset-4 hover:text-burgundy-deep hover:underline"
              >
                Stocking Stuffers hub
              </a>
              .
            </p>
          )}

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
          />
        </div>
      </div>
      <EmailSignup />
    </main>
  );
}
