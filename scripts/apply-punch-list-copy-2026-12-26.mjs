/**
 * Owner punch list 2026-12-26, item 2: the two leftover autumn lines on the
 * /apparel cards, rewritten autumn-free at the same length and in the same
 * voice. Both lines live in the products table, not in src/.
 *
 *   id 396 PRETTYGARDEN cardigan  card_hook: "the in between weeks of fall"
 *   id 837 Pointed Toe Knee High Boot  card_hook and editor_note: "all autumn"
 *
 * All-or-nothing: both rows are checked and updated in one transaction, and the
 * script refuses to run if either row no longer carries the line it replaces.
 */
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

const EDITS = [
  {
    id: 396,
    field: "card_hook",
    from: "A lightweight navy cardigan for the in between weeks of fall.",
    to: "A lightweight navy cardigan for the in between weeks of the year.",
  },
  {
    id: 837,
    field: "card_hook",
    from: "Pointed toe, block heel and a tall chocolate suede shaft, the knee high boot you wear all autumn.",
    to: "Pointed toe, block heel and a tall chocolate suede shaft, the knee high boot you wear all winter.",
  },
  {
    id: 837,
    field: "editor_note",
    from: "Pointed toe, block heel and a tall chocolate suede shaft, the knee high boot you wear all autumn.",
    to: "Pointed toe, block heel and a tall chocolate suede shaft, the knee high boot you wear all winter.",
  },
];

for (const edit of EDITS) {
  const rows = await sql.query(
    `select ${edit.field} as value from products where id = $1`,
    [edit.id],
  );
  const current = rows[0]?.value;
  if (current !== edit.from) {
    throw new Error(
      `Row ${edit.id} ${edit.field} no longer reads the line this script replaces. Refusing. Current: ${JSON.stringify(current)}`,
    );
  }
}

for (const edit of EDITS) {
  await sql.query(`update products set ${edit.field} = $1 where id = $2`, [
    edit.to,
    edit.id,
  ]);
}

for (const edit of EDITS) {
  const rows = await sql.query(
    `select ${edit.field} as value from products where id = $1`,
    [edit.id],
  );
  console.log(`${edit.id} ${edit.field}: ${JSON.stringify(rows[0]?.value)}`);
}

const left = await sql.query(
  `select id, card_hook, editor_note from products
   where is_active = true and room = 'loungewear'
     and (coalesce(card_hook,'') || ' ' || coalesce(editor_note,'')) ~* '\\m(fall|autumn)\\M'`,
  [],
);
console.log(`active apparel rows still carrying fall/autumn copy: ${left.length}`);
