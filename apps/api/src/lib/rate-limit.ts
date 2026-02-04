import { redis } from './redis';

/**
 * Check and enforce rate limit
 * @param key - Unique key for the rate limit (e.g., 'rl:ip:127.0.0.1:login')
 * @param limit - Maximum requests allowed
 * @param windowSeconds - Time window in seconds
 * @returns true if allowed, false if rate limited
 */
export async function checkRateLimit(
    key: string,
    limit: number,
    windowSeconds: number
): Promise<boolean> {
    const current = await redis.get(key);

    if (!current) {
        // First request in window
        await redis.setex(key, windowSeconds, '1');
        return true;
    }

    const count = parseInt(current, 10);

    if (count >= limit) {
        return false; // Rate limited
    }

    // Increment counter
    await redis.incr(key);
    return true;
}

/**
 * Rate limit by IP address
 */
export async function rateLimitByIp(
    ip: string,
    route: string,
    limit: number = 10,
    windowSeconds: number = 60
): Promise<boolean> {
    const key = `rl:ip:${ip}:${route}`;
    return checkRateLimit(key, limit, windowSeconds);
}

/**
 * Rate limit OTP requests by destination (phone/email)
 */
export async function rateLimitOtpByDestination(
    destination: string,
    limit: number = 3,
    windowSeconds: number = 600 // 10 minutes
): Promise<boolean> {
    const key = `rl:dest:${destination}:otp`;
    return checkRateLimit(key, limit, windowSeconds);
}

/**
 * Hash IP address for privacy (SHA256)
 */
export function hashIp(ip: string): string {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(ip).digest('hex');
}
