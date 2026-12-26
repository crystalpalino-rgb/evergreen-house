import { getAllProducts } from "~/lib/intelligence";
import { canonicalProductSlug } from "~/lib/product-slug";

/**
 * Live card numbers for the older blog posts.
 *
 * The posts keep their own approved names, notes, images and links; only the
 * rating, review count, price and verification date are read from the products
 * table at render time, so a price or rating pass reaches the card with no
 * source edit. The lookup key is the canonical product slug the card links to,
 * the same slug the /product/<slug> route resolves.
 */
export type BlogCardNumbers = {
  rating: number | null;
  reviewCount: number | null;
  price: number | null;
  priceCheckedAt: string | null;
};

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function isoDay(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10);
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
}

export async function getBlogCardNumbers(
  slugs: string[],
): Promise<Record<string, BlogCardNumbers>> {
  const wanted = new Set(slugs);
  const products = await getAllProducts();
  const numbers: Record<string, BlogCardNumbers> = {};
  for (const product of products) {
    const slug = canonicalProductSlug(product);
    if (!wanted.has(slug)) continue;
    numbers[slug] = {
      rating: toNumber(product.rating),
      reviewCount: toNumber(product.review_count),
      price: toNumber(product.price),
      priceCheckedAt: isoDay(product.price_checked_at),
    };
  }
  return numbers;
}
