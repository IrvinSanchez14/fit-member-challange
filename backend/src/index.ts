import app from "./app.js";
import db from "./config/database.js";

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`API server running on port ${PORT}`);
});

function shutdown(signal: string) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    console.log("HTTP server closed.");
    await db.destroy();
    console.log("Database pool closed.");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Forced shutdown after timeout.");
    process.exit(1);
  }, 10_000);
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
