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
import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";
import { countWord, countWordCap } from "~/lib/count-words";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import { generateStaticMetadata } from "~/lib/seo";
import { NEW_YEARS_EVE_LIST, getListImage } from "~/lib/storefront-lists";
import listManifest from "~/data/new-years-eve/list-manifest.json";
import cardCopy from "~/data/new-years-eve/card-copy.json";

/**
 * Gift guide: "New Year's Eve at Home: Black and Gold Party Finds for a
 * Grown-Up Countdown" (owner decision 64, 2026-11-23). The ninth storefront list
 * to get a page of its own, on the same template as /secret-santa.
 *
 * Every product fact comes from src/data/new-years-eve/list-manifest.json, the
 * merchandiser's live read of the list on 2026-11-23, including the full size
 * images/I/ photo URL on each card. The editorial lines come from
 * card-copy.json, keyed by ASIN. The three long-form sections below the grid
 * are keyed by "/new-years-eve" in src/data/deep-sections.json.
 *
 * The year gate is this page's own: the three pieces that read 2027 are the gold
 * foil balloons, the backdrop and the silver foil digits. The arch keeps its one
 * line year note on its card
 * (owner decision, 2026-11-23): the listing still reads 2026 on one bullet and
 * the arch itself carries no year.
 */

const PAGE_PATH = "/new-years-eve";
const HERO_JPG = "/images/new-years-eve-hero.jpg";
const HERO_WEBP = "/images/new-years-eve-hero.webp";
const HERO_ALT =
  "Black and gold New Year's Eve table with a champagne bucket of bottles on ice, gold foil fringe, black and gold balloons, white hydrangea and canapes";

const rawCopy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;

/**
 * The count the page states, read off the cards the grid renders (owner
 * decision 113). Eleven pieces wired on 2026-12-24 took the page from eleven
 * cards to twenty two, and the intro, meta and list card line follow the grid
 * without anyone retyping a number. The read months come off the same cards,
 * so no sentence can claim one month for a card read in another.
 */
const CARD_COUNT = cardsFor(manifest).length;
const cardDates = manifest.items
  .filter((item) => item.appears_on_page && item.buy_box)
  .map((item) => item.verified);
const verifiedDate = [...cardDates].sort().at(-1) ?? manifest.verified;
const verifiedDateLabel =
  cardVerifiedMonths(cardDates) ??
  cardVerifiedMonth(manifest.verified) ??
  "November and December 2026";
const COPY_TOKENS: Record<string, string> = {
  count: countWord(CARD_COUNT),
  Count: countWordCap(CARD_COUNT),
  read_months: verifiedDateLabel,
};

/** Fills the copy's {Count} / {count} / {read_months} tokens from the cards. */
function fill(text: string): string {
  return text.replace(
    /\{(count|Count|read_months)\}/g,
    (token) => COPY_TOKENS[token.slice(1, -1)],
  );
}

const copy: StockingCardCopy = {
  ...rawCopy,
  h1: fill(rawCopy.h1),
  intro: fill(rawCopy.intro),
  seo_title: fill(rawCopy.seo_title),
  seo_description: fill(rawCopy.seo_description),
  list_card_line: fill(rawCopy.list_card_line),
};

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  eyebrow: "Holiday Edit",
  breadcrumbParent: { label: "Shop the Edits", href: "/collections" },
  heroJpg: HERO_JPG,
  heroWebp: HERO_WEBP,
  heroAlt: HERO_ALT,
  verifiedDate,
  verifiedDateLabel,
  analyticsContext: "guide:new-years-eve",
  analyticsPrefix: "new-years-eve",
  list: { ...NEW_YEARS_EVE_LIST, line: copy.list_card_line },
  listImage: getListImage(NEW_YEARS_EVE_LIST.key),
  manifest,
  copy,
  /**
   * Every card links to its own piece's page on this site (owner decision 97,
   * 2026-12-09), so a New Year's Eve pin can be product-tagged and the shopper
   * lands on our page. The path is read from the same manifest record the card
   * prints, so a card can never point at a page that does not exist.
   */
  productHref: (item) => listProductPath(LIST_PAGE.newYearsEve, item.asin),
  related: {
    heading: "The notes behind this page",
    body: "The companion post walks eleven of the twenty seven pieces on this page in the order I would set them out, with what came off the list and why. The vision board is where the year goes next.",
    links: [
      {
        label:
          "A Grown-Up Countdown at Home: Eleven Black and Gold Pieces for 2027",
        href: "/blog/new-years-eve-at-home",
        line: "The original eleven pieces, the year in the two places it belongs, and the order to set the room out in.",
      },
      {
        label: "The 2027 Vision Board",
        href: "/vision-board",
        line: "The board the year goes up on: clip art books, cork tiles, tape, glue and a printer, every piece read live on its listing.",
      },
    ],
  },
};

export const Route = createFileRoute("/new-years-eve")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: 2000,
        imageHeight: 667,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: NewYearsEvePage,
});

function NewYearsEvePage() {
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
