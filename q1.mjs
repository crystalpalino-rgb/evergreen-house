import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const rooms = ["bedroom","dining-room","entryway","kitchen"];
for (const r of rooms) {
  const rows = await sql`SELECT id, name, asin, quality_score, pin_rank, product_type, price, rating, review_count, is_active, price_checked_at FROM products WHERE room=${r} AND is_active=true ORDER BY pin_rank NULLS LAST, quality_score DESC NULLS LAST, id DESC`;
  console.log("==", r, rows.length);
  for (const x of rows) console.log(x.id, "|", x.quality_score, "|", x.pin_rank, "|", x.product_type, "|", x.price, "|", x.rating, "|", x.review_count, "|", x.price_checked_at, "|", x.name.slice(0,60));
}
