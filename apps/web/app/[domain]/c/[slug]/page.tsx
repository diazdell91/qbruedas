"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";
import { useState } from "react";
import Link from "next/link";

const GET_PRODUCTS = gql(`
  query GetProducts($filters: ProductFilterInput!, $domain: Domain) {
    products(filters: $filters) {
      items {
        id
        title
        slug
        price: variants {
          priceCents
          currency
        }
        images {
          url
        }
        brand {
          name
        }
      }
    }
    categories(domain: $domain) {
      id
      name
      slug
    }
  }
`);

export default function ListingPage({ params }: { params: { domain: string, slug: string } }) {
    const domain = params.domain.toUpperCase() as any; // Cast to Domain enum if needed

    // In a real app, verify domain validty

    const { loading, error, data } = useQuery(GET_PRODUCTS, {
        variables: {
            filters: {
                domain,
                // If slug is not 'all', filter by category.
                // This logic requires mapping slug -> id usually, or backend supporting slug filter.
                // Current backend: filter by categoryId or domain. 
                // Let's assume for sprint 1 we only list by domain effectively or need update.
                // Optimization: Add 'categorySlug' to backend filter? 
                // For now, let's just fetch all by domain.
            },
            domain // passed separately for side category list query
        }
    });

    if (loading) return <div className="p-12">Loading products...</div>;
    if (error) return <div className="p-12 text-red-500">{error.message}</div>;

    return (
        <div className="flex min-h-screen">
            {/* Sidebar */}
            <aside className="w-64 p-6 border-r hidden md:block">
                <h2 className="font-bold text-xl mb-4">{params.domain.toUpperCase()}</h2>
                <nav className="flex flex-col gap-2">
                    <Link href={`/${params.domain}/c/all`} className="hover:underline">All Categories</Link>
                    {data?.categories.map((c: any) => (
                        <Link key={c.id} href={`/${params.domain}/c/${c.slug}`} className="hover:underline text-sm">
                            {c.name}
                        </Link>
                    ))}
                </nav>
            </aside>

            {/* Grid */}
            <main className="flex-1 p-8">
                <h1 className="text-3xl font-bold mb-6">Products</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data?.products.items.map((p: any) => (
                        <Link key={p.id} href={`/p/${p.slug}`} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                            <div className="aspect-square bg-gray-100 rounded mb-4 overflow-hidden relative">
                                {p.images[0] ? (
                                    <img src={p.images[0].url} alt={p.title} className="object-cover w-full h-full" />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
                                )}
                            </div>
                            <h3 className="font-semibold">{p.title}</h3>
                            <p className="text-sm text-gray-500">{p.brand.name}</p>
                            <div className="mt-2 font-bold">
                                {p.price[0] ? `$${(p.price[0].priceCents / 100).toFixed(2)}` : 'N/A'}
                            </div>
                        </Link>
                    ))}
                </div>
            </main>
        </div>
    );
}
