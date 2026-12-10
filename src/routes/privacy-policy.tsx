import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * Retired URL: /privacy-policy.
 *
 * The policy has lived at /privacy since 2026-11-12; /privacy-policy was still
 * answering 404 (site audit, 2026-12-09), so a reader who typed the obvious
 * address, or followed an old link, got the 404 page instead of the policy.
 *
 * Production answers this before the app is ever reached: the same redirect is
 * in the "redirects" block of vercel.json and of .vercel/output/config.json
 * (build-vercel.sh), and in LEGACY_REDIRECTS at the top of serve.ts. This route
 * is the third guard, so the vite dev server answers identically.
 */
export const Route = createFileRoute("/privacy-policy")({
  beforeLoad: () => {
    throw redirect({ href: "/privacy", statusCode: 301 });
  },
});
