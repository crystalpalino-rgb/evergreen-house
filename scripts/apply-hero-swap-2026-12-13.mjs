/**
 * Point the two database-backed Edit pages at Crystal's 2026-12-13 hero art.
 *
 * The other seven pages carry their hero path in the route file. The Entryway
 * Edit and the Kitchen Organization Edit take `hero_image` from their published
 * snapshot, so the path lives in `edit_publications` and the checked-in
 * manifest is regenerated from it afterwards (`bun run edits:dump`).
 *
 * New filenames only: /images is immutable-cached, so an old name is never
 * overwritten. Idempotent, and a no-op when the path is already in place.
 *
 *   node scripts/apply-hero-swap-2026-12-13.mjs [--apply] [--revert]
 *
 * `--revert` writes the `from` paths back, so the live pages keep serving a
 * file that exists until this branch is merged and the swap is applied again.
 */
import { sql } from "../src/db";
import { loadDatabaseUrl } from "./lib/load-env";

loadDatabaseUrl();
const db = sql();
const APPLY = process.argv.includes("--apply");
const REVERT = process.argv.includes("--revert");

const SWAPS = [
  { slug: "entryway-edit", from: "/images/edit-entryway-edit-hero-hallway", to: "/images/entryway-hero-2026-12" },
  {
    slug: "kitchen-organization-edit",
    from: "/images/edit-kitchen-organization-hero-bamboo-drawer",
    to: "/images/kitchen-hero-2026-12",
  },
];

for (const swap of SWAPS) {
  const rows = await db`select snapshot->>'hero_image' as hero from edit_publications where snapshot->>'slug' = ${swap.slug}`;
  if (rows.length !== 1) throw new Error(`${swap.slug}: expected one publication row, found ${rows.length}`);
  const current = rows[0].hero;
  const target = REVERT ? swap.from : swap.to;
  if (current !== swap.from && current !== swap.to) {
    throw new Error(`${swap.slug}: unexpected hero_image ${current}`);
  }
  console.log(`${swap.slug}: ${current} -> ${target}${current === target ? " (already in place)" : ""}`);
}

if (!APPLY) {
  console.log("dry run, nothing written. Pass --apply to write.");
  process.exit(0);
}

for (const swap of SWAPS) {
  await db`update edit_publications
              set snapshot = jsonb_set(snapshot, '{hero_image}', to_jsonb(${(REVERT ? swap.from : swap.to)}::text))
            where snapshot->>'slug' = ${swap.slug}
              and snapshot->>'hero_image' in (${swap.from}, ${swap.to})`;
}

for (const swap of SWAPS) {
  const rows = await db`select snapshot->>'hero_image' as hero from edit_publications where snapshot->>'slug' = ${swap.slug}`;
  if (rows[0].hero !== (REVERT ? swap.from : swap.to)) throw new Error(`${swap.slug}: write failed, hero is ${rows[0].hero}`);
  console.log(`${swap.slug}: now ${rows[0].hero}`);
}
