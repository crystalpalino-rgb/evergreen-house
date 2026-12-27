import { createFileRoute } from "@tanstack/react-router";
import { ROOM_GRID, ROOM_GRID_CELL } from "~/lib/room-grid";

import { AmazonDisclosure } from "~/components/AmazonDisclosure";
import { Breadcrumbs } from "~/components/Breadcrumbs";
import { ChecklistSignup } from "~/components/ChecklistSignup";
import { EmailSignup } from "~/components/EmailSignup";
import { JournalFindCard } from "~/components/JournalFindCard";
import { SITE_NAME, SITE_URL } from "~/lib/schema";
import { generateStaticMetadata } from "~/lib/seo";

/**
 * Blog post: "Home Office Organization Ideas: A Desk That Starts the Week Calm".
 *
 * Built from the owner-approved draft
 * /home/team/shared/content/home-office-post-draft-2026-12-26.md (Crystal's
 * approval, 2026-12-26, owner decision 188; slot Monday, January 4, 2027),
 * body copy used verbatim, ten pieces and no desk as an eleventh.
 *
 * Product facts (ASIN, display name, price, rating, review count, product
 * path, image) are the live products table read 2026-12-26 and match the
 * draft's chosen-products table exactly: eight pieces read December 25, 2026
 * and two (ids 294 and 293) read December 10, 2026. They are hardcoded here on
 * purpose: the page is static editorial content and must not depend on catalog
 * state.
 *
 * Every numbered piece points at its own /product/<slug> page, and the card
 * grid of ten sits directly after item 10, as the draft places it. One
 * AmazonDisclosure sits above the first shoppable link. The hero is the home
 * office room page's own art (/images/home-office.jpg, JPEG only, no WebP).
 *
 * The post is live at its URL now and joins the Journal index by itself on
 * Monday, January 4, 2027, through src/lib/blog-schedule.ts.
 */

const BLOG_SLUG = "home-office-organization-ideas";
const BLOG_PATH = `/blog/${BLOG_SLUG}`;
const DATE_PUBLISHED = "2027-01-04";
const DATE_PUBLISHED_LABEL = "January 4, 2027";
const AUTHOR_NAME = "Crystal Costa";

const TITLE = "Home Office Organization Ideas: A Desk That Starts Calm";
const H1 = "Home Office Organization Ideas: A Desk That Starts the Week Calm";
const META_DESCRIPTION =
  "Home office organization ideas for the first Monday of 2027: ten pieces for the desk, $188.87 together, every price read live December 2026.";

const HERO_JPG = "/images/home-office.jpg";
const HERO_WIDTH = 1254;
const HERO_HEIGHT = 836;
const HERO_ALT =
  "A light wooden home office desk with an open laptop, a tablet, reading glasses on a folder and a small potted plant beside a mesh pencil cup, with a bright window behind.";

type PostItem = {
  asin: string;
  /** Clean human title, the display name the draft's table carries. */
  title: string;
  rating: number;
  reviews: number;
  price: string;
  /** "YYYY-MM-DD", the day the listing was read. */
  verified: string;
  product_path: string;
  image_url: string;
  /** The live card line the /room/office page shows. */
  note: string;
};

/** The ten pieces, in the draft's numbered order 1 to 10. */
const ITEMS: PostItem[] = [
  {
    asin: "B0919PZYC1",
    title: "Wolaile Leather Desk Pad, 36 x 17 in, Off-White",
    rating: 4.8,
    reviews: 2082,
    price: "$22.48",
    verified: "2026-12-25",
    product_path: "/product/wolaile-leather-desk-pad-36-x-17-in-off-white",
    image_url:
      "https://m.media-amazon.com/images/I/618crvbG6iL._AC_SL1500_.jpg",
    note: "A 36 by 17 inch desk pad in off-white leather that gives a keyboard and mouse one clean, wipeable surface.",
  },
  {
    asin: "B0C7BZC8X3",
    title: "Nulaxy Dual Folding Phone Stand, Gold",
    rating: 4.7,
    reviews: 83077,
    price: "$11.99",
    verified: "2026-12-25",
    product_path: "/product/nulaxy-dual-folding-phone-stand-gold",
    image_url:
      "https://m.media-amazon.com/images/I/61pKoGfNyOL._AC_UF1000,1000_QL80_.jpg",
    note: "A folding aluminum phone stand in gold that holds a phone upright for a call and folds flat after.",
  },
  {
    asin: "B0BB923VLL",
    title: "STORi SimpleSort Drawer Organizers, 18 Piece",
    rating: 4.8,
    reviews: 7843,
    price: "$29.99",
    verified: "2026-12-25",
    product_path: "/product/stori-simplesort-drawer-organizers-18-piece",
    image_url:
      "https://m.media-amazon.com/images/I/71H9p+gsGIL._AC_UF894,1000_QL80_.jpg",
    note: "Eighteen clear stackable trays that sort a desk drawer into clips, cords, pens and the small things.",
  },
  {
    asin: "B08KQLKWP6",
    title: "Smartish Magnetic Cord Holder, Cable Wrangler, Pink",
    rating: 4.6,
    reviews: 5245,
    price: "$22.49",
    verified: "2026-12-25",
    product_path:
      "/product/smartish-magnetic-cord-holder-cable-wrangler-pink",
    image_url:
      "https://m.media-amazon.com/images/I/71iSJ1Ra+VL._AC_UF894,1000_QL80_.jpg",
    note: "A magnetic clip that holds the charging cable where you drop it, so it never slides behind the desk.",
  },
  {
    asin: "B0C8MWRWS3",
    title: "LEKETREE 5-Tier Paper Tray, White",
    rating: 4.6,
    reviews: 2372,
    price: "$26.09",
    verified: "2026-12-25",
    product_path: "/product/leketree-5-tier-paper-tray-white",
    image_url:
      "https://m.media-amazon.com/images/I/71xl+dVRG1L._AC_UF894,1000_QL80_.jpg",
    note: "Five white paper trays stacked on a file holder, so the pile on the desk becomes one tidy vertical stack.",
  },
  {
    asin: "B00JVFY9ES",
    title: "Kate Spade Gold Stripe File Folders, Set of 6",
    rating: 4.8,
    reviews: 1145,
    price: "$17.95",
    verified: "2026-12-10",
    product_path:
      "/product/kate-spade-new-york-file-folder-set-of-6-letter-size-filing-organizers-gold-stripe-pack-of-standard-size-paper-durable-t",
    image_url:
      "https://m.media-amazon.com/images/I/614D2o205YL._AC_SL1500_.jpg",
    note: "Six letter size folders with a thin gold stripe, tabbed for labels.",
  },
  {
    asin: "B0D2WG1728",
    title: "ZICOTO Undated Daily Planner, Camel",
    rating: 4.7,
    reviews: 845,
    price: "$12.99",
    verified: "2026-12-25",
    product_path: "/product/zicoto-undated-daily-planner-camel",
    image_url:
      "https://m.media-amazon.com/images/I/81NnYTAhI6L._AC_UF894,1000_QL80_.jpg",
    note: "An undated daily planner in camel with an hourly schedule and a spiral spine that lies flat on the desk.",
  },
  {
    asin: "B0CZRGK82P",
    title: "TSFPapier Lined Journal Notebook, Khaki, B5",
    rating: 4.8,
    reviews: 896,
    price: "$16.99",
    verified: "2026-12-25",
    product_path: "/product/tsfpapier-lined-journal-notebook-khaki-b5",
    image_url:
      "https://m.media-amazon.com/images/I/81-Exp0pZIL._AC_SL1500_.jpg",
    note: "A khaki B5 lined journal with a PU leather cover and 160 pages, sized to fit a tote without weighing it down.",
  },
  {
    asin: "B08C9L9N65",
    title: "WRITECH Retractable Highlighters, Vintage Colors, 6 Pack",
    rating: 4.7,
    reviews: 1340,
    price: "$7.99",
    verified: "2026-12-25",
    product_path:
      "/product/writech-retractable-highlighters-vintage-colors-6-pack",
    image_url:
      "https://m.media-amazon.com/images/I/71qHpKNu99L._AC_UF894,1000_QL80_.jpg",
    note: "Six retractable highlighters in vintage tones, no caps to lose and a chisel tip for notes and planner blocks.",
  },
  {
    asin: "B0C4JTPPYY",
    title: "LED Desk Lamp with Clamp",
    rating: 4.5,
    reviews: 8623,
    price: "$19.91",
    verified: "2026-12-10",
    product_path:
      "/product/led-desk-lamp-for-office-home-eye-caring-desk-light-with-stepless-dimming-adjustable-flexible-gooseneck-10w-usb-adapter-",
    image_url:
      "https://m.media-amazon.com/images/I/71Xa0fzUiGL._AC_SL1500_.jpg",
    note: "A clamp lamp that bends light onto the desk and leaves the outlet open.",
  },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "December 25, 2026" from the item's "YYYY-MM-DD" verified date. */
function verifiedDayLabel(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${day}, ${year}`;
}

const OPENING = [
  "The first Monday back at work is January 4 this year, and the desk is where the new year lands first. By then the desk has had a month of being the place where everything got put down: the receipts, the tape, the cards that never got sent, three pens that may or may not still work.",
  "A home office reset does not need a renovation or a new desk. It needs the surface cleared and the small things given a home, which is about an hour of work and $188.87 of stuff if you buy all ten. Every price and rating below was read on Amazon in December 2026 and is on the home office page today.",
];

const RESET_HEADING = "What a desk reset is, and what it is not";
const RESET_PARAGRAPHS = [
  "A reset is not a makeover. It is deciding where each thing on the desk lives, then putting it there once. The order matters. The surface comes first because you cannot sort a drawer while the desk is covered. The drawer comes next because that is where the clutter hides. The paper comes after that because it is the pile that actually gets tall. The week comes after that, because a planner only works if the pen and the highlighter are sitting next to it. And the light comes last, because it is the one thing that makes the other nine look like a desk you want to sit at.",
  "What I left out: the desk itself, the shelving, the screens, and anything that costs more than the rest of the list put together. There are 52 pieces on the home office page and this is the ten I would start with. Every one of them is under $30.",
];

const CHECKS_HEADING = "The checks behind every number";
const CHECKS_PARAGRAPHS = [
  "All ten were read on their live listings in December 2026: eight on December 25 and two on December 10. All ten came back at 4.5 stars or better with a live buy box, and the list ships at ten with nothing padded to get there. The pieces run from $7.99 to $29.99 and come to $188.87 together. The median price is $18.93. Ratings run from 4.5 to 4.8. Review counts run from 845 to 83,077. Nothing is rounded up, and every figure below is the number that was on the listing that day, which is the number the home office page shows today.",
  "Three things worth saying plainly.",
  "The thinnest sample here is the ZICOTO planner at 845 ratings, with the TSFPapier journal behind it at 896. Both are solid numbers for a planner and a notebook. Neither is a six figure sample like the phone stand.",
  "The lowest rating on the list is the LED desk lamp at 4.5 stars, from 8,623 ratings. It stays because it is the only desk lamp on the office page, and because a clamp lamp is the answer when the desk is small.",
  "The biggest sample is the Nulaxy phone stand at 83,077 ratings, then the STORi drawer organizers at 7,843. When a phone stand has been bought and rated that many times, the risk is not the stand. It is whether it holds your phone in its case.",
  "All ten read In Stock with nothing low. There is nothing here to hurry you.",
];

type ProsePiece = {
  /** The bold numbered opening, exactly as the draft prints it. */
  lead: string;
  /** The paragraph after the bold opening, before the product link. */
  body: string;
  /** The /product/<slug> page for this piece. */
  href: string;
};

const PIECES: ProsePiece[] = [
  {
    lead: "1. Wolaile Leather Desk Pad, 36 x 17 in, Off-White, $22.48.",
    body: "4.8 stars from 2,082 ratings. Before anything gets sorted, the surface needs a boundary. This is a 36 by 17 inch desk pad in off-white leather, wide enough for a keyboard and a mouse side by side, and waterproof, so coffee lands on it and wipes off instead of soaking into the desk. A pad does the quiet work in a January reset: everything on the desk now sits inside one rectangle, and anything outside it is the pile you actually clear. One of four pieces here at 4.8 stars.",
    href: "/product/wolaile-leather-desk-pad-36-x-17-in-off-white",
  },
  {
    lead: "2. Nulaxy Dual Folding Phone Stand, Gold, $11.99.",
    body: "4.7 stars from 83,077 ratings. The phone is the thing that turns a clear desk back into a mess: it lies on top of the papers, then under them. A folding aluminum stand in gold holds it upright for a call and folds flat when you are done, so the phone has one spot on the desk instead of six. 83,077 ratings is the biggest sample on this list by a mile, and 4.7 stars across that many people is about as safe as an $11.99 purchase gets.",
    href: "/product/nulaxy-dual-folding-phone-stand-gold",
  },
  {
    lead: "3. STORi SimpleSort Drawer Organizers, 18 Piece, $29.99.",
    body: "4.8 stars from 7,843 ratings. Eighteen clear stackable trays in a few sizes, so the drawer stops being a junk drawer. Clear matters here: you can see the clips and the spare charging cable without pulling every tray out. The listing says made in the USA. It is the most expensive piece on this list at $29.99, and 4.8 stars from 7,843 ratings is the strongest combination of rating and sample size here.",
    href: "/product/stori-simplesort-drawer-organizers-18-piece",
  },
  {
    lead: "4. Smartish Magnetic Cord Holder, Cable Wrangler, Pink, $22.49.",
    body: "4.6 stars from 5,245 ratings. One charging cable slides off the desk, takes the charger with it, and you spend the next ten minutes on your knees. A magnetic clip holds the cable end where you drop it. This one is pink, and it is the only cord holder on the office page, so if pink is not your desk, skip it and solve the same job another way. 4.6 stars from 5,245 ratings.",
    href: "/product/smartish-magnetic-cord-holder-cable-wrangler-pink",
  },
  {
    lead: "5. LEKETREE 5-Tier Paper Tray, White, $26.09.",
    body: "4.6 stars from 2,372 ratings. Paper is the reason most desks never get clear. Five white letter trays on a file holder turn the pile into one vertical stack, so the drawer below stays for the small things and the desk surface stays for work. Put the thing you need today in the top tray and the thing you keep meaning to file in the bottom one. It is the only paper tray on the office page. 4.6 stars from 2,372 ratings.",
    href: "/product/leketree-5-tier-paper-tray-white",
  },
  {
    lead: "6. Kate Spade Gold Stripe File Folders, Set of 6, $17.95.",
    body: "4.8 stars from 1,145 ratings. Six letter size folders with a thin gold stripe and tabs for labels, which is the unglamorous piece that decides whether the tray above stays sorted. Give receipts, warranties, school forms and the paperwork you keep meaning to deal with one folder each, and the stack stops being a stack. Manila does the same job, but this is the set that looks like it belongs on a desk you like. 4.8 stars from 1,145 ratings.",
    href: "/product/kate-spade-new-york-file-folder-set-of-6-letter-size-filing-organizers-gold-stripe-pack-of-standard-size-paper-durable-t",
  },
  {
    lead: "7. ZICOTO Undated Daily Planner, Camel, $12.99.",
    body: "4.7 stars from 845 ratings. An undated daily planner in camel with an hourly schedule down the page and a spiral spine that lies flat. Undated is the point in January: start on the fourth, or the twelfth, and nothing is wasted. The hourly column is what keeps the day from turning into one long list, and the camel cover sits with the rest of the warm neutrals on the desk. 4.7 stars from 845 ratings, the smallest sample on this list.",
    href: "/product/zicoto-undated-daily-planner-camel",
  },
  {
    lead: "8. TSFPapier Lined Journal Notebook, Khaki, B5, $16.99.",
    body: "4.8 stars from 896 ratings. A khaki B5 lined journal with a PU leather cover and 160 pages, about 7.2 by 9.6 inches, so it fits a tote without weighing it down. This is the notebook for the meeting notes and the half ideas that arrive mid task, the ones that otherwise end up on the back of an envelope. The same journal comes in pink and brown on the office page if khaki is not your neutral. 4.8 stars from 896 ratings.",
    href: "/product/tsfpapier-lined-journal-notebook-khaki-b5",
  },
  {
    lead: "9. WRITECH Retractable Highlighters, Vintage Colors, 6 Pack, $7.99.",
    body: "4.7 stars from 1,340 ratings. Six retractable highlighters in vintage tones, which is the small thing that makes a paper planner actually get used. No caps to lose, a chisel tip for planner blocks, and colors that sit with a warm desk instead of the usual fluorescent yellow. It is the cheapest piece on this list at $7.99. If you only buy one thing from this post, buy this and start marking the week. 4.7 stars from 1,340 ratings.",
    href: "/product/writech-retractable-highlighters-vintage-colors-6-pack",
  },
  {
    lead: "10. LED Desk Lamp with Clamp, $19.91.",
    body: "4.5 stars from 8,623 ratings. A clamp on desk lamp solves the one problem every small desk has, which is floor space. It grips the edge of the surface, the flexible gooseneck bends the light exactly where your hands are working, and stepless dimming takes it from task light for paperwork down to a soft glow for evening reading. The 10W LED runs cool and the USB adapter keeps the wall outlet free for the laptop. 4.5 stars from 8,623 ratings, the lowest rating on this list.",
    href: "/product/led-desk-lamp-for-office-home-eye-caring-desk-light-with-stepless-dimming-adjustable-flexible-gooseneck-10w-usb-adapter-",
  },
];

/** The draft's sections, each with its numbered pieces in order. */
const PIECE_SECTIONS: { heading: string; pieces: number[] }[] = [
  { heading: "The surface, first", pieces: [0, 1] },
  { heading: "The drawer", pieces: [2, 3] },
  { heading: "The paper", pieces: [4, 5] },
  { heading: "The week", pieces: [6, 7, 8] },
  { heading: "The light", pieces: [9] },
];

const FIRST_HEADING = "What I would do first";
const FIRST_PARAGRAPHS = [
  "Do not buy ten pieces. Buy in this order.",
  "The surface first: the desk pad and the phone stand, $22.48 and $11.99, $34.47 together. That is the hour's work, and the desk already looks different.",
  "Then the drawer: the organizers and the cord holder, $29.99 and $22.49, $52.48 together, which brings you to $86.95.",
  "Then the paper: the tray and the folders, $26.09 and $17.95, $44.04 together, $130.99 total. Then the week: the planner, the journal and the highlighters, $12.99, $16.99 and $7.99, $37.97 together, $168.96 total. And the lamp at $19.91, which is the $188.87.",
  "Measure before you order the two things that have to fit: the desk pad is 36 by 17 inches, and the journal is B5, about 7.2 by 9.6. Ten minutes with a tape measure beats a Saturday returning a box.",
];

const WHERE_HEADING = "Where it all lives";
const WHERE_CLOSING =
  "By the first Monday of January the desk is back to the one thing it has to do: a clear surface, the paper in one place, and a week you can see.";
const CLOSING =
  "Prices and ratings above were read on Amazon in December 2026 and can change. The pieces on the page will be re-read before the next season turns.";

const breadcrumbItems = [
  { label: "Home", href: "/" },
  { label: "Journal", href: "/blog" },
  { label: H1 },
];

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  name: TITLE,
  headline: H1,
  description: META_DESCRIPTION,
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

export const Route = createFileRoute("/blog/home-office-organization-ideas")({
  head: () => {
    const seo = generateStaticMetadata(TITLE, META_DESCRIPTION, BLOG_PATH, {
      image: HERO_JPG,
      imageWidth: HERO_WIDTH,
      imageHeight: HERO_HEIGHT,
      ogType: "article",
      publishedTime: DATE_PUBLISHED,
      author: AUTHOR_NAME,
    });
    return { meta: seo.meta, links: seo.links };
  },
  component: HomeOfficePost,
});

function Prose({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line) => (
        <p
          key={line.slice(0, 40)}
          className="mt-5 text-lg leading-relaxed text-warm-gray"
        >
          {line}
        </p>
      ))}
    </>
  );
}

function HomeOfficePost() {
  const linkClass =
    "text-terracotta underline decoration-beige/40 underline-offset-2 transition-colors hover:text-terracotta-dark";

  return (
    <main>
      <Breadcrumbs items={breadcrumbItems} />
      <article className="bg-cream py-8 sm:py-12">
        {/* The article reads in its 5xl column; every product grid runs at the
            room page width (1600px), so cards are the room card size and a
            lone last card sits left-aligned (owner, 2026-12-27). */}
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
          <header>
            <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-taupe sm:text-sm">
              The Journal
            </p>
            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-warm-dark sm:text-4xl lg:text-[42px]">
              {H1}
            </h1>
            <p className="mt-5 text-xs font-medium uppercase tracking-wide text-taupe">
              <time dateTime={DATE_PUBLISHED}>{DATE_PUBLISHED_LABEL}</time>
              <span className="mx-2 text-beige" aria-hidden="true">
                /
              </span>
              <span>By {AUTHOR_NAME}</span>
            </p>
            <img
              src={HERO_JPG}
              alt={HERO_ALT}
              width={HERO_WIDTH}
              height={HERO_HEIGHT}
              loading="eager"
              decoding="async"
              className="mt-8 h-[250px] w-full rounded-2xl object-cover"
            />
            <Prose lines={OPENING} />
          </header>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {RESET_HEADING}
            </h2>
            <Prose lines={RESET_PARAGRAPHS} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {CHECKS_HEADING}
            </h2>
            <Prose lines={CHECKS_PARAGRAPHS} />
          </section>

          {/* January Reset checklist signup, at the break after the body's own
              sections and before the shoppable links (2026-12-19). */}
          <div className="mt-12">
            <ChecklistSignup />
          </div>

          {/* The post's single Amazon disclosure, before the first shoppable
              link on the page. The cards carry no second one. */}
          <div className="mt-10 border-t border-beige/30 pt-5">
            <AmazonDisclosure
              variant="inline"
              dates={ITEMS.map((item) => item.verified)}
            />
          </div>

          {PIECE_SECTIONS.map((section) => (
            <section key={section.heading} className="mt-12">
              <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
                {section.heading}
              </h2>
              {section.pieces.map((index) => {
                const piece = PIECES[index];
                return (
                  <p
                    key={piece.lead}
                    className="mt-5 text-lg leading-relaxed text-warm-gray"
                  >
                    <strong className="font-semibold text-warm-dark">
                      {piece.lead}
                    </strong>{" "}
                    {piece.body}{" "}
                    <a href={piece.href} className={linkClass}>
                      Product page
                    </a>
                  </p>
                );
              })}
            </section>
          ))}

          </div>

          {/* The draft's card grid: one grid of ten, directly after item 10 and
              before "What I would do first", in the numbered order 1 to 10. */}
          <section className="mt-12" aria-label="The ten pieces">
            <div className={ROOM_GRID}>
              {ITEMS.map((item, i) => (
                <div key={item.asin} className={ROOM_GRID_CELL}>
                  <JournalFindCard
                  asin={item.asin}
                  title={item.title}
                  index={i + 1}
                  rating={item.rating}
                  reviews={item.reviews}
                  price={item.price}
                  verifiedLabel={verifiedDayLabel(item.verified)}
                  note={item.note}
                  href={item.product_path}
                  imageUrl={item.image_url}
                  linkLabel="View this piece"
                  />
                </div>
              ))}
            </div>
          </section>

          <div className="mx-auto max-w-5xl">
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {FIRST_HEADING}
            </h2>
            <Prose lines={FIRST_PARAGRAPHS} />
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold text-warm-dark sm:text-3xl">
              {WHERE_HEADING}
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              Every rating, review count and price above is on the home office
              page, with the date the page carries:{" "}
              <a href="/room/office" className={`font-semibold ${linkClass}`}>
                Home Office
              </a>
              . Fifty two pieces in one grid, prices and ratings checked
              December 2026, and the chips narrow it to Desk Organization,
              Planners &amp; Notebooks, Lighting &amp; Tech and the rest.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              If you want the January list that goes with this one, that is{" "}
              <a
                href="/blog/the-reset-list-17-finds"
                className={`font-semibold ${linkClass}`}
              >
                The Reset List: 17 Finds for a Home That Runs Itself
              </a>
              , and the room by room version is{" "}
              <a
                href="/blog/the-january-reset-room-by-room-checklist"
                className={`font-semibold ${linkClass}`}
              >
                The January Reset: A Room-by-Room Checklist for a Calmer Home
              </a>
              . The kitchen got the same treatment in{" "}
              <a
                href="/blog/kitchen-organization-ideas"
                className={`font-semibold ${linkClass}`}
              >
                Kitchen Organization Ideas
              </a>
              . None of these ten appears in another edit or post on the site.
            </p>
            <p className="mt-5 text-lg leading-relaxed text-warm-gray">
              {WHERE_CLOSING}
            </p>
          </section>

          <p className="mt-12 border-t border-beige/30 pt-6 text-xs italic leading-relaxed text-taupe">
            {CLOSING}
          </p>

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
          />
          </div>
        </div>
      </article>
      <EmailSignup />
    </main>
  );
}
