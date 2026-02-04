import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export function middleware(request: NextRequest) {
    const response = NextResponse.next();

    if (!request.cookies.has('guest-session-id')) {
        const guestId = uuidv4();
        response.cookies.set('guest-session-id', guestId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: 60 * 60 * 24 * 30 // 30 days
        });
        // Add header for API proxying if we use it, or just for immediate backend handling if same headers forwarded
        response.headers.set('x-guest-session-id', guestId);
    } else {
        // Ensure header is set for API calls if we are proxying or if API reads headers from incoming request (in Next App Router, API routes share headers if called directly? No, usually API is separate).
        // But since Apollo Client is running on Client or Server components, we need to pass this cookie/header.
        // Apollo Client in RSC needs to read cookie. Apollo Client in Browser sends cookie automatically to same-domain.
        // Our API is on port 4000 (CORS). Cookies might naturally send if credentials: include.
        // We configured API context to read 'x-guest-session-id'.
        // We'll configure Apollo Client to forward this header or cookie.
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
