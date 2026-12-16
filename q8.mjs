import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const rows = await sql`SELECT id, seo_slug FROM products WHERE id IN (686,687,688,689) ORDER BY id`;
console.log(rows.map(r=>r.seo_slug).join("\n"));
