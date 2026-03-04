import type { Knex } from "knex";

export async function seed(knex: Knex): Promise<void> {
  // Idempotent: only insert if table is empty
  const existing = await knex("plans").count("id as count").first();
  if (existing && Number(existing.count) > 0) return;

  await knex("plans").insert([
    {
      name: "Basic",
      description: "Access to gym floor and basic equipment",
      price: 29.99,
      duration_days: 30,
      is_active: true,
    },
    {
      name: "Premium",
      description: "Gym floor access plus group classes and personal training sessions",
      price: 49.99,
      duration_days: 30,
      is_active: true,
    },
    {
      name: "Annual",
      description: "Full access to all facilities, classes, and amenities for one year",
      price: 399.99,
      duration_days: 365,
      is_active: true,
    },
  ]);
}
