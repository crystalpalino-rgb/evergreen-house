/**
 * The pantry and closet companion posts, labelled from the same manifests their
 * posts and list pages render.
 *
 * Both posts derive the number in their own title from the cards they show
 * (`COUNT_WORD_CAP` in src/routes/blog/pantry-organization-ideas.tsx and
 * src/routes/blog/closet-organization-ideas.tsx), and both list pages carry a
 * link to the other's post. Those link labels used to be typed, so they drifted
 * to "Seven Finds" and "Eight Finds" while the posts had moved to Eleven and
 * Twelve (owner decisions 113 and 120: a count stated anywhere is read off the
 * cards, never typed). Reading the count here, from the same manifest and the
 * same gate, means the label and the post it points at cannot disagree.
 */
import pantryManifest from "~/data/pantry-organization/list-manifest.json";
import closetManifest from "~/data/closet-organization/list-manifest.json";

type ManifestItem = {
  appears_on_page: boolean;
  buy_box: boolean;
  star_rating: number | null;
};

type Manifest = { items: ManifestItem[] };

const COUNT_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
];

/** The pieces a post and its list page both render, gated the same way. */
function findsOnPage(manifest: Manifest): number {
  return manifest.items.filter(
    (item) =>
      item.appears_on_page &&
      item.buy_box &&
      (item.star_rating === null || item.star_rating >= 4.3),
  ).length;
}

function countWord(manifest: Manifest): string {
  const count = findsOnPage(manifest);
  return COUNT_WORDS[count] ?? String(count);
}

function countWordCap(manifest: Manifest): string {
  const word = countWord(manifest);
  return word.charAt(0).toUpperCase() + word.slice(1);
}

const PANTRY_MANIFEST = pantryManifest as unknown as Manifest;
const CLOSET_MANIFEST = closetManifest as unknown as Manifest;

/** "Eleven": the count word, capitalized, for a sentence that starts with it. */
export const PANTRY_FINDS_WORD_CAP = countWordCap(PANTRY_MANIFEST);
export const CLOSET_FINDS_WORD_CAP = countWordCap(CLOSET_MANIFEST);

/** The companion post's title, exactly as the post itself renders it. */
export const PANTRY_POST_LABEL = `Pantry Organization Ideas: ${PANTRY_FINDS_WORD_CAP} Finds That Make a Shelf Legible`;
export const CLOSET_POST_LABEL = `Closet Organization Ideas: ${CLOSET_FINDS_WORD_CAP} Finds That Keep a Closet Tidy`;

/**
 * The Teen Rooms companion post (owner decision 127, 2026-12-16).
 *
 * Its title carries no number, so there is no count to read off the cards here:
 * the thing that must not drift is the title itself. The post route and the
 * /teen-rooms link that opens it both read this one string, and the post refuses
 * to build if the approved copy's title ever stops matching it.
 */
export const TEEN_ROOMS_POST_TITLE =
  "The First Room They Get to Have an Opinion About";
export const TEEN_ROOMS_POST_PATH = "/blog/teen-rooms-ideas";
