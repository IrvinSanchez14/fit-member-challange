import db from "./config/database.js";

async function run() {
  console.log("Running migrations...");
  await db.migrate.latest({ directory: "./migrations" });
  console.log("Migrations complete.");

  console.log("Running seeds...");
  await db.seed.run({ directory: "./seeds" });
  console.log("Seeds complete.");

  await db.destroy();
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
