import { createFileRoute } from "@tanstack/react-router";
import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { generateStaticMetadata } from "~/lib/seo";
import { isRoomListed } from "~/lib/room-visibility";
import { CANONICAL_ROOMS } from "~/lib/rooms-list";

/* The room tiles come from the one canonical room list in ~/lib/rooms-list
   (owner rulings 2026-12-09). January Reset and Holiday came off this index in
   the same pass: neither is a room. January Reset keeps its home in the SHOP THE
   EDITS dropdown at /seasonal and Holiday is the top level link, so both URLs
   are unchanged and both pages stay live. */
const roomCards = CANONICAL_ROOMS;

/* Organization and Pantry hold current stock (10 and 13 product cards read
   live on 2026-12-26) and are linked from this page only (owner call, audit D3,
   2026-12-26). They stay out of CANONICAL_ROOMS so the menus, the homepage
   Explore by Room grid and the footer keep their eleven tiles. */
const extraRoomCards = [
  {
    label: "Organization",
    href: "/room/organization",
    description:
      "Baskets, bins and labels that give every drawer, shelf and closet a place",
    image: "/images/organization.jpg",
  },
  {
    label: "Pantry",
    href: "/room/pantry",
    description:
      "The right containers, the right placement, the right system for how you actually live",
    image: "/images/kitchen.jpg",
  },
];

export const Route = createFileRoute("/rooms")({
  head: () => {
    const seo = generateStaticMetadata(
      "Shop by Room",
      "Browse curated home collections for every space in your home - living room, bedroom, kitchen, bathroom, and more.",
      "/rooms"
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: RoomsPage,
});

function RoomsPage() {
  // Only rooms the owner has approved and listed are shown. The filter reads the
  // single room list in src/lib/room-visibility.ts, so a hidden or unlisted room
  // (spring, summer: live pages, listed nowhere) can never be surfaced here even
  // if a card is added to the canonical list.
  // A room with no /room/<slug> page of its own (Kids Room Makeovers, Teen
  // Rooms, Apparel) is a real page in its own right, so it is never filtered.
  const publicRoomCards = roomCards.filter(
    (room) => room.slug === undefined || isRoomListed(room.slug)
  );
  return (
    <>
      <Header />
      <main>
        {/* Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Rooms" },
          ]}
        />

        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "url(/images/living-room.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="absolute inset-0 bg-white/50" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-taupe transition-colors hover:text-terracotta mb-6"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Back to Home
            </a>
            <h1 className="font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-5xl lg:text-[42px]">
              Shop by Room
            </h1>
            <p className="mt-4 text-lg text-warm-gray">
              Curated collections for every space in your home
            </p>
          </div>
        </section>

        {/* Room cards grid */}
        <section className="py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="lone-sm2 lone-lg3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...publicRoomCards, ...extraRoomCards].map((room) => (
                <a
                  key={room.href}
                  href={room.href}
                  className="group relative overflow-hidden rounded-2xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div
                    className="absolute inset-0"
                    style={
                      room.image
                        ? {
                            backgroundImage: `url(${room.image})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : { background: room.gradient }
                    }
                  />
                  {/* Same bottom-weighted scrim as the homepage Explore by Room
                      tiles, so the two pages do not disagree (owner, 2026-12-25). */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/62 via-black/10 via-45% to-transparent" />
                  <div className="relative flex h-52 flex-col justify-end p-6 sm:h-56">
                    <h3 className="font-serif text-xl font-semibold leading-snug text-white drop-shadow-sm">
                      {room.label}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/80 drop-shadow-sm">
                      {room.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
