import Redis from 'ioredis';

// Use UPSTASH_REDIS_REST_URL if strictly provided, otherwise default to standard connection string
// Note: ioRedis uses "rediss://" for TLS. Upstash usually provides a connection string.
// If using @upstash/redis (REST), we would use that client. But we installed ioredis.
// So we assume the user provides a standard REDIS_URL.
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = new Redis(REDIS_URL);

redis.on('error', (err) => {
    // Suppress connection errors in dev if redis not running, to allow at least DB parts
    console.error('Redis Connection Error (ensure Redis is running or REDIS_URL is set):', err.message);
});

export const KEY_PREFIX = 'inv:resv:';

export async function getReservedQuantity(warehouseId: string, variantId: string): Promise<number> {
    const pattern = `${KEY_PREFIX}${warehouseId}:${variantId}:*`;
    const keys = await redis.keys(pattern);
    if (keys.length === 0) return 0;

    // Sum values
    const values = await redis.mget(...keys);
    return values.reduce((sum, val) => sum + (parseInt(val || '0', 10) || 0), 0);
}
