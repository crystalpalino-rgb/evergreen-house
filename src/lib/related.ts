/**
 * Related Products Engine for Evergreen House.
 *
 * "You Might Also Love" on a product page answers one question: what else would
 * a person buying this piece put in the same room, or use for the same job?
 * Site Standard rule 10 ("a product has to belong in the room it sits in") is
 * the whole rule, one level down, so this engine never leaves the piece's own
 * room and never pads a row to reach a number.
 *
 * The gate is the standing collection gate: a live buy box, 4.3 stars or better
 * as read on the day of assembly, and the current product itself left out. A
 * pinned product is the only exception to the star bar (owner, 2026-11-04).
 */

import { sql } from "~/db";
import { CANONICAL_ROOMS } from "~/lib/rooms-list";
import { isRoomListed } from "~/lib/room-visibility";

/** A related product with its relationship type */
export interface RelatedProduct {
  id: number;
  name: string;
  display_title?: string | null;
  card_hook?: string | null;
  seo_slug: string | null;
  image_url: string | null;
  price: number | null;
  room: string;
  relation_type: "same-room+type" | "same-room+style" | "same-room";
  quality_score: number;
}

/** The standing star bar for a public card (owner, 2026-11-04). */
const STAR_BAR = 4.3;

/** The fields the ranking needs, from either a DB row or a plain object. */
interface RankCandidate {
  id: number;
  name: string;
  display_title?: string | null;
  card_hook?: string | null;
  seo_slug: string | null;
  image_url: string | null;
  price: number | string | null;
  room: string;
  style?: string[] | null;
  product_type?: string | null;
  rating?: number | string | null;
  review_count?: number | string | null;
  availability?: string | null;
  pin_rank?: number | null;
  quality_score?: number | string | null;
}

interface RankSource {
  id: number;
  room: string;
  style?: string[] | null;
  product_type?: string | null;
}

/**
 * Does this row belong on a public card? A live buy box and 4.3 stars or
 * better, with a pinned product the only exception to the star bar. A row with
 * no rating at all is not verified, so it does not pass.
 */
export function passesRelatedGate(row: RankCandidate): boolean {
  if ((row.availability ?? "in_stock") !== "in_stock") return false;
  if (row.pin_rank != null) return true;
  const rating = Number(row.rating);
  return Number.isFinite(rating) && rating >= STAR_BAR;
}

/**
 * Rank same-room candidates for one product: the same product type first, then
 * the most shared styles, then the strongest editorial score. Pure, so the
 * ranking can be checked without a database.
 */
export function rankRelated(
  source: RankSource,
  candidates: RankCandidate[],
  limit: number,
): RelatedProduct[] {
  const sourceStyles = (source.style || []).map((s) => s.toLowerCase());
  const sourceType = (source.product_type || "").toLowerCase();

  const scored: { row: RankCandidate; score: number; typeMatch: boolean; styles: number }[] = [];

  for (const row of candidates) {
    if (row.id === source.id) continue;
    if (row.room !== source.room) continue;
    if (!passesRelatedGate(row)) continue;

    const rowStyles = (row.style || []).map((s) => s.toLowerCase());
    const sharedStyles = rowStyles.filter((s) => sourceStyles.includes(s)).length;
    const rowType = (row.product_type || "").toLowerCase();
    const typeMatch = sourceType !== "" && rowType === sourceType;

    scored.push({
      row,
      score: (typeMatch ? 1000 : 0) + sharedStyles * 10,
      typeMatch,
      styles: sharedStyles,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const qa = Number(a.row.quality_score) || 0;
    const qb = Number(b.row.quality_score) || 0;
    if (qb !== qa) return qb - qa;
    return a.row.id - b.row.id;
  });

  return scored.slice(0, Math.max(0, limit)).map(({ row, typeMatch, styles }) => ({
    id: row.id,
    name: row.name,
    display_title: row.display_title ?? null,
    card_hook: row.card_hook ?? null,
    seo_slug: row.seo_slug,
    image_url: row.image_url,
    price: row.price == null || row.price === "" ? null : Number(row.price),
    room: row.room,
    relation_type: typeMatch ? "same-room+type" : styles > 0 ? "same-room+style" : "same-room",
    quality_score: Number(row.quality_score) || 0,
  }));
}

/**
 * Get related products for a given product: same room only, gated, unpadded.
 * Returns fewer than `limit` (or nothing) rather than a wrong piece from
 * another room.
 */
export async function getRelatedProducts(
  productId: number,
  limit: number = 6,
): Promise<RelatedProduct[]> {
  const db = sql();

  const sourceRows =
    await db`SELECT id, room, style, product_type FROM products WHERE id = ${productId} AND is_active = true LIMIT 1`;
  if (sourceRows.length === 0) return [];

  const source = sourceRows[0] as unknown as RankSource;

  // One query: everything in the piece's own room, minus the piece itself.
  // The gate and the ranking are applied in rankRelated so the rule lives in
  // one readable place.
  const candidates =
    await db`SELECT id, name, display_title, card_hook, seo_slug, image_url, price, room, style, product_type, rating, review_count, availability, pin_rank, quality_score FROM products WHERE room = ${source.room} AND is_active = true AND id != ${productId}`;

  return rankRelated(source, candidates as unknown as RankCandidate[], limit);
}

/**
 * Get related products for a room page.
 * Returns top products from related rooms.
 */
export async function getRelatedProductsForRoom(
  room: string,
  limit: number = 6,
): Promise<RelatedProduct[]> {
  const db = sql();

  const rows =
    await db`SELECT id, name, display_title, card_hook, seo_slug, image_url, price, room, quality_score FROM products WHERE room = ${room} AND is_active = true ORDER BY quality_score DESC NULLS LAST LIMIT ${limit}`;

  return (rows as any[]).map((p) => ({
    id: p.id,
    name: p.name,
    seo_slug: p.seo_slug,
    image_url: p.image_url,
    price: p.price,
    room: p.room,
    relation_type: "same-room" as const,
    quality_score: Number(p.quality_score) || 0,
  }));
}

/**
 * Define room relationships for cross-linking.
 * e.g., Living Room ↔ Entryway, Kitchen ↔ Dining Room
 */
export const ROOM_RELATIONSHIPS: Record<string, string[]> = {
  "living-room": ["entryway", "dining-room", "bedroom"],
  bedroom: ["bathroom", "living-room", "office"],
  kitchen: ["dining-room", "pantry", "laundry"],
  bathroom: ["bedroom", "laundry"],
  office: ["living-room", "bedroom"],
  patio: ["living-room", "dining-room"],
  entryway: ["living-room", "dining-room"],
  "dining-room": ["kitchen", "living-room", "patio"],
  laundry: ["kitchen", "bathroom"],
  pantry: ["kitchen", "laundry"],
  storage: ["bedroom", "office", "laundry"],
  organization: ["office", "bedroom", "kitchen"],
};

/** Human-readable room labels */
export const ROOM_LABELS: Record<string, string> = {
  "living-room": "Living Room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  bathroom: "Bathroom",
  office: "Home Office",
  patio: "Patio & Outdoor",
  entryway: "Entryway",
  "dining-room": "Dining Room",
  laundry: "Laundry Room",
  pantry: "Pantry",
  storage: "Storage",
  organization: "Organization",
  holiday: "Holiday",
  summer: "Summer",
  fall: "Fall",
  spring: "Spring",
  nursery: "Nursery",
};

/**
 * The photo for a room, read off the one canonical room list so the Browse
 * More Rooms cards on /room/<slug> show the same art as /rooms and the
 * homepage tiles (owner, 2026-12-24). A room whose page lives outside
 * /room/<slug> (Laundry Room, at /laundry-room) is matched by its href.
 */
function roomPhoto(slug: string): string | undefined {
  const entry =
    CANONICAL_ROOMS.find((room) => room.slug === slug) ??
    CANONICAL_ROOMS.find((room) => room.href === `/${slug}`) ??
    CANONICAL_ROOMS.find((room) => room.href === `/${slug}-room`);
  return entry?.image;
}

/**
 * Get related rooms for a given room slug.
 * Returns 2-3 related rooms with labels, slugs and their photo.
 */
export function getRelatedRooms(
  room: string,
): { slug: string; label: string; image?: string }[] {
  const related = ROOM_RELATIONSHIPS[room] || [];
  const seen = new Set<string>();
  const result: { slug: string; label: string; image?: string }[] = [];

  for (const r of related) {
    if (!seen.has(r) && isRoomListed(r)) {
      seen.add(r);
      result.push({ slug: r, label: ROOM_LABELS[r] || r, image: roomPhoto(r) });
    }
  }

  // If no relationships defined, suggest top rooms
  if (result.length === 0) {
    const defaults = ["living-room", "bedroom", "kitchen"];
    for (const d of defaults) {
      if (d !== room && !seen.has(d) && isRoomListed(d)) {
        seen.add(d);
        result.push({ slug: d, label: ROOM_LABELS[d] || d, image: roomPhoto(d) });
      }
    }
  }

  return result.slice(0, 3);
}

/**
 * Generate a product page slug from a product name.
 * Mirrors the pattern used by canonical_url in the DB.
 */
export function productSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}
