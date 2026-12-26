import { createFileRoute, redirect } from "@tanstack/react-router";
import { RETIRED_PAGE_REDIRECTS } from "~/lib/legacy-redirects";

/**
 * Retired URL: /journal/pantry-organization-ideas (audit D2, owner, 2026-12-26).
 *
 * Production answers this before the app is reached: the same redirect is in
 * the "redirects" block of vercel.json and of .vercel/output/config.json
 * (build-vercel.sh), and in LEGACY_REDIRECTS at the top of serve.ts. This route
 * is the third guard, so the vite dev server answers identically, query string
 * and all.
 */
export const Route = createFileRoute("/journal/pantry-organization-ideas")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: RETIRED_PAGE_REDIRECTS["/journal/pantry-organization-ideas"] + location.searchStr,
      statusCode: 301,
    });
  },
});
