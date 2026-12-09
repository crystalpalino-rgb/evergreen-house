/**
 * SEO metadata generators for Evergreen House.
 * Every route should use these to produce unique, descriptive metadata per page type.
 */

const SITE_URL = "https://evergreenhouse.co";
const SITE_NAME = "Evergreen House";
/** Site-wide social card. The file is public/og-image.jpg, 1200x800. */
const OG_IMAGE_URL = `${SITE_URL}/og-image.jpg`;
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 800;

/**
 * Absolute-ise a site path. Pinterest (and every other scraper) cannot resolve
 * a relative og:image, so anything not already a full URL is prefixed with the
 * site origin.
 */
export function absoluteUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** Shared OG/Twitter boilerplate merged into every page's meta */
function baseMeta(overrides: {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  ogType?: string;
  ogUrl?: string;
  twitterCard?: "summary" | "summary_large_image";
  /** Per-page social image; defaults to the site-wide og-image.jpg. */
  ogImage?: string;
  /** Real pixel size of ogImage, so the declared dimensions stay truthful. */
  ogImageWidth?: number;
  ogImageHeight?: number;
  /**
   * Open Graph article metadata. Present only on blog posts, which is what
   * makes og:type=article plus article:published_time / article:author.
   */
  article?: { publishedTime?: string | null; author?: string | null };
}) {
  const ogTitle = overrides.ogTitle || overrides.title;
  const ogDesc = overrides.ogDescription || overrides.description;
  const ogType = overrides.ogType || "website";
  const twitterCard = overrides.twitterCard || "summary_large_image";
  const ogImage = absoluteUrl(overrides.ogImage || OG_IMAGE_URL);
  // Declared dimensions follow the file actually referenced: the site-wide
  // card is 1200x800, per-page art states its own size.
  const ogImageWidth = overrides.ogImageWidth || OG_IMAGE_WIDTH;
  const ogImageHeight = overrides.ogImageHeight || OG_IMAGE_HEIGHT;
  const articleMeta = overrides.article
    ? [
        ...(overrides.article.publishedTime
          ? [
              {
                property: "article:published_time",
                content: overrides.article.publishedTime,
              },
            ]
          : []),
        ...(overrides.article.author
          ? [{ property: "article:author", content: overrides.article.author }]
          : []),
      ]
    : [];

  return {
    meta: [
      { title: overrides.title },
      { name: "description", content: overrides.description },
      // Open Graph
      { property: "og:title", content: ogTitle },
      { property: "og:description", content: ogDesc },
      { property: "og:type", content: ogType },
      { property: "og:url", content: overrides.ogUrl || SITE_URL },
      { property: "og:image", content: ogImage },
      { property: "og:image:width", content: String(ogImageWidth) },
      { property: "og:image:height", content: String(ogImageHeight) },
      ...articleMeta,
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "en_US" },
      // Twitter
      { name: "twitter:card", content: twitterCard },
      { name: "twitter:title", content: ogTitle },
      { name: "twitter:description", content: ogDesc },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:site", content: "@evergreenhouse" },
    ] as Array<Record<string, string>>,
    links: [
      { rel: "canonical", href: overrides.ogUrl || SITE_URL },
    ] as Array<Record<string, string>>,
  };
}

/**
 * Generate metadata for a room page (e.g. /room/living-room).
 * When `slug` (the actual URL path segment) is provided it is used verbatim
 * for the canonical/og:url; otherwise it falls back to slugifying the display
 * name so existing callers keep working.
 */
export function generateRoomMetadata(roomName: string, productCount: number, slug?: string) {
  const title = `Timeless ${roomName} Ideas & Decor | Evergreen House`;
  const description = `Shop timeless ${roomName.toLowerCase()} furniture, decor, and organization ideas curated by Evergreen House. ${productCount} editor-approved finds.`;
  return baseMeta({
    title,
    description,
    ogUrl: slug
      ? `${SITE_URL}/room/${slug}`
      : `${SITE_URL}/room/${roomName.toLowerCase().replace(/\s+/g, "-")}`,
  });
}

/**
 * Generate metadata for a collection page (e.g. /collection/cozy-bedroom).
 * When `slug` (the actual URL path segment) is provided it is used verbatim
 * for the canonical/og:url; otherwise it falls back to slugifying the display
 * name so existing callers keep working.
 */
export function generateCollectionMetadata(
  collectionName: string,
  description?: string | null,
  slug?: string
) {
  const title = `${collectionName} - Curated Finds | Evergreen House`;
  const desc =
    description && description.length >= 140 && description.length <= 160
      ? description
      : description && description.length > 0
        ? `${description.slice(0, 157)}...`
        : `Explore our ${collectionName.toLowerCase()} collection - thoughtfully curated home finds that stand the test of time.`;
  return baseMeta({
    title,
    description: desc,
    ogTitle: `${collectionName} - Evergreen House`,
    ogDescription: desc,
    ogUrl: slug
      ? `${SITE_URL}/collection/${slug}`
      : `${SITE_URL}/collection/${collectionName.toLowerCase().replace(/\s+/g, "-")}`,
  });
}

/**
 * Normalize an optional stored text column: trims surrounding whitespace and
 * treats an empty or whitespace-only value as absent, so callers can fall back
 * with `||` instead of rendering a blank title or description.
 */
function storedText(value?: string | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
/**
 * Generate metadata for a standalone product page.
 * When `slug` (the actual URL path segment) is provided it is used verbatim
 * for the canonical/og:url; otherwise it falls back to slugifying the display
 * name so existing callers keep working.
 */
export function generateProductMetadata(
  product: {
    name: string;
    editor_note?: string | null;
    room?: string;
    brand?: string | null;
    seo_title?: string | null;
    seo_description?: string | null;
  },
  slug?: string,
  /**
   * Per-page social image, when the page has a real one of its own. The
   * Valentine product pages pass the listing photo with its measured size, so
   * Pinterest reads a real product image and the declared dimensions are true.
   */
  options?: { image?: string; imageWidth?: number; imageHeight?: number }
) {
  const fallbackDescription = product.room
    ? `Discover the ${product.name}${product.brand ? ` by ${product.brand}` : ""} - a timeless ${product.room} essential curated by Evergreen House.`
    : `Discover the ${product.name} - a timeless home essential curated by Evergreen House.`;
  // Editor-authored SEO copy wins over the templated default; the visible
  // description (editor_note) is the next fallback so nothing regresses.
  const title = storedText(product.seo_title) || `${product.name} | Evergreen House`;
  const description = (
    storedText(product.seo_description) ||
    storedText(product.editor_note) ||
    fallbackDescription
  ).slice(0, 160);
  return baseMeta({
    title,
    description,
    ogUrl: slug
      ? `${SITE_URL}/product/${slug}`
      : `${SITE_URL}/product/${product.name.toLowerCase().replace(/\s+/g, "-")}`,
    ogImage: options?.image,
    ogImageWidth: options?.imageWidth,
    ogImageHeight: options?.imageHeight,
  });
}

/** Generate metadata for a blog post */
export function generateBlogMetadata(post: {
  title: string;
  content?: string | null;
  id?: number;
  created_at?: string;
}) {
  const title = `${post.title} | Evergreen House Journal`;
  const excerpt = post.content
    ? post.content
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\n/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 160)
    : "A blog post from Evergreen House.";
  // article:published_time wants an ISO 8601 stamp; a stored date that will not
  // parse is left out rather than shipped as a broken value.
  const stored = post.created_at ? new Date(post.created_at) : null;
  const publishedTime =
    stored && !Number.isNaN(stored.getTime()) ? stored.toISOString() : undefined;
  return baseMeta({
    title,
    description: excerpt,
    ogType: "article",
    ogUrl: post.id ? `${SITE_URL}/blog/${post.id}` : `${SITE_URL}/blog`,
    twitterCard: "summary",
    article: { publishedTime, author: SITE_NAME },
  });
}

/**
 * Generate metadata for a style page (e.g. /style/modern).
 * When `slug` (the actual URL path segment) is provided it is used verbatim
 * for the canonical/og:url; otherwise it falls back to lowercasing the display
 * name so existing callers keep working.
 */
export function generateStyleMetadata(styleName: string, slug?: string) {
  const title = `${styleName} Home Decor & Inspiration | Evergreen House`;
  const description = `Explore ${styleName.toLowerCase()} home decor and design inspiration - curated finds that embody the ${styleName.toLowerCase()} aesthetic. Editor-approved picks from Evergreen House.`;
  return baseMeta({
    title,
    description,
    ogUrl: slug ? `${SITE_URL}/style/${slug}` : `${SITE_URL}/style/${styleName.toLowerCase()}`,
  });
}

/** Generate static page metadata */
export function generateStaticMetadata(
  pageTitle: string,
  pageDescription: string,
  path: string,
  options?: {
    image?: string;
    imageWidth?: number;
    imageHeight?: number;
    /** "article" on blog posts; omit for ordinary pages. */
    ogType?: "article" | "website";
    /** ISO publish date, e.g. "2026-10-18". Blog posts only. */
    publishedTime?: string;
    /** Byline, e.g. "Crystal Costa". Blog posts only. */
    author?: string;
  }
) {
  const title = `${pageTitle} | Evergreen House`;
  return baseMeta({
    title,
    description: pageDescription,
    ogUrl: `${SITE_URL}${path}`,
    ogType: options?.ogType,
    // Per-post art (Journal heroes) overrides the site-wide og-image.jpg; the
    // declared dimensions follow the file so the tags stay truthful.
    ogImage: options?.image,
    ogImageWidth: options?.imageWidth,
    ogImageHeight: options?.imageHeight,
    article:
      options?.publishedTime || options?.author
        ? { publishedTime: options.publishedTime, author: options.author }
        : undefined,
  });
}

/** Homepage metadata */
export function generateHomeMetadata() {
  return baseMeta({
    title: `${SITE_NAME} - Beautiful Things That Never Go Out of Style`,
    description:
      "Thoughtfully curated home collections to help you create a timeless home. Editor-approved furniture, decor, and organization finds.",
  });
}

export { SITE_URL, SITE_NAME, OG_IMAGE_URL };
