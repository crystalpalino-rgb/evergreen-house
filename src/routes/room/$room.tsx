import { createFileRoute, notFound, isNotFound, redirect } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { ProductCard } from "~/components/ProductCard";
import { AnalyticsList } from "~/components/AnalyticsList";
import { PinterestViewContent } from "~/components/PinterestViewContent";
import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { ContentUnavailable } from "~/components/ContentUnavailable";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { HolidaySets } from "~/components/HolidaySets";
import { StorefrontListCard } from "~/components/StorefrontListCard";
import { hideUnbuyableHolidayProducts } from "~/lib/holiday";
import { getProductsByRoom } from "~/lib/intelligence";
import { getRoomSecondStorefrontList } from "~/lib/storefront-lists";
import {
  MERGED_COLLECTION_REDIRECTS,
  ROOM_ROUTE_REDIRECTS,
} from "~/lib/legacy-redirects";
import { getCollectionFAQs } from "~/lib/collection-faqs";
import { isRoomPublic } from "~/lib/room-visibility";
import { generateRoomMetadata } from "~/lib/seo";
import {
  getCollectionPageSchema,
  getFAQSchema,
  SITE_URL,
} from "~/lib/schema";
import { getRelatedRooms, ROOM_LABELS } from "~/lib/related";
import { getProductGraphSchema } from "~/lib/product-jsonld";
import { canonicalProductSlug } from "~/lib/product-slug";
import { getRoomBucketScheme, roomBucketId, roomBucketTitle } from "~/lib/room-buckets";
import {
  getRoomStorefrontList,
  SHOW_UNDER19_ON_HOLIDAY_ROOM,
  UNDER19_LIST,
} from "~/lib/storefront-lists";
import roomOnwardPaths from "~/data/room-onward-paths.json";
import type { Product } from "~/lib/types";

/* Where a room page goes next: its edit and its story (owner request
   2026-12-01, nav batch item 4). One checked-in map, src/data/room-onward-paths.json,
   so a room with no edit or no story renders no link rather than a dead one.
   Only destinations confirmed 200 on 2026-12-01 are in it:
   - bedroom: the two bedroom edits, the Cozy Bedroom Ideas post and the
     Gifts for Her guide (owner, 2026-12-05).
   - kitchen: the Kitchen Organization edit and its companion post.
   - pantry: the pantry list page and its companion post.
   - entryway: The Entryway Edit and the Entryway Ideas post.
   - bathroom: the Small Bathroom Organization guide (owner, 2026-12-05).
   /room/closet and /room/holiday carry no entry because neither is a room page:
   /room/closet 404s (no closet room stock) and /room/holiday 301s to
   /collection/holiday, which already links the Christmas edits itself. */
type OnwardLink = {
  href: string;
  label: string;
  /**
   * The small caps line on the card, when a link needs its own. A guide card
   * defaults to "Shop the gift guide"; an organization guide says "Read the
   * guide" instead, so the card never calls a storage page a gift guide.
   */
  eyebrow?: string;
};
type OnwardPath = {
  edits?: OnwardLink[];
  stories?: OnwardLink[];
  /**
   * A gift guide page for this room, when one exists (owner, 2026-12-05: the
   * bedroom sends readers on to /gifts-for-her). It is a guide, not a
   * collection, so it gets its own label rather than the edit label.
   */
  guides?: OnwardLink[];
};

const ONWARD_PATHS = roomOnwardPaths as unknown as Record<string, OnwardPath>;

const roomLabels: Record<string, string> = {
  "living-room": "Living Room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  patio: "Patio & Outdoor",
  storage: "Organization",
  laundry: "Laundry",
  entryway: "Entryway",
  organization: "Organization",
  office: "Home Office",
  "dining-room": "Dining Room",
  pantry: "Pantry",
  holiday: "Holiday",
  summer: "Summer",
  fall: "Fall",
  spring: "Spring",
  nursery: "Nursery",
};

const roomPhotos: Record<string, string> = {
  "living-room": "/images/living-room.jpg",
  bedroom: "/images/bedroom-hero-2026-12.jpg",
  kitchen: "/images/kitchen.jpg",
  bathroom: "/images/bathroom.jpg",
  patio: "/images/patio.jpg",
  office: "/images/home-office.jpg",
  "dining-room": "/images/dining-room.jpg",
  storage: "/images/organization.jpg",
  entryway: "/images/edit-entryway-edit-hero-hallway.jpg",
  laundry: "/images/organization.jpg",
  pantry: "/images/kitchen.jpg",
  /* The seasonal and organizing rooms reuse the collection art they are
     siblings of, so /room/<slug> and /collection/<slug> open on the same photo. */
  fall: "/images/collection-autumn-warmth-hero.jpg",
  holiday: "/images/room-holiday-hero-bright.jpg",
  organization: "/images/organization.jpg",
  spring: "/images/living-room.jpg",
  summer: "/images/patio.jpg",
};

/* Crystal's 2026-12-13 bedroom art ships a WebP sibling, so that room is served
   WebP first with the JPEG fallback. Rooms whose photo has no WebP sibling keep
   the single <img> path. The size is the real pixel size of the file served, so
   the band reserves the right box before the art decodes. */
const roomPhotoWebp: Record<string, string> = {
  bedroom: "/images/bedroom-hero-2026-12.webp",
};

const roomPhotoSize: Record<string, { width: number; height: number }> = {
  bedroom: { width: 1600, height: 1600 },
};

const roomEditorial: Record<string, { intro: string; whatToLookFor: string }> = {
  "living-room": {
    intro: "The living room is where mornings begin and evenings settle - a space that should feel as comfortable as it looks. Our editors look for pieces with presence and purpose: seating that invites you to stay, lighting that warms rather than glares, and textures that reward a second glance. These are the finds that make a room feel collected over time, not decorated in a weekend.",
    whatToLookFor: "Look for pieces with presence and purpose: seating that invites you to stay, lighting that warms rather than glares, and textures that reward a second glance. These are the finds that make a room feel collected over time, not decorated in a weekend.",
  },
  bedroom: {
    intro: "A bedroom should feel like a retreat from the rest of the world - quiet, personal, and restorative. The best bedrooms aren't decorated so much as they are layered: soft bedding you sink into, lighting that dims to a glow, and only the pieces that truly serve your rest. Everything here is chosen to help the room exhale.",
    whatToLookFor: "The best bedrooms aren't decorated so much as layered: soft bedding you sink into, lighting that dims to a glow, and only the pieces that truly serve your rest. Everything here is chosen to help the room exhale.",
  },
  kitchen: {
    intro: "A kitchen works best when everything in it earns its place - tools you reach for daily, surfaces that welcome gathering, and the quiet beauty of things made well. Our editors gravitate toward pieces that bridge the practical and the beautiful: stoneware that moves from oven to table, glassware that feels substantial in hand, and the small details that make routine feel like ritual.",
    whatToLookFor: "Look for pieces that bridge the practical and the beautiful: stoneware that moves from oven to table, glassware that feels substantial in hand, and the small details that make routine feel like ritual.",
  },
  bathroom: {
    intro: "A bathroom can be more than functional - it can be the quiet reset in your day. The right pieces turn a utilitarian space into somewhere you linger: natural stone trays that hold daily essentials with intention, soft textiles underfoot, and storage that feels considered rather than clinical. Even the smallest bathroom deserves a touch of spa-like calm.",
    whatToLookFor: "The right pieces turn a utilitarian space into somewhere you linger: natural stone trays that hold daily essentials with intention, soft textiles underfoot, and storage that feels considered rather than clinical. Even the smallest bathroom deserves a touch of spa-like calm.",
  },
  office: {
    intro: "A workspace at home should help you focus without feeling corporate. The best home offices balance clarity with warmth - surfaces that stay clear, accessories that bring quiet pleasure, and seating that supports long hours without sacrificing beauty. It's a room for deep work, not just a desk in a corner.",
    whatToLookFor: "The best home offices balance clarity with warmth: surfaces that stay clear, accessories that bring quiet pleasure, and seating that supports long hours without sacrificing beauty. It's a room for deep work, not just a desk in a corner.",
  },
  patio: {
    intro: "An outdoor space extends the rhythm of home beyond four walls - a place for slow mornings with coffee and long evenings with conversation. Our editors look for pieces built to weather gracefully: materials that develop character in the elements, seating deep enough to linger in, and the small details that make the outdoors feel as considered as any interior room.",
    whatToLookFor: "Look for pieces built to weather gracefully: materials that develop character in the elements, seating deep enough to linger in, and the small details that make the outdoors feel as considered as any interior room.",
  },
  entryway: {
    intro: "An entryway sets the tone before a single word is spoken. It's the first breath of home - a place to pause, shed the outside, and be welcomed. The best entryways are edited and intentional: a place for keys and mail that doesn't feel cluttered, a surface that holds what matters, and a sense of arrival that feels calm rather than chaotic.",
    whatToLookFor: "The best entryways are edited and intentional: a place for keys and mail that doesn't feel cluttered, a surface that holds what matters, and a sense of arrival that feels calm rather than chaotic.",
  },
  "dining-room": {
    intro: "A dining room is where the day's stories get told - across a weeknight dinner, a Sunday spread, or a quiet cup of coffee with one other person. The table itself matters, but so does everything around it: the weight of the glassware, the warmth of the lighting, the serveware that feels like part of the occasion. Each piece should feel like it belongs at the table, not just on a shelf.",
    whatToLookFor: "The table matters, but so does everything around it: the weight of the glassware, the warmth of the lighting, the serveware that feels like part of the occasion. Each piece should feel like it belongs at the table, not just on a shelf.",
  },
  laundry: {
    intro: "A laundry room might be the most honest room in the house - it works hard and asks for little. But when it's thoughtfully put together, it becomes less of a chore and more of a rhythm. Simple, sturdy pieces that organize without overcomplicating: bins that sort, surfaces that fold, storage that makes the work feel lighter.",
    whatToLookFor: "Simple, sturdy pieces organize without overcomplicating: bins that sort, surfaces that fold, storage that makes the work feel lighter. Thoughtfully put together, a laundry room becomes less of a chore and more of a rhythm.",
  },
  pantry: {
    intro: "A well-organized pantry is a quiet luxury - the kind that pays dividends every time you reach for an ingredient and find it exactly where it should be. Our editors believe pantry organization isn't about perfection; it's about clarity. The right containers, the right placement, the right system for how you actually live.",
    whatToLookFor: "Pantry organization isn't about perfection; it's about clarity. Look for the right containers, the right placement, and the right system for how you actually live.",
  },
  fall: {
    intro: "Fall is the season the house turns inward - a wreath on the door, a throw over the arm of the chair, candles lit before the sun goes down. Our editors look for warmth in materials and light rather than in bright color: faux fur and plaid chenille, amber glass, acacia wood, woven water hyacinth and a table set for the people you love. Every piece here is meant to come back out year after year, not be replaced each October.",
    whatToLookFor: "Look for warmth in materials and light rather than in bright color: faux fur and plaid chenille, amber glass, acacia wood, woven water hyacinth and a table set for the people you love. Every piece here is meant to come back out year after year, not be replaced each October.",
  },
};

/* Slim room hero (owner direction, 2026-12-25). The hero panel carries the
   first two sentences of the room's intro; the block below the grid carries the
   full intro, and any What to Look For sentence that repeats an intro sentence
   is cut so the block reads once. Copy itself is untouched: the sentences are
   read from roomEditorial as written. */
function splitSentences(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    current += ch;
    const next = text[i + 1];
    if ((ch === "." || ch === "!" || ch === "?") && (next === undefined || next === " ")) {
      if (current.trim()) parts.push(current.trim());
      current = "";
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length > 0 ? parts : [text.trim()];
}

function contentWords(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(" ").filter(Boolean);
}

function repeatsEarlier(sentence: string, earlier: string[]): boolean {
  const words = [...new Set(contentWords(sentence))];
  if (words.length === 0) return true;
  for (const other of earlier) {
    const otherWords = new Set(contentWords(other));
    let shared = 0;
    for (const word of words) {
      if (otherWords.has(word)) shared += 1;
    }
    if (shared / words.length >= 0.75) return true;
  }
  return false;
}

export const Route = createFileRoute("/room/$room")({
  /* ?view=all shows the whole room as one grid (owner, 2026-12-25): every card
     once, in the room's own order, no section headings. Anything else, or no
     param, keeps the sectioned view. Canonical, title and meta ignore the
     param, so the one canonical URL for a room stays /room/<room>. */
  validateSearch: (search: Record<string, unknown>): { view?: "all" } =>
    search.view === "all" ? { view: "all" } : {},
  /* Permanent redirects off this route, from the same maps /collection/<slug>
     and serve.ts read, so the dev server and the published server agree instead
     of one redirecting and the other rendering an empty page.
     - A room merged into another (shop audit item 4: Laundry into Bathroom).
     - Holiday, which is the one room whose canonical page is /collection/holiday
       because that is the Christmas hub every entry point uses (item 5). */
  beforeLoad: ({ params }) => {
    const path = `/room/${params.room}`;
    const target = MERGED_COLLECTION_REDIRECTS[path] || ROOM_ROUTE_REDIRECTS[path];
    if (target) throw redirect({ href: target, statusCode: 301 });
  },
  loader: async ({ params }) => {
    // One source of truth decides whether a room page exists: the public room
    // list in src/lib/room-visibility.ts. Checked before any product query, so a
    // hidden room 404s with no cards even though its products are active in the
    // database (loungewear: 30 active clothing rows, owner approval pending).
    if (!isRoomPublic(params.room)) {
      throw notFound();
    }
    try {
      const products = await getProductsByRoom(params.room);
      if (!roomLabels[params.room] && products.length === 0) {
        throw notFound();
      }
      // The holiday room drops the products Amazon cannot currently sell. The
      // list comes from src/data/holiday-hidden-products.json, so the page
      // never hardcodes an id and the products return when stock does.
      const visible = params.room === "holiday" ? hideUnbuyableHolidayProducts(products) : products;
      return { products: visible, room: params.room, unavailable: false };
    } catch (err) {
      if (isNotFound(err)) throw err;
      console.error("Loader error:", err);
      // A database outage is NOT an empty room: flag it so the page says so.
      return { products: [] as Product[], room: params.room, unavailable: true };
    }
  },
    head: ({ loaderData }) => {
      const roomName =
        roomLabels[loaderData?.room] || loaderData?.room || "Room";
      const products = loaderData?.products || [];
      const seo = generateRoomMetadata(roomName, products.length, loaderData?.room);
      const roomPhoto = roomPhotos[loaderData?.room] || null;
      const roomPhotoWebpSrc = roomPhotoWebp[loaderData?.room ?? ""] || null;
      const links = [...seo.links];
      if (roomPhoto) {
        links.push({
          rel: "preload",
          as: "image",
          href: roomPhotoWebpSrc ?? roomPhoto,
          fetchpriority: "high",
        });
      }
      const meta = loaderData?.unavailable
        ? [...seo.meta, { name: "robots", content: "noindex, follow" }]
        : seo.meta;
      return {
        meta,
        links,
      };
    },
  component: RoomPage,
});

function RoomPage() {
  const { products, room, unavailable } = Route.useLoaderData();
  const { view } = Route.useSearch();
  const roomName =
    roomLabels[room] ||
    room.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const roomPhoto = roomPhotos[room] || null;
  const roomPhotoWebpSrc = roomPhotoWebp[room] || null;
  const editorial = roomEditorial[room] || null;
  const breadcrumbItems = [
    { label: "Home", href: "/" },
    { label: "Rooms", href: "/rooms" },
    { label: roomName },
  ];
  const collectionSchema = getCollectionPageSchema(
    { name: roomName, display_name: roomName },
    `${SITE_URL}/room/${room}`
  );
  const relatedRooms = getRelatedRooms(room);
  /* The onward path: this room's edit and its story, from the checked-in map
     above. A room with neither renders no block at all. */
  const onwardPath = ONWARD_PATHS[room] ?? null;
  const onwardEdits = onwardPath?.edits ?? [];
  const onwardStories = onwardPath?.stories ?? [];
  const onwardGuides = onwardPath?.guides ?? [];
  /* The room's storefront list card, from the room to list map in
     ~/lib/storefront-lists. Not seasonal: one flag per list, no switch-off date.
     A list is not a product, so it sits outside the room's AnalyticsList payload
     and carries no rating, review count or price. */
  const roomStorefrontList = getRoomStorefrontList(room);
  /* The room's second list card, from the same map module (owner, 2026-12-16).
     /room/office carries the Paper Planner and Binder Setup beside its desk
     pieces; the room keeps the list it already had. Same rules as above: no
     rating, no count, no price, no image, one link out. */
  const roomSecondList = getRoomSecondStorefrontList(room);
  /* Product JSON-LD, built from the cards this page actually renders: a card
     with no price on it is left unmarked (Pinterest brief, item 4). Nothing
     here changes a card, a price or a layout. */
  /* The room FAQ copy the /collection template used to carry. Item 5 makes
     /room/<slug> the one page per room, so the FAQ block and its FAQPage markup
     moved here with the cards. A room with no true answers of its own (nursery)
     renders no block and marks up no FAQPage. */
  const faqItems = getCollectionFAQs(room);
  const faqSchema = faqItems.length > 0 ? getFAQSchema(faqItems) : null;

  const productSchema = getProductGraphSchema(
    products.map((product) => ({
      name: product.name,
      displayTitle: product.display_title,
      cardHook: product.card_hook,
      editorNote: product.editor_note,
      room: product.room,
      imageUrl: product.image_url,
      price: product.price,
      availability: product.availability,
      productUrl: `${SITE_URL}/product/${canonicalProductSlug(product)}`,
    })),
  );

  /* Category sections (owner decision, 2026-12-25): the five big rooms break
     their flat grid into named, anchored sections with a jump bar, the same
     pattern /apparel uses. Buckets live in ~/lib/room-buckets, first match
     wins, and a catch-all bucket holds whatever no earlier bucket matched, so
     every card still renders exactly once. Every other room stays flat. */
  const bucketScheme = getRoomBucketScheme(room);
  /* Shop All view (owner, 2026-12-25): the sectioned rooms can show every card
     in one grid at /room/<room>?view=all. The flat rooms already show every
     card in one grid and carry no chip row, so the param does nothing there. */
  const shopAllView = view === "all" && Boolean(bucketScheme);
  const roomSections = bucketScheme
    ? (() => {
        const grouped = new Map<string, Product[]>();
        for (const product of products) {
          const id = roomBucketId(room, roomBucketTitle(product));
          if (!grouped.has(id)) grouped.set(id, []);
          grouped.get(id)!.push(product);
        }
        return [...bucketScheme.buckets, bucketScheme.fallback]
          .map((bucket) => ({ bucket, items: grouped.get(bucket.id) || [] }))
          .filter((section) => section.items.length > 0);
      })()
    : null;

  /* One header body for both hero states: only the band around the title
     changes when a room has no photo. The panel is a compact teaser now (owner
     direction, 2026-12-25): room name, count, and the first two sentences of
     the room's intro. The Back to Home link left the panel because the
     breadcrumb trail already sits right above the hero and the slim band has no
     room for it. */
  const introSentences = editorial ? splitSentences(editorial.intro) : [];
  const heroIntro = introSentences.slice(0, 2).join(" ");
  /* The block below the grid carries only what the hero did not already say:
     the intro from sentence 3 on, so no sentence prints twice. */
  const belowIntro = introSentences.slice(2).join(" ");
  const belowNote = editorial
    ? splitSentences(editorial.whatToLookFor)
        .filter((sentence) => !repeatsEarlier(sentence, introSentences))
        .join(" ")
    : "";

  /* Category chips, unchanged in size and padding (owner, 2026-12-25). The
     current chip (Shop All on ?view=all) swaps the beige ring for terracotta. */
  const chipClass =
    "rounded-full border border-beige/50 bg-white px-3 py-1 text-xs font-medium text-warm-gray transition-colors hover:border-terracotta hover:text-terracotta sm:px-4 sm:py-1.5 sm:text-sm";
  const currentChipClass =
    "rounded-full border border-terracotta bg-white px-3 py-1 text-xs font-medium text-terracotta sm:px-4 sm:py-1.5 sm:text-sm";

  const heroBody = (
    <>
      <h1 className="font-serif text-2xl font-bold leading-tight text-warm-dark sm:text-3xl lg:text-4xl">{roomName}</h1>
      {unavailable ? (
        <p className="mt-1.5 text-xs text-warm-gray sm:mt-2 sm:text-sm">
          Our product library is temporarily unavailable. Please try this page again in a moment.
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-warm-gray sm:mt-2 sm:text-sm">{products.length} {products.length === 1 ? "product" : "products"} curated for your {roomName.toLowerCase()}</p>
      )}
      {heroIntro && (
        <p className="mt-1.5 max-w-3xl text-xs leading-[1.5] text-warm-gray sm:mt-2 sm:text-[13px]">
          {heroIntro}
        </p>
      )}
    </>
  );

  return (
    <>
      {/* Pinterest ViewContent: one event per view of this room. */}
      <PinterestViewContent contentName={room} contentCategory="room" />
      <Header />
      <main>
        <Breadcrumbs items={breadcrumbItems} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(collectionSchema),
          }}
        />
        {faqSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(faqSchema),
            }}
          />
        )}
        {productSchema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(productSchema),
            }}
          />
        )}
        {/* Hero. With a room photo the picture runs full colour across the
            whole hero (owner, 2026-12-24: the old pale wash blanked out the
            left two-thirds). The text block sits on its own soft white scrim,
            sized to the words rather than the screen, so the dark type holds on
            bright and dark art alike and the photograph is left alone around
            it. With no photo the header is a compact text band, never a tall
            empty cream panel. */}
        {roomPhoto ? (
          /* Slim hero band (owner direction, 2026-12-25): the band has an
             explicit height so the photograph crops to it (object-cover
             object-center, the art file is untouched) instead of the panel
             setting the height, and the panel sits centred inside it. */
          <section className="relative flex h-[310px] items-center overflow-hidden sm:h-[250px]">
            <picture>
              {roomPhotoWebpSrc ? (
                <source srcSet={roomPhotoWebpSrc} type="image/webp" />
              ) : null}
              <img
                src={roomPhoto}
                alt={`${roomName} - Evergreen House`}
                width={roomPhotoSize[room]?.width ?? 1200}
                height={roomPhotoSize[room]?.height ?? 800}
                fetchpriority="high"
                loading="eager"
                decoding="sync"
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            </picture>
            <div className="relative mx-auto w-full max-w-[1600px] px-4 sm:px-6">
              {/* Narrowed frosted panel (owner, 2026-12-25): 60vw on a phone so
                  the room photograph reads beside it, 520px on desktop. */}
              <div className="w-[60vw] max-w-[15rem] rounded-2xl bg-white/65 p-2.5 shadow-sm ring-1 ring-white/40 backdrop-blur-sm sm:w-[520px] sm:max-w-none sm:bg-white/80 sm:p-5 sm:ring-white/50">
                {heroBody}
              </div>
            </div>
          </section>
        ) : (
          <section className="border-b border-beige/20 bg-cream/40">
            <div className="mx-auto max-w-[1600px] px-4 py-4 sm:px-6 sm:py-5">{heroBody}</div>
          </section>
        )}

        {/* Top padding trimmed so the category pills sit right under the slim
            hero band, with no gap band between them (owner, 2026-12-25). */}
        <section className="pt-3 pb-8 sm:pt-4 sm:pb-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            {unavailable ? (
              <ContentUnavailable message="Our product library could not be reached just now, so the products for this room are not loading. Nothing has been lost - please try this page again in a moment." />
            ) : products.length > 0 ? (
              <>
                {room === "holiday" ? (
                  /* Three owner-approved sets plus More Christmas Finds, one
                     AnalyticsList each, and one disclosure for the page. */
                  <HolidaySets
                    products={products}
                    listPrefix={`room-${room}`}
                    giftingList={SHOW_UNDER19_ON_HOLIDAY_ROOM ? UNDER19_LIST : null}
                  />
                ) : roomSections ? (
                  <>
                    {/* Jump bar to the category sections below (owner decision,
                        2026-12-25), the same pill row /apparel carries. Every
                        card stays visible in its section: no filters, no tabs.
                        Shop All leads the row (owner, 2026-12-25): a real URL,
                        /room/<room>?view=all, that shows the whole room as one
                        grid. The bottom margin on sm and up is trimmed and the
                        first section's top padding carries the gap instead, so
                        the rule sits about 24px above the first heading. */}
                    <nav
                      aria-label={`${roomName} categories`}
                      className="mb-4 flex flex-wrap gap-2 border-b border-beige/20 pb-6 sm:mb-0"
                    >
                      <a
                        href={`/room/${room}?view=all`}
                        aria-current={shopAllView ? "page" : undefined}
                        className={shopAllView ? currentChipClass : chipClass}
                      >
                        Shop All ({products.length})
                      </a>
                      {roomSections.map(({ bucket, items }) => (
                        <a
                          key={bucket.id}
                          href={shopAllView ? `/room/${room}#${bucket.id}` : `#${bucket.id}`}
                          className={chipClass}
                        >
                          {bucket.label} ({items.length})
                        </a>
                      ))}
                    </nav>
                    {shopAllView ? (
                      /* Shop All: every card once, in the room's own order
                         (pin rank, then quality score), one grid, no section
                         headings. One AnalyticsList for the whole view. */
                      <AnalyticsList
                        id={`room-${room}-all`}
                        name={`${roomLabels[room] || room} all products`}
                        items={products}
                      >
                        <div className="flex flex-wrap justify-center gap-4 pt-4 sm:pt-6">
                          {products.map((product) => (
                            <div
                              key={product.id}
                              className="w-full sm:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)] xl:w-[calc(25%_-_0.75rem)]"
                            >
                              <ProductCard product={product} />
                            </div>
                          ))}
                        </div>
                      </AnalyticsList>
                    ) : (
                    roomSections.map(({ bucket, items }, index) => (
                      <section
                        key={bucket.id}
                        id={bucket.id}
                        aria-labelledby={`${bucket.id}-heading`}
                        className={`scroll-mt-24 border-b border-beige/20 py-8 last:border-b-0 ${
                          index === 0 ? "pt-4 sm:pt-6" : ""
                        }`}
                      >
                        <h2
                          id={`${bucket.id}-heading`}
                          className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
                        >
                          {bucket.label}
                        </h2>
                        <p className="mt-2 max-w-3xl text-warm-gray">{bucket.intro}</p>
                        <p className="mt-2 text-sm text-taupe">
                          {items.length} {items.length === 1 ? "product" : "products"}
                        </p>
                        <div className="mt-6">
                          <AnalyticsList
                            id={`room-${room}-${bucket.id}`}
                            name={`${roomLabels[room] || room} ${bucket.label}`}
                            items={items}
                          >
                            {/* Same centred wrapping card row the flat grid
                                used, so a short last row still sits centred. */}
                            <div className="flex flex-wrap justify-center gap-4">
                              {items.map((product) => (
                                <div
                                  key={product.id}
                                  className="w-full sm:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)] xl:w-[calc(25%_-_0.75rem)]"
                                >
                                  <ProductCard product={product} />
                                </div>
                              ))}
                            </div>
                          </AnalyticsList>
                        </div>
                      </section>
                    ))
                    )}
                  </>
                ) : (
                  <AnalyticsList id={`room-${room}`} name={`${roomLabels[room] || room} products`} items={products}>
                    {/* Same four card widths as the old four-column grid, laid
                        out as a wrapping row centred on the page so a last row
                        with one or two cards sits centred instead of leaving a
                        blank band on the right (owner, 2026-12-24). A full row
                        is unchanged. */}
                    <div className="flex flex-wrap justify-center gap-4">
                      {products.map((product) => (
                        <div
                          key={product.id}
                          className="w-full sm:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)] xl:w-[calc(25%_-_0.75rem)]"
                        >
                          <ProductCard product={product} />
                        </div>
                      ))}
                    </div>
                  </AnalyticsList>
                )}
                {roomSecondList && (
                  <div className="mt-8">
                    <StorefrontListCard list={roomSecondList} level={2} />
                  </div>
                )}
                {roomStorefrontList && (
                  <div className="mt-8">
                    <StorefrontListCard list={roomStorefrontList} level={2} />
                  </div>
                )}
                {/* One disclosure for the whole page (Room Card Standard).
                    The stamp reads the price_checked_at of the cards actually on
                    this page, so a room whose cards were read in different months
                    names each one ("November and December 2026") instead of
                    printing a month half the page disagrees with. */}
                <div className="mt-8">
                  <AmazonDisclosure dates={products.map((product) => product.price_checked_at)} />
                </div>
              </>
            ) : (
              <div className="py-10 text-center">
                <p className="text-lg text-warm-gray">No products found for this room yet.</p>
                <a href="/search" className="mt-4 inline-block text-sm font-medium text-terracotta transition-colors hover:text-terracotta-dark">Browse all products →</a>
              </div>
            )}
          </div>
        </section>

        {/* What to Look For. Owner direction, 2026-12-25: the numbered list
            that used to sit between the hero and the grid is gone, and the
            longer version of the room's intro now lives here with the note. The
            note is read against the intro and any sentence that repeats it is
            cut (today the note is drawn from the intro's own tail), so the
            block reads once. */}
        {(belowIntro || belowNote) && (
          <section className="border-y border-beige/20 bg-cream-dark/60 py-8 sm:py-10">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                What to Look For
              </h2>
              {belowIntro && (
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-warm-gray">
                  {belowIntro}
                </p>
              )}
              {belowNote && (
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-warm-gray">
                  {belowNote}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Onward path, straight under the grid: the room's edit, its story and
            its gift guide. All come from the checked-in map, so a room with
            none of them renders no block and never a dead link. */}
        {(onwardEdits.length > 0 ||
          onwardStories.length > 0 ||
          onwardGuides.length > 0) && (
          <section
            aria-labelledby="onward-heading"
            className="border-t border-beige/20 bg-cream-dark/40 py-8 sm:py-10"
          >
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <h2
                id="onward-heading"
                className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
              >
                Where to go next
              </h2>
              <p className="mt-2 text-warm-gray">
                {roomName} in full, and the story behind it.
              </p>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {onwardEdits.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="group flex flex-col justify-between rounded-2xl border border-beige/20 bg-white p-6 shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-taupe">
                      Shop the edit
                    </p>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-burgundy-deep">
                      {link.label}
                    </h3>
                    <p className="mt-3 text-sm font-medium text-terracotta transition-colors group-hover:text-terracotta-dark">
                      Browse the collection{" "}
                      <span aria-hidden="true">{"\u2192"}</span>
                    </p>
                  </a>
                ))}
                {onwardStories.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="group flex flex-col justify-between rounded-2xl border border-beige/20 bg-white p-6 shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-taupe">
                      Read the story
                    </p>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-burgundy-deep">
                      {link.label}
                    </h3>
                    <p className="mt-3 text-sm font-medium text-terracotta transition-colors group-hover:text-terracotta-dark">
                      Read the post{" "}
                      <span aria-hidden="true">{"\u2192"}</span>
                    </p>
                  </a>
                ))}
                {onwardGuides.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="group flex flex-col justify-between rounded-2xl border border-beige/20 bg-white p-6 shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-taupe">
                      {link.eyebrow ?? "Shop the gift guide"}
                    </p>
                    <h3 className="mt-2 font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-burgundy-deep">
                      {link.label}
                    </h3>
                    <p className="mt-3 text-sm font-medium text-terracotta transition-colors group-hover:text-terracotta-dark">
                      Browse the guide{" "}
                      <span aria-hidden="true">{"\u2192"}</span>
                    </p>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FAQ. Moved here with the cards when /room/<slug> became the one
            canonical page per room (shop audit item 5). Only a room with true
            copy of its own gets a block, and the same items feed the FAQPage
            markup above. */}
        {faqItems.length > 0 && (
          <section aria-labelledby="faq-heading" className="border-t border-beige/20 bg-cream/30 py-8 sm:py-12">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <h2 id="faq-heading" className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                Frequently Asked Questions
              </h2>
              <p className="mt-2 text-warm-gray">
                Straight answers about {roomName}.
              </p>
              <dl className="mt-8 space-y-6">
                {faqItems.map((faq, i) => (
                  <div key={i} className="rounded-xl border border-beige/20 bg-white p-5 shadow-sm">
                    <dt className="font-serif text-base font-semibold text-warm-dark">
                      {faq.question}
                    </dt>
                    <dd className="mt-2 text-sm leading-relaxed text-warm-gray">
                      {faq.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* Browse More Rooms */}
        {relatedRooms.length > 0 && (
          <section aria-labelledby="more-rooms-heading" className="border-t border-beige/20 bg-cream/30 py-8 sm:py-12">
            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
              <h2
                id="more-rooms-heading"
                className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
              >
                Browse More Rooms
              </h2>
              <p className="mt-2 text-warm-gray">
                If you love {roomName.toLowerCase()} finds, you'll feel right at home in these spaces too.
              </p>
              {/* Each card carries its room's own photo, read off the one
                  canonical room list (owner, 2026-12-24), so the block is a set
                  of real room cards rather than an empty beige plate. A room
                  with no photo on that list falls back to the room photo map
                  above. */}
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {relatedRooms.map((related) => {
                  const photo = related.image ?? roomPhotos[related.slug] ?? null;
                  return (
                    <a
                      key={related.slug}
                      href={`/room/${related.slug}`}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-beige/25 bg-white shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                    >
                      {photo ? (
                        <img
                          src={photo}
                          alt={`${related.label} - Evergreen House`}
                          width={800}
                          height={500}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="aspect-[16/10] w-full bg-cream-dark" />
                      )}
                      <div className="flex flex-1 flex-col justify-center p-5">
                        <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-burgundy-deep">
                          {related.label}
                        </h3>
                        <p className="mt-1 text-sm text-taupe transition-colors group-hover:text-terracotta">
                          Explore {related.label.toLowerCase()} →
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
