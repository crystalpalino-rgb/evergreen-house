import { createFileRoute, redirect } from "@tanstack/react-router";
import { RETIRED_PAGE_REDIRECTS } from "~/lib/legacy-redirects";

/**
 * Retired URL: /christmas-holiday.
 *
 * The Christmas hub lives at /collection/holiday, and /christmas-holiday
 * answered 404 (site audit package 3, 2026-12-26). A permanent redirect sends
 * an old link or pin to the collection page that carries the same products.
 *
 * Production answers this before the app is ever reached: the same redirect is
 * in the "redirects" block of vercel.json and of .vercel/output/config.json
 * (build-vercel.sh), and in LEGACY_REDIRECTS at the top of serve.ts. This route
 * is the third guard, so the vite dev server answers identically, query string
 * and all.
 */
export const Route = createFileRoute("/christmas-holiday")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: RETIRED_PAGE_REDIRECTS["/christmas-holiday"] + location.searchStr,
      statusCode: 301,
    });
  },
});
