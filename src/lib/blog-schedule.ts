import { siteDate } from "~/lib/homepage-season";

/**
 * Posts that exist at their own URL before they join the Journal index.
 *
 * A staged post is a real page from the day it ships, and it enters the blog
 * index by itself on its publication date, with no deploy and no manual step.
 * The gate is the same one the homepage season rows use: the day is the SITE's
 * day in US Eastern (`siteDate`), not the visitor's, so the post appears for
 * everyone on the owner's morning rather than at midnight wherever the reader
 * happens to be.
 *
 * The date is resolved inside the blog index loader, which runs on the server
 * for the request, so the first paint already has the right list. Nothing here
 * is evaluated at module load: a long-lived server instance cannot serve a list
 * decided on the day it booted.
 *
 * A post leaves this file once it is live, and its card moves to JOURNAL_POSTS in
 * src/lib/journal-posts.ts like every other post.
 */
export interface ScheduledPost {
  /** The day it joins the index, YYYY-MM-DD, in the site's timezone. */
  publishDate: string;
  title: string;
  description: string;
  href: string;
  /** The card's date, in words, matching the post's own byline. */
  dateLabel: string;
  /** The post's own hero, the same file its og:image points at. */
  image?: string;
  /** Room, edit or season, for the related row at the foot of a post. */
  topics?: string[];
}

export const SCHEDULED_POSTS: ScheduledPost[] = [
  {
    publishDate: "2026-12-23",
    title: "The January Reset: A Room-by-Room Checklist for a Calmer Home",
    description:
      "January is my reset month, and not in the glossy, new year new me way. The reset I actually do, one room at a time, in small pieces, with permission to stop before it is perfect.",
    href: "/blog/the-january-reset-room-by-room-checklist",
    dateLabel: "December 23, 2026",
    image: "/images/hero-reset-january-desktop.jpg",
    topics: ["january-reset", "organization"],
  },
  {
    publishDate: "2026-12-30",
    title: "The Bedroom Reset: A Calmer Room Before the New Year",
    description:
      "A bedroom reset before the new year: ten pieces read live on December 26, 2026, $430.60 together, from $9.99 to $116.99, all rated 4.4 or better.",
    href: "/blog/bedroom-reset",
    dateLabel: "December 30, 2026",
    image: "/images/bedroom-hero-2026-12.jpg",
    topics: ["bedroom"],
  },
  {
    publishDate: "2027-01-01",
    title: "Reset the Entryway in 30 Minutes: Hooks, Trays, and a Place for Everything",
    description:
      "A 30 minute entryway reset for the new year: ten pieces read live on December 26, 2026, $506.90 together, from $9.99 to $155.00, all rated 4.4 or better.",
    href: "/blog/entryway-reset",
    dateLabel: "January 1, 2027",
    image: "/images/edit-entryway-edit-hero-hallway.jpg",
    topics: ["entryway"],
  },
  {
    publishDate: "2027-01-04",
    title: "Home Office Organization Ideas: A Desk That Starts the Week Calm",
    description:
      "Home office organization ideas for the first Monday of 2027: ten pieces for the desk, $188.87 together, every price read live December 2026.",
    href: "/blog/home-office-organization-ideas",
    dateLabel: "January 4, 2027",
    image: "/images/home-office.jpg",
    topics: ["office", "organization"],
  },
  {
    publishDate: "2026-12-29",
    title: "The Dining Room We Actually Eat In",
    description:
      "Our dining room had become a very expensive storage unit with a table in it. What brought it back was light that flatters the evening, chairs that survive real kids, and a table that can be cleared in two minutes.",
    href: "/blog/the-dining-room-we-actually-eat-in",
    dateLabel: "December 29, 2026",
    image: "/images/dining-room.jpg",
    topics: ["dining-room"],
  },
  {
    publishDate: "2026-12-28",
    title: "Bill Calendar and Monthly Budget Planner: Paycheck First",
    description:
      "A bill calendar that starts on payday, not the 1st. My three-step system for a monthly budget planner that fits real pay cycles.",
    href: "/blog/the-bill-calendar-budgeting-paycheck-first",
    dateLabel: "December 28, 2026",
    image: "/images/bill-calendar-hero.jpg",
    topics: ["budget"],
  },
  {
    publishDate: "2027-01-02",
    title: "A January Reset for the House and the Budget",
    description:
      "Every January I used to make two lists, one for the house and one for the money, like the two problems had never met. This year I noticed they are the same list, and both of them calm down with the same handful of boring, repeatable moves.",
    href: "/blog/a-january-reset-for-the-house-and-the-budget",
    dateLabel: "January 2, 2027",
    image: "/images/kitchen-hero-2026-12.jpg",
    topics: ["january-reset", "budget", "organization"],
  },
  {
    publishDate: "2027-01-13",
    title: "The Pantry Reset: One Shelf at a Time",
    description:
      "My pantry has a shelf I call the apology shelf. It is where good intentions go to expire: the specialty flour from the one month I was going to bake, three open bags of the same pasta, a sauce I bought two of because the first one was hiding behind the cereal.",
    href: "/blog/pantry-reset",
    dateLabel: "January 13, 2027",
    image: "/images/kitchen-hero-2026-12.jpg",
    topics: ["pantry", "organization"],
  },
];

/**
 * The staged posts that have reached their day, newest first. Empty until the
 * first one lands, which is what keeps a staged post out of the index.
 */
export function scheduledPostsLiveOn(now: Date = new Date()): ScheduledPost[] {
  const today = siteDate(now);
  return SCHEDULED_POSTS.filter((post) => post.publishDate <= today).sort(
    (a, b) => (a.publishDate < b.publishDate ? 1 : -1),
  );
}
