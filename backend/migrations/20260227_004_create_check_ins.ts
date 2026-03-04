import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("check_ins", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("member_id").notNullable().references("id").inTable("members").onDelete("CASCADE");
    table.uuid("membership_id").notNullable().references("id").inTable("memberships").onDelete("CASCADE");
    table.timestamp("checked_in_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });

  // Composite index for efficient 30-day count queries
  await knex.raw(
    "CREATE INDEX idx_check_ins_member_date ON check_ins (member_id, checked_in_at DESC)"
  );
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("check_ins");
}
