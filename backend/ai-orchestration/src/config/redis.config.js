import Redis from "ioredis";
import { env } from "./env.js";

let client;

function getRedis() {
    if (!client) {
        client = new Redis(env.redisUrl, { maxRetriesPerRequest: 2, lazyConnect: true });
        client.on("error", (err) => console.error("Redis error:", err.message));
    }
    return client;
}

export async function getSandboxRecord(sandboxId) {
    const raw = await getRedis().get(`sandbox:${sandboxId}`);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export async function closeRedis() {
    if (client) await client.quit();
    client = undefined;
}
