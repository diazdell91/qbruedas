import { prisma } from '@repo/db';
import { requestOtp, verifyOtp as verifyOtpCode } from '../lib/otp';
import { rateLimitByIp, rateLimitOtpByDestination, hashIp } from '../lib/rate-limit';
import { normalizeEmail, normalizePhone, maskEmail, maskPhone } from '../lib/phone';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, hashRefreshToken } from '../lib/jwt';
import { hashPassword, comparePassword, validatePasswordStrength } from '../lib/password';
import { verifyGoogleToken, verifyAppleToken } from '../lib/oauth';

// Helper to ensure user is authenticated
function ensureAuth(context: any): string {
    if (!context.userId) {
        throw new Error('Authentication required');
    }
    return context.userId;
}

// Helper to create or find user by email/phone
async function findOrCreateUser(email?: string, phone?: string, fullName?: string) {
    const normalizedEmail = email ? normalizeEmail(email) : null;
    const normalizedPhone = phone ? normalizePhone(phone) : null;

    // Try to find existing user
    let user = null;
    if (normalizedEmail) {
        user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    }
    if (!user && normalizedPhone) {
        user = await prisma.user.findUnique({ where: { phone: normalizedPhone } });
    }

    // Create new user if not found
    if (!user) {
        user = await prisma.user.create({
            data: {
                email: normalizedEmail,
                phone: normalizedPhone,
                fullName: fullName || null,
                status: 'ACTIVE'
            }
        });
    }

    return user;
}

export const authResolvers = {
    Query: {
        me: async (_: any, __: any, context: any) => {
            const userId = ensureAuth(context);
            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: { identities: true }
            });
            return user;
        }
    },

    Mutation: {
        // OTP Authentication
        requestOtp: async (_: any, { input }: any, context: any) => {
            const { channel, destination, purpose } = input;
            const ip = context.ip || 'unknown';

            // Rate limiting
            const ipAllowed = await rateLimitByIp(ip, 'requestOtp', 10, 60);
            if (!ipAllowed) {
                throw new Error('Too many requests. Please try again later.');
            }

            const normalized = channel === 'EMAIL'
                ? normalizeEmail(destination)
                : normalizePhone(destination);

            if (!normalized) {
                // Anti-enumeration: return success even for invalid input
                return { ok: true, message: 'If the destination is valid, a code has been sent.' };
            }

            const destAllowed = await rateLimitOtpByDestination(normalized, 3, 600);
            if (!destAllowed) {
                // Anti-enumeration: return success even when rate limited
                return { ok: true, message: 'If the destination is valid, a code has been sent.' };
            }

            try {
                const code = await requestOtp(channel, normalized, purpose);

                // Log audit
                await prisma.otpAuditLog.create({
                    data: {
                        channel,
                        destinationMask: channel === 'EMAIL' ? maskEmail(normalized) : maskPhone(normalized),
                        purpose,
                        status: 'SENT',
                        ipHash: hashIp(ip)
                    }
                });

                // TODO: Send OTP via SMS/Email provider
                console.log(`[OTP] Code for ${normalized}: ${code}`); // DEV ONLY

                return { ok: true, message: 'If the destination is valid, a code has been sent.' };
            } catch (error: any) {
                // Anti-enumeration: return success even on error
                return { ok: true, message: 'If the destination is valid, a code has been sent.' };
            }
        },

        verifyOtp: async (_: any, { input }: any, context: any) => {
            const { channel, destination, code, purpose, profile } = input;

            const normalized = channel === 'EMAIL'
                ? normalizeEmail(destination)
                : normalizePhone(destination);

            if (!normalized) {
                throw new Error('Invalid destination');
            }

            const isValid = await verifyOtpCode(channel, normalized, purpose, code);
            if (!isValid) {
                throw new Error('Invalid or expired code');
            }

            // Find or create user
            const user = await findOrCreateUser(
                channel === 'EMAIL' ? normalized : undefined,
                channel === 'SMS' ? normalized : undefined,
                profile?.fullName
            );

            // Update verification status
            if (channel === 'EMAIL' && !user.emailVerifiedAt) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { emailVerifiedAt: new Date() }
                });
            } else if (channel === 'SMS' && !user.phoneVerifiedAt) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { phoneVerifiedAt: new Date() }
                });
            }

            // Create or update AuthIdentity
            const provider = channel === 'EMAIL' ? 'OTP_EMAIL' : 'OTP_SMS';
            await prisma.authIdentity.upsert({
                where: {
                    provider_providerUserId: {
                        provider,
                        providerUserId: normalized
                    }
                },
                create: {
                    userId: user.id,
                    provider,
                    providerUserId: normalized,
                    email: channel === 'EMAIL' ? normalized : null,
                    phone: channel === 'SMS' ? normalized : null,
                    verifiedAt: new Date()
                },
                update: {
                    verifiedAt: new Date()
                }
            });

            // Generate tokens
            const accessToken = generateAccessToken({
                userId: user.id,
                email: user.email || undefined,
                phone: user.phone || undefined
            });

            const { token: refreshToken, hash: tokenHash } = generateRefreshToken({
                userId: user.id,
                tokenId: crypto.randomUUID()
            });

            // Store refresh token
            await prisma.refreshToken.create({
                data: {
                    userId: user.id,
                    tokenHash,
                    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
                }
            });

            // TODO: Set refresh token in httpOnly cookie

            return {
                accessToken,
                user: await prisma.user.findUnique({
                    where: { id: user.id },
                    include: { identities: true }
                })
            };
        },

        // OAuth - Google
        authWithGoogle: async (_: any, { idToken }: any) => {
            const payload = await verifyGoogleToken(idToken);
            if (!payload) {
                throw new Error('Invalid Google token');
            }

            if (!payload.email_verified) {
                throw new Error('Email not verified by Google');
            }

            // Find or create user
            const user = await findOrCreateUser(payload.email, undefined, payload.name);

            // Mark email as verified
            if (!user.emailVerifiedAt) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: {
                        emailVerifiedAt: new Date(),
                        avatarUrl: payload.picture || user.avatarUrl
                    }
                });
            }

            // Create or update AuthIdentity
            await prisma.authIdentity.upsert({
                where: {
                    provider_providerUserId: {
                        provider: 'GOOGLE',
                        providerUserId: payload.sub
                    }
                },
                create: {
                    userId: user.id,
                    provider: 'GOOGLE',
                    providerUserId: payload.sub,
                    email: payload.email,
                    verifiedAt: new Date()
                },
                update: {
                    verifiedAt: new Date()
                }
            });

            // Generate tokens
            const accessToken = generateAccessToken({
                userId: user.id,
                email: user.email || undefined
            });

            const { token: refreshToken, hash: tokenHash } = generateRefreshToken({
                userId: user.id,
                tokenId: crypto.randomUUID()
            });

            await prisma.refreshToken.create({
                data: {
                    userId: user.id,
                    tokenHash,
                    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                }
            });

            return {
                accessToken,
                user: await prisma.user.findUnique({
                    where: { id: user.id },
                    include: { identities: true }
                })
            };
        },

        // Logout
        logout: async (_: any, __: any, context: any) => {
            const userId = ensureAuth(context);

            // Revoke all refresh tokens for this user
            await prisma.refreshToken.updateMany({
                where: { userId, revokedAt: null },
                data: { revokedAt: new Date() }
            });

            return { ok: true, message: 'Logged out successfully' };
        },

        // Set Password
        setPassword: async (_: any, { newPassword }: any, context: any) => {
            const userId = ensureAuth(context);

            const validation = validatePasswordStrength(newPassword);
            if (!validation.valid) {
                throw new Error(validation.message);
            }

            const passwordHash = await hashPassword(newPassword);

            await prisma.passwordCredential.upsert({
                where: { userId },
                create: { userId, passwordHash },
                update: { passwordHash }
            });

            return { ok: true, message: 'Password set successfully' };
        }
    }
};
