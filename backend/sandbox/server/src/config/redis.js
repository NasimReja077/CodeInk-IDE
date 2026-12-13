import Redis from "ioredis";
import { env } from "./env.js";

const redis = new Redis(env.redisUrl, { maxRetriesPerRequest: 2, lazyConnect: true });
const subscriber = new Redis(env.redisUrl, { maxRetriesPerRequest: 2, lazyConnect: true });
redis.on("error", (err) => console.error("Redis error:", err.message));
subscriber.on("error", (err) => console.error("Redis subscriber error:", err.message));

const sandboxKey = (id) => `sandbox:${id}`;
const userSandboxesKey = (userId) => `sandbox:user:${userId}`;
const lockKey = (projectId) => `sandbox:start-lock:${projectId}`;

export async function saveSandbox(sandboxId, record) {
    await redis.set(sandboxKey(sandboxId), JSON.stringify(record), "EX", env.sandboxTtlSeconds);
    await redis.sadd(userSandboxesKey(record.userId), sandboxId);
}

export async function getSandbox(sandboxId) {
    const raw = await redis.get(sandboxKey(sandboxId));
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export async function touchSandbox(sandboxId) {
    await redis.expire(sandboxKey(sandboxId), env.sandboxTtlSeconds);
}

export async function deleteSandboxRecord(sandboxId, userId) {
    await Promise.all([
        redis.del(sandboxKey(sandboxId)),
        redis.srem(userSandboxesKey(userId), sandboxId),
    ]);
}

export async function listUserSandboxes(userId) {
    return redis.smembers(userSandboxesKey(userId));
}

export async function acquireLock(projectId) {
    return (await redis.set(lockKey(projectId), "1", "EX", 30, "NX")) === "OK";
}

export async function releaseLock(projectId) {
    await redis.del(lockKey(projectId));
}

export async function startSandboxExpiryListener(onExpired) {
    await subscriber.config("SET", "notify-keyspace-events", "Ex");
    await subscriber.subscribe("__keyevent@0__:expired");
    subscriber.on("message", async (channel, key) => {
        if (channel !== "__keyevent@0__:expired" || !key.startsWith("sandbox:")) return;
        const sandboxId = key.slice("sandbox:".length);
        if (!sandboxId) return;
        try {
            await onExpired(sandboxId);
        } catch (err) {
            console.error(`Failed to clean expired sandbox ${sandboxId}:`, err.message);
        }
    });
}
