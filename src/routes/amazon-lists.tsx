import { createFileRoute } from "@tanstack/react-router";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { generateStaticMetadata } from "~/lib/seo";
import {
  ALL_STOREFRONT_LISTS,
  isListReady,
} from "~/lib/storefront-lists";

/**
 * My Amazon Lists at /amazon-lists (owner decision 127, 2026-12-16, and brief
 * /home/team/shared/briefs/amazon-lists-page-2026-12-16.md).
 *
 * One page that collects Crystal's Amazon storefront lists, each one carded
 * with its list name and its editorial line. The lists come from
 * `ALL_STOREFRONT_LISTS` in src/lib/storefront-lists.ts and nowhere else: the
 * names, the lines and the links are owned by each list object there, so this
 * page can never print a name or a line its list does not carry, and a list
 * added to that file appears here without a second edit.
 *
 * A card is a pointer, not a product: no rating, no review count, no price and
 * no product image (owner decision 87). A list that has its own page on this
 * site opens that page, and the page carries the link out to the storefront; a
 * list with no page of its own goes straight to Amazon, on her own link byte
 * for byte, tag `crystalpalino-20` included.
 *
 * No hero art: we hold no photography for a list we do not own, and a stock or
 * generated scene would be a picture of a list nobody can see. The page is
 * type-led, using the site's own card and type treatment.
 *
 * A list whose `href` is empty is not ready (the owner has not sent its link
 * yet), so `isListReady` keeps it off the page rather than putting an empty or
 * guessed anchor in front of a shopper. Today all of them are ready.
 *
 * The footer carries the only link to this page: the top nav stays as ratified
 * (owner decision 115).
 */

const PAGE_PATH = "/amazon-lists";

/* The six Christmas list cards this page leaves off for the season (owner call
   2026-12-26): Secret Santa & Stocking Stuffers Under $19, Stocking Stuffers
   for Men, Secret Santa Gifts, Stocking Stuffers for Teen Boys, Stocking
   Stuffers for Teen Girls and Heritage Nativity and Mantel Gifts. Page-only:
   this list lives here and nowhere else, so the lists stay live at their own
   pages and the storefront links are untouched. They return to this page next
   fall: delete a key from this list and its card is back. */
const PAGE_HIDDEN_LIST_KEYS: readonly string[] = [
  "under19",
  "stocking-men",
  "secret-santa",
  "stocking-teen-boys",
  "stocking-teen-girls",
  "heritage-nativity",
];

export const Route = createFileRoute("/amazon-lists")({
  head: () => {
    const seo = generateStaticMetadata(
      "My Amazon Lists",
      "Every list on the Evergreen House Amazon storefront in one place, curated the same way the site is.",
      PAGE_PATH,
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: AmazonListsPage,
});

function AmazonListsPage() {
  const lists = ALL_STOREFRONT_LISTS.filter(isListReady).filter(
    (list) => !PAGE_HIDDEN_LIST_KEYS.includes(list.key),
  );

  return (
    <>
      <Header />
      <main>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "My Amazon Lists" },
          ]}
        />

        <section className="border-b border-beige/30 bg-cream-dark/40">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <h1 className="font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-[42px]">
              My Amazon Lists
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-warm-gray">
              Every list on our Amazon storefront, curated the same way the
              site is.
            </p>
          </div>
        </section>

        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="lone-sm2 lone-lg3 grid grid-cols-1 gap-5 [--lone-gap:1.25rem] sm:grid-cols-2 lg:grid-cols-3">
              {lists.map((list) => (
                <StorefrontListCard
                  key={list.key}
                  list={list}
                  onSiteLabel="See the page"
                  className="h-full"
                />
              ))}
            </div>

            {/* The page's single Amazon Associates disclosure. No price or
                rating is printed on this page, so the line makes no date claim
                about either. */}
            <div className="mt-12 border-t border-beige/30 pt-6">
              <AmazonDisclosure variant="inline" checked={null} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
