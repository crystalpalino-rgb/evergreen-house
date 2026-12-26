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
import {
  CLOSET_POST_LABEL,
  PANTRY_FINDS_WORD_CAP,
  PANTRY_POST_LABEL,
} from "~/lib/companion-posts";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import {
  CLOSET_ORGANIZATION_LIST,
  LINEN_LAUNDRY_RESET_LIST,
  getListImage,
} from "~/lib/storefront-lists";
import listManifest from "~/data/closet-organization/list-manifest.json";
import cardCopy from "~/data/closet-organization/card-copy.json";

/**
 * January list page: "Closet Organization Ideas" (owner decision 54,
 * 2026-11-22). Built on the same storefront-list template as the four January
 * lists. Every product fact comes from
 * src/data/closet-organization/list-manifest.json, the merchandiser's live read
 * of the list on 2026-12-05; the lines come from card-copy.json, keyed by ASIN,
 * which is the page copy's card_hook block lifted as-is. Nothing below is typed
 * by hand.
 *
 * The page opens on its own Amazon list card, which carries the list name, one
 * line, its own 4:5 scene and one crystalpalino-20 link, and no rating, count or
 * price. The hero is her own bright window-lit closet at 1600x900, already live
 * on the site, chosen by the owner on 2026-12-14 and shown at that 16:9 shape
 * rather than the old 3:1 strip, so none of her art is cropped away.
 *
 * A SECOND list, Linen Closet and Laundry Room Reset, sits below the card grid
 * under its own label (owner, 2026-12-05). The wardrobe list above and the linen
 * and laundry list below are two sides of the same job, so the page keeps the
 * wardrobe card where it opens and gives the second list its own placement
 * rather than opening on two cards.
 */

const PAGE_PATH = "/closet-organization";
/**
 * Her own new closet hero (owner, 2026-12-21), replacing the 2026-12-14
 * window-lit built-in scene: 1600x900, WebP first with a JPEG fallback, wired
 * as supplied and never re-cropped or re-encoded.
 */
const HERO_JPG = "/images/closet-hero-2026-12-21.jpg";
const HERO_WEBP = "/images/closet-hero-2026-12-21.webp";
const HERO_ALT =
  "A bright walk-in closet with folded towels, hanging knits, a fabric shelf organizer and a trailing pothos.";

const copy = cardCopy as unknown as StockingCardCopy;

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  /* Audit C1 batch 4: the small bathroom post grid template (max-w-5xl
     column, two-across product cards with the odd last card wide, chip row). */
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
  verifiedDate: "2026-12-05",
  verifiedDateLabel: "December 5, 2026",
  analyticsContext: "guide:closet-organization",
  analyticsPrefix: "closet-organization",
  list: { ...CLOSET_ORGANIZATION_LIST, line: copy.list_card_line },
  listImage: getListImage(CLOSET_ORGANIZATION_LIST.key),
  secondList: {
    heading: "The Linen Closet and the Laundry Room",
    line: "The wardrobe list opens this page. This one is for the other side of the same job: the linen shelf, the towels and the laundry room itself.",
    list: LINEN_LAUNDRY_RESET_LIST,
  },
  manifest: listManifest as unknown as StockingManifest,
  copy,
  /**
   * Every card links to its own piece's page on this site (owner, 2026-12-10),
   * so the January closet pins can be product-tagged and the shopper lands on
   * our page. The path is read from the same manifest record the card prints,
   * so a card can never point at a page that does not exist.
   */
  productHref: (item) => listProductPath(LIST_PAGE.closet, item.asin),
  related: {
    heading: "The rest of the January reset",
    body: "Two working rooms, one list each, and the post the reset lists came out of.",
    links: [
      {
        label: "Pantry Organization Ideas",
        href: "/pantry-organization",
        line: `${PANTRY_FINDS_WORD_CAP} pantry organizers chosen to make a shelf legible, read and dated December 5 and 9, 2026.`,
        image: "/images/kitchen-hero-2026-12.jpg",
      },
      {
        label: CLOSET_POST_LABEL,
        href: "/blog/closet-organization-ideas",
        line: "The companion post: why none of them is pretty, and the order I would buy them in.",
        image: "/images/closet-hero-2026-12-21.jpg",
      },
      {
        label: PANTRY_POST_LABEL,
        href: "/blog/pantry-organization-ideas",
        line: "The pantry companion post, for the shelf where things go to be forgotten.",
        image: "/images/blog-pantry-organization-v3.jpg",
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

export const Route = createFileRoute("/closet-organization")({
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
  component: ClosetOrganizationPage,
});

function ClosetOrganizationPage() {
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
