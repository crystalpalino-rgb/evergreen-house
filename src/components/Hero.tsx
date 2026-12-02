/* Homepage hero with four owner-reviewable art directions.
   The concept is switched with the ?hero=a|b|c|reset query param (default a), so
   all four can be compared on the same preview URL, desktop and mobile.

   Art direction and text placement per concept come from the designer's brief in
   /home/team/shared/design/hero-concepts/README.md:
     A Heritage Holiday   cream text over a light dark scrim, left third upper 2/3
                          desktop, top third mobile (above the armchair).
     B Modern Editorial   white and antique gold text, NO scrim so the diagonal
                          shaft of light stays visible, left third upper half
                          desktop, upper third mobile.
     C Timeless Lifestyle dark warm charcoal text over a very light scrim, left
                          third upper 2/3 desktop, upper wall mobile.
     reset January Reset    the owner's own living room photograph, cream text
                          over a light dark scrim (the mobile top third is a
                          bright window). */

import type { HeroCopy } from "~/data/homepage-schedule";

type HeroTone = "light" | "dark";
type HeroScrim = "light" | "none";

interface HeroConcept {
  id: "a" | "b" | "c" | "reset";
  /* Immutable one year image cache: these filenames are new, nothing here
     overwrites the previous holiday-edit-hero-2026 art. */
  desktopWebp: string;
  desktopJpg: string;
  mobileWebp: string;
  mobileJpg: string;
  tone: HeroTone;
  scrim: HeroScrim;
  /* The CTA colour follows the art, not the season alone (owner, 2026-12-02):
     burgundy is the holiday signal and stays on the Christmas concepts, while
     the January Reset art takes a warm stone button so the flip does not carry
     December's oxblood into January. */
  ctaTone: "burgundy" | "stone";
  alt: string;
}

const HERO_CONCEPTS: Record<string, HeroConcept> = {
  a: {
    id: "a",
    desktopWebp: "/images/hero-d-heritage-desktop.webp",
    desktopJpg: "/images/hero-d-heritage-desktop.jpg",
    mobileWebp: "/images/hero-d-heritage-mobile.webp",
    mobileJpg: "/images/hero-d-heritage-mobile.jpg",
    tone: "light",
    scrim: "light",
    ctaTone: "burgundy",
    alt: "Bright Christmas living room with a garlanded sideboard, brass candlesticks, a red-berry arrangement, a lit fireplace and a decorated tree",
  },
  b: {
    id: "b",
    desktopWebp: "/images/hero-b-modern-desktop.webp",
    desktopJpg: "/images/hero-b-modern-desktop.jpg",
    mobileWebp: "/images/hero-b-modern-mobile.webp",
    mobileJpg: "/images/hero-b-modern-mobile.jpg",
    tone: "light",
    scrim: "none",
    ctaTone: "burgundy",
    alt: "Modern editorial room with a sculptural oxblood velvet chair, dark green marble plinth, olive tree and a diagonal shaft of golden light across charcoal walls",
  },
  c: {
    id: "c",
    desktopWebp: "/images/hero-c-timeless-desktop.webp",
    desktopJpg: "/images/hero-c-timeless-desktop.jpg",
    mobileWebp: "/images/hero-c-timeless-mobile.webp",
    mobileJpg: "/images/hero-c-timeless-mobile.jpg",
    tone: "dark",
    scrim: "light",
    ctaTone: "burgundy",
    alt: "Sun-washed timeless living room with a washed linen sofa, travertine console, dried grasses in a ceramic vase and a stone archway into softly lit rooms",
  },
  /* Owner's own living room photograph, cut to the two hero crops by the
     designer (2026-12-02). Tone light because the room is daylight bright, and
     the light scrim keeps the cream type readable over the window in the mobile
     top third. */
  reset: {
    id: "reset",
    desktopWebp: "/images/hero-reset-january-desktop.webp",
    desktopJpg: "/images/hero-reset-january-desktop.jpg",
    mobileWebp: "/images/hero-reset-january-mobile.webp",
    mobileJpg: "/images/hero-reset-january-mobile.jpg",
    tone: "light",
    scrim: "light",
    ctaTone: "stone",
    alt: "Bright living room with a linen sofa, green pillows, an oak shelf and winter light through tall windows",
  },
};

export const DEFAULT_HERO_CONCEPT = "a";

/**
 * The preload links for the art a concept actually renders. The hero is a
 * <picture>: the 4:5 mobile crop below 768px and the 16:9 desktop crop from
 * 768px up, so each preload carries the same media query as its source and a
 * phone never fetches the desktop file (or the other way round).
 */
export function heroArtPreloadLinks(concept: string = DEFAULT_HERO_CONCEPT) {
  const art = HERO_CONCEPTS[concept] ?? HERO_CONCEPTS[DEFAULT_HERO_CONCEPT];
  return [
    {
      rel: "preload",
      as: "image",
      href: art.mobileWebp,
      type: "image/webp",
      media: "(max-width: 767px)",
      fetchpriority: "high",
    },
    {
      rel: "preload",
      as: "image",
      href: art.desktopWebp,
      type: "image/webp",
      media: "(min-width: 768px)",
      fetchpriority: "high",
    },
  ];
}

export function Hero({
  concept = DEFAULT_HERO_CONCEPT,
  copy,
}: {
  concept?: string;
  /* The four lines of copy belong to the season, not to this component: the
     homepage loader resolves them from the dated schedule table and passes them
     in, so a seasonal flip changes the words and the art in one place. */
  copy: HeroCopy;
}) {
  const art = HERO_CONCEPTS[concept] ?? HERO_CONCEPTS[DEFAULT_HERO_CONCEPT];
  const light = art.tone === "light";
  const scrim = art.scrim === "light";

  /* Scrims are tinted opposite to the text tone: a soft midnight wash under the
     cream and gold type over lit artwork, a soft white wash under the charcoal
     type over sunlit artwork. Concept B renders none so the light shaft reads.
     Class names are written out in full because Tailwind only generates the
     utilities it can find as literal text. */
  const scrimTopClass = light
    ? "absolute inset-0 bg-gradient-to-b from-midnight/75 via-midnight/35 to-transparent sm:hidden"
    : "absolute inset-0 bg-gradient-to-b from-soft-white/60 via-soft-white/30 to-transparent sm:hidden";
  const scrimSideClass = light
    ? "absolute inset-0 hidden bg-gradient-to-r from-midnight/65 via-midnight/20 to-transparent sm:block"
    : "absolute inset-0 hidden bg-gradient-to-r from-soft-white/45 via-soft-white/15 to-transparent sm:block";

  /* CTA colour follows the concept: oxblood on the Christmas art, warm stone on
     the January Reset art, both with cream text. Written out in full so Tailwind
     generates the utilities. */
  const ctaClass =
    art.ctaTone === "stone"
      ? "bg-warm-stone hover:bg-warm-stone-deep"
      : "bg-burgundy hover:bg-burgundy-deep";

  const eyebrowClass = light ? "text-antique-gold" : "text-burgundy";
  const headlineClass = light ? "text-soft-white" : "text-midnight";
  const subClass = light ? "text-soft-white/85" : "text-midnight/80";

  return (
    <section className="relative isolate overflow-hidden bg-soft-white">
      {/* Editorial lifestyle hero image - LCP: explicit dimensions prevent CLS.
          The 4:5 mobile crop is served below 768px, webp first with the jpg
          fallback. */}
      <picture>
        <source
          media="(max-width: 767px)"
          srcSet={art.mobileWebp}
          type="image/webp"
        />
        <source
          media="(max-width: 767px)"
          srcSet={art.mobileJpg}
          type="image/jpeg"
        />
        <source srcSet={art.desktopWebp} type="image/webp" />
        <img
          src={art.desktopJpg}
          alt={art.alt}
          width={1600}
          height={1100}
          fetchpriority="high"
          loading="eager"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>

      {/* Readability scrim, anchored to the headline block: top weighted on small
          screens where the text sits in the top third, left weighted from sm up
          so the artwork keeps its depth on the right. */}
      {scrim && (
        <>
          <div className={scrimTopClass} />
          <div className={scrimSideClass} />
        </>
      )}

      {/* Band height. On a phone the hero is capped so the headline, the CTA and
          the top of SHOP THE EDITS are all reachable without scrolling past a
          full screen of artwork: 58vh, with a 360px floor (short viewports) and a
          520px ceiling (very tall ones). From sm up the band goes back to its
          content driven height, unchanged. */}
      <div className="relative mx-auto flex h-[58vh] max-h-[520px] min-h-[360px] w-full max-w-7xl flex-col justify-start px-4 pb-8 pt-8 sm:h-auto sm:max-h-none sm:min-h-[600px] sm:px-6 sm:pb-12 sm:pt-16 lg:min-h-[680px] lg:px-8 lg:pt-24">
        {/* The headline block lives in the left third and stays top anchored:
            the upper two thirds are the calm zone of all three crops. */}
        <div className="w-full max-w-[24rem] sm:max-w-[25rem] lg:max-w-[28rem]">
          <p className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-antique-gold" />
            <span
              className={`text-[0.7rem] font-semibold uppercase tracking-[0.28em] sm:text-xs ${eyebrowClass}`}
            >
              {copy.eyebrow}
            </span>
          </p>

          <h1
            className={`mt-3 font-serif text-[2.1rem] font-semibold leading-[1.08] sm:mt-5 sm:text-5xl lg:text-[3.4rem] ${headlineClass}`}
          >
            {copy.headline}
          </h1>

          <p
            className={`mt-3 text-base leading-relaxed sm:mt-5 sm:text-lg ${subClass}`}
          >
            {copy.sub}
          </p>

          <div className="mt-5 sm:mt-7">
            <a
              href={copy.ctaHref}
              className={`inline-block w-full rounded-full px-8 py-3.5 text-center text-sm font-semibold uppercase tracking-[0.12em] text-soft-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold focus-visible:ring-offset-2 focus-visible:ring-offset-midnight sm:w-auto ${ctaClass}`}
            >
              {copy.ctaLabel}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
