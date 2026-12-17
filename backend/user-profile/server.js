import mongoose from "mongoose";
import app from "./src/app.js";
import { config, validateConfig } from "./src/config/config.js";
import { connectDB } from "./src/config/db.js";
import { connection as redis } from "./src/config/redis.config.js";

try {
  validateConfig();
  await connectDB();
  await redis.connect();

  const server = app.listen(config.port, () => {
    console.log(`CodeInk user service is running on port ${config.port}`);
  });

  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, shutting down user service...`);
    try {
      await new Promise((resolve) => server.close(resolve));
      await mongoose.disconnect();
      await redis.quit();
    } catch (error) {
      console.error("Error during shutdown:", error.message);
    }
    process.exit(0);
  };
  process.once("SIGINT", () => shutdown("SIGINT"));
  process.once("SIGTERM", () => shutdown("SIGTERM"));

  process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
  });
} catch (error) {
  console.error("Failed to start user server:", error.message);
  process.exit(1);
}