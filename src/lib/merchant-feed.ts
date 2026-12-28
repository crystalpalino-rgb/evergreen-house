/**
 * Google Merchant Center / Pinterest catalog feed, served from the database at
 * request time (owner item 4, 2026-12-28).
 *
 * The feed used to be a static file in public/, regenerated only on a deploy, so
 * a price or stock re-read stayed invisible until the next build. Now every
 * request reads the active products rows and builds the XML on the spot, so a
 * row update reaches the feed as soon as the short CDN cache expires.
 *
 * The item shape and order are identical to the old build-time generator
 * (scripts/generate-merchant-feed.ts), which now imports buildMerchantFeedXml
 * from here so there is only one copy of the XML recipe.
 *
 * Server only.
 */

import { sql } from "../db";

const SITE_URL = "https://evergreenhouse.co";

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncateDescription(text: string | null, maxLen = 500): string {
  if (!text) return "Curated home find from Evergreen House.";
  return text.length <= maxLen ? text : text.slice(0, maxLen - 3).replace(/\s+\S*$/, "") + "...";
}

function formatPrice(price: unknown, currency: string | null): string {
  if (price === null || price === undefined) return "";
  const num = Number(price);
  if (isNaN(num)) return "";
  const curr = currency || "USD";
  return `${num.toFixed(2)} ${curr}`;
}

function mapAvailability(dbValue: string | null): string {
  if (!dbValue) return "in stock";
  const lower = dbValue.toLowerCase();
  if (lower === "in_stock" || lower === "in stock") return "in stock";
  if (lower === "out_of_stock" || lower === "out of stock") return "out of stock";
  if (lower === "preorder" || lower === "pre_order") return "preorder";
  return "in stock";
}

export interface FeedProductRow {
  id: number;
  name: string;
  brand: string | null;
  price: unknown;
  price_currency: string | null;
  availability: string | null;
  seo_slug: string | null;
  editor_note: string | null;
  image_url: string | null;
  amazon_url: string;
}

/** Build the RSS 2.0 / Google namespace feed XML from active product rows. */
export function buildMerchantFeedXml(products: FeedProductRow[], now = new Date()): string {
  const items = products
    .map((p) => {
      const slug = p.seo_slug || slugify(p.name);
      const link = `${SITE_URL}/product/${xmlEscape(slug)}`;
      const title = xmlEscape(p.name);
      const description = xmlEscape(truncateDescription(p.editor_note));
      const imageLink = p.image_url ? xmlEscape(p.image_url) : "";
      const price = formatPrice(p.price, p.price_currency);
      const availability = mapAvailability(p.availability);
      const brand = p.brand ? xmlEscape(p.brand) : "Evergreen House";

      // Skip products without a valid image or price (required by Google)
      if (!imageLink || !price) {
        return null;
      }

      return `  <item>
    <g:id>${xmlEscape(slug)}</g:id>
    <g:title>${title}</g:title>
    <g:description>${description}</g:description>
    <g:link>${link}</g:link>
    <g:image_link>${imageLink}</g:image_link>
    <g:price>${price}</g:price>
    <g:availability>${availability}</g:availability>
    <g:condition>new</g:condition>
    <g:brand>${brand}</g:brand>
    <g:google_product_category>Home &amp; Garden</g:google_product_category>
    <g:product_type>Home &amp; Garden</g:product_type>
  </item>`;
    })
    .filter(Boolean)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>Evergreen House - Curated Home Finds</title>
    <link>${SITE_URL}</link>
    <description>Timeless, beautiful home products thoughtfully selected for quality, longevity, and everyday living.</description>
    <lastBuildDate>${now.toISOString()}</lastBuildDate>
${items}
  </channel>
</rss>`;
}

/** The active rows the feed is built from, same columns and order as before. */
export async function readFeedProducts(): Promise<FeedProductRow[]> {
  const db = sql();
  const rows = (await db`
    SELECT id, name, brand, price, price_currency, availability,
           seo_slug, editor_note, image_url, amazon_url
    FROM products
    WHERE is_active = true
    ORDER BY id
  `) as unknown as FeedProductRow[];
  return Array.isArray(rows) ? rows : [...rows];
}

/**
 * HTTP handler for GET /google-merchant-feed.xml.
 *
 * Short cache: five minutes at the edge so a fresh price re-read shows up
 * quickly without rebuilding the 934-item XML on every hit.
 */
export async function handleMerchantFeed(): Promise<Response> {
  const headers = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=300, s-maxage=300",
  };
  try {
    const products = await readFeedProducts();
    const xml = buildMerchantFeedXml(products);
    return new Response(xml, { status: 200, headers });
  } catch (err) {
    // Never answer a feed crawler with a half-built or empty 200: a 503 tells
    // Google and Pinterest to come back, and leaves the last good copy in place.
    console.error("[merchant-feed] build failed", err);
    return new Response("Feed temporarily unavailable", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, max-age=0",
      },
    });
  }
}
