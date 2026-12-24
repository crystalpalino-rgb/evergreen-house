// The TanStack Start router manifest is serialized into every SSR HTML page so
// the client can read route preloads. Its keys are route ids, so the dynamic
// product route appears as the literal text "/product/$slug" in the page source.
// Search Console crawled that literal as a phantom URL (2026-12-23 brief).
//
// Mask the dollar sign as its JS/JSON string escape "\u0024" on the way out:
// the browser evaluates the identical string ("/product/$slug"), so preload
// hints and hydration are unchanged, but the literal text never reaches a
// crawler. Nothing else in the HTML contains this string.
const ROUTE_ID_LITERAL = "/product/$slug";
const ROUTE_ID_MASKED = "/product/\\u0024slug";

export async function maskTemplateRouteIds(response: Response): Promise<Response> {
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (!contentType.includes("text/html")) return response;

  const html = await response.text();
  const masked = html.includes(ROUTE_ID_LITERAL)
    ? html.replaceAll(ROUTE_ID_LITERAL, ROUTE_ID_MASKED)
    : html;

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
