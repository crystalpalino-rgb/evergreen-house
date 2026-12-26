import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { RETIRED_PAGE_REDIRECTS } from "~/lib/legacy-redirects";

/**
 * Retired URL: /journal.
 *
 * The Journal index has always lived at /blog, and /journal answered 404 (site
 * audit package 3, 2026-12-26). A permanent redirect sends a reader who typed
 * the obvious address, or followed an old link, to the index.
 *
 * Production answers this before the app is ever reached: the same redirect is
 * in the "redirects" block of vercel.json and of .vercel/output/config.json
 * (build-vercel.sh), and in LEGACY_REDIRECTS at the top of serve.ts. This route
 * is the third guard, so the vite dev server answers identically, query string
 * and all.
 */
export const Route = createFileRoute("/journal")({
  beforeLoad: ({ location }) => {
    /* Only the bare /journal redirects here. Child paths such as
       /journal/pantry-organization-ideas (audit D2) have their own route file
       with their own redirect, so this parent must not send them to /blog. */
    if (location.pathname.replace(/\/+$/, "") !== "/journal") return;
    throw redirect({
      href: RETIRED_PAGE_REDIRECTS["/journal"] + location.searchStr,
      statusCode: 301,
    });
  },
  component: () => <Outlet />,
});
