import { CANONICAL_ROOMS } from "~/lib/rooms-list";

/* Explore by Room reads the one canonical room list in ~/lib/rooms-list, the
   same list behind the BY ROOM dropdown, /rooms, /collections and the footer
   (owner rulings 2026-12-09). Kids Room Makeovers, Teen Rooms and Apparel used
   to be missing from this block, which is how the four lists came to disagree
   about how many rooms there are. */
const rooms = CANONICAL_ROOMS;

/* Real pixel size of each tile photo, declared on the img so the browser can
   lay it out before the file arrives. Every file is unchanged; these are its
   own dimensions. */
const ROOM_IMAGE_SIZE: Record<string, { width: number; height: number }> = {
  "/images/room-card-living-room-2026-12-25.jpg": { width: 800, height: 550 },
  "/images/room-card-bedroom-2026-12-25.jpg": { width: 800, height: 969 },
  "/images/room-card-kids-room-makeovers-2026-12-25.jpg": { width: 1536, height: 512 },
  "/images/room-card-teen-rooms-2026-12-25.jpg": { width: 1500, height: 500 },
  "/images/kitchen.jpg": { width: 800, height: 534 },
  "/images/room-card-bathroom-2026-12-25.jpg": { width: 800, height: 533 },
  "/images/laundry-room-hero-2026-12.jpg": { width: 1672, height: 941 },
  "/images/room-card-dining-room-2026-12-25.jpg": { width: 800, height: 586 },
  "/images/home-office.jpg": { width: 1254, height: 836 },
  "/images/edit-entryway-edit-hero-hallway.jpg": { width: 1600, height: 533 },
  "/images/patio.jpg": { width: 800, height: 533 },
};

export function BrowseByRoom() {
  return (
    <section className="bg-cream-dark py-4 sm:py-6">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
          Explore by Room
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {rooms.map((room) => {
            const size = room.image ? ROOM_IMAGE_SIZE[room.image] : undefined;
            return (
              <a
                key={room.href}
                href={room.href}
                className="group overflow-hidden rounded-xl shadow-sm ring-1 ring-beige/10 transition-shadow hover:shadow-md"
              >
                <div
                  className="relative flex h-32 flex-col justify-end p-4 sm:h-40"
                  style={room.image ? undefined : { background: room.gradient }}
                >
                  {/* Tile photo as a real <img loading="lazy"> rather than a CSS
                      background-image: a background is fetched at full priority
                      with the first paint even 4000px down the page, which put
                      eleven photos (~1.4MB, nothing to do with the hero) in
                      front of the hero on a slow connection. Same file, same
                      cover crop, same overlay and label on top. */}
                  {room.image && (
                    <img
                      src={room.image}
                      alt=""
                      width={size?.width}
                      height={size?.height}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  {/* Bottom-weighted scrim, not a flat 40% black over the whole
                      photo: the upper part of the tile stays clear and only the
                      label band is darkened. White label contrast measured on the
                      eleven tiles, 2026-12-25: 4.60:1 (Bathroom) to 9.02:1. */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/62 via-black/10 via-45% to-transparent" />
                  <h3 className="relative z-10 font-serif text-base font-semibold text-white drop-shadow-sm transition-colors group-hover:text-cream sm:text-lg">
                    {room.label}
                  </h3>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
