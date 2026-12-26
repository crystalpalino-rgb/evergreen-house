import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { JournalSignup } from "~/components/JournalSignup";
import { generateStaticMetadata } from "~/lib/seo";
import { getBlogPosts, deleteBlogPost, type BlogPost } from "~/lib/blog";
import { liveJournalPosts } from "~/lib/journal-posts";
import { getAdminSession } from "~/lib/admin-fns";

/* The fall database post (id 34, "Cozy Fall Home Decor From Amazon") comes off
   the Journal index for the season (owner call 2026-12-26, Phase 6): autumn
   comes off the listing the way Christmas did. Listing-only: the post stays
   live at /blog/34, nothing is deleted, and it returns to the index next fall:
   delete the id from this list. */
const LISTING_HIDDEN_DB_POST_IDS: readonly number[] = [34];

export const Route = createFileRoute("/blog/")({
  head: () => {
    const seo = generateStaticMetadata(
      "Journal",
      "Curated home inspiration, styling guides, and editor finds from Evergreen House.",
      "/blog",
    );
    return { meta: seo.meta, links: seo.links };
  },
  loader: async () => {
    // The delete control is admin only. It is shown when a real admin session
    // exists, never from a query string.
    const session = await getAdminSession();
    // Resolved here, on the server, for the request, so the first paint already
    // has the right list and a staged post joins on its own day.
    const journal = liveJournalPosts();
    try {
      const posts = (await getBlogPosts()).filter(
        (post) => !LISTING_HIDDEN_DB_POST_IDS.includes(post.id),
      );
      return { posts, isAdmin: session.authenticated, journal };
    } catch (err) {
      console.error("Blog loader error:", err);
      return {
        posts: [] as BlogPost[],
        isAdmin: session.authenticated,
        journal,
      };
    }
  },
  component: BlogIndex,
});

/** Posts on the first screen. The rest stay in the HTML and are revealed. */
const FIRST_SCREEN = 12;

/** How many more posts each press of Show more reveals. */
const REVEAL_STEP = 12;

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
 * One card on the Journal index. The hand-authored posts carry their own hero
 * as the thumbnail; the database posts have no hero of their own, so their card
 * keeps a full layout with no image slot rather than an empty plate.
 */
interface JournalCard {
  key: string;
  title: string;
  description: string;
  href: string;
  date: string;
  image?: string;
  /** Database posts only: the row id, for the admin delete control. */
  postId?: number;
}

function BlogIndex() {
  const { posts: initialPosts, isAdmin, journal } = Route.useLoaderData();
  const [posts, setPosts] = useState(initialPosts);
  const [deleting, setDeleting] = useState<number | null>(null);
  // How many cards are shown. Every card is in the HTML either way; the ones
  // past this number are hidden, so a crawler still reads the whole Journal.
  const [visible, setVisible] = useState(FIRST_SCREEN);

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

  const cards: JournalCard[] = [
    ...journal.map((post) => ({
      key: post.href,
      title: post.title,
      description: post.description,
      href: post.href,
      date: post.date,
      image: post.image,
    })),
    ...posts.map((post) => ({
      key: `post-${post.id}`,
      title: post.title,
      description: excerpt(post.content),
      href: `/blog/${post.id}`,
      date: formatDate(post.created_at),
      postId: post.id,
    })),
  ];

  const renderCard = (card: JournalCard, hidden: boolean) => {
    const body = (
      <>
        {card.image && (
          <img
            src={card.image}
            alt={card.title}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
            className="aspect-[16/9] w-full object-cover"
          />
        )}
        <div className="p-6 sm:p-7">
          <h2 className="font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-terracotta">
            {card.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-warm-gray line-clamp-3">
            {card.description}
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-taupe">
            {card.date}
          </p>
        </div>
      </>
    );

    const className =
      "group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md";

    // A card with no hero hugs its words instead of stretching into a blank
    // plate the height of the row beside it.
    const wrapper = [
      "relative",
      card.image ? "" : "self-start",
      hidden ? "hidden" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div key={card.key} className={wrapper}>
        {card.postId ? (
          <Link
            to="/blog/$postId"
            params={{ postId: String(card.postId) }}
            className={className}
          >
            {body}
          </Link>
        ) : (
          <a href={card.href} className={className}>
            {body}
          </a>
        )}
        {isAdmin && card.postId && (
          <button
            onClick={(e) => {
              e.preventDefault();
              handleDelete(card.postId as number, card.title);
            }}
            disabled={deleting === card.postId}
            className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-rose-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 disabled:opacity-50"
            title="Delete post"
            aria-label={`Delete "${card.title}"`}
          >
            {deleting === card.postId ? (
              <span className="text-xs">&hellip;</span>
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
    );
  };

  const firstScreen = cards.slice(0, FIRST_SCREEN);
  const rest = cards.slice(FIRST_SCREEN);
  const shownRest = Math.max(0, visible - FIRST_SCREEN);

  return (
    <>
      <main>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Journal" }]}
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
          <div className="relative mx-auto flex min-h-[250px] max-w-[1600px] items-center px-4 sm:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
                Curated Inspiration
              </p>
              <h1 className="mt-6 font-serif text-4xl font-bold leading-tight text-warm-dark sm:text-5xl lg:text-[42px]">
                Journal
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-warm-gray sm:text-xl">
                Curated home inspiration, styling guides, and editor finds.
              </p>
            </div>
          </div>
        </section>
        {/* Posts. Everything is here for a crawler; the first screen renders
            and Show more reveals the rest in place. */}
        <section className="bg-cream py-8 sm:py-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            {cards.length === 0 ? (
              <div className="rounded-2xl border border-beige/30 bg-white px-8 py-10 text-center shadow-sm">
                <p className="text-lg text-warm-gray">No posts yet.</p>
                <p className="mt-2 text-sm text-taupe">
                  Check back soon for curated home inspiration and editor finds.
                </p>
              </div>
            ) : (
              <>
                <div className="lone-sm2 lone-lg3 grid gap-6 [--lone-gap:1.5rem] sm:grid-cols-2 lg:grid-cols-3">
                  {firstScreen.map((card) => renderCard(card, false))}
                  {/* The Journal capture sits after the first screen of posts. */}
                  <div className="sm:col-span-2 lg:col-span-3">
                    <JournalSignup />
                  </div>
                  {rest.map((card, index) =>
                    renderCard(card, index >= shownRest),
                  )}
                </div>
                {rest.length > 0 && (
                  <div className="mt-10 text-center">
                    {shownRest < rest.length ? (
                      <button
                        type="button"
                        onClick={() =>
                          setVisible((shown) =>
                            Math.min(shown + REVEAL_STEP, cards.length),
                          )
                        }
                        className="rounded-full border border-taupe/40 bg-white px-7 py-3 text-sm font-medium text-warm-dark transition-colors hover:border-taupe hover:text-terracotta"
                      >
                        Show more posts
                      </button>
                    ) : null}
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
