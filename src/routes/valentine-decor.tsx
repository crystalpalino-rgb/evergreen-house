import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import {
  StockingGiftGuide,
  type StockingCardCopy,
  type StockingGuide,
  type StockingManifest,
} from "~/components/StockingGiftGuide";
import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";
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
 * price. The hero is the designer's 1600x533 band, so the frame holds the site's
 * standard 3:1 strip like every other page, with no crop.
 */

const PAGE_PATH = "/valentine-decor";
const HERO_JPG = "/images/valentine-decor-hero-band.jpg";
const HERO_WEBP = "/images/valentine-decor-hero-band.webp";
const HERO_ALT =
  "A cream plaster mantel holding a stoneware vase of pale blush roses and eucalyptus, two lit tapers in brass candlesticks, a stack of books with a small brass bowl on top, and a knitted cream throw over the arm of a chair, in warm light against a plaster wall.";

const copy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;

/**
 * The stamp is read off the page's own cards, never typed (owner Room Card
 * Standard): eight pieces were read on 2026-11-23, the white wood hearts on
 * 2026-12-07 and the hobnail glasses on 2026-12-12, so the page names both
 * months.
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
        label:
          "Valentine Decor: Ten Pieces for a Blush and Cream Mantel",
        href: "/blog/valentine-decor-ideas",
        line: "The companion post: why ten, which three I would place carefully, and what to skip.",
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
