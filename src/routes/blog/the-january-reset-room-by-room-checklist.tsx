import { createFileRoute } from "@tanstack/react-router";

import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { generateStaticMetadata } from "~/lib/seo";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import postData from "~/data/blog/january-reset-room-by-room-checklist.json";

/**
 * Blog post: "The January Reset: A Room-by-Room Checklist for a Calmer Home".
 *
 * The owner's own essay, staged for December 26, 2026 so it goes live with the
 * December 26 hero flip and nobody has to ask for a deploy that day. Her copy
 * arrives verbatim from /home/team/shared/content/january-reset-blog-2026-12-07.md
 * and is parsed into src/data/blog/january-reset-room-by-room-checklist.json by
 * scripts/parse-january-reset-post.py: not a word of it is edited here. The only
 * formatting decision taken is hers to allow (brief, 2026-12-07): each run-in
 * section title renders as a heading in her exact words.
 *
 * The page is live at its URL now and enters the Journal index by itself on its
 * date, through src/lib/blog-schedule.ts. It is an essay, so it carries no
 * products, no affiliate links and no affiliate disclosure.
 *
 * The checklist capture slot at the foot of the post is the same component
 * /seasonal renders (src/components/ChecklistSignup.tsx), which is where the
 * owner's Kit form will drop in.
 */

interface PostData {
  title: string;
  slug: string;
  description: string;
  author: string;
  publishDate: string;
  publishDateLabel: string;
  intro: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    note: string | null;
  }>;
}

const post = postData as unknown as PostData;

const BLOG_PATH = `/blog/${post.slug}`;
const DATE_PUBLISHED = post.publishDate;
const DATE_PUBLISHED_LABEL = post.publishDateLabel;
const AUTHOR_NAME = post.author;

/**
 * The bright living room the owner chose for the January reset (2026-12-16):
 * her own photograph, already live as the site hero, wired as it stands at
 * 1600x900, WebP first with a JPEG fallback, never re-cropped or re-encoded.
 */
const HERO_JPG = "/images/hero-reset-january-desktop.jpg";
const HERO_WEBP = "/images/hero-reset-january-desktop.webp";
const HERO_ALT =
  "Bright living room with a linen sofa, green pillows, an oak shelf and winter light through tall windows.";

/**
 * The five pages her closing section names, linked on her exact words. The
 * labels are hers, not the pages' titles, because the sentence around them is
 * hers too; each href is the real page.
 */
const NAMED_LINKS: Array<{ phrase: string; href: string }> = [
  { phrase: "The January Reset page", href: "/seasonal" },
  { phrase: "Organized Home", href: "/new-year-organized-home" },
  { phrase: "Meal Prep Kitchen Reset", href: "/meal-prep-kitchen-reset" },
  { phrase: "Small-Space Home Fitness", href: "/small-space-home-fitness" },
  { phrase: "Wellness at Home", href: "/wellness-at-home" },
];

const LINK_CLASS =
  "underline decoration-beige decoration-2 underline-offset-4 transition-colors hover:text-terracotta";

/**
 * Her paragraph with the five links threaded onto her own words. A phrase that
 * no longer resolves is left as plain text rather than swallowing the sentence,
 * so the copy can never be broken by a renamed page.
 */
function withNamedLinks(text: string) {
  const marks: Array<{ start: number; end: number; href: string; phrase: string }> = [];
  for (const link of NAMED_LINKS) {
    const start = text.indexOf(link.phrase);
    if (start === -1) continue;
    marks.push({
      start,
      end: start + link.phrase.length,
      href: link.href,
      phrase: link.phrase,
    });
  }
  marks.sort((a, b) => a.start - b.start);

  const nodes: Array<string | React.ReactElement> = [];
  let cursor = 0;
  for (const mark of marks) {
    if (mark.start < cursor) continue;
    if (mark.start > cursor) nodes.push(text.slice(cursor, mark.start));
    nodes.push(
      <a key={mark.phrase} href={mark.href} className={LINK_CLASS}>
        {text.slice(mark.start, mark.end)}
      </a>,
    );
    cursor = mark.end;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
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
  description: post.description,
  datePublished: DATE_PUBLISHED,
  dateModified: DATE_PUBLISHED,
  inLanguage: "en-US",
  image: `${SITE_URL}${HERO_JPG}`,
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

export const Route = createFileRoute(
  "/blog/the-january-reset-room-by-room-checklist",
)({
  head: () => {
    const seo = generateStaticMetadata(
      post.title,
      post.description,
      BLOG_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 900,
        ogType: "article",
        publishedTime: DATE_PUBLISHED,
        author: AUTHOR_NAME,
      },
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: JanuaryResetPost,
});

function JanuaryResetPost() {
  /* The last section is the one that names the January Reset page and the four
     lists, so it renders through withNamedLinks; everything before it is plain
     paragraphs in her words. */
  const closing = post.sections[post.sections.length - 1];
  const before = post.sections.slice(0, -1);

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-5xl">
              {post.title}
            </h1>
            <p className="mt-5 text-xs font-medium uppercase tracking-wide text-taupe">
              <time dateTime={DATE_PUBLISHED}>{DATE_PUBLISHED_LABEL}</time>
              <span className="mx-2 text-beige" aria-hidden="true">
                /
              </span>
              <span>By {AUTHOR_NAME}</span>
            </p>
            <picture>
              <source srcSet={HERO_WEBP} type="image/webp" />
              <img
                src={HERO_JPG}
                alt={HERO_ALT}
                width={1600}
                height={900}
                loading="eager"
                decoding="async"
                className="mt-8 aspect-[16/9] w-full rounded-2xl object-cover"
              />
            </picture>
            {post.intro.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-7 text-lg leading-relaxed text-warm-gray"
              >
                {paragraph}
              </p>
            ))}
          </header>

          {before.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="mt-5 text-lg leading-relaxed text-warm-gray"
                >
                  {paragraph}
                </p>
              ))}
              {section.note && (
                <p className="mt-5 border-l-2 border-beige pl-4 text-base leading-relaxed text-taupe">
                  {section.note}
                </p>
              )}
            </section>
          ))}

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {closing.heading}
            </h2>
            {closing.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-5 text-lg leading-relaxed text-warm-gray"
              >
                {withNamedLinks(paragraph)}
              </p>
            ))}
            {closing.note && (
              <p className="mt-5 border-l-2 border-beige pl-4 text-base leading-relaxed text-taupe">
                {closing.note}
              </p>
            )}
          </section>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
          />
        </div>
      </article>

      <ChecklistSignup />
    </main>
  );
}
