import { parsePhoneNumber, CountryCode } from 'libphonenumber-js';

/**
 * Normalize phone number to E.164 format
 * @param phone - Raw phone input
 * @param defaultCountry - Default country code (default: 'US')
 * @returns E.164 formatted phone or null if invalid
 */
export function normalizePhone(phone: string, defaultCountry: CountryCode = 'US'): string | null {
    try {
        const phoneNumber = parsePhoneNumber(phone, defaultCountry);
        if (!phoneNumber || !phoneNumber.isValid()) {
            return null;
        }
        return phoneNumber.number; // E.164 format
    } catch (error) {
        return null;
    }
}

/**
 * Mask phone number for display/audit (e.g., +1234567890 -> +1***7890)
 */
export function maskPhone(phone: string): string {
    if (phone.length < 8) return '***';
    return phone.slice(0, 3) + '***' + phone.slice(-4);
}

/**
 * Normalize email to lowercase and trim
 */
export function normalizeEmail(email: string): string {
    return email.toLowerCase().trim();
}

/**
 * Mask email for display/audit (e.g., user@example.com -> u***@example.com)
 */
export function maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (!domain) return '***';
    const maskedLocal = local.length > 1 ? local[0] + '***' : '***';
    return `${maskedLocal}@${domain}`;
}
