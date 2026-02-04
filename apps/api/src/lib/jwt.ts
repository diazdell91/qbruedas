import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const ACCESS_TOKEN_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const REFRESH_TOKEN_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '30d';

export interface AccessTokenPayload {
    userId: string;
    email?: string;
    phone?: string;
}

export interface RefreshTokenPayload {
    userId: string;
    tokenId: string; // For revocation tracking
}

/**
 * Generate access token (short-lived)
 */
export function generateAccessToken(payload: AccessTokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRY,
        issuer: 'qbruedas-api',
        audience: 'qbruedas-web'
    });
}

/**
 * Generate refresh token (long-lived)
 * Returns both the token and a hash to store in DB
 */
export function generateRefreshToken(payload: RefreshTokenPayload): { token: string; hash: string } {
    const token = jwt.sign(payload, JWT_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRY,
        issuer: 'qbruedas-api',
        audience: 'qbruedas-web'
    });

    // Hash for storage (bcrypt is too slow for this use case, use SHA256)
    const hash = crypto.createHash('sha256').update(token).digest('hex');

    return { token, hash };
}

/**
 * Verify and decode access token
 */
export function verifyAccessToken(token: string): AccessTokenPayload | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET, {
            issuer: 'qbruedas-api',
            audience: 'qbruedas-web'
        }) as AccessTokenPayload;
        return decoded;
    } catch (error) {
        return null;
    }
}

/**
 * Verify and decode refresh token
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET, {
            issuer: 'qbruedas-api',
            audience: 'qbruedas-web'
        }) as RefreshTokenPayload;
        return decoded;
    } catch (error) {
        return null;
    }
}

/**
 * Hash a refresh token for storage/comparison
 */
export function hashRefreshToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
}
