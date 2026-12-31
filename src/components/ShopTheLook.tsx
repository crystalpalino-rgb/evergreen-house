import type { EditProduct } from "~/lib/edits";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";
import { SHOP_THE_LOOK, type HomepageSection } from "~/lib/homepage-sections";
import { AnalyticsList } from "./AnalyticsList";
import { EditProductCard } from "./EditProductCard";

/**
 * Homepage SHOP THE LOOK: one scene, one hallway.
 *
 * The section is a single full-bleed hallway photograph (the entryway edit hero
 * from /collections/entryway-edit) with six curated pieces below it, not a stack
 * of mini collection cards: every product in the list belongs in that one
 * scene, so the picture and the list are the same idea. Replaced The Holiday
 * Hosting Table on 2026-12-25 (owner call).
 *
 * Art: the entryway edit hero, 1600x533, webp first with a jpg fallback, for
 * both the phone source and the desktop source.
 *
 * Height: a fixed banner height, not the art's aspect ratio. The band is capped
 * at 420px on phones and 435px from sm up, with object-cover holding the crop.
 * The 3:1 art is cropped horizontally on a phone, so the object-position sits a
 * little right of center (55%) to keep the console and the candle in the frame.
 * Nothing distorts, and the section stays clearly under the hero.
 *
 * Type over the art: the hallway photograph is bright, so the midnight scrim and
 * white type of the holiday version would not carry. The headline sits left
 * aligned over a soft-white wash from the left, in charcoal with a burgundy
 * eyebrow, the same light treatment the site uses over bright art. On phones the
 * copy drops below the art instead of sitting on the crop, so the wash is
 * desktop only and the art stays clean. No text is baked into the image.
 *
 * All copy comes from the curation file via src/lib/homepage-sections.ts.
 */
export function ShopTheLook({
  products,
  section = SHOP_THE_LOOK,
}: {
  products: EditProduct[];
  section?: HomepageSection;
}) {
  const { eyebrow, title, subcopy, link } = section;
  /* GA4 payload for view_item_list: the id plus the display title the card shows. */
  const analyticsItems = products.map((p) => ({ id: p.id, name: p.title }));

  return (
    <section className="bg-soft-white">
      <div className="relative isolate">
        <div className="relative h-[180px] w-full sm:h-[200px]">
          <picture>
            <source
              media="(max-width: 639px)"
              srcSet="/images/edit-entryway-edit-hero-hallway.webp"
              type="image/webp"
            />
            <source
              media="(max-width: 639px)"
              srcSet="/images/edit-entryway-edit-hero-hallway.jpg"
              type="image/jpeg"
            />
            <source srcSet="/images/edit-entryway-edit-hero-hallway.webp" type="image/webp" />
            <img
              src="/images/edit-entryway-edit-hero-hallway.jpg"
              alt="A hallway bench with cream and olive pillows under coats on wall hooks, beside a pale console table holding a lit candle and a stoneware jug of greenery, with a dark front door to the right."
              width={1600}
              height={533}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[55%_50%]"
              data-pin-description="The Entryway, Reset: a pale console with a lit candle and a jug of greenery, coats on wall hooks, a bench with cream and olive pillows, and a dark front door. Shop the look at Evergreen House."
            />
          </picture>
          {/* Wash: the hallway photograph is bright, so the left band takes a
              soft-white gradient instead of the old midnight scrim and the type
              turns charcoal. Phones keep the art clean: the copy sits below it
              there. */}
          <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-soft-white/90 via-soft-white/55 to-soft-white/10 sm:block" />
        </div>
        {/* Copy: in the quiet left band over the art from sm up, below the art on
            phones. */}
        <div className="mx-auto flex max-w-[1600px] flex-col justify-center px-4 py-6 sm:absolute sm:inset-0 sm:px-6 sm:py-6 lg:px-8">
          <div className="max-w-[34rem]">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-burgundy">
              {eyebrow}
            </p>
            <h2 className="mt-2 max-w-[26rem] font-serif text-2xl font-semibold leading-[1.1] text-midnight sm:mt-2 sm:text-3xl">
              {title}
            </h2>
            <p className="mt-3 max-w-[32rem] text-sm leading-relaxed text-midnight/80 sm:text-base">
              {subcopy}
            </p>
          </div>
        </div>
      </div>

      {/* The six pieces in that hallway, in curated order. */}
      <div className="bg-soft-white py-4 sm:py-6">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex items-baseline gap-3">
              <h3 className="font-serif text-xl text-warm-dark sm:text-2xl">
                In this look
              </h3>
              <p className="text-xs uppercase tracking-[0.14em] text-taupe">
                {products.length} pieces
              </p>
            </div>
            {link && (
              <a
                href={link.href}
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-burgundy transition-colors hover:text-burgundy-deep"
              >
                {link.label}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
            )}
          </div>
          <AnalyticsList
            id={section.key}
            name={title}
            context={section.key}
            items={analyticsItems}
          >
            {/* The room grid (owner sizing audit, 2026-12-30): the same card
                size and column count as /room/office, in the same 1600px
                column. */}
            <div className={`mt-5 sm:mt-6 ${ROOM_GRID}`}>
              {products.map((product) => (
                <div key={product.id} className={ROOM_GRID_CELL}>
                  <EditProductCard product={product} />
                </div>
              ))}
            </div>
          </AnalyticsList>
        </div>
      </div>
    </section>
  );
}
