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
import { generateStaticMetadata } from "~/lib/seo";
import { VALENTINE_DECOR_LIST, getListImage } from "~/lib/storefront-lists";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import listManifest from "~/data/valentine-decor/list-manifest.json";
import cardCopy from "~/data/valentine-decor/card-copy.json";

/**
 * Valentine-season list page: "Valentine Decor" (owner decision 61, 2026-11-22;
 * page built 2026-11-29). Same storefront-list template as the January pages.
 * Every product fact comes from src/data/valentine-decor/list-manifest.json, the
 * merchandiser's live read of the list on 2026-11-23; the lines come from
 * card-copy.json, keyed by ASIN, which is the approved page copy's card_hook
 * block lifted as-is. Nothing below is typed by hand.
 *
 * The page opens on its own Amazon list card, which carries the list name, one
 * line, its own 4:5 scene and one crystalpalino-20 link, and no rating, count or
 * price. The hero is her own 1500x1500 photograph, and since 2026-12-16 the
 * frame holds the 16:9 shape the five seasonal pages share, so the band no
 * longer runs a full screen before the first card.
 */

const PAGE_PATH = "/valentine-decor";
const HERO_JPG = "/images/valentine-hero-2026-12.jpg";
const HERO_WEBP = "/images/valentine-hero-2026-12.webp";
const HERO_ALT =
  "Two cream heart textured pillows on a white sofa with a soft pink heart hanging above and a single red rose on the seat.";

const rawCopy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;

/**
 * The count the page states, read off the cards the grid renders (owner
 * decision 113). The pink stemmed glasses wired on 2026-12-17 took the page from
 * ten cards to eleven, and the headline, intro, meta and list card line follow
 * it without anyone retyping a number.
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
 * Standard): eight pieces were read on 2026-11-23, the white wood hearts on
 * 2026-12-07, the hobnail glasses on 2026-12-12 and the pink stemmed glasses on
 * 2026-12-17, so the page names both months.
 */
const cardDates = manifest.items
  .filter((item) => item.appears_on_page && item.buy_box)
  .map((item) => item.verified);
const verifiedDate = [...cardDates].sort().at(-1) ?? manifest.verified;
const verifiedDateLabel =
  cardVerifiedMonths(cardDates) ??
  cardVerifiedMonth(manifest.verified) ??
  "November and December 2026";

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  eyebrow: "The Valentine Season",
  breadcrumbParent: {
    label: "The Journal",
    href: "/blog",
  },
  heroJpg: HERO_JPG,
  heroWebp: HERO_WEBP,
  heroAlt: HERO_ALT,
  /**
   * One band shape across the five seasonal pages (owner, 2026-12-16): the
   * frame holds 16:9 like Pantry, Closet and Small Bathroom, because a square
   * band put a full screen of art before the first card. The file stays her
   * 1500x1500 photograph, unedited, and the frame crops it rather than the
   * other way around.
   */
  heroWidth: 1600,
  heroHeight: 900,
  heroIntrinsicSize: { width: 1500, height: 1500 },
  verifiedDate,
  verifiedDateLabel,
  analyticsContext: "guide:valentine-decor",
  analyticsPrefix: "valentine-decor",
  list: { ...VALENTINE_DECOR_LIST, line: copy.list_card_line },
  listImage: getListImage(VALENTINE_DECOR_LIST.key),
  manifest: listManifest as unknown as StockingManifest,
  copy,
  /**
   * Every card links to its own piece's page on this site (owner, 2026-12-09),
   * so a Valentine pin can be product-tagged and the shopper lands on our page.
   * The path is read from the same manifest record the card prints, so a card
   * can never point at a page that does not exist.
   */
  productHref: (item) => listProductPath(LIST_PAGE.valentine, item.asin),
  related: {
    heading: "The rest of the Valentine season",
    body: "Two more lists for February, and the two posts behind them.",
    links: [
      {
        label: "Self-Care Gifts for Her",
        href: "/self-care-gifts",
        line: "Eight pieces for the evening after the day, read and dated the same day.",
      },
      {
        label: "Galentine's Day Gifts",
        href: "/galentines-day-gifts",
        line: "Twelve gifts for a table of friends, every rating and price dated.",
      },
      {
        label: `Valentine Decor: ${COUNT_TOKENS.Count} Pieces for a Blush and Cream Mantel`,
        href: "/blog/valentine-decor-ideas",
        line: `The companion post: why ${COUNT_TOKENS.count}, which three I would place carefully, and what to skip.`,
      },
      {
        label:
          "Self-Care Gifts for Her: Eight Pieces for an Evening Bath",
        href: "/blog/self-care-gifts-for-her",
        line: "The self-care companion post, for the gift that is still in use in April.",
      },
    ],
  },
};

export const Route = createFileRoute("/valentine-decor")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 533,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: ValentineDecorPage,
});

function ValentineDecorPage() {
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
