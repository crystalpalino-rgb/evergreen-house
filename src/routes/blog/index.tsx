import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { generateStaticMetadata } from "~/lib/seo";
import { SITE_URL } from "~/lib/schema";
import { getBlogPosts, deleteBlogPost, type BlogPost } from "~/lib/blog";
import { scheduledPostsLiveOn } from "~/lib/blog-schedule";
import { getAdminSession } from "~/lib/admin-fns";

export const Route = createFileRoute("/blog/")({
  head: () => {
    const seo = generateStaticMetadata(
      "Blog",
      "Curated home inspiration, styling guides, and editor finds from Evergreen House.",
      "/blog",
    );
    return { meta: seo.meta, links: seo.links };
  },
  loader: async () => {
    // The delete control is admin only. It is shown when a real admin session
    // exists, never from a query string.
    const session = await getAdminSession();
    // A staged post joins the index on its own day. Resolved here, on the
    // server, for the request, so the first paint already has the right list.
    const scheduled: EditorPickCard[] = scheduledPostsLiveOn().map((post) => ({
      title: post.title,
      description: post.description,
      href: post.href,
      date: post.dateLabel,
    }));
    try {
      const posts = await getBlogPosts();
      return {
        posts,
        isAdmin: session.authenticated,
        editorPicks: [...scheduled, ...EDITOR_PICKS],
      };
    } catch (err) {
      console.error("Blog loader error:", err);
      return {
        posts: [] as BlogPost[],
        isAdmin: session.authenticated,
        editorPicks: [...scheduled, ...EDITOR_PICKS],
      };
    }
  },
  component: BlogIndex,
});

function excerpt(content: string | null, maxLen = 150): string {
  if (!content) return "";
  const plain = content
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\n/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLen) return plain;
  return plain.slice(0, maxLen).replace(/\s+\S*$/, "") + "\u2026";
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Hand-authored editorial posts. These pages are static route files under
 * src/routes/blog/, not rows in the blog database, so they are listed here
 * explicitly to keep them reachable from the Journal index.
 */
export interface EditorPickCard {
  title: string;
  description: string;
  href: string;
  date: string;
  /** The live edit's own hero, used as the card image where there is one. */
  image?: string;
}

const EDITOR_PICKS: EditorPickCard[] = [
  {
    title: "Entryway Ideas: Ten Pieces That Turn a Drop Zone Into a System",
    description:
      "Ten pieces from my own entryway list, read on their live listings on November 30, 2026. The test was not whether the entry photographs well. It was whether the shoes are still off the floor in February.",
    href: "/blog/entryway-ideas",
    date: "December 1, 2026",
    image: "/images/edit-entryway-edit-hero-hallway.jpg",
  },
  {
    title: "Kitchen Organization Ideas: Eleven Pieces That Give Every Cabinet a System",
    description:
      "Eleven pieces from my own kitchen organization list, read on their live listings on November 30, 2026. Not one of them is decorative, and that is exactly why the kitchen still works in February.",
    href: "/blog/kitchen-organization-ideas",
    date: "December 1, 2026",
    image: "/images/edit-kitchen-organization-hero-bamboo-drawer.jpg",
  },
  {
    title: "Cozy Bedroom Ideas: Ten Pieces for a Bed You Want to Fall Into",
    description:
      "Ten pieces from my own cozy bedroom edit, read on their live listings in November 2026. The test was not whether the bed photographs well. It was whether it still feels like the calmest room in the house on a Wednesday night in February.",
    href: "/blog/cozy-bedroom-ideas",
    date: "December 1, 2026",
    image: "/images/edit-cozy-bedroom-hero-linen-morning.jpg",
  },
  {
    title: "Valentine Decor: Eight Pieces for a Blush and Cream Mantel",
    description:
      "Eight pieces from my own Valentine list, read on their live listings on November 23, 2026. One warm mantel, two heights of candlelight, and the hearts kept to the details where they belong.",
    href: "/blog/valentine-decor-ideas",
    date: "November 29, 2026",
  },
  {
    title: "Self-Care Gifts for Her: Eight Pieces for an Evening Bath",
    description:
      "Eight self-care gifts from my own list, read on their live listings on November 23, 2026. The test was not whether they look like a present. It was whether they are still in use in April.",
    href: "/blog/self-care-gifts-for-her",
    date: "November 29, 2026",
  },
  {
    title: "Galentine's Day Gifts: Nine Pieces for a Table of Friends",
    description:
      "Nine gifts from my own Galentine's list, read on their live listings on November 23, 2026. A gift that needs no explaining, costs less than dinner, and is still in a bag in March.",
    href: "/blog/galentines-day-gifts",
    date: "November 29, 2026",
  },
  {
    title: "Closet Organization Ideas: Eight Finds That Keep a Closet Tidy",
    description:
      "Eight pieces from my own closet list, read on their live listings on November 23, 2026. Not one of them is decorative, and that is exactly why the closet still looks right in February.",
    href: "/blog/closet-organization-ideas",
    date: "November 23, 2026",
  },
  {
    title: "Pantry Organization Ideas: Seven Finds That Make a Shelf Legible",
    description:
      "Seven pieces from my own pantry list, read on their live listings on November 23, 2026. It is a short list on purpose: once you can see everything you own, the eighth organizer is just another thing to move.",
    href: "/blog/pantry-organization-ideas",
    date: "November 23, 2026",
  },
  {
    title:
      "A Grown-Up Countdown at Home: Eleven Black and Gold Pieces for 2027",
    description:
      "Eleven black and gold pieces, all read on their live listings on November 23, 2026, for a quieter New Year's Eve at home, the champagne bucket included.",
    href: "/blog/new-years-eve-at-home",
    date: "November 23, 2026",
  },
  {
    title: "Secret Santa Gifts They Will Actually Want: Eight Finds Under $25",
    description:
      "Eight Secret Santa gifts under $25, all read on their live listings on November 22, 2026: the waffle iron, the power bank, the throw and five more that get used.",
    href: "/blog/secret-santa-gifts-under-25",
    date: "November 22, 2026",
  },
  {
    title: "The Reset List: 17 Finds for a Home That Runs Itself",
    description:
      "One list that resets the systems instead of the house: 16 planners, meal prep pieces and small organizers that make a home run itself.",
    href: "/blog/the-reset-list-17-finds",
    date: "November 14, 2026",
  },
  {
    title: "The Sunday Reset: Meal Plan + Tidy House in 2 Hours",
    description:
      "The 2-hour Sunday reset: a step-by-step plan to walk into Monday with meals planned and the house under control.",
    href: "/blog/sunday-reset-meal-plan-tidy",
    date: "October 18, 2026",
  },
  {
    title:
      "How to Cut Your Grocery Bill by $200 a Month Without Clipping a Single Coupon",
    description:
      "Cut your grocery bill by $200 a month with these 9 practical strategies, no coupons, no extreme frugality, just smarter shopping.",
    href: "/blog/cut-grocery-bill-200",
    date: "October 18, 2026",
  },
  {
    title: "15 Cheap High-Protein Meals That Actually Taste Good",
    description:
      "15 high-protein meals under $2.50 per serving. Real food, real flavor, no sad plain chicken breast.",
    href: "/blog/cheap-high-protein-meals",
    date: "October 18, 2026",
  },
  {
    title: "The 20-Minute ADHD Home Reset That Actually Works",
    description:
      "The 20-minute ADHD home reset: a cleaning system designed for how ADHD brains actually work, timers, visible progress, and zero shame.",
    href: "/blog/20-minute-adhd-home-reset",
    date: "October 18, 2026",
  },
  {
    title: "10 Cleaning Systems Designed for ADHD Brains",
    description:
      "10 cleaning systems built for ADHD, body doubling, visible cues, and low-friction routines that work with your brain instead of against it.",
    href: "/blog/cleaning-systems-adhd-brains",
    date: "October 18, 2026",
  },
  {
    title:
      "Getting Organized During Divorce: The Paperwork System That Kept Me Sane",
    description:
      "Divorce comes with a mountain of paperwork, deadlines, and details. Here's the organization system one mom used to keep track of it all, from legal documents to financial records.",
    href: "/blog/divorce-organization-paperwork-system",
    date: "October 12, 2026",
  },
  {
    title:
      "How I Feed Two Kids on a Tight Grocery Budget (Without Losing My Mind)",
    description:
      "A busy full-time working mom shares the exact meal planning system that keeps her grocery bill under control: one planning session, real food, no coupons required.",
    href: "/blog/meal-planning-tight-grocery-budget",
    date: "October 12, 2026",
  },
  {
    title:
      "The 90-Minute Life Admin Day: My Monthly Reset for Bills, Inbox, and Paperwork",
    description:
      "Drowning in bills, emails, and paperwork? This 90-minute monthly life admin reset is how one busy working mom of two clears the backlog and stays on top of it all.",
    href: "/blog/90-minute-life-admin-reset",
    date: "October 12, 2026",
  },
  {
    title: "The 20-Minute Home Reset for Moms Whose Brains Won't Cooperate",
    description:
      "A realistic cleaning system for busy moms and ADHD brains: 20 minutes, four rounds, zero shame. How to reset your home when you're overwhelmed and short on time.",
    href: "/blog/20-minute-home-reset-adhd-moms",
    date: "October 12, 2026",
  },
  {
    title: "13 Things That Make Your Bed Look Expensive",
    description:
      "Thirteen bedroom finds - deep pocket sheets, an oversized duvet, layered pillows and a knit throw - that make a bed look expensive without a new mattress.",
    href: "/blog/how-to-make-your-bed-look-expensive",
    date: "October 10, 2026",
  },
  {
    title: "Cozy Fall Decor Finds That Feel Like Autumn",
    description:
      "Thirteen cozy fall decor finds - knit textures, felt pumpkins, terracotta and warm light - that make a home feel like autumn without one plastic prop.",
    href: "/blog/cozy-fall-decor-finds",
    date: "October 8, 2026",
  },
  {
    title: "Cozy Neutral Holiday Decor Finds for a Calm Home",
    description:
      "Fourteen neutral holiday decor finds - a knit tree skirt, cedar garland, ceramic trees, pearl ornaments - for a warm Christmas without the tinsel.",
    href: "/blog/cozy-neutral-holiday-decor-finds",
    date: "October 8, 2026",
  },
  {
    title: "Cheap Things That Make Your Home Look Expensive",
    description:
      "Fourteen budget home decor finds - mirrors, lamps, trays, candlelight - that make a room look considered, not costly. Editor-picked, all under $85.",
    href: "/blog/cheap-things-that-make-your-home-look-expensive",
    date: "October 3, 2026",
  },
];

function BlogIndex() {
  const { posts: initialPosts, isAdmin, editorPicks } = Route.useLoaderData();
  const [posts, setPosts] = useState(initialPosts);
  const [deleting, setDeleting] = useState<number | null>(null);

  const handleDelete = async (postId: number, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(postId);
    const result = await deleteBlogPost({ data: postId });
    setDeleting(null);
    if (result.success) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } else {
      alert(result.error || "Failed to delete post");
    }
  };

  return (
    <>
      <main>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        />
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "url(/images/kitchen.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="absolute inset-0 bg-white/50" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
            <div className="mx-auto max-w-3xl text-center">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
                Curated Inspiration
              </p>
              <h1 className="mt-6 font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-5xl lg:text-6xl">
                The Journal
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-warm-gray sm:text-xl">
                Curated home inspiration, styling guides, and editor finds.
              </p>
            </div>
          </div>
        </section>
        {/* Editor picks - hand-authored editorial posts */}
        <section className="bg-cream pt-8 sm:pt-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              Editor picks
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {editorPicks.map((post) => (
                <a
                  key={post.href}
                  href={post.href}
                  className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  {post.image && (
                    <img
                      src={post.image}
                      alt=""
                      width={2000}
                      height={667}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover"
                    />
                  )}
                  <div className="p-6 sm:p-7">
                    <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-terracotta">
                      {post.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-warm-gray line-clamp-3">
                      {post.description}
                    </p>
                    <p className="mt-4 text-xs font-medium uppercase tracking-wide text-taupe">
                      {post.date}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
        {/* Posts Grid */}
        <section className="bg-cream py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {posts.length === 0 ? (
              <div className="rounded-2xl border border-beige/30 bg-white px-8 py-10 text-center shadow-sm">
                <p className="text-lg text-warm-gray">No posts yet.</p>
                <p className="mt-2 text-sm text-taupe">
                  Check back soon for curated home inspiration and editor finds.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <div key={post.id} className="relative">
                    <Link
                      to="/blog/$postId"
                      params={{ postId: String(post.id) }}
                      className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md block"
                    >
                      <div className="p-6 sm:p-7">
                        <h2 className="font-serif text-lg font-semibold leading-snug text-warm-dark group-hover:text-terracotta transition-colors">
                          {post.title}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-warm-gray line-clamp-3">
                          {excerpt(post.content)}
                        </p>
                        <p className="mt-4 text-xs font-medium uppercase tracking-wide text-taupe">
                          {formatDate(post.created_at)}
                        </p>
                      </div>
                    </Link>
                    {isAdmin && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          handleDelete(post.id, post.title);
                        }}
                        disabled={deleting === post.id}
                        className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-rose-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 disabled:opacity-50"
                        title="Delete post"
                        aria-label={`Delete "${post.title}"`}
                      >
                        {deleting === post.id ? (
                          <span className="text-xs">\u2026</span>
                        ) : (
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
                          >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
