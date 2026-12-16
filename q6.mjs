import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const rows = await sql`SELECT id, name, quality_score, pin_rank, product_type, price, rating FROM products WHERE room='office' AND is_active=true ORDER BY pin_rank NULLS LAST, quality_score DESC NULLS LAST, id DESC`;
rows.forEach((x,i)=>console.log(i+1, x.id, x.quality_score, x.pin_rank, x.product_type, x.price, x.rating, "|", x.name.slice(0,60)));
