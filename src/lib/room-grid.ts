/**
 * The room-page product grid (owner, 2026-12-26: every product grid matches
 * the room page card size and column count).
 *
 * One recipe for every product grid on the site, so a card is the same size
 * and the same column count wherever a shopper meets it: the room pages use
 * these two classes, and so does every Journal and list template grid. A final
 * partial row left-aligns, so a lone last card sits at the left edge at card
 * size (owner, 2026-12-27, superseding call 201).
 *
 * One across on phones, two from 640px, three from 1024px, four from 1280px.
 * A grid renders at the room card size only inside the room page's 1600px
 * column (`mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8`).
 */
export const ROOM_GRID = "flex flex-wrap justify-start gap-4";
export const ROOM_GRID_CELL =
  "w-full sm:w-[calc(50%_-_0.5rem)] lg:w-[calc(33.333%_-_0.667rem)] xl:w-[calc(25%_-_0.75rem)]";
