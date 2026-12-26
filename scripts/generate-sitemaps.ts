/**
 * Sitemap Generation Script
 * 
 * Generates all sitemap XML files into `public/` at build time.
 * Run: bun run scripts/generate-sitemaps.ts
 */
import { neon } from "@neondatabase/serverless";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
// The published "Shop the Edit" collections come from the `edits` table, the
// same place the pages read them from (collection admin, phase 1), so a new
// published edit lands in the sitemap with it and a draft never does.
// Pinterest landing pages (/pin/<slug>) come from the pin manifest for the same
// reason: a page that ships in the repo ships in the sitemap with it.
import pinsManifest from "../src/data/pins/manifest.json";
// The public room list is shared with the site routes, so a hidden room can
// never be listed here even though its products are active in the database.
import { isRoomListed, publicRoomSlugs } from "../src/lib/room-visibility";
// Every product page a list page serves (/valentine-decor, /closet-organization
// and the lists that follow them) comes from the one LIST_PAGES source the
// routes themselves read (src/lib/list-products.ts), so a new list lands in the
// sitemap with no second edit. Owner decision 118, 2026-12-13: every product
// page that exists belongs in the sitemap.
import { getAllListProducts, getListProduct } from "../src/lib/list-products";
// Retired collection pages answer a permanent redirect (src/lib/legacy-redirects.ts),
// so they must not be advertised in a sitemap: a sitemap is a list of pages we
// want indexed, and a URL that 301s is not one of them.
import {
  CANONICAL_ROOM_SLUGS,
  RETIRED_COLLECTION_SLUGS,
} from "../src/lib/legacy-redirects";
// AdSense fix 8 (owner, 2026-12-21): the four season collection pages serve
// noindex, follow, so they come out of this sitemap with the same list the
// route reads (src/lib/noindex-pages.ts).
import {
  NOINDEX_COLLECTION_SLUGS,
  NOINDEX_PIN_SLUGS,
} from "../src/lib/noindex-pages";

const SITE_URL = "https://evergreenhouse.co";

/**
 * A sitemap must never list a URL that 404s, so each list product page is
 * checked before it goes in. SITEMAP_VERIFY_BASE points the check at a preview
 * while a page is built but not deployed yet.
 *
 * The live fetch alone is not enough: a `/product/` page that ships in the same
 * build is not deployed when this runs, so the fetch answers 404 and the URL
 * used to be dropped from that deploy's sitemap, arriving one deploy late.
 * A non-200 is now cross-checked against the build's own route table: the
 * `/product/$slug` route resolves a list piece through `getListProduct(slug)`
 * (src/lib/list-products.ts), so a slug that function answers for is a page
 * this build really serves. Only a candidate that is neither live nor in the
 * local route table is dropped, and every drop is still named in the log.
 */
const VERIFY_BASE = (process.env.SITEMAP_VERIFY_BASE || SITE_URL).replace(
  /\/$/,
  "",
);

type ListProductUrl = {
  path: string;
  lastmod: string;
  name: string;
  image: string | null;
};

type VerifyResult = {
  kept: ListProductUrl[];
  verifiedLive: number;
  keptFromLocal: number;
  dropped: { path: string; reason: string }[];
};

async function keepLiveOrLocal(
  urls: ListProductUrl[],
): Promise<VerifyResult> {
  const live = new Set<string>();
  const failures = new Map<string, string>();
  let cursor = 0;
  const worker = async () => {
    for (;;) {
      const index = cursor++;
      if (index >= urls.length) return;
      const { path } = urls[index];
      try {
        const res = await fetch(`${VERIFY_BASE}${path}`, { redirect: "follow" });
        if (res.status === 200) live.add(path);
        else failures.set(path, `HTTP ${res.status}`);
      } catch (error) {
        failures.set(path, (error as Error).message);
      }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);

  const kept: ListProductUrl[] = [];
  const dropped: { path: string; reason: string }[] = [];
  let verifiedLive = 0;
  let keptFromLocal = 0;

  for (const url of urls) {
    if (live.has(url.path)) {
      verifiedLive += 1;
      kept.push(url);
      continue;
    }
    // Not live yet: ask the route's own resolver whether this build serves the
    // page. getListProduct is the exact lookup /product/$slug runs, so a slug
    // it answers for is a page that exists here, not a guess.
    const slug = url.path.replace(/^\/product\//, "");
    if (getListProduct(slug)) {
      keptFromLocal += 1;
      kept.push(url);
      continue;
    }
    const reason = failures.get(url.path) || "not in this build";
    dropped.push({ path: url.path, reason });
    console.warn(`  left out ${url.path}: ${reason}`);
  }

  return { kept, verifiedLive, keptFromLocal, dropped };
}

// Canonical product URL slug: seo_slug wins when set, exactly as
// src/routes/product/$slug.tsx resolves it (p.seo_slug || productNameToSlug(p.name)).
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function today(): string {
  return new Date().toISOString().split("T")[0];
}

function formatDate(d: unknown): string {
  if (!d) return today();
  try {
    const date = d instanceof Date ? d : new Date(String(d));
    if (isNaN(date.getTime())) return today();
    return date.toISOString().split("T")[0];
  } catch {
    return today();
  }
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface ProductRow {
  id: number;
  name: string;
  seo_slug: string | null;
  image_url: string | null;
  room: string;
  updated_at: string;
}

interface CollectionRow {
  slug: string;
  updated_at: string;
}

interface EditSlugRow {
  slug: string;
}

async function main() {
  const dbUrl = (process.env.DATABASE_URL || "").replace(/^["']|["']$/g, "");
  if (!dbUrl) {
    console.error("DATABASE_URL not set - skipping sitemap generation");
    process.exit(0);
  }

  const db = neon(dbUrl);
  const publicDir = join(import.meta.dir, "..", "public");
  mkdirSync(publicDir, { recursive: true });

  const dateStr = today();

  // ── Fetch data ──
  console.log("Fetching products...");
  const productRows = await db`
    SELECT id, name, seo_slug, image_url, room, updated_at 
    FROM products 
    WHERE is_active = true 
    ORDER BY id
  ` as unknown as ProductRow[];

  console.log(`Found ${productRows.length} active products`);

  // List product pages: the pieces on a list page, which are not products-table
  // rows. A slug the products table already serves is not listed twice.
  const tableSlugs = new Set(
    productRows.map((p) => p.seo_slug || slugify(p.name)),
  );
  const listProductUrls: ListProductUrl[] = getAllListProducts()
    .filter((p) => !tableSlugs.has(p.slug))
    .map((p) => ({
      path: `/product/${p.slug}`,
      lastmod: formatDate(p.verified),
      name: p.display_title,
      image: p.image_url,
    }));
  console.log(
    `Checking ${listProductUrls.length} list product pages at ${VERIFY_BASE}...`,
  );
  const listCheck = await keepLiveOrLocal(listProductUrls);
  const liveListProductUrls = listCheck.kept;
  console.log(
    `  ${listCheck.verifiedLive} answer 200 live, ${listCheck.keptFromLocal} kept from local source, ${listCheck.dropped.length} dropped`,
  );

  console.log("Fetching collections...");
  const collectionRows = await db`
    SELECT slug, updated_at 
    FROM collections 
    WHERE is_active = true 
    ORDER BY slug
  ` as unknown as CollectionRow[];

  console.log(`Found ${collectionRows.length} active collections`);

  // A collection whose page redirects is not a page we want indexed. The nine
  // shopping rooms answer 301 to /room/<slug> (shop audit item 5) and are
  // already listed in sitemap-rooms.xml, so they come out of this one.
  const retiredSlugs = new Set([
    ...RETIRED_COLLECTION_SLUGS,
    ...CANONICAL_ROOM_SLUGS,
    ...NOINDEX_COLLECTION_SLUGS,
  ]);
  const liveCollectionRows = collectionRows.filter(
    (c) => !retiredSlugs.has(c.slug),
  );
  console.log(
    `  ${liveCollectionRows.length} listed, ${collectionRows.length - liveCollectionRows.length} retired and redirecting`,
  );

  console.log("Fetching published edits...");
  const editRows = await db`
    SELECT slug
    FROM edits
    WHERE status = 'published'
    ORDER BY sort_order, id
  ` as unknown as EditSlugRow[];

  console.log(`Found ${editRows.length} published edits`);

  // Unique rooms from products, minus any room that is not approved as public
  // (src/lib/room-visibility.ts). A room page that 404s must not be in a sitemap.
  // UNLISTED_ROOMS (spring, summer; owner call 2026-12-26) stay live at their
  // own URLs but come out of this sitemap with every other listing.
  const rooms = publicRoomSlugs(productRows.map((p) => p.room)).filter(isRoomListed);

  // ── 1. Sitemap Index ──
  const sitemapIndex = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${SITE_URL}/sitemap-pages.xml</loc>
    <lastmod>${dateStr}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-products.xml</loc>
    <lastmod>${dateStr}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-rooms.xml</loc>
    <lastmod>${dateStr}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-collections.xml</loc>
    <lastmod>${dateStr}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${SITE_URL}/sitemap-images.xml</loc>
    <lastmod>${dateStr}</lastmod>
  </sitemap>
</sitemapindex>`;

  writeFileSync(join(publicDir, "sitemap.xml"), sitemapIndex);
  console.log("Wrote sitemap.xml (index)");

  // ── 2. Static Pages Sitemap ──
  // Two URLs are deliberately absent (owner brief, 2026-11-30): /styles answers
  // a permanent redirect to /collections (decision 37), so it is not a page we
  // want indexed, and /search is a thin utility page still carrying `noindex`
  // on the page itself. Neither may be added back here.
  //
  // /seasonal is back in this list as of 2026-12-01: rebuilt as the January
  // Reset landing page it is a real page with its own hero, its `noindex` gone
  // (src/routes/seasonal.tsx), and the Rooms hub carries a tile pointing at it.
  const staticPages = [
    { loc: "/", priority: "1.0", changefreq: "daily" },
    { loc: "/rooms", priority: "0.9", changefreq: "weekly" },
    { loc: "/seasonal", priority: "0.9", changefreq: "weekly" },
    { loc: "/apparel", priority: "0.8", changefreq: "weekly" },
    { loc: "/collections", priority: "0.9", changefreq: "weekly" },
    { loc: "/editors-picks", priority: "0.8", changefreq: "daily" },
    { loc: "/about", priority: "0.6", changefreq: "monthly" },
    { loc: "/contact", priority: "0.5", changefreq: "monthly" },
    { loc: "/terms", priority: "0.4", changefreq: "monthly" },
    { loc: "/affiliate-disclosure", priority: "0.4", changefreq: "monthly" },
    { loc: "/privacy", priority: "0.4", changefreq: "monthly" },
    { loc: "/blog", priority: "0.8", changefreq: "weekly" },
    {
      loc: "/stocking-stuffers",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/secret-santa",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/new-years-eve",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/stocking-men",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/stocking-teen-boys",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/stocking-teen-girls",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/new-year-organized-home",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/meal-prep-kitchen-reset",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/small-space-home-fitness",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/wellness-at-home",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/closet-organization",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/pantry-organization",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/kids-room-makeovers",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/teen-rooms",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/gifts-for-her",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/small-bathroom-organization",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      /* The Laundry Room (owner decision 121, 2026-12-14): a real room page, so
         it belongs in the sitemap alongside the other list pages. */
      loc: "/laundry-room",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      /* My Amazon Lists (owner decision 127, 2026-12-16): the one page that
         collects every storefront list. Linked from the footer only. */
      loc: "/amazon-lists",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/valentine-decor",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/self-care-gifts",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      loc: "/galentines-day-gifts",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      /* The 2027 Vision Board (Crystal, 2026-12-25): a list page in the
         /new-years-eve family, so it belongs in the sitemap with the others. */
      loc: "/vision-board",
      priority: "0.8",
      changefreq: "weekly",
    },
    {
      /* The Teen Rooms companion post (owner decision 127, 2026-12-16): a real
         page in this build, so it belongs here with the other Journal posts. */
      loc: "/blog/teen-rooms-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      /* The Laundry Room companion post (Crystal's ruling 2026-12-19): a real
         page in this build, so it belongs here with the other Journal posts. */
      loc: "/blog/laundry-room-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      /* The Kids Room Makeovers companion post (Crystal's ruling 2026-12-19:
         headline 1): a real page in this build, so it belongs here with the
         other Journal posts. */
      loc: "/blog/kids-room-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      /* The Small Bathroom companion post (Crystal's pick 2026-12-20:
         headline 1): a real page in this build, so it belongs here with the
         other Journal posts. */
      loc: "/blog/small-bathroom-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/the-january-reset-room-by-room-checklist",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/the-dining-room-we-actually-eat-in",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/a-january-reset-for-the-house-and-the-budget",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      /* The Bill Calendar post (Crystal's, goes live Monday, December 28,
         2026): a real page in this build, so it belongs here with the other
         Journal posts. */
      loc: "/blog/the-bill-calendar-budgeting-paycheck-first",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      /* The Home Office post (owner decision 188, 2026-12-26): Monday,
         January 4, 2027. A real page in this build, so it belongs here with
         the other Journal posts. */
      loc: "/blog/home-office-organization-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/the-reset-list-17-finds",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/closet-organization-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/valentine-decor-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/self-care-gifts-for-her",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/galentines-day-gifts",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/pantry-organization-ideas",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/new-years-eve-at-home",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/secret-santa-gifts-under-25",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/cheap-things-that-make-your-home-look-expensive",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/cozy-fall-decor-finds",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/cozy-neutral-holiday-decor-finds",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/how-to-make-your-bed-look-expensive",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/divorce-organization-paperwork-system",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/meal-planning-tight-grocery-budget",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/90-minute-life-admin-reset",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/20-minute-home-reset-adhd-moms",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/sunday-reset-meal-plan-tidy",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/cut-grocery-bill-200",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/cheap-high-protein-meals",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/20-minute-adhd-home-reset",
      priority: "0.7",
      changefreq: "monthly",
    },
    {
      loc: "/blog/cleaning-systems-adhd-brains",
      priority: "0.7",
      changefreq: "monthly",
    },
  ];
  // Shop the Edit landing pages: /collections/<edit-slug>, one per published
  // edit row, in curated order.
  for (const edit of editRows) {
    staticPages.push({
      loc: `/collections/${edit.slug}`,
      priority: "0.8",
      changefreq: "weekly",
    });
  }

  // Pinterest landing pages: /pin/<pin-slug>, one per live pin. AdSense fix 8
  // (owner, 2026-12-21) noindexed the five pin pages, so they are listed here
  // and then dropped by the noindex filter below (fix 7 follow-up, 2026-12-22).
  for (const pin of pinsManifest.pages) {
    staticPages.push({
      loc: `/pin/${pin.slug}`,
      priority: "0.5",
      changefreq: "weekly",
    });
  }

  // Anything noindexed in src/lib/noindex-pages.ts stays out of the pages
  // sitemap, so a rebuild cannot put it back.
  const noindexPaths = new Set([
    ...NOINDEX_PIN_SLUGS.map((slug) => `/pin/${slug}`),
    ...NOINDEX_COLLECTION_SLUGS.map((slug) => `/collection/${slug}`),
  ]);
  const listedPages = staticPages.filter((p) => !noindexPaths.has(p.loc));
  console.log(
    `sitemap-pages.xml: ${listedPages.length} URLs written, ${staticPages.length - listedPages.length} noindexed and left out`,
  );

  const pagesSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listedPages.map((p) => `  <url>
    <loc>${SITE_URL}${p.loc}</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join("\n")}
</urlset>`;

  writeFileSync(join(publicDir, "sitemap-pages.xml"), pagesSitemap);
  console.log("Wrote sitemap-pages.xml");

  // ── 3. Products Sitemap ──
  const productsXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[
    ...productRows.map((p) => {
      const slug = p.seo_slug || slugify(p.name);
      return { path: `/product/${slug}`, lastmod: formatDate(p.updated_at) };
    }),
    ...liveListProductUrls,
  ].map((p) => `  <url>
    <loc>${SITE_URL}${xmlEscape(p.path)}</loc>
    <lastmod>${p.lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`).join("\n")}
</urlset>`;

  writeFileSync(join(publicDir, "sitemap-products.xml"), productsXml);
  console.log("Wrote sitemap-products.xml");

  // One line a build log can be read at a glance: every product URL written,
  // and of the list pages, how each was cleared.
  console.log(
    `sitemap-products.xml: ${productRows.length + liveListProductUrls.length} URLs written (${productRows.length} table products, ${liveListProductUrls.length} list product pages: ${listCheck.verifiedLive} verified live, ${listCheck.keptFromLocal} kept from local source, ${listCheck.dropped.length} dropped)`,
  );
  if (listCheck.dropped.length) {
    console.warn(
      `  dropped list product pages: ${listCheck.dropped
        .map((d) => `${d.path} (${d.reason})`)
        .join(", ")}`,
    );
  }

  // ── 4. Rooms Sitemap ──
  const roomsXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rooms.map((room) => `  <url>
    <loc>${SITE_URL}/room/${xmlEscape(room)}</loc>
    <lastmod>${dateStr}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join("\n")}
</urlset>`;

  writeFileSync(join(publicDir, "sitemap-rooms.xml"), roomsXml);
  console.log("Wrote sitemap-rooms.xml");

  // ── 5. Collections Sitemap ──
  const collectionsXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${liveCollectionRows.map((c) => {
    const lastmod = formatDate(c.updated_at);
    return `  <url>
    <loc>${SITE_URL}/collection/${xmlEscape(c.slug)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
  }).join("\n")}
</urlset>`;

  writeFileSync(join(publicDir, "sitemap-collections.xml"), collectionsXml);
  console.log("Wrote sitemap-collections.xml");

  // ── 6. Image Sitemap ──
  const withImages = productRows.filter((p) => p.image_url);
  const imagesXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[
    ...withImages.map((p) => ({
      path: `/product/${p.seo_slug || slugify(p.name)}`,
      name: p.name,
      image: p.image_url,
    })),
    ...liveListProductUrls.filter((p) => p.image),
  ].map((p) => `  <url>
    <loc>${SITE_URL}${xmlEscape(p.path)}</loc>
    <image:image>
      <image:loc>${xmlEscape(p.image!)}</image:loc>
      <image:title>${xmlEscape(p.name)}</image:title>
    </image:image>
  </url>`).join("\n")}
</urlset>`;

  writeFileSync(join(publicDir, "sitemap-images.xml"), imagesXml);
  console.log(`Wrote sitemap-images.xml (${withImages.length + liveListProductUrls.filter((p) => p.image).length} images)`);

  console.log("\n✅ All sitemaps generated successfully!");
}

main().catch((err) => {
  console.error("Sitemap generation failed:", err);
  process.exit(1);
});
