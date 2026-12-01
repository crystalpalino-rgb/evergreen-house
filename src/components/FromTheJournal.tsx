/**
 * Homepage FROM THE JOURNAL strip: the five most recent hand-authored
 * editorial posts, image-led and short. These are static route files under
 * src/routes/blog/, not generated copy, so every title, date, excerpt, hero
 * file and alt line here is the post's own (Site Standard rule 8: a blog card
 * matches the post's current hero). The order is newest first and, where two
 * posts share a date, the order the Journal index lists them in.
 *
 * The five, all live on 2026-12-01 (owner request, nav batch item 3):
 * - /blog/valentine-decor-ideas            src/data/valentine-posts/valentine-decor-ideas.json
 * - /blog/self-care-gifts-for-her          src/data/valentine-posts/self-care-gifts-for-her.json
 * - /blog/galentines-day-gifts             src/data/valentine-posts/galentines-day-gifts.json
 * - /blog/closet-organization-ideas        src/routes/blog/closet-organization-ideas.tsx
 * - /blog/pantry-organization-ideas        src/routes/blog/pantry-organization-ideas.tsx
 *
 * Deliberately tight: no long excerpts, no per-card schema blocks. The posts
 * themselves carry the Article schema.
 */
type JournalPost = {
  category: string;
  title: string;
  href: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  date: string;
};

const POSTS: JournalPost[] = [
  {
    category: "Valentine's Day",
    title: "Valentine Decor: Eight Pieces for a Blush and Cream Mantel",
    href: "/blog/valentine-decor-ideas",
    excerpt:
      "Eight pieces from my own Valentine list, read on their live listings on November 23, 2026. One warm mantel, two heights of candlelight, and the hearts kept to the details where they belong.",
    image: "/images/valentine-decor-hero.jpg",
    imageAlt:
      "A cream plaster mantel holding a stoneware vase of pale blush roses and eucalyptus, two lit tapers in brass candlesticks, a stack of books with a small brass bowl on top, and a knitted cream throw over the arm of a chair, in warm light against a plaster wall.",
    date: "November 29, 2026",
  },
  {
    category: "Gifting",
    title: "Self-Care Gifts for Her: Eight Pieces for an Evening Bath",
    href: "/blog/self-care-gifts-for-her",
    excerpt:
      "Eight self-care gifts from my own list, read on their live listings on November 23, 2026. The test was not whether they look like a present. It was whether they are still in use in April.",
    image: "/images/self-care-gifts-hero.jpg",
    imageAlt:
      "A stone bath ledge in warm lamplight with a stack of folded waffle towels, a pillar candle in a brass dish, a stoneware tray holding a glass jar of bath salts and a folded linen cloth, and a single olive branch laid beside it.",
    date: "November 29, 2026",
  },
  {
    category: "Galentine's Day",
    title: "Galentine's Day Gifts: Nine Pieces for a Table of Friends",
    href: "/blog/galentines-day-gifts",
    excerpt:
      "Nine gifts from my own Galentine's list, read on their live listings on November 23, 2026. A gift that needs no explaining, costs less than dinner, and is still in a bag in March.",
    image: "/images/galentines-day-gifts-hero.jpg",
    imageAlt:
      "An oak table in late afternoon light with a linen runner, three empty wine glasses, a stoneware bowl of blush roses and olive leaves, and a plate of cheese, figs and crackers, with window light falling across the wall behind.",
    date: "November 29, 2026",
  },
  {
    category: "Organization",
    title: "Closet Organization Ideas: Eight Finds That Keep a Closet Tidy",
    href: "/blog/closet-organization-ideas",
    excerpt:
      "Eight pieces from my own closet list, read on their live listings on November 23, 2026. Not one of them is decorative, and that is exactly why the closet still looks right in February.",
    image: "/images/january-closet-organization-hero.jpg",
    imageAlt:
      "Two woven baskets and folded oatmeal linens on the top shelf of a pale oak closet, with a row of matching wooden hangers, a stack of sweaters and a shoe rack below, in warm morning light.",
    date: "November 23, 2026",
  },
  {
    category: "Organization",
    title: "Pantry Organization Ideas: Seven Finds That Make a Shelf Legible",
    href: "/blog/pantry-organization-ideas",
    excerpt:
      "Seven pieces from my own pantry list, read on their live listings on November 23, 2026. It is a short list on purpose: once you can see everything you own, the eighth organizer is just another thing to move.",
    image: "/images/january-pantry-organization-hero.jpg",
    imageAlt:
      "Plain glass jars of rice, oats, beans and pasta on pale oak pantry shelves, with a lazy susan of tins, a stack of clear containers and a woven basket of root vegetables below, in warm daylight.",
    date: "November 23, 2026",
  },
];

export function FromTheJournal() {
  return (
    <section className="bg-beige/15 py-8 sm:py-12" id="journal">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h2 className="font-serif text-3xl font-semibold text-warm-dark sm:text-4xl">
            From the Journal
          </h2>
          <a
            href="/blog"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-burgundy transition-colors hover:text-burgundy-deep"
          >
            All stories
          </a>
        </div>
        {/* Five posts. Two up on small screens, three on large and a single
            clean row of five at xl, so the strip never drops a card. */}
        <div className="mt-6 grid gap-6 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {POSTS.map((post) => (
            <article key={post.href} className="group">
              <a
                href={post.href}
                className="block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-beige/10"
              >
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </a>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-taupe">
                {post.category}
                <span className="mx-2 text-beige" aria-hidden="true">
                  /
                </span>
                {post.date}
              </p>
              <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-warm-dark transition-colors group-hover:text-burgundy-deep">
                <a href={post.href}>{post.title}</a>
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-warm-gray line-clamp-2">
                {post.excerpt}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
