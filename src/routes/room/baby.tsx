import { createFileRoute, redirect } from "@tanstack/react-router";
import { RETIRED_PAGE_REDIRECTS } from "~/lib/legacy-redirects";

/**
 * Retired URL: /room/baby.
 *
 * There has never been a public baby room page, and /room/baby answered 404
 * (owner call, 2026-12-26). A permanent redirect sends an old link or pin to
 * the Kids Room Makeovers room page at /kids-room-makeovers.
 *
 * Production answers this before the app is ever reached: the same redirect is
 * in the "redirects" block of vercel.json and of .vercel/output/config.json
 * (build-vercel.sh), and in LEGACY_REDIRECTS at the top of serve.ts. This route
 * is the third guard, so the vite dev server answers identically, query string
 * and all.
 */
export const Route = createFileRoute("/room/baby")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: RETIRED_PAGE_REDIRECTS["/room/baby"] + location.searchStr,
      statusCode: 301,
    });
  },
});
