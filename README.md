# E-Commerce Monorepo

## Structure
- `apps/web`: Next.js App Router
- `apps/api`: Apollo Server
- `packages/db`: Prisma & Neon
- `packages/shared`: Shared utilities

## Prerequisites
- Node.js 18+
- pnpm
- PostageSQL (Neon)
- Redis (Upstash)

## Setup
... (Steps 1-5 same as before) 

6. **Admin Access** (Dev Mode)
   - Go to `/admin`.
   - The UI currently doesn't implement login form (Sprint 1), but assumes `X-ADMIN-TOKEN` matching `.env`. 
   - Note: For Sprint 1, valid mutations require sending the token. The current UI is read-only or basic.
   - Use GraphQL Playground (http://localhost:4000/graphql) with Header: `{"x-admin-token": "secure-token"}` to execute Upsert mutations manually if UI forms are not fully wired.

## Features (Sprint 1)
- **Storefront**: Browse by Domain (Auto/Moto/Bike), Filter by Brand/Category.
- **Admin**: View Catalog data.
- **API**: Full CRUD for Catalog (protected).
