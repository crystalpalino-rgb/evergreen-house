import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import {
  StockingGiftGuide,
  type StockingCardCopy,
  type StockingGuide,
  type StockingManifest,
} from "~/components/StockingGiftGuide";
import { generateStaticMetadata } from "~/lib/seo";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import { SELF_CARE_GIFTS_LIST, getListImage } from "~/lib/storefront-lists";
import listManifest from "~/data/self-care-gifts/list-manifest.json";
import cardCopy from "~/data/self-care-gifts/card-copy.json";

/**
 * Valentine-season list page: "Self-Care Gifts for Her" (owner decision 61,
 * 2026-11-22; page built 2026-11-29). Same storefront-list template as the
 * January pages. Every product fact comes from
 * src/data/self-care-gifts/list-manifest.json, the merchandiser's live read of
 * the list on 2026-11-23; the lines come from card-copy.json, keyed by ASIN,
 * which is the approved page copy's card_hook block lifted as-is.
 *
 * The bath bomb set B01MFGN8S5 also sits on /galentines-day-gifts by Crystal's
 * ruling of 2026-11-27. Both pages carry it, each in that page's own words.
 */

const PAGE_PATH = "/self-care-gifts";
const HERO_JPG = "/images/self-care-gifts-hero-band.jpg";
const HERO_WEBP = "/images/self-care-gifts-hero-band.webp";
const HERO_ALT =
  "A stone bath ledge in warm lamplight with a stack of folded waffle towels, a pillar candle in a brass dish, a stoneware tray holding a glass jar of bath salts and a folded linen cloth, and a single olive branch laid beside it.";

const copy = cardCopy as unknown as StockingCardCopy;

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
  verifiedDate: "2026-11-23",
  verifiedDateLabel: "November 23, 2026",
  analyticsContext: "guide:self-care-gifts",
  analyticsPrefix: "self-care-gifts",
  list: { ...SELF_CARE_GIFTS_LIST, line: copy.list_card_line },
  listImage: getListImage(SELF_CARE_GIFTS_LIST.key),
  manifest: listManifest as unknown as StockingManifest,
  copy,
  /**
   * Every card links to its own piece's page on this site (owner, 2026-12-13),
   * so a self-care pin can be product-tagged and the shopper lands on our page.
   * The path is read from the same manifest record the card prints, so a card
   * can never point at a page that does not exist.
   */
  productHref: (item) => listProductPath(LIST_PAGE.selfCare, item.asin),
  related: {
    heading: "The rest of the Valentine season",
    body: "Two more lists for February, and the two posts behind them.",
    links: [
      {
        label: "Valentine Decor",
        href: "/valentine-decor",
        line: "Ten decor pieces for a warm blush room, read and dated the same day.",
      },
      {
        label: "Galentine's Day Gifts",
        href: "/galentines-day-gifts",
        line: "Twelve gifts for a table of friends, every rating and price dated.",
      },
      {
        label:
          "Self-Care Gifts for Her: Eight Pieces for an Evening Bath",
        href: "/blog/self-care-gifts-for-her",
        line: "The companion post: the test was not whether they look like a present.",
      },
      {
        label:
          "Galentine's Day Gifts: Twelve Pieces for a Table of Friends",
        href: "/blog/galentines-day-gifts",
        line: "The Galentine's companion post, for the table you set for friends.",
      },
    ],
  },
};

export const Route = createFileRoute("/self-care-gifts")({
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
  component: SelfCareGiftsPage,
});

function SelfCareGiftsPage() {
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
