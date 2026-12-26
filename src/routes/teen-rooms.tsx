import { createFileRoute } from "@tanstack/react-router";

import {
  StockingGiftGuide,
  type GuideSection,
  type StockingCardCopy,
  type StockingGuide,
  type StockingManifest,
} from "~/components/StockingGiftGuide";
import { Footer } from "~/components/Footer";
import { Header } from "~/components/Header";
import { generateStaticMetadata } from "~/lib/seo";
import {
  TEEN_BOYS_ROOM_LIST,
  TEEN_GIRLS_ROOM_LIST,
  type StorefrontList,
} from "~/lib/storefront-lists";
import { cardVerifiedMonth, cardVerifiedMonths } from "~/lib/card-copy";
import { LIST_PAGE, listProductPath } from "~/lib/list-products";
import {
  TEEN_ROOMS_POST_PATH,
  TEEN_ROOMS_POST_TITLE,
} from "~/lib/companion-posts";
import listManifest from "~/data/teen-rooms/list-manifest.json";
import cardCopy from "~/data/teen-rooms/card-copy.json";

/**
 * Teen Rooms at /teen-rooms (brief
 * /home/team/shared/briefs/teen-rooms-build-2026-12-09.md, owner approved
 * 2026-12-09).
 *
 * One page, two anchored sections, #teen-boys-room and #teen-girls-room, each
 * opening on its own room photograph, holding its own cards and closing on that
 * room's own storefront list. Both rooms are for ages 13 to 18. The boys room
 * ships at eight pieces and the girls room at thirty eight: the original eight
 * plus thirty from Crystal's own teen picks, read live on 2026-12-25 and
 * loaded on her call that day. The girls room past twelve is her call, and
 * nothing is padded.
 *
 * Every product fact comes from src/data/teen-rooms/list-manifest.json, the
 * merchandiser's live reads of the two lists on her storefront (the 16 original
 * pieces re-read 2026-12-26) and of Crystal's own teen picks (2026-12-25). The
 * 97 Decor sneaker print set (B0BDRYVFDQ) went out of stock on 2026-12-16 and
 * was parked off the page until it restocked; it is back in stock with a live
 * buy box on 2026-12-26 (owner decision, 2026-12-16: parked only until it
 * restocks), so its card returns and the boys room ships at eight. The ropoda
 * mini hoop (B0FL173PN5) and the VIFULIN neon heart (B09G2XL3JQ) came off by
 * her decision on 2026-12-09 and are not in the manifest, so neither can print.
 * The clean title and the editorial line on each card come from card-copy.json,
 * keyed by ASIN, in her approved words.
 *
 * Neither room total is typed anywhere: each section sums its own cards at
 * render time, which is $161.85 for the boys room and $1390.32 for the girls
 * room on the 2026-12-25 and 2026-12-26 reads. Her own figures of $188.61 and
 * $184.33 are not used.
 *
 * The two heroes are her Muse's scenes, placed as supplied and cropped only to
 * the 3:1 band the section slots take (1536x1024 cropped at top 240 to
 * 1536x512, resized to 1500x500). Nothing was retouched, regraded or replaced.
 *
 * The page carries one disclosure, at the foot, and the list cards carry her
 * links byte for byte with no product data at all.
 */

const PAGE_PATH = "/teen-rooms";

/** The first room's band is also the page's share art. */
const SHARE_IMAGE = "/images/teen-rooms-boys-room.jpg";

/**
 * The page's verified stamp, derived from its own cards the way /new-years-eve
 * derives its own: the newest read date the cards carry, and the months they
 * were checked in. Thirty girls room pieces read live on 2026-12-25 sit beside
 * the 2026-12-26 re-reads, so the label names December 2026 and moves with the
 * cards instead of being typed here.
 */
const manifest = listManifest as unknown as StockingManifest;
const cardDates = manifest.items
  .filter((item) => item.appears_on_page && item.buy_box)
  .map((item) => item.verified);
const VERIFIED_DATE = [...cardDates].sort().at(-1) ?? manifest.verified;
const VERIFIED_DATE_LABEL =
  cardVerifiedMonths(cardDates) ??
  cardVerifiedMonth(manifest.verified) ??
  "December 2026";

/** Each room's list, by the section it sits under. */
const LIST_BY_SECTION: Record<string, StorefrontList> = {
  "teen-boys-room": TEEN_BOYS_ROOM_LIST,
  "teen-girls-room": TEEN_GIRLS_ROOM_LIST,
};

const copy = cardCopy as unknown as StockingCardCopy;

/**
 * The two rooms, each with its own list card under its own cards. The list
 * line is the approved line from the copy file, so the card's heading and its
 * line are the page's, not the storefront's.
 */
const sections: GuideSection[] = (copy.sections ?? []).map((section) => {
  const list = LIST_BY_SECTION[section.id];
  if (!list) {
    throw new Error(`Teen Rooms: no storefront list for section ${section.id}`);
  }
  return {
    id: section.id,
    heading: section.heading,
    intro: section.intro,
    asins: section.asins,
    imageJpg: section.imageJpg,
    imageWebp: section.imageWebp,
    imageAlt: section.imageAlt,
    totalLabel: section.totalLabel,
    listCard: { ...list, line: section.listLine ?? list.line },
  };
});

const guide: StockingGuide = {
  pagePath: PAGE_PATH,
  eyebrow: "Teen Rooms",
  breadcrumbParent: null,
  verifiedDate: VERIFIED_DATE,
  verifiedDateLabel: VERIFIED_DATE_LABEL,
  analyticsContext: "guide:teen-rooms",
  analyticsPrefix: "teen-rooms",
  disclosurePlacement: "footer",
  manifest,
  copy,
  sections,
  /* Every card links to its own piece's page on this site (owner, 2026-12-14:
     all sixteen pieces, so a teen pin can be product-tagged), so no card goes
     straight out to Amazon any more. The path comes from the same manifest
     record the card prints, so a card can never point at a page that does not
     exist, and both rooms keep their own section and their own cards. */
  productHref: (item) => listProductPath(LIST_PAGE.teenRooms, item.asin) ?? null,
  /* The companion post (owner decision 127, 2026-12-16). Its label is the
     post's own title, read from src/lib/companion-posts.ts, which is the same
     string the post renders and the same module the pantry and closet pages
     take their post labels from, so the link cannot drift from the page it
     opens. */
  related: {
    heading: "The Journal post behind this page",
    body: "Why two rooms rather than one, why the piece counts are what they are, and what I would buy first in each.",
    links: [
      {
        label: TEEN_ROOMS_POST_TITLE,
        href: TEEN_ROOMS_POST_PATH,
        line: "The companion post: the thinking behind both rooms, and what to measure before you order.",
      },
    ],
  },
};

export const Route = createFileRoute("/teen-rooms")({
  head: () => {
    const seo = generateStaticMetadata(
      copy.seo_title,
      copy.seo_description,
      PAGE_PATH,
      {
        image: SHARE_IMAGE,
        imageWidth: 1500,
        imageHeight: 500,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: TeenRoomsPage,
});

function TeenRoomsPage() {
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
