/**
 * Evergreen Intelligence Layer - Single resolver library.
 *
 * All resolvers use the shared `sql()` factory from `~/db`.
 * Import `Product` and `ProductFilters` from `~/lib/types`.
 */

import { sql } from "~/db";
import { canonicalProductSlug } from "~/lib/product-slug";
import { dedupeProductsByListing } from "~/lib/product-dedupe";
import { orderForLead } from "~/lib/lead-order";
import { hideUnbuyableHolidayProducts } from "~/lib/holiday";
import roomCrossList from "~/data/room-cross-list.json";
import editorsPicksHold from "~/data/editors-picks-hold.json";
import type { Product, Collection, CollectionRule, FilterOptions, FilterOption } from "~/lib/types";

// ── Filter types ──

export interface ProductFilters {
  room?: string;
  style?: string;
  productType?: string;
  material?: string;
  color?: string;
  mood?: string;
  season?: string;
  editorPick?: boolean;
  isTrending?: boolean;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  search?: string;
  limit?: number;
  offset?: number;
  orderBy?: "price" | "rating" | "created_at" | "name" | "trend_score";
  orderDir?: "asc" | "desc";
}

// ── Query helpers ──

function buildFilterClauses(filters?: ProductFilters): {
  clauses: string[];
  vals: unknown[];
} {
  const clauses: string[] = [];
  const vals: unknown[] = [];
  let idx = 1;

  if (!filters) return { clauses, vals };

  if (filters.room) {
    clauses.push(`room = $${idx++}`);
    vals.push(filters.room);
  }
  if (filters.style) {
    clauses.push(`$${idx++} = ANY(style)`);
    vals.push(filters.style);
  }
  if (filters.productType) {
    clauses.push(`product_type = $${idx++}`);
    vals.push(filters.productType);
  }
  if (filters.material) {
    clauses.push(`$${idx++} = ANY(materials)`);
    vals.push(filters.material);
  }
  if (filters.color) {
    clauses.push(`$${idx++} = ANY(colors)`);
    vals.push(filters.color);
  }
  if (filters.mood) {
    clauses.push(`$${idx++} = ANY(moods)`);
    vals.push(filters.mood);
  }
  if (filters.season) {
    clauses.push(`$${idx++} = ANY(seasons)`);
    vals.push(filters.season);
  }
  if (filters.editorPick !== undefined) {
    clauses.push(`editor_pick = $${idx++}`);
    vals.push(filters.editorPick);
  }
  if (filters.isTrending !== undefined) {
    clauses.push(`is_trending = $${idx++}`);
    vals.push(filters.isTrending);
  }
  if (filters.isActive !== undefined) {
    clauses.push(`is_active = $${idx++}`);
    vals.push(filters.isActive);
  }
  if (filters.minPrice !== undefined) {
    clauses.push(`price >= $${idx++}`);
    vals.push(filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    clauses.push(`price <= $${idx++}`);
    vals.push(filters.maxPrice);
  }
  if (filters.minRating !== undefined) {
    clauses.push(`rating >= $${idx++}`);
    vals.push(filters.minRating);
  }
  if (filters.search) {
    clauses.push(
      `(name ILIKE $${idx} OR editor_note ILIKE $${idx} OR brand ILIKE $${idx})`,
    );
    vals.push(`%${filters.search}%`);
    idx++;
  }

  return { clauses, vals };
}

function buildOrderClause(filters?: ProductFilters): string {
  const orderBy = filters?.orderBy ?? "id";
  const orderDir = filters?.orderDir ?? "asc";
  const col =
    orderBy === "trend_score"
      ? "trend_score"
      : orderBy === "price"
        ? "price"
        : orderBy === "rating"
          ? "rating"
          : orderBy === "name"
            ? "name"
            : orderBy === "created_at"
              ? "created_at"
              : "id";
  return `ORDER BY ${col} ${orderDir === "desc" ? "DESC" : "ASC"}`;
}

function buildLimitClause(
  filters?: ProductFilters,
): { limitClause: string; offsetClause: string } {
  const limit = filters?.limit;
  const offset = filters?.offset;
  return {
    limitClause: limit !== undefined ? `LIMIT ${limit}` : "",
    offsetClause: offset !== undefined ? `OFFSET ${offset}` : "",
  };
}

// ── Resolvers ──

export async function getProduct(id: number): Promise<Product | null> {
  const db = sql();
  const rows = await db`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
  if (rows.length === 0) return null;
  return rows[0] as unknown as Product;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = sql();
  const rows =
    await db`SELECT * FROM products WHERE seo_slug = ${slug} LIMIT 1`;
  if (rows.length === 0) return null;
  return rows[0] as unknown as Product;
}

export async function getAllProducts(
  filters?: ProductFilters,
): Promise<Product[]> {
  const db = sql();
  const { clauses, vals } = buildFilterClauses(filters);
  const where =
    clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const order = buildOrderClause(filters);
  const { limitClause, offsetClause } = buildLimitClause(filters);

  const query = `SELECT * FROM products ${where} ${order} ${limitClause} ${offsetClause}`;
  const rows = await db.query(query, vals);
  return rows as unknown as Product[];
}

export async function getTrendingProducts(
  limit: number = 12,
): Promise<Product[]> {
  const db = sql();
  const rows =
    await db`SELECT * FROM products WHERE is_trending = true AND is_active = true ORDER BY trend_score DESC NULLS LAST LIMIT ${limit}`;
  return rows as unknown as Product[];
}

/** Rooms used by seasonal collections - never surfaced as evergreen picks. */
const SEASONAL_PICK_ROOMS = new Set(["seasonal", "seasonal-finds"]);

/**
 * Products held off /editors-picks for the season, by product id
 * (src/data/editors-picks-hold.json; owner call 2026-12-26: the Spring-tagged
 * Grenebo garden tools card comes off the page until spring). Page-only: the
 * row stays active and stays on every other page it belongs to. Delete a row
 * from the file and the card is back.
 */
const EDITORS_PICKS_HELD_IDS = new Set(
  (editorsPicksHold as { held: { id: number }[] }).held.map((row) => String(row.id)),
);

/** True when a product is held off /editors-picks (page-only hold). */
export function isHeldOffEditorsPicks(id: unknown): boolean {
  return EDITORS_PICKS_HELD_IDS.has(String(id));
}

/**
 * Editor picks for the Crystal's Edit page.
 *
 * editor_pick is a hand-curated flag and is deliberately sparse, so a plain
 * "WHERE editor_pick = true LIMIT n" returned a single card. Curated rows come
 * first in their quality order, then the list is topped up with the highest
 * quality-scored active products so the page always shows `limit` picks.
 * Seasonal collections are excluded from the top-up.
 */
export async function getEditorsPicks(
  limit: number = 12,
): Promise<Product[]> {
  const db = sql();
  const picks =
    await db`SELECT * FROM products WHERE editor_pick = true AND is_active = true ORDER BY quality_score DESC NULLS LAST, rating DESC NULLS LAST LIMIT ${limit}`;
  const products = (picks as unknown as Product[]).filter(
    (row) => !isHeldOffEditorsPicks(row.id),
  );
  if (products.length >= limit) return products;
  const seenIds = new Set(products.map((row) => String(row.id)));
  const seenSlugs = new Set(products.map((row) => canonicalProductSlug(row)));
  const fill =
    await db`SELECT * FROM products WHERE is_active = true AND editor_pick IS NOT TRUE ORDER BY quality_score DESC NULLS LAST, rating DESC NULLS LAST LIMIT ${limit * 6}`;
  for (const row of fill as unknown as Product[]) {
    if (products.length >= limit) break;
    if (SEASONAL_PICK_ROOMS.has(row.room)) continue;
    if (isHeldOffEditorsPicks(row.id)) continue;
    if (seenIds.has(String(row.id))) continue;
    // Two catalog rows can share one product URL (same name, no seo_slug).
    // Only one card per canonical URL, so no pick repeats on the page.
    const slug = canonicalProductSlug(row);
    if (!slug || seenSlugs.has(slug)) continue;
    seenIds.add(String(row.id));
    seenSlugs.add(slug);
    products.push(row);
  }
  return products;
}

/**
 * Products for a room page, in card order.
 *
 * Pinterest-rotation products come first (pin_rank ascending, NULLs last) so a
 * product that a live pin points at can never sit at the bottom of the page its
 * pin lands on (owner Standing Merchandising Rule, 2026-10-19). Everything else
 * follows by quality score, and rows with no score follow those.
 */
export async function getProductsByRoom(room: string): Promise<Product[]> {
  const db = sql();
  // Pinned products lead (pin_rank 1), then quality score. Two pins can share
  // one room - /room/fall holds both the garland and the runner, both pin_rank
  // 1 - so the tie is broken by id DESC (most recently curated row first) to
  // keep the order stable between requests instead of leaving it to the plan.
  const rows =
    await db`SELECT * FROM products WHERE room = ${room} AND is_active = true ORDER BY pin_rank NULLS LAST, quality_score DESC NULLS LAST, id DESC`;
  // Named exception to the one-room rule (Crystal, 2026-12-25): a piece that
  // belongs to another room can also show as a card on this room page. The
  // map is checked in at src/data/room-cross-list.json, keyed by the room page
  // that shows the card and holding ASINs only, so each piece keeps its ONE
  // products row and its ONE /product/ page. Cross-listed cards are sorted into
  // the same pinned-first then quality order the room query uses.
  let all = rows as unknown as Product[];
  const crossAsins = (roomCrossList as Record<string, string[]>)[room] ?? [];
  if (crossAsins.length > 0) {
    const seen = new Set(all.map((row) => String(row.id)));
    for (const asin of crossAsins) {
      const found = (await db`
        SELECT * FROM products WHERE is_active = true AND room <> ${room}
        AND amazon_url ILIKE ${"%" + asin + "%"} LIMIT 1`) as unknown as Product[];
      if (found.length === 0) continue;
      if (seen.has(String(found[0].id))) continue;
      seen.add(String(found[0].id));
      all.push(found[0]);
    }
    if (all.length !== rows.length) all = sortRoomRows(all);
  }
  // Then the lead gate (shop audit item 8): no page opens on a price outlier,
  // an unreviewed card or an off-brief one. Pin rank still outranks it.
  return orderForLead(all, room);
}

/** The room query's order, in JS: pin_rank asc NULLS LAST, quality DESC NULLS LAST, id DESC. */
function sortRoomRows(rows: Product[]): Product[] {
  const rank = (v: unknown) => (v == null || v === "" ? null : Number(v));
  return [...rows].sort((a, b) => {
    const pa = rank(a.pin_rank);
    const pb = rank(b.pin_rank);
    if (pa !== pb) {
      if (pa === null) return 1;
      if (pb === null) return -1;
      return pa - pb;
    }
    const qa = rank(a.quality_score);
    const qb = rank(b.quality_score);
    if (qa !== qb) {
      if (qa === null) return 1;
      if (qb === null) return -1;
      return qb - qa;
    }
    return Number(b.id) - Number(a.id);
  });
}

export async function getProductsByStyle(style: string): Promise<Product[]> {
  const db = sql();
  const rows =
    await db`SELECT * FROM products WHERE ${style} = ANY(style) AND is_active = true ORDER BY quality_score DESC NULLS LAST`;
  return rows as unknown as Product[];
}

// ── Collection Resolvers ──

/** Fetch a single collection by slug */
export async function getCollection(slug: string): Promise<Collection | null> {
  const db = sql();
  const rows =
    await db`SELECT * FROM collections WHERE slug = ${slug} AND is_active = true LIMIT 1`;
  if (rows.length === 0) return null;
  return rows[0] as unknown as Collection;
}

/** Fetch all active collections, ordered by sort_order then name */
export async function getAllCollections(): Promise<Collection[]> {
  const db = sql();
  const rows =
    await db`SELECT * FROM collections WHERE is_active = true ORDER BY sort_order, name`;
  return rows as unknown as Collection[];
}

/**
 * Build a dynamic WHERE clause from collection_rules and execute it against the
 * products table. Rules with the same rule_type are OR'd; different rule_types
 * are AND'd together. If the collection has product_ids (editorial override),
 * the results are intersected with that id set.
 */
export async function getCollectionProducts(slug: string): Promise<Product[]> {
  const db = sql();

  // 1. Fetch the collection
  const collRows =
    await db`SELECT * FROM collections WHERE slug = ${slug} LIMIT 1`;
  if (collRows.length === 0) return [];
  const collection = collRows[0] as unknown as Collection;

  // 2. Fetch rules ordered by priority
  const rules =
    await db`SELECT * FROM collection_rules WHERE collection_slug = ${slug} ORDER BY priority`;
  const typedRules = rules as unknown as CollectionRule[];

  // 3. Build dynamic WHERE clause from rules
  const clauses: string[] = [];
  const vals: unknown[] = [];
  let idx = 1;

  // Group rules by type - same-type rules are OR'd, different types AND'd
  const rulesByType = new Map<string, CollectionRule[]>();
  for (const rule of typedRules) {
    const existing = rulesByType.get(rule.rule_type) || [];
    existing.push(rule);
    rulesByType.set(rule.rule_type, existing);
  }

  for (const [ruleType, typeRules] of rulesByType) {
    const subClauses: string[] = [];
    for (const rule of typeRules) {
      if (ruleType === "room" && rule.rule_operator === "equals") {
        const roomVal =
          typeof rule.rule_value === "string" ? rule.rule_value : String(rule.rule_value);
        subClauses.push(`room = $${idx++}`);
        vals.push(roomVal);
      } else if (ruleType === "style" && rule.rule_operator === "contains") {
        const styleVal =
          typeof rule.rule_value === "string" ? rule.rule_value : String(rule.rule_value);
        subClauses.push(`$${idx++} = ANY(style)`);
        vals.push(styleVal);
      } else if (ruleType === "material" && rule.rule_operator === "contains") {
        const matVal =
          typeof rule.rule_value === "string" ? rule.rule_value : String(rule.rule_value);
        subClauses.push(`$${idx++} = ANY(materials)`);
        vals.push(matVal);
      }
      // extend with more rule_types as needed
    }
    if (subClauses.length > 0) {
      clauses.push(`(${subClauses.join(" OR ")})`);
    }
  }

  // Always require is_active
  clauses.push(`is_active = $${idx++}`);
  vals.push(true);

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const query = `SELECT * FROM products ${where} ORDER BY quality_score DESC NULLS LAST`;

  let rows = await db.query(query, vals);
  let products = rows as unknown as Product[];

  // 4. If collection has product_ids (editorial override), intersect
  if (collection.product_ids && Array.isArray(collection.product_ids) && collection.product_ids.length > 0) {
    const idSet = new Set(collection.product_ids);
    products = products.filter((p) => idSet.has(p.id));
  }

  // 5. One entry per product per page. Duplicate rows of the same Amazon
  // listing (a season import of an item already in the catalog) collapse here,
  // in the resolver, so no collection page can render the same product twice
  // and the counts on /collections match the cards on the page.
  // Then the lead gate (shop audit item 8): a collection page opens on its
  // best-fit, best-reviewed card, never on a price outlier or an off-brief one.
  return orderForLead(dedupeProductsByListing(products), slug);
}

/** Get product count for a collection (used by collections index) */
export async function getCollectionProductCount(slug: string): Promise<number> {
  const products = await getCollectionProducts(slug);
  return products.length;
}

/**
 * The count the collection's own page prints, so the index and the page never
 * disagree (shop audit item 9: the Christmas hub read 97 on /collections and 90
 * on the page). The holiday page drops the products Amazon cannot currently
 * sell, so its tile counts the same visible list the page renders.
 */
export async function getCollectionVisibleProductCount(
  slug: string
): Promise<number> {
  const products = await getCollectionProducts(slug);
  return slug === "holiday"
    ? hideUnbuyableHolidayProducts(products).length
    : products.length;
}

// ── Full-Text Search ──

/**
 * Search products the way a shopper types.
 *
 * Rewritten 2026-12-09 (audit stopper 1). Two faults were live: the filter
 * clauses were joined into the WHERE without their WHERE, so every query the
 * /search page made carried the is_active filter and was invalid SQL, and the
 * error was swallowed into "0 products found"; and matching ran only through
 * the tsvector, which is NULL on most rows, so a plain word missed the products
 * that held it.
 *
 * Every word the shopper types now has to appear in the name, the brand, the
 * editor line, the product type or the style list, and the whole phrase is also
 * run through the tsvector so "candles" still finds a "candle holder". A name
 * hit sorts first, then the full-text rank, then quality score.
 */
export async function searchProducts(
  query: string,
  filters?: ProductFilters,
  limit?: number,
  offset?: number,
): Promise<{ products: Product[]; total: number }> {
  const db = sql();
  const trimmed = query.trim();

  if (!trimmed) {
    // No query - return filtered products
    const { clauses, vals } = buildFilterClauses({ ...filters, isActive: true });
    // AdSense fix 9 (owner, 2026-12-21): the stale SUMMER card came off the
    // search page. Summer is a hidden season (decision 101), so its rows are
    // not offered in the unfiltered search listing.
    const whereClauses = [...clauses, "room <> 'summer'"];
    const where = `WHERE ${whereClauses.join(" AND ")}`;
    const countQuery = `SELECT count(*)::int as total FROM products ${where}`;
    const countRows = await db.query(countQuery, vals);
    const total = (countRows as any[])[0]?.total ?? 0;

    const order = buildOrderClause(filters);
    const { limitClause, offsetClause } = buildLimitClause({
      ...filters,
      limit: limit ?? 12,
      offset: offset ?? 0,
    });
    const selectQuery = `SELECT * FROM products ${where} ${order} ${limitClause} ${offsetClause}`;
    const rows = await db.query(selectQuery, vals);
    return { products: rows as unknown as Product[], total };
  }

  // The filters first (never the search itself), then one bind per search term.
  const { clauses, vals } = buildFilterClauses({ ...filters, isActive: true, search: undefined });
  const params: unknown[] = [...vals];
  const bind = (value: unknown): string => {
    params.push(value);
    return `$${params.length}`;
  };

  // Shopper-typed words: lowercased, punctuation dropped, six at most.
  const tokens = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 6);

  // Every word has to land somewhere on the row.
  const termClauses = tokens.map((token) => {
    const like = bind(`%${token}%`);
    return `(name ILIKE ${like} OR brand ILIKE ${like} OR editor_note ILIKE ${like} OR product_type ILIKE ${like} OR array_to_string(style, ' ') ILIKE ${like})`;
  });
  const termMatch = termClauses.length > 0 ? `(${termClauses.join(" AND ")})` : "true";

  // The same words as a prefix tsquery, so word forms still match.
  const tsParam = tokens.length > 0 ? bind(tokens.map((token) => `${token}:*`).join(" & ")) : "";

  const searchClause = tsParam
    ? `(${termMatch} OR full_text_search @@ to_tsquery('english', ${tsParam}))`
    : termMatch;

  // AdSense fix 9: a search never returns a hidden-season (summer) row either.
  const where = `WHERE ${[...clauses, searchClause, "room <> 'summer'"].join(" AND ")}`;

  const countQuery = `SELECT count(*)::int as total FROM products ${where}`;
  const countRows = await db.query(countQuery, params);
  const total = (countRows as any[])[0]?.total ?? 0;

  const nameHit = bind(`%${trimmed.toLowerCase()}%`);
  const rank = tsParam ? `ts_rank(full_text_search, to_tsquery('english', ${tsParam}))` : "0";
  const selectQuery = `SELECT * FROM products ${where} ORDER BY (name ILIKE ${nameHit}) DESC, ${rank} DESC, quality_score DESC NULLS LAST, id LIMIT ${limit ?? 12} OFFSET ${offset ?? 0}`;
  const rows = await db.query(selectQuery, params);
  return { products: rows as unknown as Product[], total };
}

// ── Filter Options ──

const ROOM_LABELS: Record<string, string> = {
  "living-room": "Living Room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  patio: "Patio & Outdoor",
  storage: "Storage",
  laundry: "Laundry",
  entryway: "Entryway",
  organization: "Organization",
  "dining-room": "Dining Room",
  "home-office": "Home Office",
};

function labelFor(value: string, map: Record<string, string>): string {
  return map[value] ?? value.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Returns filter counts for all facet dimensions, scoped by optional context.
 * Each option shows how many active products match within the current context.
 */
export async function getFilterOptions(
  context?: { room?: string; style?: string; collection?: string },
): Promise<FilterOptions> {
  const db = sql();

  // Build context WHERE clause
  const ctxClauses: string[] = [];
  const ctxVals: unknown[] = [];
  let ci = 1;

  ctxClauses.push(`is_active = $${ci++}`);
  ctxVals.push(true);

  if (context?.room) {
    ctxClauses.push(`room = $${ci++}`);
    ctxVals.push(context.room);
  }
  if (context?.style) {
    ctxClauses.push(`$${ci++} = ANY(style)`);
    ctxVals.push(context.style);
  }
  if (context?.collection) {
    // Collection context: use collection rules to identify products
    const coll = await getCollection(context.collection);
    if (coll) {
      const rules = await db`SELECT * FROM collection_rules WHERE collection_slug = ${context.collection} ORDER BY priority`;
      const typedRules = rules as unknown as CollectionRule[];

      const rulesByType = new Map<string, CollectionRule[]>();
      for (const rule of typedRules) {
        const existing = rulesByType.get(rule.rule_type) || [];
        existing.push(rule);
        rulesByType.set(rule.rule_type, existing);
      }

      for (const [, typeRules] of rulesByType) {
        const subClauses: string[] = [];
        for (const rule of typeRules) {
          if (rule.rule_type === "room" && rule.rule_operator === "equals") {
            subClauses.push(`room = $${ci++}`);
            ctxVals.push(typeof rule.rule_value === "string" ? rule.rule_value : String(rule.rule_value));
          } else if (rule.rule_type === "style" && rule.rule_operator === "contains") {
            subClauses.push(`$${ci++} = ANY(style)`);
            ctxVals.push(typeof rule.rule_value === "string" ? rule.rule_value : String(rule.rule_value));
          }
        }
        if (subClauses.length > 0) ctxClauses.push(`(${subClauses.join(" OR ")})`);
      }

      if (coll.product_ids && Array.isArray(coll.product_ids) && coll.product_ids.length > 0) {
        // Will filter in JS after query; not practical to filter in SQL for counts
      }
    }
  }

  const ctxWhere = ctxClauses.length > 0 ? `WHERE ${ctxClauses.join(" AND ")}` : "";

  // ── Single query to get all facet counts ──
  // Room counts
  const roomRows = await db.query(
    `SELECT room, count(*)::int as count FROM products ${ctxWhere} GROUP BY room ORDER BY count DESC`,
    ctxVals,
  );
  // Spring and Summer stay out of the search filter list while their edits are
  // hidden from the menu (owner decision 101, 2026-12-09). Offering the season
  // here sends people to a page they cannot reach from the menu. The pages
  // themselves stay live with all their content; this is only the filter list.
  // Both seasons come back in this list when their edits return to the menu.
  const HIDDEN_SEASON_ROOMS = new Set(["spring", "summer"]);
  const rooms: FilterOption[] = (roomRows as any[])
    .map((r) => ({
      value: r.room,
      label: ROOM_LABELS[r.room] ?? labelFor(r.room, {}),
      count: r.count,
    }))
    .filter((room) => !HIDDEN_SEASON_ROOMS.has(room.value));

  // Style counts (unnest the style array)
  const styleRows = await db.query(
    `SELECT s, count(*)::int as count FROM products, unnest(style) AS s ${ctxWhere} GROUP BY s ORDER BY count DESC`,
    ctxVals,
  );
  const styles: FilterOption[] = (styleRows as any[]).map((r) => ({
    value: r.s,
    label: labelFor(r.s, {}),
    count: r.count,
  }));

  // Product type counts
  const ptRows = await db.query(
    `SELECT product_type, count(*)::int as count FROM products ${ctxWhere} AND product_type IS NOT NULL GROUP BY product_type ORDER BY count DESC`,
    ctxVals,
  );
  const productTypes: FilterOption[] = (ptRows as any[]).map((r) => ({
    value: r.product_type,
    label: labelFor(r.product_type, {}),
    count: r.count,
  }));

  // Material counts
  const matRows = await db.query(
    `SELECT m, count(*)::int as count FROM products, unnest(materials) AS m ${ctxWhere} GROUP BY m ORDER BY count DESC`,
    ctxVals,
  );
  const materials: FilterOption[] = (matRows as any[]).map((r) => ({
    value: r.m,
    label: labelFor(r.m, {}),
    count: r.count,
  }));

  // Color counts
  const colorRows = await db.query(
    `SELECT c, count(*)::int as count FROM products, unnest(colors) AS c ${ctxWhere} GROUP BY c ORDER BY count DESC`,
    ctxVals,
  );
  const colors: FilterOption[] = (colorRows as any[]).map((r) => ({
    value: r.c,
    label: labelFor(r.c, {}),
    count: r.count,
  }));

  // Mood counts
  const moodRows = await db.query(
    `SELECT m, count(*)::int as count FROM products, unnest(moods) AS m ${ctxWhere} GROUP BY m ORDER BY count DESC`,
    ctxVals,
  );
  const moods: FilterOption[] = (moodRows as any[]).map((r) => ({
    value: r.m,
    label: labelFor(r.m, {}),
    count: r.count,
  }));

  // Price range
  const priceRows = await db.query(
    `SELECT min(price)::float as min, max(price)::float as max FROM products ${ctxWhere}`,
    ctxVals,
  );
  const priceRange = {
    min: (priceRows as any[])[0]?.min ?? 0,
    max: (priceRows as any[])[0]?.max ?? 1000,
  };

  return { rooms, styles, productTypes, materials, colors, moods, priceRange };
}
