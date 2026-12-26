import {
  createFileRoute,
  notFound,
  isNotFound,
  isRedirect,
  redirect,
} from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { getRelatedProducts } from "~/lib/related";
import { isRoomListed } from "~/lib/room-visibility";
import { generateProductMetadata } from "~/lib/seo";
import {
  getProductSchema,
  getBreadcrumbSchema,
  SITE_URL,
  merchantListingName,
  amazonAsin,
} from "~/lib/schema";
import { sql } from "~/db";
import type { Product } from "~/lib/types";
import { canonicalProductSlug, productNameToSlug } from "~/lib/product-slug";
import { RETIRED_PRODUCT_REDIRECTS } from "~/lib/legacy-redirects";
import { getListProduct } from "~/lib/list-products";
import { trackAffiliateClick, trackViewItem } from "~/lib/analytics";
import { useEffect } from "react";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const db = sql();
    const slug = params.slug;

    try {
      // Find product by matching generated slug
      const rows = await db`
        SELECT * FROM products
        WHERE is_active = true
        ORDER BY id
      `;
      const allProducts = rows as unknown as Product[];

      // Single source of truth: the same helper every ProductCard link uses.
      const canonicalSlugOf = (p: Product) => canonicalProductSlug(p);

      // Match by generated slug since seo_slug is mostly null
      const product = allProducts.find((p) => canonicalSlugOf(p) === slug);

      if (!product) {
        // ── Retired duplicate listings: 301 to the live twin, never a 404 ──
        // An inactive row whose ASIN also sits on an active row (the map in
        // src/lib/legacy-redirects.ts, the same one serve.ts and vercel.json
        // answer from). Checked first because the retired slug is exact.
        const retiredTarget = RETIRED_PRODUCT_REDIRECTS[`/product/${slug}`];
        if (retiredTarget) {
          throw redirect({ href: retiredTarget, statusCode: 301 });
        }

        // ── Legacy URL rescue: 301 instead of 404 so old indexed links keep working ──
        // 1. Legacy numeric product IDs, e.g. /product/233 -> canonical slug URL.
        if (/^\d+$/.test(slug)) {
          const byNumericId = allProducts.find((p) => String(p.id) === slug);
          if (byNumericId) {
            throw redirect({
              href: `/product/${canonicalSlugOf(byNumericId)}`,
              statusCode: 301,
            });
          }
        }

        // 2. Normalized slug variants (case, doubled dashes, stray separators).
        //    Only redirect when EXACTLY ONE product matches - no fuzzy/prefix
        //    matching, which would misdirect on shared 120-char prefixes.
        const normalizedIncoming = normalizeSlug(slug);
        if (normalizedIncoming) {
          const candidates = allProducts.filter(
            (p) => normalizeSlug(canonicalSlugOf(p)) === normalizedIncoming
          );
          if (candidates.length === 1) {
            throw redirect({
              href: `/product/${canonicalSlugOf(candidates[0])}`,
              statusCode: 301,
            });
          }
        }

        // 3. Truncated old slugs: an indexed URL cut mid-slug still lands on
        //    the product when the incoming slug is a strict prefix of exactly
        //    one active product's canonical slug, and long enough (20+ chars)
        //    that a false match is implausible. Two or more products sharing
        //    the prefix never guess: they fall through to the 404 below.
        if (slug.length >= 20) {
          const prefixMatches = allProducts.filter((p) => {
            const canonical = canonicalSlugOf(p);
            return canonical.length > slug.length && canonical.startsWith(slug);
          });
          if (prefixMatches.length === 1) {
            throw redirect({
              href: `/product/${canonicalSlugOf(prefixMatches[0])}`,
              statusCode: 301,
            });
          }
        }

        // ── List-page pieces: their figures live in the checked-in
        //    merchandiser manifest, not in the products table, so they resolve
        //    from src/lib/list-products.ts. Because there is no row, no room
        //    grid, edit or merchant feed can ever pick one up. The sitemap reads
        //    the same module (owner decision 118, 2026-12-13).
        const listed = getListProduct(slug);
        if (listed) {
          return {
            product: listed.product as unknown as Product,
            related: listed.siblings as unknown as Product[],
            slug,
            listPage: {
              label: listed.pageLabel,
              href: listed.pagePath,
              relatedLine: listed.relatedLine,
            },
          };
        }

        throw notFound();
      }

      const related = await getRelatedProducts(product.id, 6);

      return { product, related, slug, listPage: null };
    } catch (err) {
      // Never swallow router control-flow signals (404 or 301 redirect).
      if (isNotFound(err)) throw err;
      if (isRedirect(err)) throw err;
      // An unexpected error is a 500 (crawlers retry it), never a 200 page
      // that says "Product Not Found".
      console.error("Product loader error:", err);
      throw err;
    }
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) {
      return {
        meta: [{ title: "Product Not Found | Evergreen House" }],
        links: [],
      };
    }
    const seo = generateProductMetadata(
      {
        name: product.name,
        editor_note: product.editor_note,
        room: product.room,
        brand: product.brand,
        seo_title: product.seo_title,
        seo_description: product.seo_description,
      },
      canonicalProductSlug(product),
      // A list-page piece carries its own listing photo and its measured size,
      // so Pinterest reads a real product image with truthful dimensions.
      (loaderData as any)?.listPage
        ? {
            image: (product as any).image_url ?? undefined,
            imageWidth: (product as any).og_image_width ?? undefined,
            imageHeight: (product as any).og_image_height ?? undefined,
          }
        : undefined,
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: ProductPage,
});

/**
 * Canonical form of a slug for comparison purposes: lowercase, separators
 * collapsed to single dashes, leading/trailing dashes trimmed. Reuses
 * productNameToSlug so legacy variants resolve to the same URL the site links.
 */
function normalizeSlug(slug: string): string {
  return productNameToSlug(slug || "");
}

/**
 * An ISO read date in words: "2026-11-23" becomes "November 23, 2026". A value
 * that will not parse prints nothing rather than a broken date.
 */
function verifiedLabel(iso: string | null | undefined): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function ProductPage() {
  const data = Route.useLoaderData();
  const { product, related } = data;
  /** A piece from a list page: manifest-backed, no products-table row. */
  const listPage = (data as any).listPage as {
    label: string;
    href: string;
    relatedLine: string;
  } | null;

  // view_item: one push per product page mount, client-side only.
  useEffect(() => {
    if (product) trackViewItem(product);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (!product) {
    return (
      <>
        <Header />
        <main>
          <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 lg:px-8">
            <h1 className="font-serif text-3xl font-bold text-warm-dark">Product Not Found</h1>
            <p className="mt-4 text-warm-gray">The product you're looking for isn't available or may have been removed.</p>
            <a href="/" className="mt-6 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark">
              Browse all products →
            </a>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const p = product as any;
  // Google's Merchant listings validation caps the product name at 150
  // characters and compares the marked up name against the visible title, so the
  // schema name and the H1 render the identical trimmed string.
  const displayName = merchantListingName(p.name);
  const roomLabel = roomLabels[p.room] || p.room?.replace(/-/g, " ")?.replace(/\b\w/g, (c: string) => c.toUpperCase()) || "";
  const productUrl = `${SITE_URL}/product/${canonicalProductSlug(p)}`;
  const price = p.price ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(p.price) : null;
  const imageUrl = p.image_url || "";
  const hasAmazonUrl = p.amazon_url && p.amazon_url.startsWith("http");

  const productSchema = getProductSchema(
    {
      name: displayName,
      description: p.editor_note,
      image_url: imageUrl,
      price: p.price,
      brand: p.brand,
      rating: p.rating,
      review_count: p.review_count,
      sku: amazonAsin(p.amazon_url),
    },
    productUrl,
  );

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    // A list-page piece sits on a list page, not in a room, so its crumb is the
    // list it lives on. Every other product keeps the Rooms crumb.
    ...(listPage
      ? [{ label: listPage.label, href: listPage.href }]
      : [
          { label: "Rooms", href: "/rooms" },
          // The room crumb only carries a link when the room is approved as public
          // and listed (src/lib/room-visibility.ts). A hidden or unlisted room
          // (spring, summer) still names the piece's space.
          ...(isRoomListed(p.room)
            ? [{ label: roomLabel, href: `/room/${p.room}` }]
            : []),
        ]),
    { label: displayName.length > 40 ? displayName.slice(0, 40) + "..." : displayName },
  ];

  const breadcrumbSchema = getBreadcrumbSchema(
    breadcrumbItems.map((item) => ({ name: item.label, url: item.href })),
  );

  return (
    <>
      <Header />
      <main>
        <Breadcrumbs items={breadcrumbItems} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [productSchema, breadcrumbSchema],
            }),
          }}
        />

        {/* Product hero */}
        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
              {/* Image */}
              <div className="overflow-hidden rounded-2xl bg-cream">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${displayName} - Evergreen House`}
                    className="h-full w-full object-contain p-6"
                    loading="eager"
                    decoding="async"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center">
                    <span className="font-serif text-6xl text-beige/40 italic">
                      {p.name?.charAt(0)}
                    </span>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="flex flex-col justify-center">
                {p.brand && (
                  <p className="text-sm font-medium uppercase tracking-wider text-taupe">
                    {p.brand}
                  </p>
                )}
                <h1 className="mt-2 font-serif text-2xl font-bold leading-tight text-warm-dark sm:text-3xl">
                  {displayName}
                </h1>

                {/* Rating */}
                {p.rating && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                          key={i}
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill={i < Math.round(p.rating) ? "#C9B99A" : "none"}
                          stroke="#C9B99A"
                          strokeWidth="1.5"
                        >
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-sm text-taupe">
                      {p.rating}{" "}
                      {p.review_count
                        ? `(${p.review_count.toLocaleString("en-US")} reviews)`
                        : ""}
                    </span>
                  </div>
                )}

                {/* Price */}
                {price && (
                  <p className="mt-4 font-serif text-2xl font-semibold text-terracotta">
                    {price}
                  </p>
                )}

                {/* The date these figures were read live on Amazon. A
                    list-page piece carries it from the manifest; a DB row
                    stamps its cards elsewhere, so nothing else prints here. */}
                {verifiedLabel((p as any).verified) ? (
                  <p className="mt-1 text-xs text-taupe">
                    {`Verified ${verifiedLabel((p as any).verified)}`}
                  </p>
                ) : null}

                {/* Amazon CTA */}
                {hasAmazonUrl && (
                  <a
                    href={p.amazon_url}
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-terracotta-dark self-start"
                    onClick={() =>
                      trackAffiliateClick({
                        productId: p.id,
                        name: p.name,
                        price: p.price ?? null,
                        context: "product_page",
                        destinationUrl: p.amazon_url,
                        eventId: `amz-click-${p.id}`,
                        // Pinterest did not track this button before; keep it that way.
                        mirrorPinterest: false,
                      })
                    }
                  >
                    View on Amazon
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </a>
                )}

                {/* Amazon disclosure */}
                {hasAmazonUrl && (
                  <>
                    <div className="mt-3">
                      {/* The line names the month this page's own figures were
                          read in: a list-page piece from its manifest, a
                          products-table row from its price_checked_at. A row
                          with no check date drops the date claim rather than
                          borrowing another month. */}
                      <AmazonDisclosure
                        variant="inline"
                        checked={
                          listPage
                            ? ((p as any).verified ?? null)
                            : (p.price_checked_at ?? null)
                        }
                      />
                    </div>
                    <p className="mt-2 text-xs text-taupe/70">
                      Shipping and returns are handled by Amazon. Standard US shipping usually
                      arrives in 3 to 7 days, and most items can be returned within 30 days at no
                      cost.
                    </p>
                  </>
                )}

                {/* Room tag. No style tags: By Style is retired (owner decision
                    37, 2026-11-14), so a product never links into a style page. */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.room && isRoomListed(p.room) && (
                    <a
                      href={`/room/${p.room}`}
                      className="inline-block rounded-full bg-cream px-3 py-1 text-xs font-medium text-warm-dark transition-colors hover:bg-cream-dark"
                    >
                      {roomLabel}
                    </a>
                  )}
                </div>

                {/* Editor note */}
                {p.editor_note && (
                  <div className="mt-6 rounded-xl border border-beige/30 bg-cream/50 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-taupe">
                      Editor's Note
                    </p>
                    <p className="mt-2 text-sm leading-relaxed italic text-warm-dark">
                      "{p.editor_note}"
                    </p>
                  </div>
                )}

                {/* Why we chose it */}
                {p.editor_why && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-taupe">
                      Why We Chose It
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-warm-dark">
                      {p.editor_why}
                    </p>
                  </div>
                )}

                {/* Pro tips */}
                {p.editor_tip && (
                  <div className="mt-4 rounded-lg bg-sage/10 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sage">
                      Stylist Tip
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-warm-dark">
                      {p.editor_tip}
                    </p>
                  </div>
                )}

              </div>
            </div>
          </div>
        </section>

        {/* You Might Also Love */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="border-t border-beige/20 py-8 sm:py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2
                id="related-heading"
                className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
              >
                You Might Also Love
              </h2>
              <p className="mt-2 text-warm-gray">
                {listPage
                  ? listPage.relatedLine
                  : `Pieces that pair beautifully with this ${roomLabel.toLowerCase()} find - chosen by our editors for the same timeless aesthetic.`}
              </p>
              <AnalyticsList id="related-products" name="You Might Also Love" items={related.slice(0, 4)}>
                <div className="lone-sm2 lone-lg3xl4 lone-xl4 mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {related.slice(0, 4).map((item) => (
                    <ProductCard
                      key={item.id}
                      product={{
                        id: item.id,
                        name: item.name,
                        display_title: item.display_title ?? null,
                        card_hook: item.card_hook ?? null,
                        seo_slug: item.seo_slug,
                        image_url: item.image_url,
                        price: item.price,
                        room: item.room,
                        rating: null,
                        amazon_url: "",
                        editor_note: null,
                      } as Product}
                    />
                  ))}
                </div>
              </AnalyticsList>
            </div>
          </section>
        )}

        {/* Browse by Room. Only for a room the owner has approved as public and
            listed (src/lib/room-visibility.ts): a hidden room has no page to send
            to, and an unlisted room (spring, summer) is linked from nowhere. */}
        {isRoomListed(p.room) && (
        <section aria-labelledby="browse-room-heading" className="border-t border-beige/20 bg-cream/30 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2
              id="browse-room-heading"
              className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
            >
              Explore More {roomLabel} Finds
            </h2>
            <p className="mt-2 text-warm-gray">
              Browse our full {roomLabel.toLowerCase()} collection - every piece editor-approved for quality and timeless style.
            </p>
            <a
              href={`/room/${p.room}`}
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark"
            >
              View all {roomLabel.toLowerCase()} products
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </a>
          </div>
        </section>
        )}
      </main>
      <Footer />
    </>
  );
}

const roomLabels: Record<string, string> = {
  "living-room": "Living Room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  office: "Home Office",
  patio: "Patio & Outdoor",
  entryway: "Entryway",
  "dining-room": "Dining Room",
  laundry: "Laundry Room",
  pantry: "Pantry",
  storage: "Storage",
  organization: "Organization",
  holiday: "Holiday",
  summer: "Summer",
  fall: "Fall",
  spring: "Spring",
};
