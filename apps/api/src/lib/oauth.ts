import { OAuth2Client } from 'google-auth-library';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

export interface GoogleTokenPayload {
    sub: string; // User ID
    email: string;
    email_verified: boolean;
    name?: string;
    picture?: string;
}

export interface AppleTokenPayload {
    sub: string;
    email?: string;
    email_verified?: boolean;
}

/**
 * Verify Google ID token and extract payload
 */
export async function verifyGoogleToken(idToken: string): Promise<GoogleTokenPayload | null> {
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken,
            audience: GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();
        if (!payload) return null;

        return {
            sub: payload.sub,
            email: payload.email || '',
            email_verified: payload.email_verified || false,
            name: payload.name,
            picture: payload.picture
        };
    } catch (error) {
        console.error('Google token verification failed:', error);
        return null;
    }
}

/**
 * Verify Apple ID token
 * Note: For production, implement proper JWT verification with Apple's public keys
 * This is a simplified version for MVP
 */
export async function verifyAppleToken(idToken: string): Promise<AppleTokenPayload | null> {
    try {
        // TODO: Implement proper Apple token verification
        // For now, decode without verification (UNSAFE - for development only)
        const jwt = require('jsonwebtoken');
        const decoded = jwt.decode(idToken) as any;

        if (!decoded || !decoded.sub) {
            return null;
        }

        return {
            sub: decoded.sub,
            email: decoded.email,
            email_verified: decoded.email_verified === 'true' || decoded.email_verified === true
        };
    } catch (error) {
        console.error('Apple token verification failed:', error);
        return null;
    }
}
