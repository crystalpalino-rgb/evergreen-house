import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { ProductFilters } from "~/components/ProductFilters";
import { runSearch, loadSearchFilterOptions } from "~/lib/search-fns";
import { generateStaticMetadata } from "~/lib/seo";
import type { ProductFilters as PFilters } from "~/lib/intelligence";
import type { Product, FilterOptions } from "~/lib/types";

const ITEMS_PER_PAGE = 12;

/**
 * The search page reads its state from the URL, through the router, not from
 * `window.location` once on mount (audit stopper 1, 2026-12-09: a second search
 * kept the first query's heading and results because the component never read
 * the URL again). Every field is optional and every field is a plain scalar, so
 * one URL carries the whole view.
 */
type SearchRouteParams = {
  q?: string;
  room?: string;
  style?: string;
  productType?: string;
  material?: string;
  color?: string;
  mood?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
};

function text(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function number(value: unknown): number | undefined {
  const parsed = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : undefined;
}

function filtersFromSearch(search: SearchRouteParams): PFilters {
  const filters: PFilters = {};
  if (search.room) filters.room = search.room;
  if (search.style) filters.style = search.style;
  if (search.productType) filters.productType = search.productType;
  if (search.material) filters.material = search.material;
  if (search.color) filters.color = search.color;
  if (search.mood) filters.mood = search.mood;
  if (search.minPrice !== undefined) filters.minPrice = search.minPrice;
  if (search.maxPrice !== undefined) filters.maxPrice = search.maxPrice;
  return filters;
}

/** Drop the empty fields so the URL only ever carries what is set. */
function cleanSearch(next: SearchRouteParams): SearchRouteParams {
  const cleaned: SearchRouteParams = {};
  if (next.q) cleaned.q = next.q;
  if (next.room) cleaned.room = next.room;
  if (next.style) cleaned.style = next.style;
  if (next.productType) cleaned.productType = next.productType;
  if (next.material) cleaned.material = next.material;
  if (next.color) cleaned.color = next.color;
  if (next.mood) cleaned.mood = next.mood;
  if (next.minPrice !== undefined) cleaned.minPrice = next.minPrice;
  if (next.maxPrice !== undefined) cleaned.maxPrice = next.maxPrice;
  if (next.page && next.page > 1) cleaned.page = next.page;
  return cleaned;
}

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchRouteParams => {
    const parsedPage = Number.parseInt(String(search.page ?? ""), 10);
    return {
      q: text(search.q),
      room: text(search.room),
      style: text(search.style),
      productType: text(search.productType),
      material: text(search.material),
      color: text(search.color),
      mood: text(search.mood),
      minPrice: number(search.minPrice),
      maxPrice: number(search.maxPrice),
      page: Number.isFinite(parsedPage) && parsedPage > 1 ? parsedPage : undefined,
    };
  },
  /* A utility page, not a landing page: noindex, and out of sitemap-pages.xml
     (2026-11-30) so it is not advertised for indexing. It still needs its own
     canonical and og:url; without them it inherited the root og:url (the
     homepage). Filter and page query params are deliberately dropped: one
     canonical for the search page. */
  head: () => {
    const seo = generateStaticMetadata(
      "Search",
      "Search our curated collection of timeless home finds.",
      "/search"
    );
    return {
      meta: [...seo.meta, { name: "robots", content: "noindex, follow" }],
      links: seo.links,
    };
  },
  component: SearchPage,
});

function SearchPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const query = search.q ?? "";
  const page = search.page ?? 1;
  const activeFilters = filtersFromSearch(search);

  const [input, setInput] = useState(query);
  const [results, setResults] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [availableFilters, setAvailableFilters] = useState<FilterOptions>({
    rooms: [], styles: [], productTypes: [], materials: [], colors: [], moods: [],
    priceRange: { min: 0, max: 0 },
  });
  const [loading, setLoading] = useState(true);

  // The box follows the URL: a new query on the same page refills it.
  useEffect(() => {
    setInput(query);
  }, [query]);

  const go = (next: SearchRouteParams) => {
    navigate({ to: "/search", search: cleanSearch(next) });
  };

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const offset = (page - 1) * ITEMS_PER_PAGE;
        const [searchResult, filtersResult] = await Promise.all([
          runSearch({
            data: {
              query,
              filters: { ...activeFilters, isActive: true },
              limit: ITEMS_PER_PAGE,
              offset,
            },
          }),
          loadSearchFilterOptions(),
        ]);
        if (!cancelled) {
          setResults(searchResult.products);
          setTotal(searchResult.total);
          setAvailableFilters(filtersResult);
        }
      } catch (err) {
        console.error("Search error:", err);
        if (!cancelled) {
          setResults([]);
          setTotal(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [query, search.room, search.style, search.productType, search.material, search.color, search.mood, search.minPrice, search.maxPrice, page]);

  const updateParams = (newFilters: PFilters) => {
    // A filter change starts again at page one.
    go({
      q: query || undefined,
      room: newFilters.room,
      style: newFilters.style,
      productType: newFilters.productType,
      material: newFilters.material,
      color: newFilters.color,
      mood: newFilters.mood,
      minPrice: newFilters.minPrice,
      maxPrice: newFilters.maxPrice,
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // A new query starts again at page one and keeps the filters in place.
    go({
      q: input.trim() || undefined,
      room: search.room,
      style: search.style,
      productType: search.productType,
      material: search.material,
      color: search.color,
      mood: search.mood,
      minPrice: search.minPrice,
      maxPrice: search.maxPrice,
    });
  };

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <>
      <Header />
      <main>
        {/* Search hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-cream-dark" />
          <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
            <a href="/" className="inline-flex items-center gap-1.5 text-sm text-taupe transition-colors hover:text-terracotta mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
              </svg>
              Back to Home
            </a>
            <h1 className="font-serif text-3xl font-bold text-warm-dark sm:text-4xl">
              {query ? `Results for "${query}"` : "Browse All Products"}
            </h1>
            <p className="mt-2 text-warm-gray">
              {/* Never a zero before the query returns: the count is only
                  printed once the results for this query have landed, so the
                  page cannot flash "0 products found" (owner audit, 2026-12-12). */}
              {loading
                ? "Searching..."
                : `${total} ${total === 1 ? "product" : "products"} found`}
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearchSubmit} className="mt-6 max-w-xl">
              <div className="relative">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-4 top-1/2 -translate-y-1/2 text-warm-gray/60">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  name="q"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Search by product name, brand, or style..."
                  className="w-full rounded-full border border-beige/50 bg-white py-3 pl-12 pr-5 text-warm-dark shadow-sm outline-none transition-all placeholder:text-warm-gray/60 focus:border-beige focus:shadow-md"
                />
              </div>
            </form>
          </div>
        </section>

        <section className="py-4 sm:py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Filter sidebar */}
              <aside className="w-full lg:w-60 shrink-0">
                <div className="sticky top-4 rounded-2xl border border-beige/20 bg-white p-5 shadow-sm">
                  <h2 className="font-serif text-lg font-semibold text-warm-dark mb-3">Filters</h2>
                  <ProductFilters
                    availableFilters={availableFilters}
                    activeFilters={activeFilters}
                    onChange={updateParams}
                    layout="sidebar"
                  />
                </div>
              </aside>

              {/* Results */}
              <div className="flex-1 min-w-0">
                {loading ? (
                  <div className="py-10 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-beige border-t-terracotta" />
                    <p className="mt-4 text-warm-gray">Loading...</p>
                  </div>
                ) : results.length > 0 ? (
                  <>
                    <AnalyticsList id="search-results" name={query ? `Search: ${query}` : "Search results"} items={results}>
                      <div className="lone-sm2 lone-lg3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {results.map((product) => (
                          <ProductCard key={product.id} product={product} />
                        ))}
                      </div>
                    </AnalyticsList>
                    {/* One disclosure for the whole page (Room Card Standard). */}
                    <div className="mt-8">
                      <AmazonDisclosure />
                    </div>
                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="mt-8 flex items-center justify-center gap-2">
                        {Array.from({ length: totalPages }).map((_, i) => {
                          const pg = i + 1;
                          return (
                            <Link
                              key={pg}
                              to="/search"
                              search={cleanSearch({ ...search, page: pg })}
                              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                                pg === page ? "bg-beige/30 text-terracotta" : "text-warm-dark hover:bg-cream-dark"
                              }`}
                            >
                              {pg}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-10 text-center">
                    <p className="text-lg text-warm-gray">
                      {query ? `No results found for "${query}".` : "No products match your filters."}
                    </p>
                    <p className="mt-2 text-sm text-taupe">
                      Try adjusting your search terms or clearing filters.
                    </p>
                    <Link
                      to="/search"
                      search={{}}
                      className="mt-4 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark"
                    >
                      Clear all filters →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
