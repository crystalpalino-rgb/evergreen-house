import { createFileRoute } from "@tanstack/react-router";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";
import { TEEN_ROOMS_POST_TITLE } from "~/lib/companion-posts";
import postData from "~/data/teen-rooms-posts/teen-rooms-ideas.json";

/**
 * Blog post: "The First Room They Get to Have an Opinion About", the companion
 * post to /teen-rooms (brief /home/team/shared/briefs/teen-rooms-post-build-2026-12-16.md,
 * copy approved by Crystal 2026-12-16).
 *
 * The body is her approved copy at
 * /home/team/shared/content/teen-rooms-post-final-2026-12-16.md, parsed verbatim
 * into src/data/teen-rooms-posts/teen-rooms-ideas.json: every sentence on this
 * page is a slice of that file, nothing reworded and nothing recomputed. The
 * numbers it states are the December 16, 2026 read the copy names, which is why
 * none of them is derived here.
 *
 * Every shoppable piece points at /teen-rooms, the page that carries the cards,
 * the ratings and the prices. The body carries no bare Amazon link; the two
 * storefront list links in "Where it all lives" are hers, tag and all.
 *
 * The hero is the art /teen-rooms already serves, WebP first with its JPEG
 * fallback, at its own 1500x500 size. No new art, no crop, no regeneration.
 */

const post = postData as unknown as {
  slug: string;
  title: string;
  dek: string;
  metaDescription: string;
  datePublished: string;
  datePublishedLabel: string;
  heroJpg: string;
  heroWebp: string;
  heroAlt: string;
  opening: string[];
  sections: { heading: string; paragraphs: string[] }[];
  rooms: { heading: string; intro: string; finds: { lead: string; note: string }[] }[];
  weekend: { heading: string; paragraphs: string[] };
  where: { heading: string; runs: { text: string; href?: string; bold?: boolean }[] };
  closing: string;
};

const AUTHOR_NAME = "Crystal Costa";
const BLOG_PATH = `/blog/${post.slug}`;

/** Day every rating, review count and price the copy states was read on Amazon. */
const VERIFIED_DATE = post.datePublished;
const VERIFIED_DATE_LABEL = post.datePublishedLabel;

const GUIDE_PATH = "/teen-rooms";
const GUIDE_LABEL = "Teen Bedroom Ideas for Two Very Different Kids";

/** The anchor each room's cards point at on the page that carries them. */
const ROOM_ANCHORS = ["teen-boys-room", "teen-girls-room"];

/* The post's own title comes from the same module the /teen-rooms page reads its
   companion-post link label from (src/lib/companion-posts.ts), so the link and
   the page it opens cannot drift apart. */
if (post.title !== TEEN_ROOMS_POST_TITLE) {
  throw new Error(
    `Teen Rooms post: the copy's title "${post.title}" no longer matches the label the teen rooms page links (${TEEN_ROOMS_POST_TITLE})`,
  );
}

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: post.title },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  name: post.title,
  headline: post.title,
  description: post.metaDescription,
  datePublished: post.datePublished,
  dateModified: post.datePublished,
  inLanguage: "en-US",
  image: `${SITE_URL}${post.heroJpg}`,
  author: {
    "@type": "Person",
    name: AUTHOR_NAME,
  },
  publisher: {
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
  },
  mainEntityOfPage: {
    "@type": "WebPage",
    "@id": `${SITE_URL}${BLOG_PATH}`,
  },
};

export const Route = createFileRoute("/blog/teen-rooms-ideas")({
  head: () => {
    const seo = generateStaticMetadata(
      post.title,
      post.metaDescription,
      BLOG_PATH,
      {
        image: post.heroJpg,
        imageWidth: 1500,
        imageHeight: 500,
        ogType: "article",
        publishedTime: post.datePublished,
        author: AUTHOR_NAME,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: TeenRoomsPost,
});

/** A paragraph block, the same rhythm the other companion posts use. */
function Prose({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line) => (
        <p key={line.slice(0, 40)} className="mt-5 text-lg leading-relaxed text-warm-gray">
          {line}
        </p>
      ))}
    </>
  );
}

/** One piece, in her words: the bold lead line as written, then the note. */
function FindCard({
  lead,
  note,
  anchor,
}: {
  lead: string;
  note: string;
  anchor: string;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-beige/20 bg-white p-5 shadow-sm ring-1 ring-beige/10 sm:p-6">
      <h3 className="font-serif text-lg font-semibold leading-snug text-warm-dark line-clamp-2">
        {lead}
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-warm-gray sm:text-base line-clamp-3">
        {note}
      </p>
      <a
        href={`${GUIDE_PATH}#${anchor}`}
        className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition-colors hover:text-sage-dark"
      >
        See it on the teen rooms page
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={13}
          height={13}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="5" y1="12" x2="19" y2="12" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      </a>
    </div>
  );
}

/** "Where it all lives": her paragraph, with its own links where she put them. */
function WhereItLives() {
  const linkClass =
    "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

  return (
    <p className="mt-5 text-lg leading-relaxed text-warm-gray">
      {post.where.runs.map((run, index) => {
        if (!run.href) {
          return run.bold ? (
            <strong key={index} className="font-semibold text-warm-dark">
              {run.text}
            </strong>
          ) : (
            <span key={index}>{run.text}</span>
          );
        }
        const external = run.href.startsWith("http");
        return (
          <a
            key={index}
            href={run.href}
            className={run.bold ? `font-semibold ${linkClass}` : linkClass}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer sponsored" }
              : {})}
          >
            {run.text}
          </a>
        );
      })}
    </p>
  );
}

function TeenRoomsPost() {
  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
              {post.title}
            </h1>
            <p className="mt-5 text-xs font-medium uppercase tracking-wide text-taupe">
              <time dateTime={post.datePublished}>{post.datePublishedLabel}</time>
              <span className="mx-2 text-beige" aria-hidden="true">
                /
              </span>
              <span>By {AUTHOR_NAME}</span>
            </p>
            <picture>
              <source srcSet={post.heroWebp} type="image/webp" />
              <img
                src={post.heroJpg}
                alt={post.heroAlt}
                width={1500}
                height={500}
                loading="eager"
                decoding="async"
                className="mt-8 aspect-[3/1] w-full rounded-2xl object-cover"
              />
            </picture>
            <p className="mt-7 text-lg leading-relaxed text-warm-gray">{post.dek}</p>
            <Prose lines={post.opening} />
          </header>

          {post.sections.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              <Prose lines={section.paragraphs} />
            </section>
          ))}

          {/* January Reset checklist signup, at the break after the body's own
              sections and before the shoppable cards (2026-12-19). */}
          <div className="mt-12">
            <ChecklistSignup />
          </div>

          {/* The post's single Amazon disclosure, before the first shoppable
              thing on the page. The cards carry no second one. */}
          <div className="mt-10 border-t border-beige/30 pt-5">
            <AmazonDisclosure variant="inline" checked={VERIFIED_DATE} />
          </div>

          {post.rooms.map((room, roomIndex) => (
            <section key={room.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {room.heading}
              </h2>
              <Prose lines={[room.intro]} />
              <div className="mt-6 space-y-8">
                {room.finds.map((find) => (
                  <FindCard
                    key={find.lead}
                    lead={find.lead}
                    note={find.note}
                    anchor={ROOM_ANCHORS[roomIndex]}
                  />
                ))}
              </div>
            </section>
          ))}

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {post.weekend.heading}
            </h2>
            <Prose lines={post.weekend.paragraphs} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {post.where.heading}
            </h2>
            <WhereItLives />
          </section>

          <p className="mt-12 border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe">
            {post.closing}
          </p>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
          />
        </div>
      </article>
      <EmailSignup />
    </main>
  );
}
