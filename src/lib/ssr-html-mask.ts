// The TanStack Start router manifest is serialized into every SSR HTML page so
// the client can read route preloads. Its keys are route ids and match ids, so
// the dynamic product and collection routes appear as the literal text
// "/product/$slug" and "/collection/$collection" in the page source, and the
// match id repeats the parameter without the slash ("product$slugproduct...").
// Search Console crawled both placeholder URLs as phantom pages (brief
// 2026-12-23, and the 2026-12-29 404 cleanup that read them back out of the
// Not found report).
//
// Mask the dollar sign as its JS/JSON string escape "\u0024" on the way out:
// the browser evaluates the identical string ("/product/$slug",
// "/collection/$collection"), so preload hints and hydration are unchanged,
// but the literal text never reaches a crawler. Nothing else in the HTML
// contains these strings.
const PLACEHOLDER_ESCAPES: ReadonlyArray<readonly [string, string]> = [
  ["$slug", "\\u0024slug"],
  ["$collection", "\\u0024collection"],
];

export async function maskTemplateRouteIds(response: Response): Promise<Response> {
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (!contentType.includes("text/html")) return response;

  const html = await response.text();
  let masked = html;
  for (const [literal, escaped] of PLACEHOLDER_ESCAPES) {
    if (masked.includes(literal)) {
      masked = masked.replaceAll(literal, escaped);
    }
  }

  const headers = new Headers(response.headers);
  // The masked body is longer than the original, so a copied Content-Length
  // would truncate the page. The body is now plain text, not a compressed stream.
  headers.delete("content-length");
  headers.delete("content-encoding");

  return new Response(masked, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
