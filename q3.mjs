import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const asins = ["B08TC8KWJ9","B09NL1RH4D","B083B9Z9V1","B07NP8R47X","B0CJ6FXSQD","B00NESCOY0","B0D3QFRJ1V","B0B1KRGD3Q"];
for (const a of asins) {
  const rows = await sql`SELECT id, name, room, is_active FROM products WHERE amazon_url ILIKE ${'%'+a+'%'}`;
  console.log("ASIN", a, rows.length ? JSON.stringify(rows) : "NOT IN DB");
}
const bed = await sql`SELECT id, name, quality_score, product_type, created_at, collection FROM products WHERE room='bedroom' AND is_active=true ORDER BY quality_score DESC NULLS LAST, id DESC`;
console.log("bedroom order:");
bed.forEach((x,i)=>console.log(i+1, x.id, x.quality_score, x.product_type, x.collection, x.created_at.toISOString().slice(0,10), x.name.slice(0,55)));
