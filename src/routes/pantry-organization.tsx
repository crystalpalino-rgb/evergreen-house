import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import {
  StockingGiftGuide,
  cardsFor,
  type StockingCardCopy,
  type StockingGuide,
  type StockingManifest,
} from "~/components/StockingGiftGuide";
import { generateStaticMetadata } from "~/lib/seo";
import { countWord, countWordCap } from "~/lib/count-words";
import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";
import {
  CLOSET_FINDS_WORD_CAP,
  CLOSET_POST_LABEL,
  PANTRY_POST_LABEL,
} from "~/lib/companion-posts";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import { PANTRY_ORGANIZATION_LIST, getListImage } from "~/lib/storefront-lists";
import listManifest from "~/data/pantry-organization/list-manifest.json";
import cardCopy from "~/data/pantry-organization/card-copy.json";

/**
 * January list page: "Pantry Organization Ideas" (owner decision 54,
 * 2026-11-22). Same storefront-list template as the four January lists. Every
 * product fact comes from src/data/pantry-organization/list-manifest.json, the
 * merchandiser's live read of the list; the lines come from card-copy.json,
 * keyed by ASIN, which is the page copy's card_hook block lifted as-is. Nothing
 * below is typed by hand.
 *
 * The number the page states in its headline, its intro, its meta title and
 * description and its list card line is read off the cards this page renders
 * (owner decision 113), the way the pantry companion post already reads its own:
 * the copy carries a {Count} token and the route fills it from cardsFor(), the
 * same gate the grid uses. It read Eleven while the manifest held eleven pieces
 * and read Twelve from 2026-12-16, when the Zevro dispenser moved here from
 * /room/pantry; it read Thirteen for two days after the Wildone containers
 * joined on 2026-12-17, and reads Twelve again from 2026-12-19, when the
 * Wildone set was trimmed off the page. The label on the link to the pantry post is derived in
 * src/lib/companion-posts.ts from the same manifest, so the two cannot disagree.
 */

const PAGE_PATH = "/pantry-organization";
/**
 * Her own bright white kitchen with glass jars on open shelves, already live on
 * the site, chosen by the owner on 2026-12-14 over the dark pantry scene it
 * replaces. Existing file, wired as it stands: 1600x900, WebP first with a JPEG
 * fallback, never re-cropped or re-encoded.
 */
const HERO_JPG = "/images/kitchen-hero-2026-12.jpg";
const HERO_WEBP = "/images/kitchen-hero-2026-12.webp";
const HERO_ALT =
  "A bright white kitchen with glass jars of dry goods lined along open wood shelves, a stone counter and a window of daylight behind them.";

const rawCopy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;

/**
 * The count the page states, read off the cards the grid renders. One card per
 * piece, so a piece that leaves the manifest leaves the sentence with it.
 */
const CARD_COUNT = cardsFor(manifest).length;
const COUNT_TOKENS: Record<string, string> = {
  count: countWord(CARD_COUNT),
  Count: countWordCap(CARD_COUNT),
};

/** Fills the copy's {Count} / {count} tokens from the cards. */
function fill(text: string): string {
  return text.replace(/\{(count|Count)\}/g, (token) => COUNT_TOKENS[token.slice(1, -1)]);
}

const copy: StockingCardCopy = {
  ...rawCopy,
  h1: fill(rawCopy.h1),
  intro: fill(rawCopy.intro),
  seo_title: fill(rawCopy.seo_title),
  seo_description: fill(rawCopy.seo_description),
  list_card_line: fill(rawCopy.list_card_line),
};

/**
 * The stamp is read off the page's own cards, never typed (owner Room Card
 * Standard): the shelf pieces were read on 2026-12-05, one more on 2026-12-09,
 * two on 2026-12-12 and the Zevro dispenser on 2026-12-16 (the Wildone set,
 * read on 2026-12-17, was trimmed off the page on 2026-12-19), so the page
 * names the months its cards were checked.
 */
const cardDates = manifest.items
  .filter((item) => item.appears_on_page && item.buy_box)
  .map((item) => item.verified);
const verifiedDate = [...cardDates].sort().at(-1) ?? manifest.verified;
const verifiedDateLabel =
  cardVerifiedMonths(cardDates) ??
  cardVerifiedMonth(manifest.verified) ??
  "December 2026";

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  /* Audit C1 batch 3: the small bathroom post grid template (max-w-5xl
     column, two-across product cards, chip row). /closet-organization keeps
     its wideColumn layout. */
  postGrid: true,
  eyebrow: "The January Reset",
  breadcrumbParent: {
    label: "The Reset List",
    href: "/blog/the-reset-list-17-finds",
  },
  heroJpg: HERO_JPG,
  heroWebp: HERO_WEBP,
  /**
   * Her art's own shape (owner, 2026-12-14): the file is 1600x900, so the frame
   * holds 16:9 and nothing of it is cropped away.
   */
  heroWidth: 1600,
  heroHeight: 900,
  heroIntrinsicSize: { width: 1600, height: 900 },
  heroAlt: HERO_ALT,
  verifiedDate,
  verifiedDateLabel,
  analyticsContext: "guide:pantry-organization",
  analyticsPrefix: "pantry-organization",
  list: { ...PANTRY_ORGANIZATION_LIST, line: copy.list_card_line },
  listImage: getListImage(PANTRY_ORGANIZATION_LIST.key),
  manifest: listManifest as unknown as StockingManifest,
  copy,
  /**
   * Every card links to its own piece's page on this site (owner, 2026-12-13),
   * so a pantry pin can be product-tagged and the shopper lands on our page.
   * The path is read from the same manifest record the card prints, so a card
   * can never point at a page that does not exist.
   */
  productHref: (item) => listProductPath(LIST_PAGE.pantry, item.asin),
  related: {
    heading: "The rest of the January reset",
    body: "Two working rooms, one list each, and the post the reset lists came out of.",
    links: [
      {
        label: "Closet Organization Ideas",
        href: "/closet-organization",
        line: `${CLOSET_FINDS_WORD_CAP} closet organizers chosen to keep a closet visible and easy to put back, read and dated December 5 and 9, 2026.`,
        image: "/images/closet-hero-2026-12-21.jpg",
      },
      {
        label: PANTRY_POST_LABEL,
        href: "/blog/pantry-organization-ideas",
        line: "The companion post: why this many, and what to measure before you order.",
        image: "/images/blog-pantry-organization-v3.jpg",
      },
      {
        label: CLOSET_POST_LABEL,
        href: "/blog/closet-organization-ideas",
        line: "The closet companion post, for the room with no shelf and no floor.",
        image: "/images/closet-hero-2026-12-21.jpg",
      },
      {
        label: "The Reset List: 17 Finds for a Home That Runs Itself",
        href: "/blog/the-reset-list-17-finds",
        line: "The post the reset lists came out of: the systems that reset the week, one piece at a time.",
        image: "/images/blog-reset-list-v2.jpg",
      },
    ],
  },
};

export const Route = createFileRoute("/pantry-organization")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 1100,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: PantryOrganizationPage,
});

function PantryOrganizationPage() {
  /* Site chrome (audit, 2026-12-10): the guide template carries the page, not
     the header and footer, so a visitor arriving from a pin had no way to move
     around the site. The chrome goes here, around the page, so the shared
     template and the pages already carrying it render exactly as before. */
  return (
    <>
      <Header />
      <StockingGiftGuide guide={guide} />
      <Footer />
    </>
  );
}
