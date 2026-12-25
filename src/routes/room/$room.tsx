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

const roomEditorial: Record<string, { intro: string; whatToLookFor: string[] }> = {
  "living-room": {
    intro: "The living room is where mornings begin and evenings settle - a space that should feel as comfortable as it looks. Our editors look for pieces with presence and purpose: seating that invites you to stay, lighting that warms rather than glares, and textures that reward a second glance. These are the finds that make a room feel collected over time, not decorated in a weekend.",
    whatToLookFor: [
      "Natural materials that grow more beautiful with age - linen, wood, stone, ceramic",
      "Lighting with warmth and dimension rather than a single overhead source",
      "Pieces that earn their footprint with both beauty and function",
      "A mix of heights and textures that keeps the eye moving across the room",
    ],
  },
  bedroom: {
    intro: "A bedroom should feel like a retreat from the rest of the world - quiet, personal, and restorative. The best bedrooms aren't decorated so much as they are layered: soft bedding you sink into, lighting that dims to a glow, and only the pieces that truly serve your rest. Everything here is chosen to help the room exhale.",
    whatToLookFor: [
      "Bedding in natural fibers that breathe and soften with every wash",
      "Bedside surfaces kept intentional - a beautiful catchall, a warm lamp, nothing more",
      "Soft, diffused lighting that signals calm rather than alertness",
      "Storage that conceals clutter so the room can breathe",
    ],
  },
  kitchen: {
    intro: "A kitchen works best when everything in it earns its place - tools you reach for daily, surfaces that welcome gathering, and the quiet beauty of things made well. Our editors gravitate toward pieces that bridge the practical and the beautiful: stoneware that moves from oven to table, glassware that feels substantial in hand, and the small details that make routine feel like ritual.",
    whatToLookFor: [
      "Materials that improve with use - wood, stoneware, cast iron, unlacquered brass",
      "Tools that do one thing exceptionally well rather than ten things poorly",
      "Serveware that transitions gracefully from weekday breakfast to weekend gathering",
      "Pieces beautiful enough to leave on the counter - function and display in one",
    ],
  },
  bathroom: {
    intro: "A bathroom can be more than functional - it can be the quiet reset in your day. The right pieces turn a utilitarian space into somewhere you linger: natural stone trays that hold daily essentials with intention, soft textiles underfoot, and storage that feels considered rather than clinical. Even the smallest bathroom deserves a touch of spa-like calm.",
    whatToLookFor: [
      "Natural stone, ceramic, and glass over plastic whenever possible",
      "Textiles in absorbent, natural fibers - thick cotton, linen, Turkish cotton",
      "Storage that keeps counters clear without feeling sterile",
      "Apothecary-inspired containers that elevate everyday essentials",
    ],
  },
  office: {
    intro: "A workspace at home should help you focus without feeling corporate. The best home offices balance clarity with warmth - surfaces that stay clear, accessories that bring quiet pleasure, and seating that supports long hours without sacrificing beauty. It's a room for deep work, not just a desk in a corner.",
    whatToLookFor: [
      "Desk accessories in materials you want to touch - leather, brass, linen",
      "Organization tools that are beautiful enough to leave out",
      "A chair that combines support with a timeless silhouette",
      "Lighting positioned for task work, not overhead glare",
    ],
  },
  patio: {
    intro: "An outdoor space extends the rhythm of home beyond four walls - a place for slow mornings with coffee and long evenings with conversation. Our editors look for pieces built to weather gracefully: materials that develop character in the elements, seating deep enough to linger in, and the small details that make the outdoors feel as considered as any interior room.",
    whatToLookFor: [
      "Weather-resistant materials that patina rather than degrade - teak, powder-coated metal, all-weather wicker",
      "Seating proportioned for comfort, not just efficiency",
      "Pieces that create distinct zones for dining, lounging, and gathering",
      "Outdoor-worthy textiles that add softness without constant worry",
    ],
  },
  entryway: {
    intro: "An entryway sets the tone before a single word is spoken. It's the first breath of home - a place to pause, shed the outside, and be welcomed. The best entryways are edited and intentional: a place for keys and mail that doesn't feel cluttered, a surface that holds what matters, and a sense of arrival that feels calm rather than chaotic.",
    whatToLookFor: [
      "A defined drop zone that corrals daily essentials without visual noise",
      "A mirror or reflective surface to bounce light and expand the space",
      "Natural materials that feel grounded - wood, stone, woven fibers",
      "Seating if the footprint allows, even a small bench or stool",
    ],
  },
  "dining-room": {
    intro: "A dining room is where the day's stories get told - across a weeknight dinner, a Sunday spread, or a quiet cup of coffee with one other person. The table itself matters, but so does everything around it: the weight of the glassware, the warmth of the lighting, the serveware that feels like part of the occasion. Each piece should feel like it belongs at the table, not just on a shelf.",
    whatToLookFor: [
      "A table that anchors the room with presence and proportion",
      "Lighting hung low and warm - a fixture that defines the space",
      "Serveware and glassware with weight and clarity, not delicacy",
      "Textiles that add softness - linen napkins, a runner, upholstered seating",
    ],
  },
  laundry: {
    intro: "A laundry room might be the most honest room in the house - it works hard and asks for little. But when it's thoughtfully put together, it becomes less of a chore and more of a rhythm. Simple, sturdy pieces that organize without overcomplicating: bins that sort, surfaces that fold, storage that makes the work feel lighter.",
    whatToLookFor: [
      "Sturdy, well-proportioned baskets and bins in natural materials",
      "Clear, accessible storage that makes sorting intuitive",
      "A folding surface at a comfortable height",
      "Small touches that make the space feel considered - a hook, a shelf, good lighting",
    ],
  },
  pantry: {
    intro: "A well-organized pantry is a quiet luxury - the kind that pays dividends every time you reach for an ingredient and find it exactly where it should be. Our editors believe pantry organization isn't about perfection; it's about clarity. The right containers, the right placement, the right system for how you actually live.",
    whatToLookFor: [
      "Clear, stackable containers that let you see what you have at a glance",
      "Natural woven baskets for items that don't need visibility",
      "Labels that are functional but never fussy - chalk, bamboo tags, handwritten",
      "Adjustable shelving or drawer systems that adapt as your needs change",
    ],
  },
  fall: {
    intro: "Fall is the season the house turns inward - a wreath on the door, a throw over the arm of the chair, candles lit before the sun goes down. Our editors look for warmth in materials and light rather than in bright color: faux fur and plaid chenille, amber glass, acacia wood, woven water hyacinth and a table set for the people you love. Every piece here is meant to come back out year after year, not be replaced each October.",
    whatToLookFor: [
      "A wreath full enough to read from the sidewalk, in magnolia, olive or oak leaves",
      "Textiles that layer - a plaid chenille or wool tartan throw, faux fur for a chair, pillow covers in rust or beige",
      "Candlelight in amber glass or gold-toned hurricane holders, grouped at three heights on the mantel or the table",
      "Tabletop pieces in warm, honest materials - acacia wood, stoneware, linen napkins and woven placemats",
      "Faux and dried stems, pumpkins and garlands that pack away flat and come back out next year",
    ],
  },
};

export const Route = createFileRoute("/room/$room")({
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

  /* One header body for both hero states: only the band around the title
     changes when a room has no photo. */
  const heroBody = (
    <>
      <a href="/" className="inline-flex items-center gap-1.5 text-sm text-taupe transition-colors hover:text-terracotta mb-6">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
        Back to Home
      </a>
      <h1 className="font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-5xl lg:text-6xl">{roomName}</h1>
      {unavailable ? (
        <p className="mt-4 text-lg text-warm-gray">
          Our product library is temporarily unavailable. Please try this page again in a moment.
        </p>
      ) : (
        <p className="mt-4 text-lg text-warm-gray">{products.length} {products.length === 1 ? "product" : "products"} curated for your {roomName.toLowerCase()}</p>
      )}
      {editorial && (
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-warm-gray">
          {editorial.intro}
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
          <section className="relative overflow-hidden">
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
            <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
              {/* On a phone the panel is narrowed and lightened so the room
                  photograph reads beside it (owner, 2026-12-25). Desktop keeps
                  the wider, heavier panel. */}
              <div className="max-w-[18rem] rounded-2xl bg-white/65 p-5 shadow-sm ring-1 ring-white/40 backdrop-blur-sm sm:max-w-2xl sm:bg-white/80 sm:p-8 sm:ring-white/50">
                {heroBody}
              </div>
            </div>
          </section>
        ) : (
          <section className="border-b border-beige/20 bg-cream/40">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{heroBody}</div>
          </section>
        )}

        {/* What to Look For */}
        {editorial && editorial.whatToLookFor.length > 0 && (
          <section className="border-y border-beige/20 bg-cream-dark/60 py-8 sm:py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                What to Look For
              </h2>
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {editorial.whatToLookFor.map((tip, i) => (
                  <li key={i} className="flex items-start gap-3 text-warm-gray">
                    <span className="mt-1.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-beige/30 text-xs font-semibold text-taupe">
                      {i + 1}
                    </span>
                    <span className="text-base leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
