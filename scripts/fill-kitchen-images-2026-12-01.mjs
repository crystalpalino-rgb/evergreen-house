/**
 * Fill the Amazon product images for the Kitchen Organization edit, 2026-12-01.
 *
 * Why this exists: scripts/fetch-amazon-images.ts was served throttled pages by
 * Amazon for this batch (it reports "no image anywhere"), while a plain curl with
 * --compressed gets the full 200KB listing. This does the same six-step resolution
 * the fetch script documents, but through curl, and writes only products.image_url.
 *
 * Every candidate is downloaded and checked before it is written: HTTP 200,
 * image/*, and at least 5000 bytes, because Amazon's image service answers "no
 * image" with a 43-byte 1x1 gif and HTTP 200.
 *
 * Usage:
 *   node scripts/fill-kitchen-images-2026-12-01.mjs            # apply
 *   node scripts/fill-kitchen-images-2026-12-01.mjs --dry-run
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { neon } from "@neondatabase/serverless";

const DRY = process.argv.includes("--dry-run");
const BATCH = "kitchen-organization-2026-12-01";
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const MIN_BYTES = 5000;

function resolveDatabaseUrl() {
  if ((process.env.DATABASE_URL || "").startsWith("postgres")) return process.env.DATABASE_URL;
  for (const name of ["../.env.local", "../.env"]) {
    try {
      const raw = readFileSync(new URL(name, import.meta.url), "utf8");
      const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
      if (line) return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    } catch {
      /* next file */
    }
  }
  throw new Error("no DATABASE_URL");
}

const db = neon(resolveDatabaseUrl());
const tmp = mkdtempSync(join(tmpdir(), "kitchen-img-"));

const curl = (url, out) =>
  execFileSync(
    "curl",
    ["-sS", "--compressed", "-L", "--max-time", "30", "-A", UA, "-H", "Accept-Language: en-US,en;q=0.9",
      "-o", out, "-w", "%{http_code} %{content_type}", url],
    { encoding: "utf8" },
  ).trim();

/** The desktop /dp page answers 503 once Amazon throttles this host, while the
 *  lighter mobile listing keeps serving the same data-old-hires attribute. */
function pageHtml(url, asin) {
  const urls = [url];
  if (asin) urls.push(`https://www.amazon.com/gp/aw/d/${asin}`);
  for (const candidate of urls) {
    const out = join(tmp, "page.html");
    let meta = "";
    try {
      meta = curl(candidate, out);
    } catch {
      continue;
    }
    const [code] = meta.split(" ");
    if (code !== "200") continue;
    const html = readFileSync(out, "utf8");
    if (html.length < 20000) continue;
    if (/Enter the characters you see below|validateCaptcha/i.test(html)) continue;
    if (/data-old-hires="|data-a-dynamic-image="|landingImage/.test(html)) return html;
  }
  return null;
}

function candidatesFrom(html) {
  const out = [];
  const oldHires = html.match(/data-old-hires="([^"]+)"/);
  if (oldHires) out.push(oldHires[1]);
  const dynamic = html.match(/data-a-dynamic-image="([^"]+)"/);
  if (dynamic) {
    try {
      const map = JSON.parse(dynamic[1].replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
      const sorted = Object.entries(map).sort((a, b) => b[1][0] * b[1][1] - a[1][0] * a[1][1]);
      for (const [url] of sorted) out.push(url);
    } catch {
      /* ignore an unparseable map */
    }
  }
  const landing = html.match(/id="landingImage"[^>]*src="([^"]+)"/) ?? html.match(/src="([^"]+)"[^>]*id="landingImage"/);
  if (landing) out.push(landing[1]);
  const hiRes = html.match(/"hiRes":"([^"]+)"/);
  if (hiRes) out.push(hiRes[1]);
  const og = html.match(/property="og:image"\s+content="([^"]+)"/) ?? html.match(/content="([^"]+)"\s+property="og:image"/);
  if (og) out.push(og[1]);
  return [...new Set(out)];
}

function asinService(asin) {
  return [
    `https://m.media-amazon.com/images/P/${asin}.01._SL1500_.jpg`,
    `https://m.media-amazon.com/images/P/${asin}.01._SCLZZZZZZZ_.jpg`,
    `https://m.media-amazon.com/images/P/${asin}.01.LZZZZZZZ.jpg`,
  ];
}

function checkImage(url) {
  const out = join(tmp, "img");
  const meta = curl(url, out);
  const [code, type] = meta.split(" ");
  const bytes = readFileSync(out).length;
  return { ok: code === "200" && (type || "").startsWith("image/") && bytes >= MIN_BYTES, code, type, bytes };
}

const rows = await db`
  SELECT id, name, amazon_url, image_url FROM products
   WHERE import_batch = ${BATCH} ORDER BY id`;

let filled = 0;
const failed = [];
for (const row of rows) {
  const asin = (String(row.amazon_url).match(/\/dp\/([A-Z0-9]{10})/) || [])[1] ?? "";
  if (row.image_url) {
    console.log(`${row.id} ${asin} already has an image`);
    continue;
  }
  const html = pageHtml(row.amazon_url, asin);
  const cands = html ? candidatesFrom(html) : [];
  let chosen = null;
  for (const url of [...cands, ...asinService(asin)]) {
    const check = checkImage(url);
    if (check.ok) {
      chosen = url;
      console.log(`${row.id} ${asin} ${check.bytes} bytes <- ${url}`);
      break;
    }
  }
  if (!chosen) {
    failed.push(`${row.id} ${asin}`);
    console.log(`${row.id} ${asin} NO IMAGE (page ${html ? "ok" : "blocked"}, ${cands.length} candidates)`);
    continue;
  }
  if (!DRY) {
    await db`UPDATE products SET image_url = ${chosen}, updated_at = now() WHERE id = ${row.id}`;
  }
  filled++;
  await new Promise((r) => setTimeout(r, 9000));
}

console.log(`\n${DRY ? "Dry run: " : ""}${filled} of ${rows.length} rows got an image.`);
if (failed.length) console.log(`No image: ${failed.join(", ")}`);
writeFileSync("/tmp/kitchen-images-result.txt", JSON.stringify({ filled, failed }, null, 2));
