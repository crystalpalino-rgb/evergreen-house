import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const asins = ["B08TC8KWJ9","B09NL1RH4D","B083B9Z9V1","B07NP8R47X","B0CJ6FXSQD","B00NESCOY0","B0D3QFRJ1V","B0B1KRGD3Q"];
for (const a of asins) {
  const rows = await sql`SELECT id, name, room, collection, product_type, is_active, price, price_checked_at FROM products WHERE amazon_url ILIKE ${'%'+a+'%'}`;
  console.log(a, rows.length ? JSON.stringify(rows) : "NOT IN DB");
}
console.log("--- rooms ---");
for (const r of ["bedroom","dining-room","entryway","kitchen"]) {
  const rows = await sql`SELECT id, name, quality_score, pin_rank, product_type, price, rating, review_count, price_checked_at, collection FROM products WHERE room=${r} AND is_active=true ORDER BY pin_rank NULLS LAST, quality_score DESC NULLS LAST, id DESC`;
  console.log("==", r, rows.length);
  for (const x of rows) console.log(" ", x.id, x.quality_score, x.pin_rank, x.product_type, x.price, x.rating, x.review_count, x.price_checked_at, "|", x.name.slice(0,50), "|", x.collection);
}
