import { createFileRoute } from "@tanstack/react-router";

import {
  StockingGiftGuide,
  cardsFor,
  type ManifestItem,
  type StockingCardCopy,
  type StockingGuide,
  type StockingManifest,
} from "~/components/StockingGiftGuide";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { generateStaticMetadata } from "~/lib/seo";
import { cardPrice } from "~/lib/card-copy";
import { countWord, countWordCap } from "~/lib/count-words";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import listManifest from "~/data/kids-room-makeovers/list-manifest.json";
import cardCopy from "~/data/kids-room-makeovers/card-copy.json";

/**
 * Kids Room Makeovers Under $275 (owner decision, 2026-12-04; the promise was
 * raised from $200 to $275 on 2026-12-18): one page, two
 * anchored sections, #boy-room and #tween-girl-room, on the same storefront
 * list template the stocking and January lists use.
 *
 * Every product fact comes from src/data/kids-room-makeovers/list-manifest.json,
 * the merchandiser's live read of 2026-12-07, the day the owner's Option A
 * swaps were wired into both rooms
 * (curation/kids-rooms-2026-12-03/swaps-2026-12-05/live-reads-2026-12-07.csv).
 * The editorial line on each card is that item's `editorial_line`, used verbatim.
 * Nothing on this page is typed by hand, and neither
 * bundle total is typed at all: each section sums its own cards at render time.
 * The Humble Crew toy organizer joined the boy room's storage on 2026-12-16, read
 * live that day at $67.65; every count and total the copy states is filled from
 * the cards below, so that card changed the sentences with it.
 *
 * The page opens on no list card, because the owner's storefront list for these
 * two makeovers does not exist yet, and the storefront list that will link here
 * points at the two anchors.
 *
 * There is no page hero band (owner, 2026-12-04): the page opens on the eyebrow,
 * the headline and the intro, and each section opens on its own photograph in
 * the standard 3:1 band, above its heading. Her two photographs are not in the
 * repo yet; the slots in src/data/kids-room-makeovers/card-copy.json are wired
 * to the names they will read the day they land:
 *   /images/kids-room-makeovers-boy.jpg    and .webp, above #boy-room
 *   /images/kids-room-makeovers-tween.jpg  and .webp, above #tween-girl-room
 */

const PAGE_PATH = "/kids-room-makeovers";
/**
 * The page's share art: the boy room's band, the first photograph on the page.
 * The per-section bands themselves live in card-copy.json with their alt text.
 */
const SHARE_IMAGE = "/images/kids-room-makeovers-boy.jpg";

const rawCopy = cardCopy as unknown as StockingCardCopy;
const manifest = listManifest as unknown as StockingManifest;
const pageCards = cardsFor(manifest);

/** The cards one section renders, read through the same gate the grid uses. */
function cardsInSection(id: string): ManifestItem[] {
  const asins =
    rawCopy.sections?.find((section) => section.id === id)?.asins ?? [];
  return asins
    .map((asin) => pageCards.find((item) => item.asin === asin))
    .filter((item): item is ManifestItem => Boolean(item));
}

/** A section's own bundle total, in cents, exactly as the section sums it. */
function sectionTotal(items: ManifestItem[]): string {
  const cents = items.reduce(
    (sum, item) => sum + Math.round(item.price_usd * 100),
    0,
  );
  return cardPrice(cents / 100) ?? "";
}

const BOY_CARDS = cardsInSection("boy-room");
const TWEEN_CARDS = cardsInSection("tween-girl-room");

/**
 * Every count and total this page states in typed copy is read off the cards
 * the page renders (owner decision 113): the copy carries tokens and the route
 * fills them, so a card added to or taken off a room changes the sentences with
 * it. Both room totals are the same sums the section boxes print.
 */
const CARD_COUNT = BOY_CARDS.length + TWEEN_CARDS.length;
const TOKENS: Record<string, string> = {
  count: countWord(CARD_COUNT),
  Count: countWordCap(CARD_COUNT),
  boy: countWord(BOY_CARDS.length),
  Boy: countWordCap(BOY_CARDS.length),
  tween: countWord(TWEEN_CARDS.length),
  Tween: countWordCap(TWEEN_CARDS.length),
  boyTotal: sectionTotal(BOY_CARDS),
  tweenTotal: sectionTotal(TWEEN_CARDS),
};

function fill(text: string): string {
  return text.replace(/\{(\w+)\}/g, (token) => TOKENS[token.slice(1, -1)] ?? token);
}

const copy: StockingCardCopy = {
  ...rawCopy,
  h1: fill(rawCopy.h1),
  intro: fill(rawCopy.intro),
  seo_title: fill(rawCopy.seo_title),
  seo_description: fill(rawCopy.seo_description),
  sections: rawCopy.sections?.map((section) => ({
    ...section,
    intro: section.intro ? fill(section.intro) : section.intro,
  })),
};

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  /* Audit C1 batch 4: the small bathroom post grid template (max-w-5xl
     column, two-across product cards with the odd last card wide, chip row). */
  postGrid: true,
  eyebrow: "Two Rooms, One Budget",
  breadcrumbParent: null,
  verifiedDate: "2026-12-07",
  verifiedDateLabel: "December 7, 2026",
  analyticsContext: "guide:kids-room-makeovers",
  analyticsPrefix: "kids-room-makeovers",
  /**
   * The onward path to the teen rooms page (owner, 2026-12-09): the two
   * makeovers here cover the tween years, and /teen-rooms picks the same house
   * up at 13 to 18.
   */
  related: {
    heading: "Two More Rooms, Same House",
    body: "The kids room makeovers cover the tween and early teen years. The teen rooms take it from there: two bedrooms for ages 13 to 18, one quiet and neutral, one soft pink, eight pieces each, both built from her own saved lists.",
    links: [
      {
        label: "Teen Bedroom Ideas for Two Very Different Kids",
        href: "/teen-rooms",
        line: "Two teen bedroom edits, eight pieces each, read live on December 9, 2026.",
      },
    ],
  },
  manifest: listManifest as unknown as StockingManifest,
  copy,
  sections: copy.sections,
  /* Every card links to its own piece's page on this site (owner decision 97,
     extended to this page 2026-12-13), so a kids room pin can be product-tagged
     and the shopper lands on our page. The path is read from the same manifest
     record the card prints, so a card can never point at a page that does not
     exist. Both rooms keep their own section and their own cards: the page is
     not split and no card moves between rooms. */
  productHref: (item) =>
    listProductPath(LIST_PAGE.kidsRooms, item.asin) ?? null,
};

export const Route = createFileRoute("/kids-room-makeovers")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: SHARE_IMAGE,
        imageWidth: 2000,
        imageHeight: 667,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: KidsRoomMakeoversPage,
});

function KidsRoomMakeoversPage() {
  /* The guide template carries the page, not the site chrome (audit
     stopper 2, 2026-12-09: a visitor arriving from a pin landed with no
     header and no footer). The chrome goes here, around the template, so
     the other pages built on it render exactly as they do today. */
  return (
    <>
      <Header />
      <StockingGiftGuide guide={guide} />
      <Footer />
    </>
  );
}
