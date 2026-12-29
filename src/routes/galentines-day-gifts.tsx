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
import { GALENTINES_DAY_GIFTS_LIST, getListImage } from "~/lib/storefront-lists";
import { countWord, countWordCap } from "~/lib/count-words";
import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";
import { LIST_PAGE, getListProducts, listProductPath } from "~/lib/list-products";
import listManifest from "~/data/galentines-day-gifts/list-manifest.json";
import cardCopy from "~/data/galentines-day-gifts/card-copy.json";
import { GALENTINES_PARTY_NIGHT_IN_CARD } from "~/data/galentines-day-gifts/party-list";

/**
 * Valentine-season list page: "Galentine's Day Gifts", eleven pieces (owner
 * decision 61, 2026-11-22; page built 2026-11-29). Same storefront-list template
 * as the January pages. Every product fact comes from
 * src/data/galentines-day-gifts/list-manifest.json, the merchandiser's live read
 * of the list on 2026-11-23; the lines come from card-copy.json, keyed by ASIN.
 *
 * The bath bomb set B01MFGN8S5 also sits on /self-care-gifts by Crystal's ruling
 * of 2026-11-27. Both pages carry it, each in that page's own words.
 *
 * A SECOND list, Galentine's Party Night In, sits below the card grid under its
 * own label (owner, 2026-12-05). The gifts list above is for the friends and
 * the party list below is for the night itself, so the page keeps the gifts
 * card where it opens and gives the party card its own placement rather than
 * opening on two cards. The block lives in its own file so it can move to a
 * party page later without touching the gifts card.
 */

const PAGE_PATH = "/galentines-day-gifts";
const HERO_JPG = "/images/galentines-day-gifts-hero-band.jpg";
const HERO_WEBP = "/images/galentines-day-gifts-hero-band.webp";
const HERO_ALT =
  "An oak table in late afternoon light with a linen runner, three empty wine glasses, a stoneware bowl of blush roses and olive leaves, and a plate of cheese, figs and crackers, with window light falling across the wall behind.";

const manifest = listManifest as unknown as StockingManifest;

/**
 * The stamp is read off the page's own cards, never typed (owner Room Card
 * Standard): eleven pieces were read on 2026-11-23, two more on 2026-12-09, one
 * on 2026-12-12 and the lip mask was re-read on 2026-12-17, so the page names
 * both months.
 */
const cardDates = manifest.items
  .filter((item) => item.appears_on_page && item.buy_box)
  .map((item) => item.verified);
const verifiedDate = [...cardDates].sort().at(-1) ?? manifest.verified;
const verifiedDateLabel =
  cardVerifiedMonths(cardDates) ??
  cardVerifiedMonth(manifest.verified) ??
  "November and December 2026";

/**
 * The count the page states, read off the cards the grid renders (owner
 * decision 113). The copy carries {Count} / {count} / {read_months} tokens, the
 * same ones the Self-Care page uses, so the h1, meta and list card line follow
 * the grid without anyone retyping a number.
 */
const CARD_COUNT = cardsFor(manifest).length;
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

const rawCopy = cardCopy as unknown as StockingCardCopy;
const copy: StockingCardCopy = {
  ...rawCopy,
  h1: fill(rawCopy.h1),
  intro: fill(rawCopy.intro),
  seo_title: fill(rawCopy.seo_title),
  seo_description: fill(rawCopy.seo_description),
  list_card_line: fill(rawCopy.list_card_line),
};

/** The Valentine Decor page's own card count, for the link that names it. */
const VALENTINE_WORD = countWord(getListProducts(LIST_PAGE.valentine).length);
const VALENTINE_WORD_CAP = countWordCap(getListProducts(LIST_PAGE.valentine).length);
/** The Self-Care page's own card count, for the link that names it. */
const SELF_CARE_WORD = countWord(getListProducts(LIST_PAGE.selfCare).length);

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
  analyticsContext: "guide:galentines-day-gifts",
  analyticsPrefix: "galentines-day-gifts",
  list: { ...GALENTINES_DAY_GIFTS_LIST, line: copy.list_card_line },
  listImage: getListImage(GALENTINES_DAY_GIFTS_LIST.key),
  secondList: GALENTINES_PARTY_NIGHT_IN_CARD,
  manifest: listManifest as unknown as StockingManifest,
  copy,
  /**
   * Every card on this page whose piece has its own page links to it (owner,
   * 2026-12-09). All twelve Galentine's pieces have their own pages since
   * 2026-12-21, so every card links through to /product/<slug>.
   */
  productHref: (item) => listProductPath(LIST_PAGE.galentines, item.asin),
  related: {
    heading: "The rest of the Valentine season",
    body: "Two more lists for February, and the two posts behind them.",
    links: [
      {
        label: "Valentine Decor",
        href: "/valentine-decor",
        line: `${VALENTINE_WORD} decor pieces for a warm blush room, every rating, count and price read live and dated.`,
      },
      {
        label: "Self-Care Gifts for Her",
        href: "/self-care-gifts",
        line: `${SELF_CARE_WORD} pieces for the evening after the day, read and dated the same day.`,
      },
      {
        label:
          "Galentine's Day Gifts: Twelve Pieces for a Table of Friends",
        href: "/blog/galentines-day-gifts",
        line: "The companion post: why twelve, which three carry thin numbers, and what to leave off the table.",
      },
      {
        label: `Valentine Decor: ${VALENTINE_WORD_CAP} Pieces for a Blush and Cream Mantel`,
        href: "/blog/valentine-decor-ideas",
        line: "The decor companion post, for the mantel that carries the season.",
      },
    ],
  },
};

export const Route = createFileRoute("/galentines-day-gifts")({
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
  component: GalentinesDayGiftsPage,
});

function GalentinesDayGiftsPage() {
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
