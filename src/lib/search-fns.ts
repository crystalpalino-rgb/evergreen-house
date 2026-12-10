import { createServerFn } from "@tanstack/react-start";

import { getFilterOptions, searchProducts as searchProductsInDb } from "~/lib/intelligence";
import type { ProductFilters } from "~/lib/intelligence";

/**
 * The search page's server side.
 *
 * The page used to import `searchProducts` and `getFilterOptions` from
 * `~/lib/intelligence` straight into the component, so both ran in the browser,
 * where there is no database connection: every query threw "DATABASE_URL is not
 * set" and the page answered "0 products found" (audit stopper 1, 2026-12-09).
 * They are wrapped here as server functions, the same way the rest of the site
 * reaches the database, so the query runs where the data is.
 */
export type SearchRequest = {
  query: string;
  filters?: ProductFilters;
  limit?: number;
  offset?: number;
};

export const runSearch = createServerFn({ method: "GET" })
  .validator((data: SearchRequest) => data)
  .handler(async ({ data }) => {
    return searchProductsInDb(data.query, data.filters, data.limit, data.offset);
  });

export const loadSearchFilterOptions = createServerFn({ method: "GET" }).handler(async () => {
  return getFilterOptions();
});
