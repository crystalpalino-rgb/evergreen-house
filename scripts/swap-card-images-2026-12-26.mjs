/**
 * Swap four room-card image_url rows to the uncropped Amazon gallery photos
 * the owner approved (owner call 2026-12-26; spec at
 * /home/team/shared/curation/card-image-swaps-2026-12-26.json, C4).
 *
 * Each swap replaces only products.image_url, and only when the row still holds
 * the exact current URL the spec names: any mismatch aborts before the first
 * write and prints "ABORT - nothing was written". The write is ONE UPDATE over
 * unnest arrays, so all four land together or none do (the Neon HTTP driver has
 * no multi-statement transaction).
 *
 * Reversible: --revert puts the four old URLs back under the same guard (each
 * row must hold the proposed URL), one UPDATE, same all-or-nothing check.
 *
 * Usage:
 *   bun run scripts/swap-card-images-2026-12-26.mjs [--dry-run | --revert]
 * DATABASE_URL comes from the environment, falling back to site/.env.local.
 */
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const SPEC =
  process.argv.find((a) => a.endsWith(".json")) ||
  "/home/team/shared/curation/card-image-swaps-2026-12-26.json";
const DRY = process.argv.includes("--dry-run");
const REVERT = process.argv.includes("--revert");

function resolveDatabaseUrl() {
  const fromEnv = (process.env.DATABASE_URL || "").trim();
  if (fromEnv.startsWith("postgres")) return fromEnv;
  try {
    const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    const line = raw.split("\n").find((l) => l.trim().startsWith("DATABASE_URL="));
    if (line) {
      return line.slice(line.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no .env.local - fall through to the error below */
  }
  throw new Error("DATABASE_URL is not set and site/.env.local has no DATABASE_URL line.");
}

const db = neon(resolveDatabaseUrl());

function abort(message) {
  console.error(`ABORT - nothing was written: ${message}`);
  process.exit(1);
}

async function main() {
  const spec = JSON.parse(readFileSync(SPEC, "utf8"));
  const swaps = (spec.swaps || []).map((s) => ({
    id: Number(s.product_id),
    asin: String(s.asin),
    name: s.name,
    from: REVERT ? s.proposed_image_url : s.current_image_url,
    to: REVERT ? s.current_image_url : s.proposed_image_url,
  }));
  console.log(`Spec: ${SPEC}`);
  console.log(`Mode: ${REVERT ? "REVERT" : "APPLY"}${DRY ? " (dry run)" : ""}`);
  console.log(`Swaps: ${swaps.length}\n`);

  if (swaps.length === 0) abort("the spec carries no swaps");
  for (const s of swaps) {
    if (!Number.isInteger(s.id) || s.id <= 0) abort(`bad product id for ${s.asin}`);
    if (!s.from || !s.to) abort(`empty URL on ${s.asin}`);
    if (s.from === s.to) abort(`same URL on both sides for ${s.asin}`);
  }

  /* Every check runs before the first write. */
  const ids = swaps.map((s) => s.id);
  const rows = await db.query(
    `SELECT id, name, amazon_url, image_url FROM products WHERE id = ANY($1::int[])`,
    [ids],
  );
  const byId = new Map(rows.map((r) => [Number(r.id), r]));
  for (const s of swaps) {
    const row = byId.get(s.id);
    if (!row) abort(`product ${s.id} (${s.asin}) is not in the products table`);
    if (!String(row.amazon_url || "").includes(s.asin)) {
      abort(`product ${s.id} does not carry ASIN ${s.asin} (amazon_url: ${row.amazon_url})`);
    }
    if (String(row.image_url || "") !== s.from) {
      abort(
        `product ${s.id} image_url is not the expected current URL\n  expected: ${s.from}\n  actual:   ${row.image_url}`,
      );
    }
  }

  for (const s of swaps) {
    console.log(`${s.id} ${s.asin} ${s.name}`);
    console.log(`  from ${s.from}`);
    console.log(`  to   ${s.to}`);
  }

  if (DRY) {
    console.log("\nDry run: checks passed, nothing written.");
    return;
  }

  /* One statement, guarded on the current value: all four or none. */
  const written = await db.query(
    `UPDATE products AS p
        SET image_url = v.new_url
       FROM unnest($1::int[], $2::text[], $3::text[]) AS v(id, old_url, new_url)
      WHERE p.id = v.id AND p.image_url = v.old_url
     RETURNING p.id`,
    [swaps.map((s) => s.id), swaps.map((s) => s.from), swaps.map((s) => s.to)],
  );
  if (written.length !== swaps.length) {
    /* The write already ran, so this is not an "ABORT - nothing written":
       say exactly what landed and how to undo it. */
    console.error(
      `PARTIAL WRITE: expected ${swaps.length} rows updated, got ${written.length} (${written
        .map((r) => r.id)
        .join(", ")}). Run with --revert to put the old URLs back.`,
    );
    process.exit(1);
  }

  const after = await db.query(
    `SELECT id, image_url FROM products WHERE id = ANY($1::int[]) ORDER BY id`,
    [ids],
  );
  const want = new Map(swaps.map((s) => [s.id, s.to]));
  for (const row of after) {
    const ok = String(row.image_url) === want.get(Number(row.id));
    console.log(`${ok ? "OK  " : "FAIL"} ${row.id} ${row.image_url}`);
    if (!ok) {
      console.error(`Read-back mismatch on product ${row.id}; run with --revert.`);
      process.exit(1);
    }
  }
  console.log(`\nDone: ${written.length} of ${swaps.length} image_url rows updated.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
