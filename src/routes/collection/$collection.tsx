import { createFileRoute, notFound, isNotFound, redirect } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { ContentUnavailable } from "~/components/ContentUnavailable";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { HolidaySets } from "~/components/HolidaySets";
import { hideUnbuyableHolidayProducts } from "~/lib/holiday";
import { getCollection, getCollectionProducts, getAllCollections } from "~/lib/intelligence";
import {
  collectionPageHref,
  MERGED_COLLECTION_REDIRECTS,
  RETIRED_STYLE_REDIRECTS,
  ROOM_ROUTE_REDIRECTS,
} from "~/lib/legacy-redirects";
import { isRoomPublic } from "~/lib/room-visibility";
import { generateCollectionMetadata } from "~/lib/seo";
import { getCollectionPageSchema, getFAQSchema, SITE_URL } from "~/lib/schema";
import type { Product, Collection } from "~/lib/types";

import { getCollectionFAQs } from "~/lib/collection-faqs";
import { isNoindexCollection } from "~/lib/noindex-pages";

/* Collections left out of the related collections strip for the season (owner
   call 2026-12-26, Phase 6): Autumn Warmth, the /collection/fall page. Strip-
   only: the page stays live at its own URL with no redirect, nothing is
   deleted, and it returns to this strip next fall: delete a slug from this
   list and its card is back. */
const RELATED_HIDDEN_COLLECTION_SLUGS: readonly string[] = ["fall"];

/* Slugs kept out of one page's own More Collections strip, keyed by that
   page's slug (owner punch list, 2026-12-26): the /collection/fall page's
   strip drops Christmas & Holiday. Strip-only on that one page: the holiday
   collection stays live and stays in every other page's strip. */
const RELATED_HIDDEN_BY_PAGE: Record<string, readonly string[]> = {
  fall: ["holiday"],
};

export const Route = createFileRoute("/collection/$collection")({
  // Retired collection URLs first, before any lookup: By Style is gone and
  // Outdoor Living is folded into Patio & Outdoor (owner decision 37,
  // 2026-11-14), so those paths answer a permanent redirect instead of a 404 or
  // a page the owner has retired. serve.ts and vercel.json answer the same paths
  // from the same maps (src/lib/legacy-redirects.ts); this guard is what makes
  // the dev server answer identically.
  // Room pages answer on /room/<slug> only (shop audit item 5, 2026-11-15), so
  // /collection/<slug> for the nine shopping rooms is a permanent redirect to
  // the canonical room page. Holiday is the exception and stays here.
  beforeLoad: ({ params }) => {
    const path = `/collection/${params.collection}`;
    const target =
      RETIRED_STYLE_REDIRECTS[path] ||
      MERGED_COLLECTION_REDIRECTS[path] ||
      ROOM_ROUTE_REDIRECTS[path];
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
  loader: async ({ params }) => {
    const slug = params.collection;
    // A collection slug can be the same string as a room slug, so the same public
    // room list applies here: a room the owner has not approved is not reachable
    // through /collection either (src/lib/room-visibility.ts).
    if (!isRoomPublic(slug)) {
      throw notFound();
    }
    try {
      const [collection, products, allCollections] = await Promise.all([
        getCollection(slug),
        getCollectionProducts(slug),
        getAllCollections(),
      ]);
      if (!collection) {
        throw notFound();
      }
      const label = collection?.display_name || collection?.name || slug;
      const description = collection?.description || null;
      const imageUrl = collection?.image_url || null;
      const collectionType = collection?.type || "room";

      // Get 3 related collections (different slugs, same type preferred).
      // Autumn Warmth (/collection/fall) is left out of this strip for the
      // season (owner call 2026-12-26, Phase 6): autumn comes off the menus,
      // indexes, related strips and the sitemap display the way Christmas did.
      // Strip-only: the page stays live at its own URL with no redirect, and it
      // returns to this strip next fall: delete the slug from the list below.
      const relatedCollections = allCollections
        .filter(
          (c) =>
            c.slug !== slug &&
            c.is_active &&
            !RELATED_HIDDEN_COLLECTION_SLUGS.includes(c.slug) &&
            !(RELATED_HIDDEN_BY_PAGE[slug] ?? []).includes(c.slug),
        )
        .sort((a, b) => {
          // Prefer same type
          if (a.type === collectionType && b.type !== collectionType) return -1;
          if (a.type !== collectionType && b.type === collectionType) return 1;
          return a.sort_order - b.sort_order;
        })
        .slice(0, 3);

      // The holiday collection drops the products Amazon cannot currently
      // sell. The list comes from src/data/holiday-hidden-products.json.
      const visible = slug === "holiday" ? hideUnbuyableHolidayProducts(products) : products;

      return { products: visible, collection: slug, label, description, imageUrl, collectionType, relatedCollections, unavailable: false };
    } catch (err) {
      if (isNotFound(err)) throw err;
      console.error("Collection loader error:", err);
      // A database outage is NOT an empty collection: flag it so the page says so.
      return { products: [] as Product[], collection: slug, label: slug, description: null, imageUrl: null, collectionType: "room", relatedCollections: [] as Collection[], unavailable: true };
    }
  },
  head: ({ loaderData }) => {
    const name = loaderData?.label || "Collection";
    const desc = loaderData?.description;
    const seo = generateCollectionMetadata(name, desc, loaderData?.collection);
    const links = [...seo.links];
    if (loaderData?.imageUrl) {
      links.push({
        rel: "preload",
        as: "image",
        href: loaderData.imageUrl,
        fetchpriority: "high",
      });
    }
    const noindex =
      loaderData?.unavailable || isNoindexCollection(loaderData?.collection);
    const meta = noindex
      ? [...seo.meta, { name: "robots", content: "noindex, follow" }]
      : seo.meta;
    return { meta, links };
  },
  component: CollectionPage,
});

function CollectionPage() {
  const { products, label, description, imageUrl, collectionType, relatedCollections, unavailable } = Route.useLoaderData();
  const breadcrumbItems = [{ label: "Home", href: "/" }, { label: "All Edits", href: "/collections" }, { label }];
  const collectionUrl = `${SITE_URL}/collection/${Route.useLoaderData().collection}`;
  const collectionSchema = getCollectionPageSchema({ name: label, display_name: label, description }, collectionUrl);
  /* No default set: a collection with no true copy of its own shows no FAQ
     block and marks up no FAQPage. */
  const faqItems = getCollectionFAQs(Route.useLoaderData().collection);
  const faqSchema = faqItems.length > 0 ? getFAQSchema(faqItems) : null;

  /* One header body for both hero states: the title, description and count do
     not change when the image is missing, only the band around them. */
  const heroBody = (
    <>
      <a href="/collections" className="inline-flex items-center gap-1.5 text-sm text-taupe transition-colors hover:text-terracotta mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
        All Edits
      </a>
      <h1 className="font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-5xl lg:text-[42px]">{label}</h1>
      {description && <p className="mt-4 max-w-2xl text-lg text-warm-gray">{description}</p>}
      {unavailable ? (
        <p className="mt-2 text-sm text-taupe">Our product library is temporarily unavailable. Please try this page again in a moment.</p>
      ) : (
        <p className="mt-2 text-sm text-taupe">{products.length} {products.length === 1 ? "product" : "products"} in this curated collection</p>
      )}
    </>
  );

  return (
    <>
      <Header />
      <main>
        <Breadcrumbs items={breadcrumbItems} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": faqSchema ? [collectionSchema, faqSchema] : [collectionSchema] }) }} />

        {/* Hero. With a hero image the photo runs full width behind the title,
            kept centered so a wide panorama is cropped evenly, and a soft
            left-hand white scrim carries the dark type over both bright and
            dark art. With no image the header is a compact text band, never a
            tall empty cream panel. */}
        {imageUrl ? (
          <section className="relative overflow-hidden">
            <img
              src={imageUrl}
              alt={`${label} - Evergreen House`}
              width={1200}
              height={800}
              fetchpriority="high"
              loading="eager"
              decoding="sync"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-white/60 sm:bg-white/35" />
            <div
              className="absolute inset-0"
              style={{ backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.72) 45%, rgba(255,255,255,0.32) 74%, rgba(255,255,255,0) 100%)" }}
            />
            <div className="relative mx-auto flex min-h-[250px] max-w-[1600px] flex-col items-start justify-center px-4 py-6 sm:px-6">{heroBody}</div>
          </section>
        ) : (
          <section className="border-b border-beige/20 bg-cream/40">
            <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8">{heroBody}</div>
          </section>
        )}

        {/* Product grid */}
        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            {unavailable ? (
              <ContentUnavailable message="Our product library could not be reached just now, so this collection is not loading. Nothing has been lost - please try this page again in a moment." />
            ) : products.length > 0 ? (
              <>
                {Route.useLoaderData().collection === "holiday" ? (
                  /* Three owner-approved sets plus More Christmas Finds, one
                     AnalyticsList each, and one disclosure for the page. */
                  <HolidaySets products={products} listPrefix="collection-holiday" />
                ) : (
                  <AnalyticsList id={`collection-${Route.useLoaderData().collection}`} name={label} items={products}>
                    <div className="lone-sm2 lone-lg3xl4 lone-xl4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product) => (<ProductCard key={product.id} product={product} />))}</div>
                  </AnalyticsList>
                )}
                {/* One disclosure for the whole page (Room Card Standard). */}
                <div className="mt-8">
                  <AmazonDisclosure />
                </div>
              </>
            ) : (
              <div className="py-10 text-center"><p className="text-lg text-warm-gray">No products found for this collection yet.</p><a href="/collections" className="mt-4 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark">Browse all edits →</a></div>
            )}
          </div>
        </section>

        {/* FAQ Section. Only a collection with its own true copy gets one. */}
        {faqItems.length > 0 && (
          <section aria-labelledby="faq-heading" className="border-t border-beige/20 bg-cream/30 py-8 sm:py-12">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <h2 id="faq-heading" className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-2 text-warm-gray">
                Straight answers about the {label} collection.
              </p>
              <dl className="mt-8 space-y-6">
                {faqItems.map((faq, i) => (
                  <div key={i} className="rounded-xl border border-beige/20 bg-white p-5 shadow-sm">
                    <dt className="font-serif text-base font-semibold text-warm-dark">
                      {faq.question}
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-warm-gray">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* More Collections */}
        {relatedCollections.length > 0 && (
          <section aria-labelledby="more-collections-heading" className="border-t border-beige/20 py-8 sm:py-12">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <h2
                id="more-collections-heading"
                className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
              >
                More Collections to Explore
              </h2>
              <p className="mt-2 text-warm-gray">
                If you love this collection, you'll find more inspiration in these curated edits.
              </p>
              <div className="lone-sm2 lone-lg3 mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {relatedCollections.map((col) => (
                  <a
                    key={col.slug}
                    href={collectionPageHref(col.slug)}
                    className="group rounded-2xl border border-beige/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <h3 className="font-serif text-lg font-semibold text-warm-dark transition-colors group-hover:text-terracotta">
                      {col.display_name || col.name}
                    </h3>
                    {col.description && (
                      <p className="mt-2 text-sm leading-relaxed text-warm-gray line-clamp-2">
                        {col.description}
                      </p>
                    )}
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-taupe transition-colors group-hover:text-terracotta">
                      View collection
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
