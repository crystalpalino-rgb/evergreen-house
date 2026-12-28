/**
 * Price / rating / stock re-read for the stalest active products rows
 * (owner item 4, 2026-12-28).
 *
 * Picks the active rows with the oldest price_checked_at (default 50, oldest
 * first), reads each Amazon listing live with the merchandiser's extraction
 * rules, and writes price, rating, review_count, availability and
 * price_checked_at back ONLY where the read succeeded. A failed or blocked read
 * leaves the row untouched and is logged.
 *
 * Writes a run log to /home/team/shared/curation/price-refresh-<timestamp>.json
 * (rows read, updated, failed, and the oldest and newest price_checked_at after
 * the run).
 *
 * Run:  bun run scripts/refresh-prices.mjs [--dry-run] [--limit 50]
 * Env:  DATABASE_URL (loaded from .env by bun, or the shell)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { refreshPriceBatch, DEFAULT_BATCH_SIZE } from "../src/lib/price-refresh.ts";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const limitIdx = args.indexOf("--limit");
const limit = limitIdx >= 0 ? Number(args[limitIdx + 1]) : DEFAULT_BATCH_SIZE;

const outDir = process.env.PRICE_REFRESH_LOG_DIR || "/home/team/shared/curation";

async function main() {
  const dbUrl = (process.env.DATABASE_URL || "").replace(/^["']|["']$/g, "");
  if (!dbUrl) {
    console.error("DATABASE_URL not set - cannot run the price refresh");
    process.exit(1);
  }
  process.env.DATABASE_URL = dbUrl;

  const summary = await refreshPriceBatch({
    limit: Number.isFinite(limit) && limit > 0 ? limit : DEFAULT_BATCH_SIZE,
    dryRun,
    log: (line) => console.log(line),
  });

  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const outPath = join(outDir, `price-refresh-${stamp}${dryRun ? "-dryrun" : ""}.json`);
  try {
    mkdirSync(outDir, { recursive: true });
    writeFileSync(outPath, JSON.stringify(summary, null, 2));
    console.log(`Run log: ${outPath}`);
  } catch (err) {
    console.error(`Could not write run log to ${outPath}: ${err.message}`);
  }

  console.log(
    `rows read ${summary.rowsRead}, updated ${summary.updated}, failed ${summary.failed}, ` +
      `oldest price_checked_at ${summary.oldestAfter}, newest ${summary.newestAfter}` +
      (dryRun ? " (dry run, nothing written)" : ""),
  );
}

main().catch((err) => {
  console.error("Price refresh failed:", err);
  process.exit(1);
});
