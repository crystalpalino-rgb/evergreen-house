import { createFileRoute } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { getEditorsPicks, getAllProducts, isHeldOffEditorsPicks } from "~/lib/intelligence";
import type { Product } from "~/lib/types";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { generateStaticMetadata } from "~/lib/seo";

const SEASONAL_ROOMS = new Set(["seasonal", "seasonal-finds"]);

/**
 * The hero band art: the owner's own living-room photograph, already live as
 * the site hero, wired as it stands at 1600x900, WebP first with a JPEG
 * fallback, never re-cropped or re-encoded (owner sizing audit, 2026-12-30).
 */
const HERO_JPG = "/images/hero-reset-january-desktop.jpg";
const HERO_WEBP = "/images/hero-reset-january-desktop.webp";
const HERO_ALT =
  "Bright living room with a linen sofa, green pillows, an oak shelf and winter light through tall windows.";

export const Route = createFileRoute("/editors-picks")({
  loader: async () => {
    try {
      const [editorPicks, allProducts] = await Promise.all([
        getEditorsPicks(20),
        getAllProducts(),
      ]);

      // getEditorsPicks(20) returns the curated editor_pick rows first and tops
      // the list up to 20 with the highest quality-scored evergreen products.
      // The fallback below only runs if that query comes back completely empty,
      // so the page can never render a single card again.
      let products: Product[] = editorPicks;
      if (products.length === 0) {
        const nonSeasonal = allProducts.filter(
          (p) => !SEASONAL_ROOMS.has(p.room) && !isHeldOffEditorsPicks(p.id)
        );
        nonSeasonal.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        products = nonSeasonal.slice(0, 20);
      }

      // The count behind "Showing the top N of M": held cards are off this page,
      // so they are not counted here either.
      const nonSeasonalCount = allProducts.filter(
        (p) => !SEASONAL_ROOMS.has(p.room) && !isHeldOffEditorsPicks(p.id)
      ).length;

      return { products, totalCount: nonSeasonalCount };
    } catch (err) {
      console.error("Editor's Picks loader error:", err);
      return { products: [] as Product[], totalCount: 0 };
    }
  },
  head: () => {
    const seo = generateStaticMetadata(
      "Crystal's Edit",
      "Our editors' favorite home finds. Top-rated products thoughtfully curated for timeless, beautiful living - no trends, just pieces we love.",
      "/editors-picks"
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: EditorsPicksPage,
});

function EditorsPicksPage() {
  const { products, totalCount } = Route.useLoaderData();

  return (
    <>
      <Header />
      <main>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Crystal's Edit" }]}
        />
        {/* ── Hero band ── The room-page hero band (owner sizing audit,
            2026-12-30): a 250px band on the owner's own living-room
            photograph, with the page title in the soft white scrim panel the
            room pages carry. */}
        <section className="relative flex min-h-[310px] items-center overflow-hidden py-4 sm:min-h-[250px] sm:py-4">
          <picture>
            <source srcSet={HERO_WEBP} type="image/webp" />
            <img
              src={HERO_JPG}
              alt={HERO_ALT}
              width={1600}
              height={900}
              fetchpriority="high"
              loading="eager"
              decoding="sync"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </picture>
          <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <div className="w-[60vw] max-w-[15rem] rounded-2xl bg-white/65 p-2.5 shadow-sm ring-1 ring-white/40 backdrop-blur-sm sm:w-[520px] sm:max-w-none sm:bg-white/80 sm:p-5 sm:ring-white/50">
              <h1 className="font-serif text-2xl font-bold leading-tight text-warm-dark sm:text-3xl lg:text-4xl">
                Crystal's Edit
              </h1>
              <p className="mt-2 text-xs leading-[1.5] text-warm-gray sm:mt-2.5 sm:text-[13px]">
                The pieces we keep coming back to - our editors' most-loved home
                finds across every room. Each one earns its place through
                thoughtful design, lasting quality, and that quiet feeling of
                "just right."
              </p>
              <p className="mt-2 text-xs text-taupe sm:text-sm">
                {totalCount > 0
                  ? `Showing the top ${products.length} of ${totalCount} timeless products`
                  : "Loading our curated picks..."}
              </p>
            </div>
          </div>
        </section>

        {/* ── Product grid ── */}
        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            {products.length > 0 ? (
              <>
                <AnalyticsList id="editors-picks" name="Editor's Picks" items={products}>
                  <div className={ROOM_GRID}>
                    {products.map((product) => (
                      <div key={product.id} className={ROOM_GRID_CELL}>
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                </AnalyticsList>
                {/* One disclosure for the whole page (Room Card Standard). */}
                <div className="mt-8">
                  <AmazonDisclosure />
                </div>
              </>
            ) : (
              <div className="py-10 text-center">
                <p className="text-lg text-warm-gray">
                  No editor picks available right now. Please check back soon.
                </p>
                <a
                  href="/"
                  className="mt-4 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark"
                >
                  Browse all products →
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ── Bottom CTA ── */}
        <section className="border-t border-beige/20 py-8 sm:py-12">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Looking for something specific?
            </h2>
            <p className="mt-3 text-warm-gray">
              Browse by room or collection to find exactly what your home needs.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="/collections"
                className="inline-flex items-center gap-2 rounded-full border border-beige bg-white px-5 py-2.5 text-sm font-medium text-warm-dark transition-all hover:border-terracotta hover:text-terracotta hover:shadow-sm"
              >
                Browse Collections
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
