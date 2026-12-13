import Redis from "ioredis"

const redis = new Redis(process.env.REDIS_URL, { lazyConnect: true });

redis.on('connect', () => {
    console.log('Connected to Redis successfully');
});

redis.on('error', (err) => {
    console.error('Redis connection error:', err.message);
});

export async function refreshTTL(sandboxId) {
    await redis.expire(`sandbox:${sandboxId}`, 60 * 20);
}