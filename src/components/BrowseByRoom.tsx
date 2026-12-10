import { CANONICAL_ROOMS } from "~/lib/rooms-list";

/* Explore by Room reads the one canonical room list in ~/lib/rooms-list, the
   same list behind the BY ROOM dropdown, /rooms, /collections and the footer
   (owner rulings 2026-12-09). Kids Room Makeovers, Teen Rooms and Apparel used
   to be missing from this block, which is how the four lists came to disagree
   about how many rooms there are. */
const rooms = CANONICAL_ROOMS;

export function BrowseByRoom() {
  return (
    <section className="bg-cream-dark py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
          Explore by Room
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-4">
          {rooms.map((room) => (
            <a
              key={room.href}
              href={room.href}
              className="group overflow-hidden rounded-xl shadow-sm ring-1 ring-beige/10 transition-shadow hover:shadow-md"
            >
              <div
                className="relative flex h-32 flex-col justify-end p-4 sm:h-40"
                style={
                  room.image
                    ? {
                        backgroundImage: `url(${room.image})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : { background: room.gradient }
                }
              >
                {/* Overlay for every tile, photo or plate, so the white text
                    stays readable on both. */}
                <div className="absolute inset-0 bg-black/40" />
                <h3 className="relative z-10 font-serif text-base font-semibold text-white drop-shadow-sm transition-colors group-hover:text-cream sm:text-lg">
                  {room.label}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
