import type { StockingGuide } from "~/components/StockingGiftGuide";
import { GALENTINES_PARTY_NIGHT_IN_LIST } from "~/lib/storefront-lists";

/**
 * The Galentine's Party Night In card as one self-contained block (owner,
 * 2026-12-05). It renders on /galentines-day-gifts as the page's SECOND list,
 * below the gifts card, and carries its own label and line so a reader can tell
 * the party from the gifts. Nothing here reads the gifts card, and nothing on
 * the gifts card reads this one, so the block can move to a party page of its
 * own later without touching the rest of the page. The list card carries no
 * rating, count, price or image: heading, one line, one link.
 */
export const GALENTINES_PARTY_NIGHT_IN_CARD: NonNullable<
  StockingGuide["secondList"]
> = {
  heading: "The Party Itself",
  line: "The gifts card above is for the friends. This one is the night: the decor, the drinks and the treats for the table.",
  list: GALENTINES_PARTY_NIGHT_IN_LIST,
};
