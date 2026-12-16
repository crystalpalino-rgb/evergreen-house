import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
const r = await sql`SELECT * FROM products WHERE id=683`;
const row=r[0];
for (const [k,v] of Object.entries(row)) console.log(k, "=", typeof v==="object"? JSON.stringify(v): v);
