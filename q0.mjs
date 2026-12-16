import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const rows = await sql`SELECT column_name, data_type FROM information_schema.columns WHERE table_name='products' ORDER BY ordinal_position`;
console.log(rows.map(r=>r.column_name+":"+r.data_type).join("\n"));
