import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const t = await sql`SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY 1`;
console.log(t.map(r=>r.table_name).join(", "));
const c = await sql`SELECT column_name, data_type FROM information_schema.columns WHERE table_name='collection_items' OR table_name='collections' ORDER BY table_name, ordinal_position`;
console.log(c.map(r=>r.column_name).join(","));
