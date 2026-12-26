import { relatedJournalPosts } from "~/lib/journal-posts";

/**
 * Three posts at the foot of a Journal post (owner, 2026-12-10).
 *
 * Chosen from the same room, edit or season where that is known, otherwise the
 * most recent, and never the post being read. The list is the same one the
 * index reads, so a title, a date and a hero can never disagree between the two.
 */
export function RelatedPosts({ pathname }: { pathname: string }) {
  const posts = relatedJournalPosts(pathname, 3);
  if (posts.length === 0) return null;

  return (
    <section className="bg-cream pb-12 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="border-t border-beige/30 pt-8 font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
          More from the Journal
        </h2>
        <div className="lone-sm2 lone-lg3 mt-6 grid gap-6 [--lone-gap:1.5rem] sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <a
              key={post.href}
              href={post.href}
              className={`group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-beige/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-md${
                post.image ? "" : " self-start"
              }`}
            >
              {post.image && (
                <img
                  src={post.image}
                  alt={post.title}
                  width={800}
                  height={450}
                  /* The first card loads with the page, so its photo is never
                     an empty frame at the foot of a long post (owner,
                     2026-12-24). The other two stay lazy. */
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="aspect-[16/9] w-full object-cover"
                />
              )}
              <div className="p-6">
                <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-terracotta">
                  {post.title}
                </h3>
                <p className="mt-4 text-xs font-medium uppercase tracking-wide text-taupe">
                  {post.date}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
