/**
 * The nine Valentine pieces, as product pages.
 *
 * Owner decision, 2026-12-09: a Pinterest product tag can only point at a page
 * on our own site, so every piece on /valentine-decor needs its own
 * /product/<slug> page carrying the one outbound "View on Amazon" button.
 *
 * There is exactly ONE record for each of the nine numbers: the merchandiser's
 * checked-in live read at src/data/valentine-decor/list-manifest.json, which is
 * also what the /valentine-decor cards render. The editorial line is the same
 * card-copy record the cards print. Nothing here is typed by hand, so a price
 * cannot appear on a card and a different price on its product page.
 *
 * The nine are deliberately NOT products-table rows: they stay out of every room
 * grid, edit, sitemap and the merchant feed by construction, because no query
 * can see them. This module is the only reader.
 */

import manifestJson from "~/data/valentine-decor/list-manifest.json";
import cardCopyJson from "~/data/valentine-decor/card-copy.json";
import { productNameToSlug } from "~/lib/product-slug";

/** The page these pieces belong to. Their product pages link back to it. */
export const VALENTINE_PAGE_PATH = "/valentine-decor";

/**
 * The room a Valentine piece sits in, for the product record only. It is not a
 * public room page, so no room grid, room link or room sitemap entry can pick
 * one of these up.
 */
const VALENTINE_ROOM = "valentine-decor";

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
  gate_status: string;
  flags: string[];
  appears_on_page: boolean;
  image_url?: string | null;
  image_alt?: string | null;
};

type Manifest = { items: ManifestItem[] };
type CardCopy = { cards: Record<string, string> };

/**
 * Real pixel size of each listing photo, measured off the file the manifest
 * points at, so og:image:width / og:image:height state the truth instead of the
 * site-wide 1200x800 default. Only the social tags use these.
 */
const OG_IMAGE_SIZE: Record<string, [number, number]> = {
  B0HHMPC4CG: [1500, 1500],
  B07Q1N1QMK: [1500, 1500],
  B0CRDRVSFV: [1500, 1500],
  B0FXM3NVV2: [1500, 1500],
  B0B39J6BDW: [1373, 1500],
  B0CN94DTNZ: [1401, 1500],
  B07PKMDDLF: [1500, 1500],
  B0G2XV5NZD: [1491, 1500],
  B0F4XNFQ54: [1500, 1500],
};

export type ValentineProduct = {
  /** The ASIN is the id: the same key the card's Amazon click already uses. */
  id: string;
  asin: string;
  slug: string;
  name: string;
  display_title: string;
  card_hook: string | null;
  seo_slug: string;
  price: number;
  price_label: string;
  rating: number | null;
  review_count: number | null;
  image_url: string | null;
  image_alt: string | null;
  amazon_url: string;
  /** The date this card's figures were read live on Amazon. */
  verified: string;
  room: string;
  editor_note: string | null;
  og_image_width: number;
  og_image_height: number;
};

const manifest = manifestJson as unknown as Manifest;
const cardCopy = cardCopyJson as unknown as CardCopy;

/**
 * Every piece that renders a card on /valentine-decor: appears on the page, has
 * a live buy box and clears the 4.3 star gate. The same filter the page uses, so
 * a piece that leaves the page leaves its product page with it.
 */
const MIN_STARS = 4.3;

function buildAll(): ValentineProduct[] {
  return manifest.items
    .filter(
      (item) =>
        item.appears_on_page &&
        item.buy_box &&
        (item.star_rating === null || item.star_rating >= MIN_STARS),
    )
    .map((item) => {
      const slug = productNameToSlug(item.title);
      const [width, height] = OG_IMAGE_SIZE[item.asin] ?? [1500, 1500];
      return {
        id: item.asin,
        asin: item.asin,
        slug,
        name: item.title,
        display_title: item.title,
        card_hook: cardCopy.cards[item.asin] ?? null,
        seo_slug: slug,
        price: item.price_usd,
        price_label: item.price,
        rating: item.star_rating,
        review_count: item.review_count,
        image_url: item.image_url ?? null,
        image_alt: item.image_alt ?? item.title,
        amazon_url: item.url,
        verified: item.verified,
        room: VALENTINE_ROOM,
        editor_note: cardCopy.cards[item.asin] ?? null,
        og_image_width: width,
        og_image_height: height,
      };
    });
}

const ALL = buildAll();

/** The nine product pages, in the page's own order. */
export function getValentineProducts(): ValentineProduct[] {
  return ALL;
}

/** One piece by its canonical product-page slug, or null. */
export function getValentineProduct(slug: string): ValentineProduct | null {
  if (!slug) return null;
  return ALL.find((item) => item.slug === slug) ?? null;
}

/** The other eight, for the "more from this list" strip on a product page. */
export function getValentineSiblings(slug: string): ValentineProduct[] {
  return ALL.filter((item) => item.slug !== slug);
}

/**
 * The product page for one card, by ASIN: what the /valentine-decor card links
 * to. The card and the page read the same record, so the link cannot point at a
 * page that does not exist.
 */
export function valentineProductPath(asin: string): string | null {
  const item = ALL.find((entry) => entry.asin === asin);
  return item ? `/product/${item.slug}` : null;
}
