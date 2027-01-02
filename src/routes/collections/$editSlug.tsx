import {
  createFileRoute,
  notFound,
  isNotFound,
  redirect,
} from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { AnalyticsList } from "~/components/AnalyticsList";
import { PinterestViewContent } from "~/components/PinterestViewContent";
import { DeepSections } from "~/components/DeepSections";
import { EditProductCard } from "~/components/EditProductCard";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { EditCard } from "~/components/EditCard";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import {
  EDIT_SECOND_STOREFRONT_LISTS,
  EDIT_STOREFRONT_LISTS,
} from "~/lib/storefront-lists";
import {
  LEGACY_COLLECTION_REDIRECTS,
  RETIRED_EDIT_REDIRECTS,
} from "~/lib/legacy-redirects";
import {
  artSources,
  getEdit,
  getEditProducts,
  getEditSummaries,
  getRelatedEdits,
  type EditCollection,
  type EditProduct,
  type EditSummary,
} from "~/lib/edits";
import { EDIT_HERO_LQIP } from "~/lib/edit-hero-lqip";

/* The two Edit heroes delivered on 2026-12-13 are 1600x1600 and 1600x900, so the
   band declares the real pixel size of the file it serves. Every other Edit keeps
   the 1600x900 default. The band's own height is set in CSS and does not move. */
const EDIT_HERO_SIZE: Record<string, { width: number; height: number }> = {
  "/images/entryway-hero-2026-12": { width: 1600, height: 1600 },
  "/images/kitchen-hero-2026-12": { width: 1600, height: 900 },
};
import { generateStaticMetadata, SITE_URL } from "~/lib/seo";
import { CARD_DATA_CHECKED_AT } from "~/components/AmazonDisclosure";
import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";
import { getCollectionPageSchema } from "~/lib/schema";
import { getProductGraphSchema } from "~/lib/product-jsonld";

/**
 * "Shop the Edit" landing page: /collections/<edit-slug>.
 *
 * Editorial copy and the product order come from the `edits` and `edit_items`
 * tables (collection admin, phase 1); the live product facts come from the
 * products table by id. Only the published edits have a page: an unknown or
 * draft slug throws notFound, so it is a real 404 rather than an empty shell.
 *
 * Mobile first, per the owner brief: the header is a compact art band with the
 * eyebrow, serif title, the two-sentence intro and the affiliate disclosure over
 * the CALM LEFT THIRD of the hero, so the first product row lands inside the
 * first viewport on a phone.
 */

type EditLoaderData = {
  edit: EditCollection;
  products: EditProduct[];
  related: EditSummary[];
};

/* The hero copy split (owner sizing follow-up, 2027-01-02): the same recipe the
   room hero uses. The band has an explicit height at sm and up, the hero carries
   the first two sentences of the edit's intro at the room hero's 13px, and the
   remaining sentences print under the "In this edit" heading, so the intro copy
   can never stretch the band. Sentences are read from the intro as written. */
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

/** Meta description: edit title plus the one-line headline, capped at 158. */
function metaDescription(edit: EditCollection): string {
  const base = `${edit.title}: ${edit.headline}.`;
  if (base.length <= 158) return base;
  const cut = base.slice(0, 155);
  return `${cut.slice(0, cut.lastIndexOf(" "))}...`;
}

export const Route = createFileRoute("/collections/$editSlug")({
  // Retired short paths first, before any lookup: an old pin that lands on
  // /collections/holiday-hosting must reach /collections/holiday-hosting-edit
  // with a permanent redirect, never a 404. A retired edit (one that is no
  // longer published because its set was folded into a room page) answers the
  // same way, from the map beside it: /collections/thanksgiving-welcome-edit
  // lands on /collection/entryway. Production and serve.ts answer from the same
  // maps (src/lib/legacy-redirects.ts); this guard is what makes the dev server
  // answer identically.
  beforeLoad: ({ params }) => {
    const path = `/collections/${params.editSlug}`;
    const legacy =
      LEGACY_COLLECTION_REDIRECTS[path] ?? RETIRED_EDIT_REDIRECTS[path];
    if (legacy) throw redirect({ href: legacy, statusCode: 301 });
  },
  loader: async ({ params }): Promise<EditLoaderData> => {
    /* getEdit filters on status = 'published', so a draft slug lands here as
       null and 404s. It also carries its own outage fallback, which is why it is
       called outside the try below: a database blip must not turn a live edit
       page into a 404. */
    const edit = await getEdit(params.editSlug);
    if (!edit) throw notFound();
    let related: EditSummary[] = [];
    try {
      related = getRelatedEdits(edit.slug, await getEditSummaries());
    } catch (err) {
      if (isNotFound(err)) throw err;
      console.error("Related edits error:", err);
    }
    try {
      const products = await getEditProducts(edit);
      return { edit, products, related };
    } catch (err) {
      if (isNotFound(err)) throw err;
      console.error("Edit loader error:", err);
      return { edit, products: [], related };
    }
  },
  head: ({ loaderData }) => {
    const edit = loaderData?.edit;
    if (!edit) return {};
    const seo = generateStaticMetadata(
      `${edit.title} - Curated Finds`,
      metaDescription(edit),
      `/collections/${edit.slug}`,
    );
    /* The edit's own hero art is a better social card than the site default,
       so the og/twitter image entries are pointed at it (1600x900). */
    const hero = artSources(edit.hero_image);
    const ogImage = `${SITE_URL}${hero.jpg}`;
    const meta = seo.meta.map((tag) => {
      const t = tag as Record<string, string>;
      if (t.property === "og:image" || t.name === "twitter:image") {
        return { ...t, content: ogImage };
      }
      if (t.property === "og:image:width") return { ...t, content: "1600" };
      if (t.property === "og:image:height") return { ...t, content: "900" };
      return t;
    });
    /* LCP: the hero art is the first paint element, so it is preloaded. */
    const links = [
      ...seo.links,
      { rel: "preload", as: "image", href: hero.webp, type: "image/webp", fetchpriority: "high" },
    ];
    return { meta, links };
  },
  component: EditPage,
});

function EditPage() {
  const { edit, products, related } = Route.useLoaderData();
  const hero = artSources(edit.hero_image);
  /* Inlined 24px blur of this edit's own hero art. The band's only paint until
     the full art decodes used to be the flat midnight panel, which is what a
     cold-cache or slow first paint showed. Now the photo is there on frame one
     and the full-resolution image covers it. */
  const heroLqip = EDIT_HERO_LQIP[edit.hero_image] ?? null;
  const heroSize = EDIT_HERO_SIZE[edit.hero_image] ?? { width: 1600, height: 900 };
  const url = `${SITE_URL}/collections/${edit.slug}`;
  const introSentences = splitSentences(edit.intro);
  const heroIntro = introSentences.slice(0, 2).join(" ");
  const introTail = introSentences.slice(2).join(" ");

  const schema = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      getCollectionPageSchema(
        {
          name: edit.title,
          display_name: edit.title,
          description: edit.intro,
        },
        url,
      ),
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: edit.title,
        numberOfItems: products.length,
        itemListElement: products.map((product, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: product.title,
          url: `${SITE_URL}/product/${product.slug}`,
        })),
      },
    ],
  });

  /* GA4 view_item_list payload: id plus the display title the card shows. */
  const analyticsItems = products.map((p) => ({ id: p.id, name: p.title }));

  /* The disclosure date is derived from the cards on this page, never typed
     (Site Standard: a page's verified stamp names the months its own cards were
     checked in). An edit whose cards were all read in one month prints that
     month exactly as before; an edit that took pieces in a later pass names
     both months instead of claiming one for all of them. The typed catalog
     constant stays as the fallback for a page whose cards carry no read date. */
  const checkedMonths =
    cardVerifiedMonths(products.map((p) => p.priceCheckedAt)) ??
    cardVerifiedMonth(CARD_DATA_CHECKED_AT);

  /* Optional storefront list card, keyed by collection slug in
     src/lib/storefront-lists.ts. It is not a product row and never enters the
     published snapshot, so it is rendered by the template instead. */
  const storefrontList = EDIT_STOREFRONT_LISTS[edit.slug] ?? null;

  /* Optional SECOND list, keyed by collection slug in the same file. It sits
     below the grid with its own label, so the edit still opens on its own list
     card above the cards and this one never replaces it. Not a product either. */
  const secondList = EDIT_SECOND_STOREFRONT_LISTS[edit.slug] ?? null;

  /* Product JSON-LD, built from the cards this page actually renders. A card
     with no price on it is left unmarked, and a price the owner typed on a card
     is the price the card prints, so it is the price the offer carries
     (Pinterest brief, item 4). Nothing here changes a card or a layout. */
  const productSchema = getProductGraphSchema(
    products.map((product) => ({
      name: product.title,
      displayTitle: product.title,
      cardHook: product.hook,
      imageUrl: product.imageUrl,
      price: product.price,
      priceOverride: product.priceOverride,
      availability: product.availability,
      productUrl: `${SITE_URL}/product/${product.slug}`,
    })),
  );

  return (
    <>
      {/* Pinterest ViewContent: one event per view of this edit. */}
      <PinterestViewContent
        contentName={edit.slug}
        contentCategory="collection"
      />
      <Header />
      <main>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "All Edits", href: "/collections" },
            { label: edit.title },
          ]}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schema }}
        />
        {productSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
          />
        )}
        {/* Slim hero band, the same band the room pages carry (owner sizing
            audit, 2026-12-30: the edit band matches /room/office). From sm up
            the band has a fixed 250px height and the intro is capped at two
            sentences at the room hero's 13px (owner sizing follow-up,
            2027-01-02), so the intro copy can never stretch the band; the rest
            of the intro prints under the "In this edit" heading. The
            photograph crops to the band (object-cover, the art file is
            untouched), and the copy stays in the quiet left third of the art. */}
        <section
          className="relative isolate flex min-h-[310px] items-center overflow-hidden bg-midnight py-4 sm:h-[250px] sm:min-h-0 sm:py-2"
          style={
            heroLqip
              ? {
                  backgroundImage: `url("${heroLqip}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
        >
          {edit.hero_image ? (
            <picture>
              <source srcSet={hero.webp} type="image/webp" />
              <img
                src={hero.jpg}
                alt={`${edit.title} - a curated edit from Evergreen House`}
                width={heroSize.width}
                height={heroSize.height}
                fetchpriority="high"
                loading="eager"
                decoding="sync"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </picture>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-r from-midnight/85 via-midnight/50 to-midnight/15" />
          <div className="relative mx-auto flex w-full max-w-[1600px] flex-col justify-center px-4 sm:px-6 lg:px-8">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-antique-gold">
              {edit.kicker || "Shop the Edit"}
            </p>
            <h1 className="mt-2.5 max-w-[26rem] font-serif text-[1.75rem] font-semibold leading-[1.1] text-soft-white sm:mt-3 sm:text-4xl lg:text-[42px]">
              {edit.title}
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-soft-white/85 sm:text-[13px] sm:leading-[1.5] sm:line-clamp-3">
              {heroIntro}
            </p>
            {/* Affiliate disclosure: small, understated, inside the header.
                Dated from this page's own cards, so a page that took a later
                piece names both months rather than the whole page taking one. */}
            <p className="mt-4 text-[11px] leading-relaxed text-soft-white/60">
              As an Amazon Associate, Evergreen House earns from qualifying
              purchases. Prices and ratings checked{" "}
              {checkedMonths} and can change.
            </p>
          </div>
        </section>

        {/* Storefront list card, directly under the hero art so it sits
            alongside the scene the edit is built around. Not a product: the
            page's existing disclosure in the hero covers it. */}
        {storefrontList && (
          <section className="bg-soft-white pt-5 sm:pt-8">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <StorefrontListCard list={storefrontList} level={2} />
            </div>
          </section>
        )}

        {/* Products, in manifest order, immediately below the header. */}
        <section className="bg-soft-white pb-10 pt-5 sm:pb-14 sm:pt-8">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-xl text-warm-dark sm:text-2xl">
                In this edit
              </h2>
              <p className="text-xs uppercase tracking-[0.14em] text-taupe">
                {products.length} pieces
              </p>
            </div>
            {/* The rest of the edit's intro: whatever the hero's two-sentence
                cap left out, so no sentence of the copy is lost and the hero
                band keeps its height (owner sizing follow-up, 2027-01-02). */}
            {introTail && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-warm-gray sm:text-base">
                {introTail}
              </p>
            )}
            {products.length > 0 ? (
              <AnalyticsList
                id={`edit-${edit.slug}`}
                name={edit.title}
                context="shop_the_edit"
                items={analyticsItems}
              >
                <div className={`mt-4 sm:mt-6 ${ROOM_GRID}`}>
                  {products.map((product, i) => (
                    /* The first row is in the first viewport on a phone (the
                       band is 310px tall), so it loads eagerly instead of
                       waiting on the lazy observer. The room grid is 1 column
                       on a phone, 2 on a small tablet, 3 on a tablet and 4 on
                       desktop, so four covers the first row at every
                       breakpoint. */
                    <div key={product.id} className={ROOM_GRID_CELL}>
                      <EditProductCard product={product} eager={i < 4} />
                    </div>
                  ))}
                </div>
              </AnalyticsList>
            ) : (
              <p className="mt-6 text-warm-gray">
                These pieces are being restocked. Browse{" "}
                <a
                  href="/collections"
                  className="font-medium text-burgundy transition-colors hover:text-burgundy-deep"
                >
                  all collections
                </a>{" "}
                in the meantime.
              </p>
            )}
          </div>
        </section>

        {/* A second list, when an edit carries two: its own label, one line
            saying what it covers, then the card. Below the grid, so the page
            still opens on its own list card and this one never replaces it. */}
        {secondList && (
          <section className="border-t border-beige/20 bg-soft-white pb-10 sm:pb-14">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <div className="pt-10 sm:pt-12">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-taupe">
                  A second list
                </p>
                <h2 className="mt-3 font-serif text-xl text-warm-dark sm:text-2xl">
                  {secondList.heading}
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-warm-gray sm:text-base">
                  {secondList.line}
                </p>
                <StorefrontListCard
                  list={secondList.list}
                  level={3}
                  className="mt-6"
                />
              </div>
            </div>
          </section>
        )}

        {/* Long-form editorial sections, keyed by page path in
            src/data/deep-sections.json: below the card grid, in the order they
            were written, in the Reset List post rhythm. A page with no entry
            renders nothing. The page's single disclosure stays in the hero.
            The copy gets the same derived month the hero stamp prints, so a
            price line in the prose cannot name a month the cards disagree with. */}
        <DeepSections
          page={`/collections/${edit.slug}`}
          verifiedMonths={checkedMonths}
          className="border-t border-beige/20 bg-cream"
        />

        {/* Related edits: the other three, small. */}
        {related.length > 0 && (
          <section className="border-t border-beige/20 bg-cream-dark py-8 sm:py-10">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <h2 className="font-serif text-xl text-warm-dark sm:text-2xl">
                Related edits
              </h2>
              <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-6">
                {related.map((other) => (
                  <EditCard key={other.slug} edit={other} compact />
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
