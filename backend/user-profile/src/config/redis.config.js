import Redis from "ioredis";
import { config } from "./config.js";

export const connection = new Redis(config.redisUrl, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: true,
});

connection.on("ready", () => console.log("Redis connected"));
connection.on("error", (error) => console.error("Redis error:", error.message));
