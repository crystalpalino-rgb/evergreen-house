/**
 * The pieces on our list pages, as product pages.
 *
 * Owner decision 97, 2026-12-09 (the nine Valentine pieces), extended
 * 2026-12-10 to the closet, the kids rooms and Secret Santa: a Pinterest
 * product tag can only point at a page on our own site, so every piece a pin
 * can point at needs its own /product/<slug> page carrying the one outbound
 * "View on Amazon" button.
 *
 * There is exactly ONE record for each piece: the merchandiser's checked-in
 * live read at src/data/<list>/list-manifest.json, which is also what the cards
 * on the page render. The editorial line is the same card-copy record the cards
 * print. Nothing here is typed by hand, so a price cannot appear on a card and
 * a different price on its product page.
 *
 * None of these pieces is a products-table row: they stay out of every room
 * grid, edit and the merchant feed by construction, because no query can see
 * them. They do belong in the sitemap (owner decision 118, 2026-12-13), which
 * reads this module through getAllListProducts(). This module is the only
 * reader.
 *
 * One list is one entry in LIST_PAGES below. A fifth list is a config entry,
 * not a second mechanism.
 */

import valentineManifestJson from "~/data/valentine-decor/list-manifest.json";
import valentineCardCopyJson from "~/data/valentine-decor/card-copy.json";
import closetManifestJson from "~/data/closet-organization/list-manifest.json";
import closetCardCopyJson from "~/data/closet-organization/card-copy.json";
import pantryManifestJson from "~/data/pantry-organization/list-manifest.json";
import pantryCardCopyJson from "~/data/pantry-organization/card-copy.json";
import selfCareManifestJson from "~/data/self-care-gifts/list-manifest.json";
import selfCareCardCopyJson from "~/data/self-care-gifts/card-copy.json";
import smallBathroomManifestJson from "~/data/small-bathroom-organization/list-manifest.json";
import smallBathroomPageCopyJson from "~/data/small-bathroom-organization/page-copy.json";
import kidsRoomsManifestJson from "~/data/kids-room-makeovers/list-manifest.json";
import kidsRoomsCardCopyJson from "~/data/kids-room-makeovers/card-copy.json";
import teenRoomsManifestJson from "~/data/teen-rooms/list-manifest.json";
import teenRoomsCardCopyJson from "~/data/teen-rooms/card-copy.json";
import laundryRoomManifestJson from "~/data/laundry-room/list-manifest.json";
import laundryRoomPageCopyJson from "~/data/laundry-room/page-copy.json";
import januaryResetManifestJson from "~/data/new-year-organized-home/list-manifest.json";
import januaryResetCardCopyJson from "~/data/new-year-organized-home/card-copy.json";
import galentinesManifestJson from "~/data/galentines-day-gifts/list-manifest.json";
import galentinesCardCopyJson from "~/data/galentines-day-gifts/card-copy.json";
import mealPrepManifestJson from "~/data/meal-prep-kitchen-reset/list-manifest.json";
import mealPrepCardCopyJson from "~/data/meal-prep-kitchen-reset/card-copy.json";
import wellnessManifestJson from "~/data/wellness-at-home/list-manifest.json";
import wellnessCardCopyJson from "~/data/wellness-at-home/card-copy.json";
import smallSpaceManifestJson from "~/data/small-space-home-fitness/list-manifest.json";
import smallSpaceCardCopyJson from "~/data/small-space-home-fitness/card-copy.json";
import visionBoardManifestJson from "~/data/vision-board/list-manifest.json";
import visionBoardCardCopyJson from "~/data/vision-board/card-copy.json";
import newYearsEveManifestJson from "~/data/new-years-eve/list-manifest.json";
import newYearsEveCardCopyJson from "~/data/new-years-eve/card-copy.json";
import { productNameToSlug } from "~/lib/product-slug";

/** The pages a piece can belong to. A page links through with its own path. */
export const LIST_PAGE = {
  valentine: "/valentine-decor",
  closet: "/closet-organization",
  pantry: "/pantry-organization",
  selfCare: "/self-care-gifts",
  smallBathroom: "/small-bathroom-organization",
  kidsRooms: "/kids-room-makeovers",
  teenRooms: "/teen-rooms",
  laundryRoom: "/laundry-room",
  januaryReset: "/new-year-organized-home",
  mealPrep: "/meal-prep-kitchen-reset",
  wellness: "/wellness-at-home",
  smallSpace: "/small-space-home-fitness",
  galentines: "/galentines-day-gifts",
  visionBoard: "/vision-board",
  newYearsEve: "/new-years-eve",
} as const;

type ManifestItem = {
  asin: string;
  title: string;
  star_rating: number | null;
  review_count: number | null;
  price: string;
  price_usd: number;
  buy_box: boolean;
  stock_note: string;
  verified: string;
  url: string;
  gate_status: string;
  flags: string[];
  appears_on_page: boolean;
  image_url?: string | null;
  image_alt?: string | null;
};

type Manifest = { items: ManifestItem[] };
type CardCopy = { cards: Record<string, string> };

/** One list page: the manifest its cards read, and the page they sit on. */
type ListPageConfig = {
  /** The page these pieces belong to. Their product pages link back to it. */
  pagePath: string;
  /** The page's own name, printed in the product page breadcrumb. */
  pageLabel: string;
  /** The line above the "more from this list" strip on a product page. */
  relatedLine: string;
  /**
   * The room a piece sits in, for the product record only. It is not a public
   * room page (see src/lib/room-visibility.ts), so no room grid, room link or
   * room sitemap entry can pick one of these up.
   */
  room: string;
  /** The merchandiser's checked-in live read: the one record per piece. */
  manifest: Manifest;
  /** The approved card lines, keyed by ASIN: the same record the cards print. */
  cardCopy: CardCopy;
  /**
   * The only pieces on this page that get their own /product/<slug> page, when
   * the page predates the mechanism and its other cards were never given one.
   * Undefined means every card on the page has a page, which is the default.
   */
  onlyAsins?: string[];
  /**
   * Real pixel size of each listing photo, measured off the file the manifest
   * points at, so og:image:width / og:image:height state the truth instead of
   * the site-wide 1200x800 default. Only the social tags use these.
   */
  imageSize: Record<string, [number, number]>;
};

export type ListProduct = {
  /** The ASIN is the id: the same key the card's Amazon click already uses. */
  id: string;
  asin: string;
  slug: string;
  name: string;
  display_title: string;
  card_hook: string | null;
  seo_slug: string;
  price: number;
  price_label: string;
  rating: number | null;
  review_count: number | null;
  image_url: string | null;
  image_alt: string | null;
  amazon_url: string;
  /** The date this card's figures were read live on Amazon. */
  verified: string;
  room: string;
  editor_note: string | null;
  og_image_width: number;
  og_image_height: number;
};

/**
 * Every piece that renders a card on the page: appears on the page, has a live
 * buy box and clears the 4.3 star gate. The same filter the page uses, so a
 * piece that leaves the page leaves its product page with it.
 */
const MIN_STARS = 4.3;

function buildListProducts(config: ListPageConfig): ListProduct[] {
  return config.manifest.items
    .filter(
      (item) =>
        item.appears_on_page &&
        item.buy_box &&
        (item.star_rating === null || item.star_rating >= MIN_STARS) &&
        (!config.onlyAsins || config.onlyAsins.includes(item.asin)),
    )
    .map((item) => {
      const slug = productNameToSlug(item.title);
      const [width, height] = config.imageSize[item.asin] ?? [1500, 1500];
      return {
        id: item.asin,
        asin: item.asin,
        slug,
        name: item.title,
        display_title: item.title,
        card_hook: config.cardCopy.cards[item.asin] ?? null,
        seo_slug: slug,
        price: item.price_usd,
        price_label: item.price,
        rating: item.star_rating,
        review_count: item.review_count,
        image_url: item.image_url ?? null,
        image_alt: item.image_alt ?? item.title,
        amazon_url: item.url,
        verified: item.verified,
        room: config.room,
        editor_note: config.cardCopy.cards[item.asin] ?? null,
        og_image_width: width,
        og_image_height: height,
      };
    });
}

const LIST_PAGES: ListPageConfig[] = [
  {
    pagePath: LIST_PAGE.valentine,
    pageLabel: "Valentine Decor",
    relatedLine:
      "The other pieces from the Valentine list, every rating, count and price read live and dated.",
    room: "valentine-decor",
    manifest: valentineManifestJson as unknown as Manifest,
    cardCopy: valentineCardCopyJson as unknown as CardCopy,
    imageSize: {
      B0HHMPC4CG: [1500, 1500],
      B07Q1N1QMK: [1500, 1500],
      B0CRDRVSFV: [1500, 1500],
      B0FXM3NVV2: [1500, 1500],
      B0B39J6BDW: [1373, 1500],
      B0CN94DTNZ: [1401, 1500],
      B07PKMDDLF: [1500, 1500],
      B0G2XV5NZD: [1491, 1500],
      B0F4XNFQ54: [1500, 1500],
      /* The pink stemmed glasses wired on 2026-12-17. */
      B0DYCJV94N: [1500, 1436],
    },
  },
  {
    pagePath: LIST_PAGE.closet,
    pageLabel: "Closet Organization Ideas",
    relatedLine:
      "The other pieces from the closet list, every rating, count and price read live and dated.",
    room: "closet-organization",
    manifest: closetManifestJson as unknown as Manifest,
    cardCopy: closetCardCopyJson as unknown as CardCopy,
    imageSize: {
      B0DRTX1VQD: [1383, 1500],
      B0CM8SKFWN: [1124, 1500],
      B01ICEEHUO: [1500, 1444],
      B08WM3TX9K: [1498, 1500],
      B0CNGTZ3B5: [1500, 1097],
      B01D58DRVC: [744, 1500],
      B07SZT5GPF: [465, 1500],
      B00FXNAAW2: [1500, 835],
      B0D7ZVY57R: [1452, 1500],
      B0C7X9HGQM: [1332, 1500],
      B0F848C7CM: [1318, 1500],
    },
  },
  {
    pagePath: LIST_PAGE.pantry,
    pageLabel: "Pantry Organization Ideas",
    relatedLine:
      "The other pieces from the pantry list, every rating, count and price read live and dated.",
    room: "pantry-organization",
    manifest: pantryManifestJson as unknown as Manifest,
    cardCopy: pantryCardCopyJson as unknown as CardCopy,
    imageSize: {
      B0CG987TT5: [1500, 1500],
      B01IIXR2II: [1500, 1273],
      B07RGGYLGY: [1385, 1500],
      B0B3WSZ3QP: [1330, 1500],
      B0036OQU56: [1500, 794],
      B09TRKGNGV: [1500, 1440],
      B0BC84YTYY: [1295, 1500],
      B08NH1TYW1: [1500, 1498],
      B07TBBL1C2: [1500, 1355],
      B07QXC72NK: [1459, 1343],
      B08NDJNDNY: [1500, 1278],
      /* The Zevro dispenser moved here from /room/pantry on 2026-12-16. */
      B000OQGOEG: [1147, 1500],
      /* The ProKeeper canister set, wired 2026-12-23 from the live read of that day. */
      B091VYKK5M: [1500, 1000],
      /* Six more pantry pieces wired 2026-12-24. */
      B072N4Y9XY: [350, 350],
      B00YAZMZ0E: [350, 200],
      B0B1ZN1C1T: [334, 350],
      B08XXRMCTV: [894, 892],
      B0CZ2ZNP3Y: [894, 979],
      B0H1C8QKG8: [894, 894],
    },
  },
  {
    pagePath: LIST_PAGE.selfCare,
    pageLabel: "Self-Care Gifts for Her",
    relatedLine:
      "The other pieces from the self-care list, every rating, count and price read live and dated.",
    room: "self-care-gifts",
    manifest: selfCareManifestJson as unknown as Manifest,
    cardCopy: selfCareCardCopyJson as unknown as CardCopy,
    imageSize: {
      B09BCPD376: [1500, 1500],
      B0158EQJSY: [1500, 1372],
      8883701127: [863, 1500],
      B0065JA1IQ: [1500, 1500],
      B07GH691SQ: [798, 1287],
      B0722LVW3B: [1200, 1500],
      B08616PS69: [1500, 1193],
      B01MFGN8S5: [1500, 1500],
      /* The two satin pajama sets wired 2026-12-24, each measured off its own image file. */
      B0F93M51BV: [673, 1000],
      B0FQP6G43F: [474, 1000],
      /* The pink under eye masks, wired 2026-12-25, measured off its own image file. */
      B01DZ7C502: [804, 1000],
      /* Batch 4 self-care picks wired 2026-12-28, measured off the files the
         manifest image_url points at. */
      B0FQWS93RH: [350, 192],
      B0CZMNGCSB: [500, 500],
      B0H3V1J9MD: [350, 232],
      B0F74RYKSJ: [350, 328],
      B0HGHVKTKK: [282, 350],
      B0GYN8S7GN: [350, 343],
      B0FKJ56KTZ: [500, 500],
      B0GY427BJK: [342, 350],
      B0FXS52TGF: [350, 326],
      B08BC88KG1: [220, 350],
      B07KC5DWCC: [350, 274],
      B0HM9GYPDZ: [345, 350],
      B08D3FXF64: [500, 500],
    },
  },
  {
    pagePath: LIST_PAGE.smallBathroom,
    pageLabel: "Small Bathroom Organization",
    relatedLine:
      "The other pieces from the small bathroom list, every rating, count and price read live and dated.",
    room: "small-bathroom-organization",
    manifest: smallBathroomManifestJson as unknown as Manifest,
    /* This page keeps its approved card lines in page-copy.json, the file its
       own cards read, so the line on a product page is the same string its
       card prints and the two cannot drift. */
    cardCopy: {
      cards: Object.fromEntries(
        (
          smallBathroomPageCopyJson as unknown as {
            items: { asin: string; editorial_line: string }[];
          }
        ).items.map((item) => [item.asin, item.editorial_line]),
      ),
    },
    imageSize: {
      B0CYZW6NZJ: [1500, 1500],
      B0DQJGJXGL: [1500, 1500],
      B00AN8CTX0: [1500, 1042],
      B0C7H999YC: [1500, 1500],
      B0759STY3V: [1336, 1412],
      B08KXKVT4K: [1498, 1500],
      B0CRZ513SX: [1500, 1500],
      B07XGKZ2RC: [590, 1500],
      /* The Veken shower caddy, wired 2026-12-23 from the live read of that day. */
      B0H1WR8NSM: [1500, 1500],
      /* The EUDELE five pack and the KES towel bar, wired 2026-12-24. */
      B0BLSCY6PR: [350, 350],
      B0895V9HMV: [350, 350],
      /* The mDesign countertop canister, wired 2026-12-24. */
      B07YDZFDLW: [894, 780],
    },
  },
  {
    pagePath: LIST_PAGE.kidsRooms,
    pageLabel: "Kids Room Makeovers",
    relatedLine:
      "The other pieces from the kids room list, every rating, count and price read live and dated.",
    /* One page, two rooms (#boy-room and #tween-girl-room). The room label is
       the page's own, so the buildout neither splits the page nor moves a card
       between rooms; the manifest and the page's section order decide which
       room a piece sits in. */
    room: "kids-room-makeovers",
    manifest: kidsRoomsManifestJson as unknown as Manifest,
    cardCopy: kidsRoomsCardCopyJson as unknown as CardCopy,
    imageSize: {
      B0CKZ2GP9K: [1200, 1200],
      B09HC3F2JT: [1500, 1500],
      B0BR728TB6: [1254, 1254],
      B09TTS4WKJ: [1348, 954],
      B0C9MD4SPL: [1399, 1500],
      B0BWLTB63B: [1500, 1500],
      B0DPQP639F: [1500, 1500],
      B0GTWHRGWY: [1500, 1500],
      B0BXP35GZQ: [1500, 1476],
      B0CM2WCQLV: [1500, 1268],
      B073V1SPHP: [1000, 603],
      B083LRN2GM: [1293, 1458],
      /* The Humble Crew toy organizer joined the boy room on 2026-12-16. */
      B07Q7DXGW9: [1500, 1352],
    },
  },
  {
    /* Teen Rooms (owner, 2026-12-14: all sixteen pieces, not the three she
       named, so a teen pin can be tagged wherever it points). One page, two
       anchored rooms (#teen-boys-room and #teen-girls-room), and the page is
       neither split nor reordered here: the room label below is the page's own,
       so no /room/<slug> route appears, and each section keeps its own eight
       cards in its own order. */
    pagePath: LIST_PAGE.teenRooms,
    pageLabel: "Teen Rooms",
    relatedLine:
      "The other pieces from the teen rooms lists, every rating, count and price read live and dated.",
    room: "teen-rooms",
    manifest: teenRoomsManifestJson as unknown as Manifest,
    cardCopy: teenRoomsCardCopyJson as unknown as CardCopy,
    /* Measured off the file each manifest image_url points at, 2026-12-14. */
    imageSize: {
      B0BDRYVFDQ: [1500, 1180],
      B00H5CVCN0: [1500, 1162],
      B073V1SPHP: [1000, 603],
      B0CKSBZ8VX: [1000, 1000],
      B015SJ7RYY: [1500, 1500],
      B06XCF7QFR: [1500, 1500],
      B078W61H9P: [915, 1477],
      B0DQGWJVP3: [1500, 1500],
      B0F9FFTJW3: [1500, 1500],
      B0FXV3SJLY: [1500, 1500],
      B0GCZS923S: [1500, 1082],
      B0F334L6PM: [1500, 1500],
      B088D3DHMG: [1500, 1500],
      B0F1YNJJ5G: [1125, 1500],
      B0H5R477N6: [1500, 1500],
      B07QTF1WPF: [1500, 1500],
      /* Twenty five pieces from Crystal's own teen picks, loaded 2026-12-25.
         Measured off the file each manifest image_url points at. */
      B0FVMJ36YZ: [894, 894],
      B08C73C5RS: [894, 894],
      B0D5Y1JW4X: [894, 894],
      B0BMLVKKGD: [894, 894],
      B0FHHLXV4Z: [894, 768],
      B0D7GM218H: [894, 894],
      B0DM4W1Q6X: [894, 894],
      B0GKMLXKGS: [894, 894],
      B098S4B4CW: [741, 1000],
      B0BZC2VL1C: [361, 1000],
      B0GPHB22HG: [894, 894],
      B09LQL5RBD: [894, 939],
      B09V7M9DSK: [672, 1000],
      B09F2J4SX1: [894, 850],
      B0DDY5JRTV: [894, 876],
      B09KRL35YQ: [712, 1000],
      B08B3NHBJ4: [894, 834],
      B0D5VS4Y5Z: [816, 1000],
      B07JHC42TS: [857, 1000],
      B0BV1HZ4ZZ: [894, 894],
      B0GG9VW6Z6: [894, 902],
      B0HDC93V48: [842, 1000],
      B0FPXMCN6Z: [894, 894],
      B0BV6L58QW: [665, 1000],
      B0H6MCPFMW: [894, 894],
      /* Five held teen batch 14 pieces, loaded 2026-12-25 at the live
         variant and price. Measured off the file each image_url points at. */
      B0861152SV: [1500, 1197],
      B0H13V8R5G: [1500, 1500],
      B0F26C8H9W: [1500, 1479],
      B0GXDZ1TBG: [1500, 1500],
      B0GX4Y4LFW: [1500, 1500],
    },
  },
  {
    /* The Laundry Room (owner decisions 121 to 123, 2026-12-14). The page is
       /laundry-room and its pieces read the live read of 2026-12-14. The page
       keeps its approved card lines in page-copy.json, the file its own cards
       read, so the line on a product page is the same string its card prints.
       The mDesign Ironing Board Holder is in the manifest with
       appears_on_page: false while the owner is asked about its finish, so it
       gets no card and no product page until that flag is flipped. */
    pagePath: LIST_PAGE.laundryRoom,
    pageLabel: "The Laundry Room",
    relatedLine:
      "The other pieces from the laundry room list, every rating, count and price read live and dated.",
    room: "laundry-room",
    manifest: laundryRoomManifestJson as unknown as Manifest,
    cardCopy: {
      cards: Object.fromEntries(
        (
          laundryRoomPageCopyJson as unknown as {
            items: { asin: string; editorial_line: string }[];
          }
        ).items.map((item) => [item.asin, item.editorial_line]),
      ),
    },
    imageSize: {
      B0F1FZYZL1: [1500, 1140],
      B07NPW5RF5: [1500, 1500],
      B09P39MY9Y: [659, 1500],
      B00383O2UU: [1498, 1500],
      B0188PM1VY: [1480, 1494],
      B01MEFCY88: [843, 1500],
      B0D69RJL9P: [1500, 1473],
      B0C7PVQ2N2: [1500, 1326],
      B06Y3WVSFB: [1037, 1500],
      /* The tenth piece, wired 2026-12-19 from the live read of that day. */
      B07CS733HB: [970, 1500],
      /* The TIPGO pods and dryer sheet holder, wired 2026-12-24. */
      B0DXT26K3L: [894, 895],
      /* The twenty pieces wired 2026-12-24 from the batch 6 laundry read, each measured off its own image file. */
      B0B6TK767D: [894, 894],
      B0B6P3NGN7: [894, 896],
      B0FGDT2PWW: [492, 1000],
      B0B72CWNZS: [737, 1000],
      B0DCBVLMC6: [894, 845],
      B0B7KKV7VX: [894, 894],
      B0FR8DM32R: [894, 894],
      B0BBLW9H6R: [894, 870],
      B0CBWTQLH3: [894, 957],
      B0BQ8Z8SZV: [894, 753],
      B0FVYBY4Y4: [894, 885],
      B0GJD217Z1: [894, 898],
      B0GHVFKJSB: [894, 954],
      B0DGF3WJ76: [894, 898],
      B00BZH4PFS: [626, 1000],
      B0721JLHJ5: [894, 871],
      B0C4YKBLK5: [1027, 1000],
      B0993C776X: [894, 889],
      B086WY4N2Y: [1000, 990],
      B0BG1WSDV4: [796, 1000],
      /* The four pieces wired 2026-12-24 from the second-pass laundry read, each measured off its own image file. */
      B0G58HHZNT: [894, 894],
      B0HDSBWXYF: [894, 672],
      B07Y7JQ66R: [894, 643],
      B01C2NNZSG: [894, 812],
    },
  },
  {
    /* The January Reset (owner decision, 2026-12-15; every card wired 2026-12-21,
       AdSense fix 5). All thirteen pieces on the page have their own product page,
       so every card links through to /product/<slug> and a pin can be tagged to
       any of them. The imageSize dimensions were measured off the files the
       manifest image_url points at, never typed by guess. */
    pagePath: LIST_PAGE.januaryReset,
    pageLabel: "The January Reset",
    relatedLine:
      "The other pieces from the January Reset list, every rating, count and price read live and dated.",
    room: "new-year-organized-home",
    manifest: januaryResetManifestJson as unknown as Manifest,
    cardCopy: januaryResetCardCopyJson as unknown as CardCopy,
    onlyAsins: [
      "B0C4PRH1NT",
      "B07J4XKTZP",
      "B0B1L3BL1G",
      "B075L8HKHK",
      "B0F6X8NS1K",
      "B0GRD61712",
      "B0BR1RYYFQ",
      "B0CL24M642",
      "B0FQ1LS1F3",
      "B0B6N7CR8C",
      "B07QXC72NK",
      "B07NP8R47X",
      "B0CJ6FXSQD",
      "B01G1Y42H0",
    ],
    imageSize: {
      B0C4PRH1NT: [1500, 1430],
      B07J4XKTZP: [1489, 1500],
      B0B1L3BL1G: [1500, 1342],
      B075L8HKHK: [1207, 1500],
      B0F6X8NS1K: [1500, 949],
      B0GRD61712: [976, 1500],
      B0BR1RYYFQ: [1500, 1350],
      B0CL24M642: [1500, 1271],
      B0FQ1LS1F3: [1200, 1500],
      B0B6N7CR8C: [1500, 1497],
      B07QXC72NK: [1459, 1343],
      B07NP8R47X: [1500, 1491],
      B0CJ6FXSQD: [1427, 1342],
      /* The Command broom and mop grippers, wired 2026-12-23 from the live read of that day. */
      B01G1Y42H0: [1487, 1500],
    },
  },
  {
    /* Meal Prep Kitchen Reset (AdSense fix 5, 2026-12-21). All eight pieces on the
       page have their own product page, so every card links through to
       /product/<slug>. The imageSize dimensions were measured off the files the
       manifest image_url points at. */
    pagePath: LIST_PAGE.mealPrep,
    pageLabel: "Meal Prep Kitchen Reset",
    relatedLine:
      "The other pieces from the Meal Prep Kitchen Reset list, every rating, count and price read live and dated.",
    room: "meal-prep-kitchen-reset",
    manifest: mealPrepManifestJson as unknown as Manifest,
    cardCopy: mealPrepCardCopyJson as unknown as CardCopy,
    onlyAsins: [
      "B07JK1LGHQ",
      "B00004OCIU",
      "B081PQTKSZ",
      "B09K7CVJ89",
      "B00TO8X0BA",
      "B0GQGBTPCT",
      "B0CN9PPZCJ",
      "B08B7GLYZC",
    ],
    imageSize: {
      B07JK1LGHQ: [1254, 1200],
      B00004OCIU: [940, 1500],
      B081PQTKSZ: [1277, 1500],
      B09K7CVJ89: [1500, 1500],
      B00TO8X0BA: [1500, 1060],
      B0GQGBTPCT: [1500, 1428],
      B0CN9PPZCJ: [1500, 1500],
      B08B7GLYZC: [1500, 1023],
    },
  },
  {
    /* Wellness at Home (AdSense fix 5, 2026-12-21). All seven pieces on the page
       have their own product page, so every card links through to
       /product/<slug>. The imageSize dimensions were measured off the files the
       manifest image_url points at. */
    pagePath: LIST_PAGE.wellness,
    pageLabel: "Wellness at Home",
    relatedLine:
      "The other pieces from the Wellness at Home list, every rating, count and price read live and dated.",
    room: "wellness-at-home",
    manifest: wellnessManifestJson as unknown as Manifest,
    cardCopy: wellnessCardCopyJson as unknown as CardCopy,
    onlyAsins: [
      "B0F999PHLV",
      "B09S2ZGMKZ",
      "B081CHLF46",
      "B000I68NCS",
      "B08PP48979",
      "B00S5Q826U",
      "B0C2C9NHZW",
    ],
    imageSize: {
      B0F999PHLV: [1116, 1500],
      B09S2ZGMKZ: [1500, 1456],
      B081CHLF46: [1387, 1500],
      B000I68NCS: [1431, 1500],
      B08PP48979: [1055, 1500],
      B00S5Q826U: [1500, 637],
      B0C2C9NHZW: [1142, 1500],
    },
  },
  {
    /* Small-Space Home Fitness (AdSense fix 5, 2026-12-21). All seven pieces on
       the page have their own product page, so every card links through to
       /product/<slug>. The imageSize dimensions were measured off the files the
       manifest image_url points at. */
    pagePath: LIST_PAGE.smallSpace,
    pageLabel: "Small Space Home Fitness",
    relatedLine:
      "The other pieces from the Small Space Home Fitness list, every rating, count and price read live and dated.",
    room: "small-space-home-fitness",
    manifest: smallSpaceManifestJson as unknown as Manifest,
    cardCopy: smallSpaceCardCopyJson as unknown as CardCopy,
    onlyAsins: [
      "B0CRYZBNV3",
      "B0C8MVXKN2",
      "B07H9PZ42P",
      "B0040EGNIU",
      "B071D6SX9K",
      "B07DWSPQQY",
      "B01AVDVHTI",
    ],
    imageSize: {
      B0CRYZBNV3: [1500, 1493],
      B0C8MVXKN2: [1500, 1496],
      B07H9PZ42P: [1500, 1015],
      B0040EGNIU: [1500, 678],
      B071D6SX9K: [1000, 1000],
      B07DWSPQQY: [1186, 1082],
      B01AVDVHTI: [1404, 1500],
    },
  },
  {
    /* Galentine's Day Gifts (owner decision 97, 2026-12-09, applied here on
       2026-12-17). The page has rendered its cards from its own checked-in
       manifest since it was built, so only the one piece wired today gets a
       product page here: the rest of the page keeps the cards it already had,
       unchanged. A pin can be tagged to this one and nowhere else on the page. */
    pagePath: LIST_PAGE.galentines,
    pageLabel: "Galentine's Day Gifts",
    relatedLine:
      "The other pieces from the Galentine's list, every rating, count and price read live and dated.",
    room: "galentines-day-gifts",
    manifest: galentinesManifestJson as unknown as Manifest,
    cardCopy: galentinesCardCopyJson as unknown as CardCopy,
    onlyAsins: [
      "B0HFNRZ1Q8",
      "B0HNPKQLYZ",
      "B08FC38BJ4",
      "B07HF379GF",
      "B0D3PL9W47",
      "B003YFI0O6",
      "B01MFGN8S5",
      "B09G3H12TC",
      "B07XXPHQZK",
      "B0B2P4P2R4",
      "B014E2D6BY",
      "B00GSO1D9O",
      /* Batch 4 Galentine's picks wired 2026-12-28: every card on the page
         now has its own product page. */
      "B0F8QYM26F",
      "B0CZMNGCSB",
      "B0C3BC4QG2",
      "B0C4XZT93T",
      "B0H3V1J9MD",
      "B0DNFLDVR2",
      "B07FJMQR99",
      "B0GYN8S7GN",
      "B0FKJ56KTZ",
      "B0GJTXVN9Z",
      "B0F8SN77DG",
      "B08D3FXF64",
    ],
    imageSize: {
      B0HFNRZ1Q8: [1500, 1500],
      B0HNPKQLYZ: [1000, 1293],
      B08FC38BJ4: [1325, 1500],
      B07HF379GF: [1500, 1092],
      B0D3PL9W47: [1354, 1500],
      B003YFI0O6: [919, 1500],
      B01MFGN8S5: [1500, 1500],
      B09G3H12TC: [1500, 1500],
      B07XXPHQZK: [1500, 1500],
      B0B2P4P2R4: [1200, 1200],
      B014E2D6BY: [1121, 1403],
      B00GSO1D9O: [1461, 613],
      /* Batch 4 Galentine's picks wired 2026-12-28, measured off the files the
         manifest image_url points at. */
      B0F8QYM26F: [1269, 1433],
      B0CZMNGCSB: [500, 500],
      B0C3BC4QG2: [1500, 1500],
      B0C4XZT93T: [1286, 1500],
      B0H3V1J9MD: [350, 232],
      B0DNFLDVR2: [1482, 1500],
      B07FJMQR99: [350, 334],
      B0GYN8S7GN: [350, 343],
      B0FKJ56KTZ: [500, 500],
      B0GJTXVN9Z: [350, 189],
      B0F8SN77DG: [986, 1060],
      B08D3FXF64: [500, 500],
    },
  },
  {
    /* The 2027 Vision Board (Crystal, 2026-12-25, brief
       /home/team/shared/briefs/vision-board-2026-12-25-engineer.md). All
       seventeen pieces on the page have their own product page, so every card
       links through to /product/<slug> and a pin can be tagged to any of them.
       The imageSize dimensions were measured off the files the manifest
       image_url points at. */
    pagePath: LIST_PAGE.visionBoard,
    pageLabel: "The 2027 Vision Board",
    relatedLine:
      "The other pieces from the 2027 Vision Board list, every rating, count and price read live and dated.",
    room: "vision-board",
    manifest: visionBoardManifestJson as unknown as Manifest,
    cardCopy: visionBoardCardCopyJson as unknown as CardCopy,
    imageSize: {
      B0GVTCGM4Z: [800, 1000],
      B09X2YFFD3: [894, 911],
      B0H2DD5HB8: [773, 1000],
      B0BHTXDTJ1: [798, 1000],
      B08NWYJQCB: [894, 894],
      B0FY4CLDBC: [894, 785],
      B0H8PK71V2: [894, 729],
      B0C8J5D2WT: [894, 894],
      B0CQ87Q8KL: [894, 730],
      B0HRPFPYHK: [1000, 1293],
      B0CTTVNK2Y: [894, 878],
      B0BGM5XPQZ: [504, 1000],
      B0DCZVF1HP: [894, 894],
      B095STP4CZ: [894, 784],
      B0GK1GP6T1: [894, 869],
      B003ULCZ7M: [894, 863],
      B0B193C2FZ: [894, 900],
    },
  },
  {
    /* New Year's Eve at Home (owner decision 97, 2026-12-09; wired 2026-12-25,
       brief /home/team/shared/briefs/nye-product-pages-2026-12-25-engineer.md).
       Every card the page renders has its own product page, so every card links
       through to /product/<slug> and a pin can be tagged to any of them. The
       beverage tub (B07GH6C9LJ, 4.0 stars) reads appears_on_page: false, the
       same flag the page's own card filter skips, so it gets no card and no
       product page. The imageSize dimensions were measured off the files the
       manifest image_url points at. */
    pagePath: LIST_PAGE.newYearsEve,
    pageLabel: "New Year's Eve at Home",
    relatedLine:
      "The other pieces from the New Year's Eve at Home list, every rating, count and price read live and dated.",
    room: "new-years-eve",
    manifest: newYearsEveManifestJson as unknown as Manifest,
    cardCopy: newYearsEveCardCopyJson as unknown as CardCopy,
    imageSize: {
      B0GK17R7Y1: [1500, 1500],
      B01BXZ1O0K: [1500, 1369],
      B01NA6IZ5Q: [1500, 857],
      B00JR5N0JM: [1500, 1391],
      B0FQ5F85W7: [1500, 1500],
      B0CVSC4M9T: [1125, 1500],
      B09WQVY1HG: [1487, 1236],
      B09FHPF82P: [1332, 1500],
      B07R9NJWLM: [1500, 1500],
      B073JBVBT5: [1412, 1500],
      B0D62LR5DW: [1500, 1500],
      B07W8MW37C: [894, 859],
      B09TR4QC2M: [894, 896],
      B0BWR49R77: [1000, 1000],
      B0761HGMBR: [894, 894],
      B0BJ1RZ1GF: [894, 894],
      B0H7WQ6JLP: [894, 894],
      B07PF4WG97: [894, 978],
      B0FDFMYHHG: [767, 1000],
      B0BPBTQ2VD: [995, 1000],
      B0DSJ9Q9DK: [894, 894],
      B0DCCJM4R4: [979, 1000],
      B0DFH29N9J: [894, 366],
      /* Four pieces cross-listed from the Dining Room, 2026-12-25. Measured
         off the file each manifest image_url points at. */
      B0GT4NBWYR: [894, 878],
      B0GM1KGDWX: [894, 784],
      B0CS51KDQP: [894, 706],
      B0H8X2ZMHB: [880, 1000],
    },
  },
];

type ListPage = ListPageConfig & { products: ListProduct[] };

const PAGES: ListPage[] = LIST_PAGES.map((config) => ({
  ...config,
  products: buildListProducts(config),
}));

/**
 * Every list product page the site serves, from the same LIST_PAGES source the
 * routes read, so a list added above lands in the sitemap with no second edit
 * (scripts/generate-sitemaps.ts). Owner decision 118, 2026-12-13: every product
 * page that exists belongs in the sitemap.
 */
export function getAllListProducts(): ListProduct[] {
  return PAGES.flatMap((page) => page.products);
}

/** One list page's pieces, in the page's own order. */
export function getListProducts(pagePath: string): ListProduct[] {
  return PAGES.find((page) => page.pagePath === pagePath)?.products ?? [];
}

/**
 * One piece by its product-page slug, with the page it belongs to. The route
 * renders from this and the page links through it, so the card and the page
 * read the same record and a card cannot point at a page that does not exist.
 */
export function getListProduct(slug: string): {
  product: ListProduct;
  pagePath: string;
  pageLabel: string;
  relatedLine: string;
  siblings: ListProduct[];
} | null {
  if (!slug) return null;
  for (const page of PAGES) {
    const product = page.products.find((item) => item.slug === slug);
    if (product) {
      return {
        product,
        pagePath: page.pagePath,
        pageLabel: page.pageLabel,
        relatedLine: page.relatedLine,
        siblings: page.products.filter((item) => item.slug !== slug),
      };
    }
  }
  return null;
}

/**
 * The product page for one card, by ASIN: what the page's card links to. The
 * card and the page read the same record, so the link cannot point at a page
 * that does not exist.
 */
export function listProductPath(pagePath: string, asin: string): string | null {
  const item = getListProducts(pagePath).find((entry) => entry.asin === asin);
  return item ? `/product/${item.slug}` : null;
}
