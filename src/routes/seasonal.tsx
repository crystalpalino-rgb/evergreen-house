import { createFileRoute } from "@tanstack/react-router";

import { Header } from "~/components/Header";
import { Footer } from "~/components/Footer";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { generateStaticMetadata } from "~/lib/seo";
import { getFAQSchema } from "~/lib/schema";
import seasonalEditorial from "~/data/seasonal-editorial.json";

/**
 * /seasonal, rebuilt as the January Reset landing page (2026-12-01).
 *
 * The page used to be a four-gradient season index with no hero of its own and
 * a `noindex, follow` tag, kept out of sitemap-pages.xml. It is now a real
 * landing page: one 3:1 hero band, a kicker, one intro and one card per
 * destination, then the email capture. The hero is Crystal's own January Reset
 * photograph, replaced on 2026-12-21 with her 1600x533 export, WebP first with
 * a JPEG fallback, placed as supplied in the 3:1 band. The copy, the card order
 * and the SEO title and description come from
 * /home/team/shared/copy/seasonal-january-reset-2026-12-01.md and are used
 * word for word. Every card label is the destination page's own name, so cards
 * and pages agree.
 *
 * The card links are internal page links, so this page carries no Amazon
 * disclosure and no product figures of any kind.
 */

const PAGE_PATH = "/seasonal";
const HERO_JPG = "/images/january-reset-hero-2026-12-21.jpg";
const HERO_WEBP = "/images/january-reset-hero-2026-12-21.webp";
const HERO_ALT =
  "A bright marble kitchen counter holding a stack of three glass meal-prep containers of berries, chicken and greens beside a green notebook and a speckled mug, with a sunlit living room sofa behind.";

/** The day every destination below was opened on the working site and answered
 * 200 (copy file, 2026-12-01). Each card prints it, in words. */
const CHECKED_LABEL = "December 1, 2026";

const INTRO =
  "January is the month that asks you to start again, and most of us answer with a list we cannot keep. This is the quieter version. Four small lists, each one a single part of the house: the shelves, the kitchen, the corner where you move, the evening you finally rest. Three more pages sit alongside them: the room that has been waiting to be sorted, the night the year turns, and the board the year gets put up on. Choose the page that matches the week you are having, and start there.";

const DESTINATIONS: {
  label: string;
  href: string;
  line: string;
  /** The destination page's own hero art, so the card carries its page's photo.
   *  One path per card: swap a file here and the layout stays as it is. */
  image: string;
  /** The day this destination was opened and answered 200, when it is not the
   *  December 1 check the rest of the group carries. */
  checked?: string;
}[] = [
  {
    label: "New Year, Organized Home",
    href: "/new-year-organized-home",
    image: "/images/organized-home-hero-2026-12-23.jpg",
    line: "The January page to start with: containers, labels and drawers that make the shelves finally make sense.",
  },
  {
    label: "Meal Prep Kitchen Reset",
    href: "/meal-prep-kitchen-reset",
    image: "/images/january-meal-prep-kitchen-reset-hero.jpg",
    line: "Glass from oven to fridge, a peeler that makes carrots quick, and the tools that make a weeknight easier.",
  },
  {
    label: "Small Space Home Fitness",
    href: "/small-space-home-fitness",
    image: "/images/january-small-space-home-fitness-hero.jpg",
    line: "Gear that stores away, for the room that has to be a living room again by six in the evening.",
  },
  {
    label: "Wellness at Home",
    href: "/wellness-at-home",
    image: "/images/january-wellness-at-home-hero.jpg",
    line: "Light that comes up slowly, weight on the body at night, and the quiet pieces the month actually asks for.",
  },
  {
    label: "Organization",
    href: "/room/organization",
    image: "/images/organization.jpg",
    line: "The room that holds everything else: baskets, bins and hooks, sorted by the part of the house they tame.",
  },
  {
    label: "New Year's Eve at Home",
    href: "/new-years-eve",
    image: "/images/new-years-eve-hero.jpg",
    line: "Black and gold, one night only: a grown-up countdown at home, with the year where you can see it.",
  },
  {
    label: "The 2027 Vision Board",
    href: "/vision-board",
    image: "/images/vision-board-hero-band.jpg",
    line: "Clip art books, cork tiles, tape, glue and a printer: the seventeen pieces that get the board made.",
    checked: "December 25, 2026",
  },
];

export const Route = createFileRoute("/seasonal")({
  head: () => {
    const seo = generateStaticMetadata(
      "The January Reset: Four Lists, One Home",
      "Four January reset lists: the shelves, the kitchen, the corner where you move, the evening you rest, plus the room to sort, the night the year turns and the 2027 vision board.",
      PAGE_PATH,
      {
        image: HERO_JPG,
        imageWidth: 1600,
        imageHeight: 533,
      }
    );
    return { meta: seo.meta, links: seo.links };
  },
  component: SeasonalPage,
});

function SeasonalPage() {
  const faqSchema = getFAQSchema(seasonalEditorial.faq.items);
  return (
    <>
      <Header />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema),
          }}
        />
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "The January Reset" }]}
        />
        <div className="bg-cream py-8 sm:py-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <header>
              <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
                The January Reset
              </p>
              <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
                Four Lists, One Home
              </h1>
              <picture>
                <source srcSet={HERO_WEBP} type="image/webp" />
                <img
                  src={HERO_JPG}
                  alt={HERO_ALT}
                  width={1600}
                  height={533}
                  loading="eager"
                  decoding="async"
                  className="mt-8 h-[250px] w-full rounded-2xl object-cover"
                />
              </picture>
              <p className="mt-7 text-lg leading-relaxed text-warm-gray">
                {INTRO}
              </p>
            </header>
          </div>
        </div>

        {/* The January Reset checklist slot: the same component the Reset post
            renders, and the one place the owner's Kit form drops in. It sits
            directly under the hero, before the destination cards (2026-12-19). */}
        <ChecklistSignup />

        <div className="bg-cream py-8 sm:py-12">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <section>
              <div className="lone-sm2 lone-lg3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DESTINATIONS.map((destination) => (
                  <a
                    key={destination.href}
                    href={destination.href}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-beige/40 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                  >
                    <img
                      src={destination.image}
                      alt={destination.label}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="font-serif text-xl font-semibold leading-snug text-warm-dark">
                        {destination.label}
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-warm-gray">
                        {destination.line}
                      </p>
                      <p className="mt-5 text-xs uppercase tracking-[0.18em] text-taupe">
                        {`Checked live ${destination.checked ?? CHECKED_LABEL}`}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Editorial sections, below the destination cards. The copy is
            authored verbatim in src/data/seasonal-editorial.json (AdSense fix 7,
            2026-12-22) and rendered in the same rhythm as the room and
            collection deep blocks. The page still carries no Amazon disclosure
            and no product figures. */}
        <section className="py-10 sm:py-14">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {seasonalEditorial.how_these_lists_were_chosen.heading}
            </h2>
            {seasonalEditorial.how_these_lists_were_chosen.paragraphs.map(
              (paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="mt-5 text-lg leading-relaxed text-warm-gray"
                >
                  {paragraph}
                </p>
              )
            )}
          </div>
        </section>

        <section className="border-y border-beige/20 bg-cream-dark/60 py-8 sm:py-10">
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {seasonalEditorial.what_to_look_for.heading}
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {seasonalEditorial.what_to_look_for.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-3 text-warm-gray">
                  <span className="mt-1.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-beige/30 text-xs font-semibold text-taupe">
                    {i + 1}
                  </span>
                  <span className="text-base leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="border-t border-beige/20 bg-cream/30 py-8 sm:py-12"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2
              id="faq-heading"
              className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl"
            >
              {seasonalEditorial.faq.heading}
            </h2>
            <dl className="mt-8 space-y-6">
              {seasonalEditorial.faq.items.map((faq, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-beige/20 bg-white p-5 shadow-sm"
                >
                  <dt className="font-serif text-base font-semibold text-warm-dark">
                    {faq.question}
                  </dt>
                  <dd className="mt-2 text-sm leading-relaxed text-warm-gray">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
