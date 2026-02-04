import { redis } from './redis';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const OTP_TTL = 300; // 5 minutes
const OTP_MAX_ATTEMPTS = 5;
const OTP_LENGTH = 6;

export type OtpChannel = 'SMS' | 'EMAIL';
export type OtpPurpose = 'LOGIN' | 'VERIFY' | 'RECOVER' | 'LINK_PROVIDER';

interface OtpData {
    codeHash: string;
    attempts: number;
    createdAt: number;
}

/**
 * Generate a 6-digit OTP code
 */
function generateOtpCode(): string {
    return crypto.randomInt(100000, 999999).toString();
}

/**
 * Get Redis key for OTP
 */
function getOtpKey(channel: OtpChannel, destination: string, purpose: OtpPurpose): string {
    return `otp:${channel}:${destination}:${purpose}`;
}

/**
 * Request OTP: generate and store in Redis
 * @returns The plain OTP code (to be sent via SMS/Email)
 */
export async function requestOtp(
    channel: OtpChannel,
    destination: string,
    purpose: OtpPurpose
): Promise<string> {
    const key = getOtpKey(channel, destination, purpose);

    // Check if OTP already exists (prevent spam)
    const existing = await redis.get(key);
    if (existing) {
        const data: OtpData = JSON.parse(existing);
        // If less than 60 seconds since last request, reject
        if (Date.now() - data.createdAt < 60000) {
            throw new Error('Please wait before requesting another code');
        }
    }

    const code = generateOtpCode();
    const codeHash = await bcrypt.hash(code, 10); // Hash for storage

    const otpData: OtpData = {
        codeHash,
        attempts: 0,
        createdAt: Date.now()
    };

    await redis.setex(key, OTP_TTL, JSON.stringify(otpData));

    // ✅ LOG SOLO EN DEV
    if (process.env.NODE_ENV !== 'production') {
        console.log(
            `[OTP] ${purpose} ${channel} for ${destination}: ${code}`
        );
    }

    return code; // Return plain code to send
}

/**
 * Verify OTP code
 * @returns true if valid, false otherwise
 */
export async function verifyOtp(
    channel: OtpChannel,
    destination: string,
    purpose: OtpPurpose,
    code: string
): Promise<boolean> {
    const key = getOtpKey(channel, destination, purpose);

    const data = await redis.get(key);
    if (!data) {
        return false; // Expired or never existed
    }

    const otpData: OtpData = JSON.parse(data);

    // Check attempt limit
    if (otpData.attempts >= OTP_MAX_ATTEMPTS) {
        await redis.del(key); // Lock out
        return false;
    }

    // Increment attempts
    otpData.attempts++;
    await redis.setex(key, OTP_TTL, JSON.stringify(otpData));

    // Verify code (constant-time comparison via bcrypt)
    const isValid = await bcrypt.compare(code, otpData.codeHash);

    if (isValid) {
        // Delete OTP after successful verification
        await redis.del(key);
    }

    return isValid;
}

/**
 * Clear OTP (e.g., after successful use or manual invalidation)
 */
export async function clearOtp(
    channel: OtpChannel,
    destination: string,
    purpose: OtpPurpose
): Promise<void> {
    const key = getOtpKey(channel, destination, purpose);
    await redis.del(key);
}
