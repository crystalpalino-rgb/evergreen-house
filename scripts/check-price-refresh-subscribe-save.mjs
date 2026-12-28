/**
 * Check the price extractor on a Subscribe and Save listing (row 480,
 * B0F19YY96Z) and on a normal listing (row 518, B0C53ZPTX2).
 *
 * The fixtures are real DOM slices captured from the desktop Amazon pages on
 * 2026-12-28. On the Subscribe and Save page the discounted price label
 * ("$21.60 with 10 percent savings") comes before the One-time purchase label
 * ("$24.00") in document order; the extractor must read $24.00, never $21.60.
 *
 * Run:
 *   bun run scripts/check-price-refresh-subscribe-save.mjs           (fixtures)
 *   bun run scripts/check-price-refresh-subscribe-save.mjs --live    (also reads B0F19YY96Z live, writes nothing)
 */
import { readFileSync } from "node:fs";
import { parseAmazonHtml, readListing } from "../src/lib/price-refresh.ts";

const LIVE = process.argv.includes("--live");

const CASES = [
  {
    file: "scripts/fixtures/amazon-b0f19yy96z-subscribe-save-2026-12-28.html",
    label: "row 480 B0F19YY96Z Subscribe and Save: one-time purchase price",
    expect: { ok: true, price: 24, rating: 4.6, reviewCount: 959, availability: "in_stock" },
  },
  {
    file: "scripts/fixtures/amazon-b0c53zptx2-normal-2026-12-28.html",
    label: "row 518 B0C53ZPTX2 normal listing: no regression",
    expect: { ok: true, price: 274.97, rating: 4.6, reviewCount: 165, availability: "in_stock" },
  },
];

let failures = 0;

function check(label, got, expect) {
  for (const [key, want] of Object.entries(expect)) {
    const have = got[key];
    const ok = typeof want === "number" ? have === want : have === want;
    if (!ok) {
      failures += 1;
      console.error(`FAIL ${label}: ${key} read ${JSON.stringify(have)}, expected ${JSON.stringify(want)}`);
    }
  }
}

for (const c of CASES) {
  const html = readFileSync(new URL("../" + c.file, import.meta.url), "utf8");
  const got = parseAmazonHtml(html);
  check(`${c.label} (${c.file})`, got, c.expect);
  if (failures === 0) console.log(`PASS ${c.label}: price ${got.price}, ${got.rating} stars, ${got.reviewCount} reviews, ${got.availability}`);
}

if (LIVE) {
  const read = await readListing("B0F19YY96Z");
  if (!read.ok) {
    console.log(`LIVE READ BLOCKED B0F19YY96Z: ${read.reason} (fixture checks above still stand)`);
  } else {
    check(`live B0F19YY96Z (${read.url})`, read, { price: 24, rating: 4.6, reviewCount: 959, availability: "in_stock" });
    if (failures === 0) console.log(`PASS live B0F19YY96Z: one-time price $${read.price} (${read.url})`);
  }
}

if (failures > 0) {
  console.error(`FAILED - ${failures} check(s) failed.`);
  process.exit(1);
}
console.log("OK - Subscribe and Save reads the one-time purchase price, normal listing unchanged.");
