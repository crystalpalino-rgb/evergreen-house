/**
 * Amazon product images accept a size suffix, so a card can offer the browser
 * the pixel widths it actually renders instead of the 1000px+ original.
 *
 * Shared by the two product card renderers (ProductCard on rooms and
 * collections, EditProductCard on the /collections/<slug> edits) so the same
 * image gets the same srcset everywhere. The `src` attribute is unchanged: a
 * browser that does not use srcset still loads the exact listing image URL.
 * Returns {} for any non-Amazon URL (our own `/images/...` art is served at its
 * one real size).
 */
export function amazonImageSrcSet(url: string): {
  srcSet?: string;
  sizes?: string;
} {
  if (!url) return {};
  if (
    url.includes("media-amazon.com") ||
    url.includes("images-amazon.com") ||
    url.includes("ssl-images-amazon.com")
  ) {
    // Strip any Amazon size modifier, including multi-segment ones such as
    // ._AC_UF894,1000_QL80_. which the old single-segment pattern missed and
    // left a double modifier in the srcset URLs.
    const base = url.replace(/\._[^/]+_\.(jpe?g|png|webp)$/i, ".$1");
    const widths = [320, 480, 640, 800, 1080];
    const srcSet = widths
      .map((w) => {
        const ext =
          url.lastIndexOf(".") > -1 ? url.slice(url.lastIndexOf(".")) : ".jpg";
        const nameWithoutExt = base.slice(0, base.lastIndexOf("."));
        return `${nameWithoutExt}._AC_UL${w}_${ext} ${w}w`;
      })
      .join(", ");
    return {
      srcSet,
      sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw",
    };
  }
  return {};
}
