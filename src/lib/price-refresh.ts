/**
 * Amazon price / rating / stock re-read for the stalest active products rows
 * (owner item 4, 2026-12-28).
 *
 * The catalog feed at /google-merchant-feed.xml is served from the products
 * table at request time, so the only thing that keeps price and stock inside
 * Pinterest's seven day freshness window is reading the Amazon listings again.
 * This module does one bounded batch: the active rows with the oldest
 * price_checked_at, read live, written back only where the read succeeded.
 *
 * The extraction rules are the merchandiser's (skill
 * amazon-price-rating-extraction): prefer the priceToPay accessibility label,
 * fall back to the price block, read stock from the buy box and never from the
 * whole document, never take a unit price or another seller's offer. On a
 * Subscribe and Save listing the one-time purchase price is the price to
 * publish, never the discounted Subscribe and Save price (row 480, 2026-12-28).
 * A page that did not yield a real product page leaves the row untouched.
 *
 * Server only. Used by scripts/refresh-prices.mjs and the cron route.
 */

import { execFile } from "node:child_process";
import { sql } from "../db";

/** Rows per run. 934 active rows / 50 a day = a 19 day full cycle. */
export const DEFAULT_BATCH_SIZE = 50;

const UA_DESKTOP =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const UA_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";

export interface RefreshRow {
  id: number;
  amazon_url: string;
  price: string | number | null;
  rating: string | number | null;
  review_count: number | null;
  availability: string | null;
  price_checked_at: string | null;
}

export type StockState = "in_stock" | "out_of_stock" | "no_buy_box";

export interface LiveRead {
  ok: boolean;
  /** Why the read failed, when ok is false. */
  reason?: string;
  price?: number | null;
  rating?: number | null;
  reviewCount?: number | null;
  availability?: StockState;
  bytes?: number;
  url?: string;
}

export interface RowChange {
  id: number;
  asin: string | null;
  before: {
    price: string | null;
    rating: string | null;
    review_count: number | null;
    availability: string | null;
    price_checked_at: string | null;
  };
  after: {
    price: string | null;
    rating: string | null;
    review_count: number | null;
    availability: string | null;
  };
  note?: string;
}

export interface RefreshSummary {
  ranAt: string;
  dryRun: boolean;
  batchSize: number;
  rowsRead: number;
  updated: number;
  failed: number;
  failures: Array<{ id: number; asin: string | null; reason: string }>;
  changes: RowChange[];
  oldestAfter: string | null;
  newestAfter: string | null;
  error?: string;
}

/** The ASIN inside an Amazon product URL (/dp/, /gp/product/, /gp/aw/d/). */
export function asinFromUrl(url: string): string | null {
  const m = /(?:\/dp|\/gp\/product|\/gp\/aw\/d)\/([A-Z0-9]{10})(?:[/?]|$)/i.exec(url || "");
  return m ? m[1].toUpperCase() : null;
}

function num(s: string | undefined | null): number | null {
  if (!s) return null;
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Parse a fetched Amazon product page. Pure function so it can be tested on
 * saved HTML without touching the network.
 */
export function parseAmazonHtml(html: string): LiveRead {
  const bytes = html.length;
  if (/Enter the characters you see below|Robot Check|Type the characters/i.test(html)) {
    return { ok: false, reason: `robot check page (${bytes} bytes)`, bytes };
  }
  if (!html.includes('id="productTitle"') || !/id="productTitle"/.test(html)) {
    return { ok: false, reason: `no productTitle (${bytes} bytes)`, bytes };
  }

  // No featured offer: "See All Buying Options" only, no add to cart and no
  // qualified buy box. Such a page has no product price at all; any price on it
  // belongs to a recommendation carousel tile or another seller's offer. Treat
  // it as unreadable before the price is parsed (row 110, 2026-12-28: the
  // refresh read $9.99 off a carousel tile on a page with no buy box).
  if (
    /buybox-see-all-buying-choices|See All Buying Options/i.test(html) &&
    !/id="add-to-cart-button"|name="submit\.add-to-cart"|id="qualifiedBuybox"|id="outOfStock"/.test(html)
  ) {
    return {
      ok: false,
      reason: `no buy box (See All Buying Options only, ${bytes} bytes)`,
      availability: "no_buy_box",
      bytes,
    };
  }

  // Rating: acrPopover title, then the icon alt text. Absent = no rating published.
  let rating: number | null = null;
  const rm =
    /id="acrPopover"[^>]*title="([\d.]+) out of 5 stars"/.exec(html) ||
    /<span class="a-icon-alt">([\d.]+) out of 5 stars<\/span>/.exec(html);
  if (rm) rating = num(rm[1]);

  // Review count.
  let reviewCount: number | null = null;
  const cm =
    /id="acrCustomerReviewText"[^>]*aria-label="([\d,]+)/.exec(html) ||
    /id="acrCustomerReviewText"[^>]*>\(?([\d,]+)/.exec(html) ||
    /([\d,]+) global ratings/.exec(html);
  if (cm) reviewCount = num(cm[1]);

  // Price. Trap 1: the priceToPay label is the pack price; data-a-color="base"
  // can be a per-unit price, so it is only the fallback. Trap 5: never take the
  // first "$" on the page (that can be another seller's offer).
  //
  // Trap 6 (row 480, 2026-12-28): a Subscribe and Save listing puts the
  // discounted S&S price label first ("$21.60 with 10 percent savings") and the
  // one-time purchase price label later on the page. The published price is the
  // one-time purchase price, so when the page offers a One-time purchase option
  // the label scan skips any label that reads "with N percent savings". If no
  // one-time label is found on such a page, the read fails rather than falling
  // back to the discounted price.
  // Both markers must be on the page: a Subscribe and Save listing has the
  // "One-time purchase" option label AND the S&S buy-box row (snsAccordionRow*,
  // sns-tiered-price, sns-base-price). A deal listing can carry a
  // "One-time purchase: $19.99" line in a price popover with no S&S option
  // (row 533, 2026-12-28) and must keep reading its own deal price.
  const oneTimePurchase =
    /One-time purchase/i.test(html) && /snsAccordionRow|sns-tiered-price|sns-base-price/i.test(html);
  let price: number | null = null;
  const PAY_LABEL = "apex-pricetopay-accessibility-label";
  for (let payIdx = html.indexOf(PAY_LABEL); payIdx >= 0; payIdx = html.indexOf(PAY_LABEL, payIdx + PAY_LABEL.length)) {
    const window = html.slice(payIdx, payIdx + 600);
    const pm = /\$([\d,]+\.\d{2})([^<]*)/.exec(window);
    if (!pm) continue;
    if (oneTimePurchase && /savings/i.test(pm[2])) continue;
    price = num(pm[1]);
    break;
  }
  if (price === null && !oneTimePurchase) {
    const baseIdx = html.indexOf('data-a-color="base"');
    if (baseIdx >= 0) {
      const window = html.slice(baseIdx, baseIdx + 900);
      const pm =
        /a-offscreen">\$([\d,]+\.\d{2})/.exec(window) ||
        /a-price-whole">([\d,]+)<[\s\S]{0,200}?a-price-fraction">(\d{2})/.exec(window);
      if (pm) {
        price = pm.length > 2 ? num(`${pm[1]}.${pm[2]}`) : num(pm[1]);
      }
    }
  }
  if (price === null && !oneTimePurchase) {
    const coreIdx = html.indexOf("corePriceDisplay_desktop_feature_div");
    const coreIdx2 = coreIdx >= 0 ? coreIdx : html.indexOf("corePrice_feature_div");
    if (coreIdx2 >= 0) {
      const window = html.slice(coreIdx2, coreIdx2 + 4000);
      const pm = /class="a-offscreen">\$([\d,]+\.\d{2})/.exec(window);
      if (pm) price = num(pm[1]);
    }
  }

  // Stock: the buy box first, then the availability block with its CSS stripped
  // (trap 2: "Currently unavailable" is always in the page's JSON).
  let availability: StockState | null = null;
  const availIdx = html.indexOf('id="availability"');
  if (availIdx >= 0) {
    const block = html
      .slice(availIdx, availIdx + 4000)
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ");
    const text = stripTags(block);
    if (/Currently unavailable|out of stock|We don.t know when/i.test(text)) availability = "out_of_stock";
    else if (/In Stock|Only \d+ left|Usually ships/i.test(text)) availability = "in_stock";
  }
  if (availability === null) {
    if (/id="outOfStock"/.test(html)) availability = "out_of_stock";
    else if (/id="add-to-cart-button"|name="submit\.add-to-cart"|id="qualifiedBuybox"/.test(html))
      availability = "in_stock";
    else if (/buybox-see-all-buying-choices|See All Buying Options/i.test(html)) availability = "no_buy_box";
  }

  if (availability === null) {
    return { ok: false, reason: `no buy box state read (${bytes} bytes)`, bytes, price, rating, reviewCount };
  }
  if (availability === "no_buy_box") {
    // No featured offer means no product price: never return a number read off
    // this page (see the See All Buying Options guard above).
    return { ok: false, reason: `no buy box (${bytes} bytes)`, availability, bytes, rating, reviewCount };
  }
  if (price === null && availability === "in_stock") {
    return { ok: false, reason: `no price in the price block (${bytes} bytes)`, bytes, rating, reviewCount };
  }

  return {
    ok: true,
    price,
    rating,
    reviewCount,
    availability,
    bytes,
  };
}

const CURL_TIMEOUT_MS = 25000;
const CURL_MAX_BUFFER = 32 * 1024 * 1024;
const CURL_STATUS_MARKER = "\n__CURL_HTTP_STATUS__";
/** Pauses before re-trying a throttled read (503/429 or a throttle stub). */
const RETRY_DELAYS_MS = [4000, 12000];
/** Amazon serves a ~3.7 KB "continue shopping" stub when it throttles a read. */
const STUB_MAX_BYTES = 50000;

interface FetchResult {
  html: string | null;
  error?: string;
  /** HTTP status when the server answered with a non-2xx page. */
  status?: number;
  /** True when curl itself could not run (binary missing), so fetch should be tried. */
  curlUnavailable?: boolean;
}

/**
 * Read a page with the system curl binary, same headers the fetch path used.
 * bun's fetch gets HTTP 503 or a stub page from Amazon where curl gets the real
 * page (2026-12-29), so curl is the primary reader.
 */
function curlFetchHtml(url: string, userAgent: string): Promise<FetchResult> {
  return new Promise((resolve) => {
    execFile(
      "curl",
      [
        "-sS",
        "-L",
        "--compressed",
        "--max-time",
        String(Math.floor(CURL_TIMEOUT_MS / 1000)),
        "-A",
        userAgent,
        "-H",
        "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "-H",
        "Accept-Language: en-US,en;q=0.9",
        "-w",
        `${CURL_STATUS_MARKER}%{http_code}`,
        url,
      ],
      { maxBuffer: CURL_MAX_BUFFER, timeout: CURL_TIMEOUT_MS + 5000, encoding: "utf8" },
      (err, stdout) => {
        if (err) {
          const code = (err as NodeJS.ErrnoException).code;
          resolve({
            html: null,
            error: `curl: ${err.message}`,
            curlUnavailable: code === "ENOENT",
          });
          return;
        }
        const marker = stdout.lastIndexOf(CURL_STATUS_MARKER);
        if (marker < 0) {
          resolve({ html: null, error: "curl: no status line in output" });
          return;
        }
        const status = Number(stdout.slice(marker + CURL_STATUS_MARKER.length).trim());
        const html = stdout.slice(0, marker);
        if (!Number.isFinite(status)) {
          resolve({ html: null, error: "curl: unreadable HTTP status" });
          return;
        }
        if (status < 200 || status >= 300) {
          resolve({ html: null, error: `HTTP ${status}`, status });
          return;
        }
        resolve({ html });
      },
    );
  });
}

async function fetchWithFetch(url: string, userAgent: string, fetchImpl: typeof fetch): Promise<FetchResult> {
  try {
    const res = await fetchImpl(url, {
      headers: {
        "User-Agent": userAgent,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return { html: null, error: `HTTP ${res.status}`, status: res.status };
    const html = await res.text();
    return { html };
  } catch (err) {
    return { html: null, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Fetch one page: curl first, fetch only where curl cannot run (no curl binary,
 * or curl failed to connect at all). A non-2xx answer from curl is the answer.
 */
async function fetchHtml(url: string, userAgent: string, fetchImpl: typeof fetch): Promise<FetchResult> {
  const viaCurl = await curlFetchHtml(url, userAgent);
  if (!viaCurl.curlUnavailable && viaCurl.status !== undefined) return viaCurl;
  if (viaCurl.html !== null) return viaCurl;
  const viaFetch = await fetchWithFetch(url, userAgent, fetchImpl);
  if (viaFetch.html !== null) return viaFetch;
  return { html: null, error: `${viaCurl.error || "curl failed"}; fetch: ${viaFetch.error || "failed"}`, status: viaFetch.status ?? viaCurl.status };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isThrottleStatus(status: number | undefined): boolean {
  return status === 429 || status === 503 || status === 500;
}

/**
 * Read one listing live. Tries the desktop page, then the mobile page (which
 * also gets through when /dp/ returns a throttle stub), then /dp/?th=1. A read
 * that is refused (HTTP 503/429) or answered with a throttle stub is retried on
 * the same URL after a pause before moving on to the next entry point.
 */
export async function readListing(asin: string, fetchImpl: typeof fetch = fetch): Promise<LiveRead> {
  const attempts: Array<{ url: string; ua: string }> = [
    { url: `https://www.amazon.com/dp/${asin}`, ua: UA_DESKTOP },
    { url: `https://www.amazon.com/gp/aw/d/${asin}`, ua: UA_IPHONE },
    { url: `https://www.amazon.com/dp/${asin}?th=1&psc=1`, ua: UA_DESKTOP },
  ];
  let last: LiveRead = { ok: false, reason: "not attempted" };
  for (const a of attempts) {
    for (let retry = 0; ; retry++) {
      const { html, error, status } = await fetchHtml(a.url, a.ua, fetchImpl);
      let retryable = false;
      if (!html) {
        last = { ok: false, reason: error || "empty response" };
        retryable = isThrottleStatus(status);
      } else if (
        html.length < STUB_MAX_BYTES &&
        !/Enter the characters you see below|Robot Check|Type the characters/i.test(html)
      ) {
        last = { ok: false, reason: `throttle stub (${html.length} bytes)`, bytes: html.length };
        retryable = true;
      } else {
        const read = parseAmazonHtml(html);
        read.url = a.url;
        if (read.ok) return read;
        last = read;
      }
      if (!retryable || retry >= RETRY_DELAYS_MS.length) break;
      await sleep(RETRY_DELAYS_MS[retry]);
    }
  }
  return last;
}

/** Active rows with the oldest price_checked_at first (never-read rows first). */
export async function selectStalestRows(limit: number): Promise<RefreshRow[]> {
  const db = sql();
  const rows = (await db`
    SELECT id, amazon_url, price, rating, review_count, availability, price_checked_at
    FROM products
    WHERE is_active = true
    ORDER BY price_checked_at ASC NULLS FIRST, id ASC
    LIMIT ${limit}
  `) as unknown as RefreshRow[];
  return Array.isArray(rows) ? rows : [...rows];
}

async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      out[i] = await fn(items[i]);
    }
  });
  await Promise.all(workers);
  return out;
}

function isoDate(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  // The Neon driver hands a Postgres `date` back as a JS Date, so String() on it
  // would give "Wed Nov 04" rather than the ISO day.
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

export interface RefreshOptions {
  limit?: number;
  dryRun?: boolean;
  concurrency?: number;
  fetchImpl?: typeof fetch;
  /** Today's date for price_checked_at, YYYY-MM-DD. Defaults to the UTC date. */
  today?: string;
  log?: (line: string) => void;
}

/**
 * One bounded batch: read the stalest active rows, write back only what was
 * actually read. Failed reads are logged and leave the row untouched.
 */
export async function refreshPriceBatch(opts: RefreshOptions = {}): Promise<RefreshSummary> {
  const limit = Math.max(1, Math.min(opts.limit ?? DEFAULT_BATCH_SIZE, 200));
  const dryRun = Boolean(opts.dryRun);
  // One read at a time: Amazon's CDN answers a burst of parallel reads with
  // HTTP 503 / a throttle stub, so the batch is paced instead of pooled.
  const concurrency = opts.concurrency ?? 1;
  const fetchImpl = opts.fetchImpl ?? fetch;
  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  const log = opts.log ?? (() => {});

  const summary: RefreshSummary = {
    ranAt: new Date().toISOString(),
    dryRun,
    batchSize: limit,
    rowsRead: 0,
    updated: 0,
    failed: 0,
    failures: [],
    changes: [],
    oldestAfter: null,
    newestAfter: null,
  };

  const db = sql();
  const rows = await selectStalestRows(limit);
  summary.rowsRead = rows.length;
  log(`batch of ${rows.length} rows, oldest first`);

  const results = await pool(rows, concurrency, async (row) => {
    const asin = asinFromUrl(row.amazon_url);
    if (!asin) {
      return { row, asin: null as string | null, read: { ok: false, reason: "no ASIN in amazon_url" } as LiveRead };
    }
    const read = await readListing(asin, fetchImpl);
    return { row, asin, read };
  });

  for (const { row, asin, read } of results) {
    const before = {
      price: row.price === null || row.price === undefined ? null : String(row.price),
      rating: row.rating === null || row.rating === undefined ? null : String(row.rating),
      review_count: row.review_count ?? null,
      availability: row.availability ?? null,
      price_checked_at: isoDate(row.price_checked_at),
    };

    if (!read.ok) {
      summary.failed += 1;
      summary.failures.push({ id: row.id, asin, reason: read.reason || "unverified" });
      log(`FAIL row ${row.id} ${asin ?? "-"}: ${read.reason}`);
      continue;
    }

    // Trap 1 cross-check: a price outside half to double the stored price is a
    // red flag, not a price change to publish. Leave the row untouched.
    const stored = before.price === null ? null : Number(before.price);
    if (read.price !== null && read.price !== undefined && stored && stored > 0) {
      if (read.price < stored / 2 || read.price > stored * 2) {
        summary.failed += 1;
        summary.failures.push({
          id: row.id,
          asin,
          reason: `price outlier: read $${read.price.toFixed(2)}, stored $${stored.toFixed(2)}`,
        });
        log(`FAIL row ${row.id} ${asin}: price outlier read ${read.price} vs stored ${stored}`);
        continue;
      }
    }

    // Only fields that were actually read are written. A rating or count the
    // page does not publish stays as it was (never write a figure not read).
    const after = {
      price: read.price !== null && read.price !== undefined ? read.price.toFixed(2) : before.price,
      rating: read.rating !== null && read.rating !== undefined ? String(read.rating) : before.rating,
      review_count:
        read.reviewCount !== null && read.reviewCount !== undefined ? read.reviewCount : before.review_count,
      availability: read.availability ?? before.availability,
    };

    if (!dryRun) {
      const sets: string[] = ["price_checked_at = $1"];
      const params: unknown[] = [today];
      if (read.price !== null && read.price !== undefined) {
        params.push(after.price);
        sets.push(`price = $${params.length}`);
      }
      if (read.rating !== null && read.rating !== undefined) {
        params.push(after.rating);
        sets.push(`rating = $${params.length}`);
      }
      if (read.reviewCount !== null && read.reviewCount !== undefined) {
        params.push(after.review_count);
        sets.push(`review_count = $${params.length}`);
      }
      if (read.availability) {
        params.push(after.availability);
        sets.push(`availability = $${params.length}`);
      }
      params.push(row.id);
      await db.query(`UPDATE products SET ${sets.join(", ")} WHERE id = $${params.length}`, params);
    }

    summary.updated += 1;
    summary.changes.push({ id: row.id, asin, before, after, note: read.url });
    log(
      `${dryRun ? "WOULD UPDATE" : "UPDATED"} row ${row.id} ${asin}: ` +
        `$${before.price} -> $${after.price}, ${before.rating} -> ${after.rating} stars, ` +
        `${before.review_count} -> ${after.review_count} reviews, ${before.availability} -> ${after.availability}`,
    );
  }

  const bounds = (await db`
    SELECT min(price_checked_at) AS oldest, max(price_checked_at) AS newest
    FROM products WHERE is_active = true
  `) as unknown as Array<{ oldest: string | Date | null; newest: string | Date | null }>;
  summary.oldestAfter = isoDate(bounds[0]?.oldest);
  summary.newestAfter = isoDate(bounds[0]?.newest);

  return summary;
}

// ── Cron route ──
// GET /api/cron/refresh-prices, called daily by Vercel Cron (vercel.json
// "crons"). Vercel sends "Authorization: Bearer <CRON_SECRET>" when the
// CRON_SECRET environment variable is set on the project; without that
// variable the route refuses everything, so it is never an open door.
export const CRON_SECRET_ENV = "CRON_SECRET";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store, max-age=0" },
  });
}

export async function handleRefreshPrices(req: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return json({ error: `${CRON_SECRET_ENV} is not set on this project` }, 503);
  }
  const auth = req.headers.get("authorization") || "";
  if (auth !== `Bearer ${secret}`) {
    return json({ error: "Unauthorized" }, 401);
  }
  const url = new URL(req.url);
  const limitParam = Number(url.searchParams.get("limit"));
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 60) : DEFAULT_BATCH_SIZE;
  const dryRun = url.searchParams.get("dryRun") === "1";
  try {
    const summary = await refreshPriceBatch({ limit, dryRun, log: (line) => console.log(line) });
    return json(summary, 200);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
}
