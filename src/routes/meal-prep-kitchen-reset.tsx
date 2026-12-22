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
import { countWord, countWordCap } from "~/lib/count-words";
import {
  LIST_PAGE,
  getListProducts,
  listProductPath,
} from "~/lib/list-products";
import { cardReadDate, cardReadDateLabel } from "~/lib/card-copy";
import { generateStaticMetadata } from "~/lib/seo";
import { MEAL_PREP_KITCHEN_RESET_LIST } from "~/lib/storefront-lists";
import listManifest from "~/data/meal-prep-kitchen-reset/list-manifest.json";
import cardCopy from "~/data/meal-prep-kitchen-reset/card-copy.json";

/**
 * January list page: "Meal Prep Kitchen Reset" (owner decisions 48 and 49, 2026-11-22). One of
 * the four January lists, built on the same storefront-list template as the
 * stocking pages. Every product fact comes from src/data/meal-prep-kitchen-reset/list-manifest.json,
 * the merchandiser's live read of the list on 2026-12-09; the lines come from
 * card-copy.json, keyed by ASIN. Nothing below is typed by hand.
 *
 * The page opens on its own Amazon list card, which carries the list name, one
 * line and one crystalpalino-20 link, and no rating, count or price.
 */

const PAGE_PATH = "/meal-prep-kitchen-reset";
const HERO_JPG = "/images/january-meal-prep-kitchen-reset-hero.jpg";
const HERO_WEBP = "/images/january-meal-prep-kitchen-reset-hero.webp";
const HERO_ALT =
  "Glass storage jars of grains and pasta, a wooden board and a bowl of fruit on a pale stone kitchen counter, with a folded linen towel and morning light from a side window.";

const rawCopy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;

/**
 * The count the page states, read off the cards the grid renders (owner
 * decision 113). The headline, intro, meta and list card line all carry the
 * live card count, so none of them can disagree with the grid.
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

/** The other January pages' own card counts, for the lines that name them. */
const NEW_YEAR_WORD_CAP = countWordCap(getListProducts(LIST_PAGE.januaryReset).length);
const WELLNESS_WORD_CAP = countWordCap(getListProducts(LIST_PAGE.wellness).length);
const SMALL_SPACE_WORD_CAP = countWordCap(
  getListProducts(LIST_PAGE.smallSpace).length,
);

/**
 * The page's verified stamp is taken from its own cards, never typed: the newest
 * read date on the cards that actually render is the day the page prints, so a
 * re-read moves the stamp with the cards and needs no second edit here.
 */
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
  analyticsContext: "guide:meal-prep-kitchen-reset",
  analyticsPrefix: "meal-prep-kitchen-reset",
  list: { ...MEAL_PREP_KITCHEN_RESET_LIST, line: copy.list_card_line },
  /* Every piece on this page has its own /product/<slug> page since
     2026-12-21 (AdSense fix 5), so every card links through to it and a pin
     can be tagged to any piece on the page. */
  productHref: (item: { asin: string }) =>
    listProductPath(PAGE_PATH, item.asin),
  manifest,
  copy,
  related: {
    heading: "The rest of the January reset",
    body: "Four lists, one for each part of January. Start with the organized home, or go straight to the part of the month you are on.",
    links: [
      {
        label: "New Year, Organized Home",
        href: "/new-year-organized-home",
        line: `${NEW_YEAR_WORD_CAP} pieces for the January reset: containers, labels and drawers that make the shelves finally make sense.`,
      },
      {
        label: "Small-Space Home Fitness",
        href: "/small-space-home-fitness",
        line: `${SMALL_SPACE_WORD_CAP} pieces of workout gear that store away, for the room that has to be a living room the rest of the day.`,
      },
      {
        label: "Wellness at Home",
        href: "/wellness-at-home",
        line: `${WELLNESS_WORD_CAP} quiet pieces for the part of January that is not about doing more.`,
      },
      {
        label: "The Reset List: 17 Finds for a Home That Runs Itself",
        href: "/blog/the-reset-list-17-finds",
        line: "The post the four lists came out of: the systems that reset the week, one piece at a time.",
      },
    ],
  },
};

export const Route = createFileRoute("/meal-prep-kitchen-reset")({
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
  component: MealPrepKitchenResetPage,
});

function MealPrepKitchenResetPage() {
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
