/**
 * Local-only Google Merchant Center feed dump.
 *
 * The live feed at /google-merchant-feed.xml is served from the database at
 * request time by src/lib/merchant-feed.ts (owner item 4, 2026-12-28). This
 * script is kept for local inspection only: it prints the XML to stdout, or
 * writes it to the path given as the first argument.
 *
 * Do NOT write it into public/: a static file there would shadow the live
 * route and bring back the deploy-only feed.
 *
 * Run: bun run scripts/generate-merchant-feed.ts [outPath]
 */
import { writeFileSync } from "node:fs";
import { buildMerchantFeedXml, readFeedProducts } from "../src/lib/merchant-feed";

async function main() {
  const dbUrl = (process.env.DATABASE_URL || "").replace(/^["']|["']$/g, "");
  if (!dbUrl) {
    console.error("DATABASE_URL not set - cannot build the feed");
    process.exit(1);
  }
  process.env.DATABASE_URL = dbUrl;

  console.error("Fetching active products...");
  const products = await readFeedProducts();
  console.error(`Found ${products.length} active products`);

  const feed = buildMerchantFeedXml(products);
  const outPath = process.argv[2];
  if (outPath) {
    writeFileSync(outPath, feed);
    console.log(`Wrote ${outPath}`);
  } else {
    process.stdout.write(feed);
  }
  console.error(`Merchant feed items: ${feed.split("<item>").length - 1}`);
}

main().catch((err) => {
  console.error("Merchant feed generation failed:", err);
  process.exit(1);
});
