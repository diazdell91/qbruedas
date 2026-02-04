import Redis from 'ioredis';

// Use UPSTASH_REDIS_REST_URL if strictly provided, otherwise default to standard connection string
// Note: ioRedis uses "rediss://" for TLS. Upstash usually provides a connection string.
// If using @upstash/redis (REST), we would use that client. But we installed ioredis.
// So we assume the user provides a standard REDIS_URL.
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = new Redis(REDIS_URL, {
    maxRetriesPerRequest: 1,
    retryStrategy: () => null, // Don't retry in dev if Redis is down
    lazyConnect: true, // Don't fail immediately if Redis is down
});

let redisConnected = false;

redis.on('connect', () => {
    redisConnected = true;
    console.log('✅ Redis connected');
});

redis.on('error', (err) => {
    redisConnected = false;
    // Suppress connection errors in dev if redis not running, to allow at least DB parts
    if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️  Redis not available (optional in dev):', err.message);
    } else {
        console.error('Redis Connection Error (ensure Redis is running or REDIS_URL is set):', err.message);
    }
});

export const KEY_PREFIX = 'inv:resv:';

export async function getReservedQuantity(warehouseId: string, variantId: string): Promise<number> {
    try {
        if (!redisConnected) {
            console.warn('⚠️  Redis not connected, returning 0 for reserved quantity (dev mode)');
            return 0;
        }

        const pattern = `${KEY_PREFIX}${warehouseId}:${variantId}:*`;
        const keys = await redis.keys(pattern);
        if (keys.length === 0) return 0;

        // Sum values
        const values = await redis.mget(...keys);
        return values.reduce((sum, val) => sum + (parseInt(val || '0', 10) || 0), 0);
    } catch (error) {
        console.warn('⚠️  Redis error in getReservedQuantity, returning 0:', error);
        return 0;
    }
}
