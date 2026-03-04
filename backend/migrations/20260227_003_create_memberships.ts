import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("memberships", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("member_id").notNullable().references("id").inTable("members").onDelete("CASCADE");
    table.uuid("plan_id").notNullable().references("id").inTable("plans").onDelete("RESTRICT");
    table.date("start_date").notNullable();
    table.date("end_date").notNullable();
    table.timestamp("cancelled_at", { useTz: true }).nullable();
    table.string("status", 20).notNullable().defaultTo("active");
    table.timestamps(true, true);

    table.index("member_id", "idx_memberships_member_id");
    table.index("status", "idx_memberships_status");
  });

  // CHECK constraint: status must be one of the allowed values
  await knex.raw(`
    ALTER TABLE memberships
    ADD CONSTRAINT chk_membership_status
    CHECK (status IN ('active', 'cancelled', 'expired'))
  `);

  // CRITICAL: Partial unique index — only one active membership per member
  await knex.raw(`
    CREATE UNIQUE INDEX idx_one_active_membership
    ON memberships (member_id)
    WHERE status = 'active'
  `);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("memberships");
}
