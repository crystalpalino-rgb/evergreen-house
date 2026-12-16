import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL);
for (const tb of ["edits","edit_items","edit_publications"]) {
  const c = await sql`SELECT column_name, data_type FROM information_schema.columns WHERE table_name=${tb} ORDER BY ordinal_position`;
  console.log("==",tb, c.map(r=>r.column_name).join(","));
}
const e = await sql`SELECT * FROM edits ORDER BY id`;
console.log("edits:", e.map(r=>[r.id,r.slug,r.title||r.name,r.status].join("|")).join("\n"));
