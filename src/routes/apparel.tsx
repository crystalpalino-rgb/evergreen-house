import { createFileRoute } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { getAllProducts } from "~/lib/intelligence";
import { generateStaticMetadata } from "~/lib/seo";
import { getCollectionPageSchema, getFAQSchema, SITE_URL } from "~/lib/schema";
import {
  APPAREL_BUCKETS,
  APPAREL_FALLBACK_BUCKET,
  apparelBucketId,
  apparelBucketMeta,
} from "~/lib/apparel";
import type { Product } from "~/lib/types";

/* Widened 2026-12-25 from "Apparel & Loungewear" to "Apparel & Accessories":
   the page now carries clothing, shoes and accessories (apparel batches 9 and
   10, 67 verified pieces), so the old title no longer named the page. */
const APPAREL_TITLE = "Apparel & Accessories";
const APPAREL_INTRO =
  "The pieces our editors actually wear while living in the rooms we write about: soft pajama sets and robes for slow mornings, cardigans and knit layers for the cold months, boots, loafers and flats that finish the look, and the bags, belts and small jewelry that pull it together. Same standard as everything else in the house - natural fabrics where they matter, colors that stay quiet, and cuts that will still look right in five years.";
/* Crystal's 2026-12-13 apparel art. The page had no hero photo before this, so
   the art is an addition inside the band it already had: the band keeps its
   content driven height and the copy keeps its place. */
const APPAREL_HERO_JPG = "/images/apparel-hero-2026-12.jpg";
const APPAREL_HERO_WEBP = "/images/apparel-hero-2026-12.webp";
const APPAREL_HERO_ALT =
  "A brass clothing rack holding cream, brown, green and blush sweatshirts on wood hangers beside a shelf of folded knits.";

const APPAREL_DESCRIPTION =
  "Shop our editors' apparel and accessories finds for women: pajama sets, robes, cardigans, sweaters, jackets, boots, flats, bags and everyday jewelry chosen to feel as considered as the rest of your home.";

const APPAREL_FAQS = [
  {
    question: "How are apparel pieces chosen for Evergreen House?",
    answer:
      "The same way we choose everything else in the house. Our editors look for pieces in soft, natural fabrics where they matter, quiet colors that layer with what you already own, and a cut that will still look right years from now. Nothing here is chosen because it trends - it is chosen because we wear it.",
  },
  {
    question: "What should I look for in loungewear and sleepwear?",
    answer:
      "Look for fabrics that soften with every wash - cotton, modal, satin, and brushed fleece all behave well - plus a relaxed cut that does not twist or cling overnight. Pockets are worth having, elastic waists should sit flat, and a color that matches your bedding makes the whole set feel intentional.",
  },
  {
    question: "Which layers work best for a cold house in winter?",
    answer:
      "Start with a fine knit or cotton long sleeve tee against the skin, then a cardigan, fleece pullover, or sweatshirt, and finish with a quilted jacket, shacket, or vest for outdoors. Natural fibers breathe when the heat is on, and a half zip or button front lets you adjust through the day.",
  },
];

/** A category chip needs at least this many pieces to show, and its chip with it
    (same rule as the room pages). The pieces themselves stay in Shop All. */
const MIN_SECTION_PRODUCTS = 3;

export const Route = createFileRoute("/apparel")({
  /* Shop All is the landing view (audit C8, 2026-12-26; the room-page model of
     owner decision 176): no param opens the full apparel set in one grid. A
     category chip narrows that grid through ?category=<bucket id>. Canonical
     stays /apparel on every view. */
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const next: { category?: string } = {};
    if (typeof search.category === "string" && search.category) next.category = search.category;
    return next;
  },
  loader: async () => {
    try {
      const products = await getAllProducts({
        productType: "apparel",
        isActive: true,
      });
      // Same ordering rule the room pages use: best editor score first.
      const sorted = [...products].sort((a, b) => {
        const qa = a.quality_score ?? -1;
        const qb = b.quality_score ?? -1;
        if (qb !== qa) return qb - qa;
        return (b.rating ?? 0) - (a.rating ?? 0);
      });
      return { products: sorted };
    } catch (err) {
      console.error("Apparel loader error:", err);
      return { products: [] as Product[] };
    }
  },
  head: () => {
    const seo = generateStaticMetadata(APPAREL_TITLE, APPAREL_DESCRIPTION, "/apparel");
    return { meta: seo.meta, links: seo.links };
  },
  component: ApparelPage,
});

function ApparelPage() {
  const { products } = Route.useLoaderData();
  const { category } = Route.useSearch();

  // Group in memory so the chip order matches APPAREL_BUCKETS, not the query order.
  const grouped = new Map<string, Product[]>();
  for (const product of products) {
    const id = apparelBucketId(product.name);
    if (!grouped.has(id)) grouped.set(id, []);
    grouped.get(id)!.push(product);
  }
  const sections = [...APPAREL_BUCKETS, APPAREL_FALLBACK_BUCKET]
    .map((bucket) => ({ bucket, items: grouped.get(bucket.id) || [] }))
    .filter((section) => section.items.length >= MIN_SECTION_PRODUCTS);

  /* The active category, when a chip has narrowed the grid. An unknown bucket
     falls back to the full Shop All grid rather than an empty page. */
  const activeSection =
    category ? sections.find((section) => section.bucket.id === category) ?? null : null;
  const visibleProducts = activeSection ? activeSection.items : products;
  const gridListId = activeSection ? `apparel-${activeSection.bucket.id}` : "apparel-all";
  const gridListName = activeSection
    ? `${activeSection.bucket.label} apparel`
    : "Apparel & Accessories all products";

  /* Each card carries its own apparel category as its label (audit C8): every
     apparel row sits in the loungewear holding room, so the card's room label
     would print LOUNGEWEAR on boots and jackets too. */
  const labelFor = (product: Product) =>
    apparelBucketMeta(apparelBucketId(product.name)).label;

  /* Chip styling, same size and padding as the room pages (owner, 2026-12-25).
     The active chip (Shop All on landing, or the narrowed category) is terracotta. */
  const chipClass =
    "rounded-full border border-beige/50 bg-white px-3 py-1 text-xs font-medium text-warm-gray transition-colors hover:border-terracotta hover:text-terracotta sm:px-4 sm:py-1.5 sm:text-sm";
  const currentChipClass =
    "rounded-full border border-terracotta bg-white px-3 py-1 text-xs font-medium text-terracotta sm:px-4 sm:py-1.5 sm:text-sm";

  const breadcrumbItems = [{ label: "Home", href: "/" }, { label: APPAREL_TITLE }];
  const collectionSchema = getCollectionPageSchema(
    { name: APPAREL_TITLE, display_name: APPAREL_TITLE, description: APPAREL_DESCRIPTION },
    `${SITE_URL}/apparel`
  );
  const faqSchema = getFAQSchema(APPAREL_FAQS);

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
              "@graph": [collectionSchema, faqSchema],
            }),
          }}
        />

        {/* Hero. Full-colour photo with the copy on its own soft white panel,
            the room-page hero pattern (owner, 2026-12-24): the panel keeps the
            dark type readable over bright and dark art, and the copy stacks in
            one column. Audit C8: the old wash gave low contrast and the flex
            row left the intro in three gapped columns. */}
        <section className="relative flex min-h-[310px] items-center overflow-hidden py-4 sm:min-h-[250px] sm:py-4">
          <picture>
            <source srcSet={APPAREL_HERO_WEBP} type="image/webp" />
            <img
              src={APPAREL_HERO_JPG}
              alt={APPAREL_HERO_ALT}
              width={1600}
              height={900}
              fetchpriority="high"
              loading="eager"
              decoding="sync"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </picture>
          <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-6">
            <div className="w-[60vw] max-w-[15rem] rounded-2xl bg-white/65 p-2.5 shadow-sm ring-1 ring-white/40 backdrop-blur-sm sm:w-[520px] sm:max-w-none sm:bg-white/80 sm:p-5 sm:ring-white/50">
              <h1 className="font-serif text-2xl font-bold leading-tight text-warm-dark sm:text-3xl lg:text-4xl">
                {APPAREL_TITLE}
              </h1>
              <p className="mt-2 text-xs text-warm-gray sm:mt-2.5 sm:text-sm">
                {products.length} {products.length === 1 ? "piece" : "pieces"} chosen for comfort,
                fit, and a quiet palette
              </p>
              <p className="mt-2 max-w-3xl text-xs leading-[1.5] text-warm-gray sm:mt-3 sm:text-[13px]">
                {APPAREL_INTRO}
              </p>
            </div>
          </div>
        </section>

        {/* The pinned-pieces row is retired (shop audit item 7, 2026-11-15): all
            three pieces it held were Halloween and are now parked, so the row has
            no members and the page opens on the category chips instead. */}

        {/* One grid, and the chips narrow it (audit C8, 2026-12-26; the
            room-page model of owner decision 176): the page opens on Shop All
            with every piece in one grid, and a category chip narrows that grid
            through ?category=<bucket id>. The centred wrap also centres a short
            row, so Bottoms & Leggings (3 pieces) no longer leaves an empty slot. */}
        {products.length > 0 ? (
          <section className="pt-3 pb-8 sm:pt-4 sm:pb-12">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              {sections.length > 0 && (
                <nav
                  aria-label="Apparel categories"
                  className="mb-4 flex flex-wrap gap-2 border-b border-beige/20 pb-6 sm:mb-0"
                >
                  <a
                    href="/apparel"
                    aria-current={activeSection ? undefined : "page"}
                    className={activeSection ? chipClass : currentChipClass}
                  >
                    Shop All ({products.length})
                  </a>
                  {sections.map(({ bucket, items }) => {
                    const active = activeSection?.bucket.id === bucket.id;
                    return (
                      <a
                        key={bucket.id}
                        href={`/apparel?category=${bucket.id}`}
                        aria-current={active ? "page" : undefined}
                        className={active ? currentChipClass : chipClass}
                      >
                        {bucket.label} ({items.length})
                      </a>
                    );
                  })}
                </nav>
              )}
              {activeSection && (
                /* The narrowed category keeps its heading and editorial line
                   above the one grid, the same way the room pages do. */
                <div className="border-b border-beige/20 pb-6 pt-4 sm:pt-6">
                  <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                    {activeSection.bucket.label}
                  </h2>
                  <p className="mt-2 max-w-3xl text-warm-gray">
                    {apparelBucketMeta(activeSection.bucket.id).intro}
                  </p>
                  <p className="mt-2 text-sm text-taupe">
                    {activeSection.items.length}{" "}
                    {activeSection.items.length === 1 ? "piece" : "pieces"}
                  </p>
                </div>
              )}
              <AnalyticsList
                id={gridListId}
                name={gridListName}
                context="apparel"
                items={visibleProducts}
              >
                <div className="flex flex-wrap justify-center gap-4 pt-4 sm:pt-6">
                  {visibleProducts.map((product) => (
                    <div
                      key={product.id}
                      className="w-full sm:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)] xl:w-[calc(25%_-_0.75rem)]"
                    >
                      <ProductCard product={product} label={labelFor(product)} />
                    </div>
                  ))}
                </div>
              </AnalyticsList>
              {/* One disclosure for the whole page (Room Card Standard). The stamp
                  names the months the page's own cards were read in, derived from
                  their price_checked_at, so it cannot go stale. */}
              <div className="mt-8">
                <AmazonDisclosure
                  dates={visibleProducts.map((p: { price_checked_at?: string | Date | null }) => p.price_checked_at)}
                />
              </div>
            </div>
          </section>
        ) : (
          <section className="py-12">
            <div className="mx-auto max-w-[1600px] px-4 text-center sm:px-6 lg:px-8">
              <p className="text-lg text-warm-gray">Apparel picks are being restocked.</p>
              <a
                href="/rooms"
                className="mt-4 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark"
              >
                Browse every room →
              </a>
            </div>
          </section>
        )}

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="bg-cream/30 py-8 sm:py-12">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="faq-heading" className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-warm-gray">How we choose the apparel we recommend.</p>
            <dl className="mt-8 space-y-6">
              {APPAREL_FAQS.map((faq) => (
                <div key={faq.question} className="rounded-xl border border-beige/20 bg-white p-5 shadow-sm">
                  <dt className="font-serif text-base font-semibold text-warm-dark">{faq.question}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-warm-gray">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Keep exploring the house */}
        <section aria-labelledby="more-rooms-heading" className="border-t border-beige/20 py-8 sm:py-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <h2
              id="more-rooms-heading"
              className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
            >
              Keep Exploring the House
            </h2>
            <p className="mt-2 text-warm-gray">
              The rooms these pieces belong to, and the full edit index.
            </p>
            {/* The Autumn Warmth card (/collection/fall) came off this row for
                the season (owner call 2026-12-26, Phase 6): autumn comes off
                the menus, indexes, related strips and the sitemap display the
                way Christmas did. Card-only: the page stays live at its own
                URL, and the card returns next fall. */}
            <div className="lone-sm2 lone-lg4 mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Bedroom", href: "/room/bedroom" },
                { label: "Living Room", href: "/room/living-room" },
                { label: "All Edits", href: "/collections" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="group rounded-2xl border border-beige/20 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <h3 className="font-serif text-lg font-semibold text-warm-dark transition-colors group-hover:text-terracotta">
                    {link.label}
                  </h3>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-taupe transition-colors group-hover:text-terracotta">
                    Explore
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
