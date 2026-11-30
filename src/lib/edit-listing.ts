/**
 * Listing-level visibility for the curated edits (owner request 2026-11-30).
 *
 * A slug listed in `src/data/edits/listing-hidden.json` loses its card on
 * /collections and nothing else. The edit stays published, so
 * /collections/<slug> still renders and still returns 200, and the homepage row
 * and the related strip keep it. This is deliberately not a retire: retiring a
 * collection takes its page down (and needs a click-through confirmation, owner
 * decision 30). Removing the slug from the data file puts the card back.
 *
 * Only /collections filters on this list. If another surface ever should, it
 * calls `hideListedEdits` there rather than adding a second mechanism.
 *
 * The data file is written by scripts/edit-listing-visibility.mjs, which takes
 * --dry-run and --revert.
 */
import listingHiddenFile from "~/data/edits/listing-hidden.json";

type HiddenRow = { slug: string; hidden_at?: string; reason?: string };

/** Slugs whose card is kept off the /collections listing. */
export const EDIT_LISTING_HIDDEN_SLUGS: string[] = (
  listingHiddenFile.hidden as HiddenRow[]
).map((row) => row.slug);

const hiddenSlugs = new Set(EDIT_LISTING_HIDDEN_SLUGS);

/** True when the edit's card is hidden from /collections. */
export function isEditHiddenFromListing(slug: string): boolean {
  return hiddenSlugs.has(slug);
}

/** Drop the hidden edits from a list of edit cards. Order is untouched. */
export function hideListedEdits<T extends { slug: string }>(edits: T[]): T[] {
  return edits.filter((edit) => !hiddenSlugs.has(edit.slug));
}
