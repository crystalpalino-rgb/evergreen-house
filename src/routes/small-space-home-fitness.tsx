import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";

import {
  StockingGiftGuide,
  type StockingCardCopy,
  type StockingGuide,
  type StockingManifest,
} from "~/components/StockingGiftGuide";
import { cardReadDate, cardReadDateLabel } from "~/lib/card-copy";
import { generateStaticMetadata } from "~/lib/seo";
import { SMALL_SPACE_HOME_FITNESS_LIST } from "~/lib/storefront-lists";
import listManifest from "~/data/small-space-home-fitness/list-manifest.json";
import cardCopy from "~/data/small-space-home-fitness/card-copy.json";

/**
 * January list page: "Small-Space Home Fitness" (owner decisions 48 and 49, 2026-11-22). One of
 * the four January lists, built on the same storefront-list template as the
 * stocking pages. Every product fact comes from src/data/small-space-home-fitness/list-manifest.json,
 * the merchandiser's live read of the list on 2026-12-09; the lines come from
 * card-copy.json, keyed by ASIN. Nothing below is typed by hand.
 *
 * The page opens on its own Amazon list card, which carries the list name, one
 * line and one crystalpalino-20 link, and no rating, count or price.
 */

const PAGE_PATH = "/small-space-home-fitness";
const HERO_JPG = "/images/january-small-space-home-fitness-hero.jpg";
const HERO_WEBP = "/images/january-small-space-home-fitness-hero.webp";
const HERO_ALT =
  "A rolled cork mat, small green weights and a resistance band in the corner of a living room, with a folded linen towel, an olive tree and a linen sofa in soft afternoon light.";

const copy = cardCopy as unknown as StockingCardCopy;

/**
 * The page's verified stamp is taken from its own cards, never typed: the newest
 * read date on the cards that actually render is the day the page prints, so a
 * re-read moves the stamp with the cards and needs no second edit here.
 */
const manifest = listManifest as unknown as StockingManifest;
const pageReadDate =
  cardReadDate(
    manifest.items
      .filter((item) => item.appears_on_page && item.buy_box)
      .map((item) => item.verified),
  ) ?? manifest.verified;
const pageReadDateLabel = cardReadDateLabel(pageReadDate);

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  eyebrow: "The January Reset",
  breadcrumbParent: {
    label: "The Reset List",
    href: "/blog/the-reset-list-17-finds",
  },
  heroJpg: HERO_JPG,
  heroWebp: HERO_WEBP,
  heroAlt: HERO_ALT,
  verifiedDate: pageReadDate,
  verifiedDateLabel: pageReadDateLabel,
  analyticsContext: "guide:small-space-home-fitness",
  analyticsPrefix: "small-space-home-fitness",
  list: { ...SMALL_SPACE_HOME_FITNESS_LIST, line: copy.list_card_line },
  manifest,
  copy,
  related: {
    heading: "The rest of the January reset",
    body: "Four lists, one for each part of January. Start with the organized home, or go straight to the part of the month you are on.",
    links: [
      {
        label: "New Year, Organized Home",
        href: "/new-year-organized-home",
        line: "Eight pieces for the January reset: containers, labels and drawers that make the shelves finally make sense.",
      },
      {
        label: "Meal Prep Kitchen Reset",
        href: "/meal-prep-kitchen-reset",
        line: "Eight kitchen pieces that shorten the distance between getting home and eating something good.",
      },
      {
        label: "Wellness at Home",
        href: "/wellness-at-home",
        line: "Eight quiet pieces for the part of January that is not about doing more.",
      },
      {
        label: "The Reset List: 17 Finds for a Home That Runs Itself",
        href: "/blog/the-reset-list-17-finds",
        line: "The post the four lists came out of: the systems that reset the week, one piece at a time.",
      },
    ],
  },
};

export const Route = createFileRoute("/small-space-home-fitness")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 1100,
      }
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: SmallSpaceHomeFitnessPage,
});

function SmallSpaceHomeFitnessPage() {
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
