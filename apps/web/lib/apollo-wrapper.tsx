"use client";

import { ApolloLink, HttpLink } from "@apollo/client";
import {
    ApolloNextAppProvider,
    NextSSRApolloClient,
    NextSSRInMemoryCache,
    SSRMultipartLink,
} from "@apollo/experimental-nextjs-app-support/ssr";
// Note: We need a way to read cookie in Client to send as header if API is cross-origin or if we prefer explicit header.
// Or we rely on creds. Let's send header explicitly if we can.
// But HttpOnly cookie cannot be read by JS.
// So we must rely on browser sending cookie (credentials: include) OR we only access Cart from Server Components (RSC) and pass data down?
// But `addToCart` is a mutation from Client Component.
// If API is on port 4000 and we are on 3000, cookies (SameSite=Lax) might work for localhost if configured.
// Plan: Middleware sets cookie. Client uses a helper to get session ID? No, HttpOnly blocked.
// Alternative: Middleware sets a public cookie too? Or just use header logic.
// Simplest for this stack:
// 1. Middleware sets HttpOnly cookie "guest-session-id".
// 2. Next.js API Route Proxy? No, direct call to 4000.
// 3. We enable CORS with credentials on 4000.
// 4. Apollo Client sets `credentials: 'include'`.
// Let's modify the Apollo Client wrapper.

function makeClient() {
    const httpLink = new HttpLink({
        uri: "http://localhost:4000/graphql",
        fetchOptions: { cache: "no-store" },
        credentials: "include", // Enable cookies for cross-origin requests
    });

    // But wait, if we use header logic in API context:
    // const guestSessionId = req.headers['x-guest-session-id'] || '';
    // Cookies come as `req.headers.cookie`. We can parse that in API `index.ts` instead/also.
    // Parsing cookie in API is better than header injection if HttpOnly.
    // For Sprint 3, I'll update API to read cookie if header missing.

    return new NextSSRApolloClient({
        cache: new NextSSRInMemoryCache(),
        link: httpLink,
    });
}

export function ApolloWrapper({ children }: React.PropsWithChildren) {
    return (
        <ApolloNextAppProvider makeClient={makeClient}>
            {children}
        </ApolloNextAppProvider>
    );
}
