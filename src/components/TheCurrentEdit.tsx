import type { EditProduct } from "~/lib/edits";
import type { HomepagePageCard as HomepagePageCardData } from "~/data/homepage-schedule";
import { CURRENT_EDIT, type HomepageSection } from "~/lib/homepage-sections";
import { getListImage, type StorefrontList } from "~/lib/storefront-lists";
import { AnalyticsList } from "./AnalyticsList";
import { EditProductCard } from "./EditProductCard";
import { HomepagePageCard } from "./HomepagePageCard";
import { StorefrontListCard } from "./StorefrontListCard";

/**
 * Homepage THE CURRENT EDIT: the six pieces we would buy again, spanning the
 * seasonal collections by design. It replaces the old auto-picked "Trending
 * Finds" row, so nothing on this page is chosen by a query any more.
 *
 * The kicker, the heading and the one line of subcopy come from the curation
 * file (src/lib/homepage-sections.ts), as do the six ids, their display titles
 * and their hooks. No price, no rating, no urgency copy: none of that is
 * verified data the brand can stand behind.
 *
 * Layout rhythm matches the rest of the page: same container, same card, same
 * grid steps as the collection pages. The hairline on top keeps the section
 * distinct from the white SHOP THE LOOK product block above it.
 */
export function TheCurrentEdit({
  products,
  section = CURRENT_EDIT,
  storefrontLists = [],
  featurePages = [],
}: {
  products: EditProduct[];
  section?: HomepageSection;
  /**
   * Optional storefront list cards under the grid, while seasonal. They are not
   * products, so they sit outside the AnalyticsList payload: the six items in
   * view_item_list stay exactly the six cards.
   */
  storefrontLists?: StorefrontList[];
  /**
   * Optional cards for this site's own pages, under the list cards. Same rule:
   * no product data, and outside the view_item_list payload.
   */
  featurePages?: HomepagePageCardData[];
}) {
  const { eyebrow, title, subcopy } = section;
  const analyticsItems = products.map((p) => ({ id: p.id, name: p.title }));
  /* One card under the grid spans the whole row instead of sitting in the
     first third with the rest of the row empty (owner, 2026-12-27). With
     two or more, the grid keeps its columns and a partial last row
     left-aligns. */
  const loneUnderCard = storefrontLists.length + featurePages.length === 1;

  return (
    <section className="border-t border-beige/25 bg-soft-white py-4 sm:py-6">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-[46rem]">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-burgundy">
            {eyebrow}
          </p>
          <h2 className="mt-2.5 font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-warm-gray sm:text-base">
            {subcopy}
          </p>
        </div>
        <AnalyticsList
          id={section.key}
          name={title}
          context={section.key}
          items={analyticsItems}
        >
          {/* Five pieces fill one row at xl; below that they step 2, 3, 3. */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-5 xl:grid-cols-5">
            {products.map((product) => (
              <EditProductCard key={product.id} product={product} fill />
            ))}
          </div>
        </AnalyticsList>
        {(storefrontLists.length > 0 || featurePages.length > 0) && (
          <div
            className={`mt-6 grid gap-3 sm:mt-8 sm:gap-5 ${
              loneUnderCard ? "" : "sm:grid-cols-2 lg:grid-cols-3"
            }`}
          >
            {storefrontLists.map((list) => (
              <StorefrontListCard
                key={list.key}
                list={list}
                level={3}
                image={getListImage(list.key)}
                stacked={!loneUnderCard}
                className="h-full"
              />
            ))}
            {featurePages.map((page) => (
              <HomepagePageCard key={page.key} page={page} className="h-full" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
