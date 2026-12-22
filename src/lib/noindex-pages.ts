/**
 * Pages that stay live and keep their URLs but are kept out of search indexes.
 *
 * AdSense fix 8 (owner, 2026-12-21): the four /collection/ season pages and the
 * five /pin/ landing pages are thin, so they serve `noindex, follow` - the same
 * mechanism decision 108 used for the retired lifestyle pages. Decision 104
 * stands: no URL changes and no route is deleted.
 *
 * The season pages also come out of sitemap-collections.xml: the generator
 * (scripts/generate-sitemaps.ts) reads this list, so a rebuild cannot put them
 * back. One list, read by the two routes and the generator.
 */
export const NOINDEX_COLLECTION_SLUGS: readonly string[] = [
  "fall",
  "holiday",
  "spring",
  "summer",
];

export const NOINDEX_PIN_SLUGS: readonly string[] = [
  "luxe-christmas-tree",
  "cozy-christmas-bedroom",
  "holiday-hosting",
  "heritage-christmas",
  "holiday-hosting-table",
];

const NOINDEX_COLLECTION_SET = new Set<string>(NOINDEX_COLLECTION_SLUGS);
const NOINDEX_PIN_SET = new Set<string>(NOINDEX_PIN_SLUGS);

export function isNoindexCollection(slug: string | null | undefined): boolean {
  return Boolean(slug) && NOINDEX_COLLECTION_SET.has(slug as string);
}

export function isNoindexPin(slug: string | null | undefined): boolean {
  return Boolean(slug) && NOINDEX_PIN_SET.has(slug as string);
}
