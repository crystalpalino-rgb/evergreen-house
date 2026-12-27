/**
 * The pieces the Laundry Room companion post walks, in the post's order.
 *
 * One list for the two places that state a number for this post: the post
 * itself (src/routes/blog/laundry-room-ideas.tsx), which renders these eleven
 * cards in one grid, and the Journal index card (src/lib/journal-posts.ts),
 * whose count, total and read dates are read off the same eleven. Owner punch
 * list 2026-12-26: the post lists eleven pieces, so the title, the checks
 * paragraph, the card and the grid all read eleven. /laundry-room keeps its
 * own 35 through the full manifest and does not read this file.
 */
export type LaundryPostSection = {
  heading: string;
  intro?: string;
  asins: string[];
};

export const LAUNDRY_POST_SECTIONS: LaundryPostSection[] = [
  {
    heading: "Where a full basket actually goes",
    asins: ["B0F1FZYZL1", "B07NPW5RF5"],
  },
  {
    heading: "The strip beside the dryer, and the wall above the machines",
    intro:
      "These two are the ones that use space you already have and are not using. A laundry room is usually short on floor and long on vertical space, and almost nobody puts anything up there.",
    asins: ["B09P39MY9Y", "B0C7PVQ2N2"],
  },
  {
    heading: "A surface to fold on",
    asins: ["B0D69RJL9P"],
  },
  {
    heading: "The iron, and the things that never get ironed",
    asins: ["B06Y3WVSFB", "B01MEFCY88"],
  },
  {
    heading: "Hand wash, delicates, the dryer load, and the missing sock",
    asins: ["B00383O2UU", "B07CS733HB", "B0DXT26K3L", "B0188PM1VY"],
  },
];

/** The eleven ASINs, in the post's order. */
export const LAUNDRY_POST_ASINS: string[] = LAUNDRY_POST_SECTIONS.flatMap(
  (section) => section.asins,
);
