"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider"; // Need to create Slider? Or use input. Slider is Shadcn.
// I didn't create Slider. I'll use inputs for now or simple range.
import Link from "next/link";
import { Filter } from "lucide-react";

const GET_PRODUCTS = gql(`
  query GetStoreProducts($filters: ProductFilterInput, $paging: PagingInput) {
    products(filters: $filters, paging: $paging) {
      items {
        id
        title
        slug
        status
        variants {
          priceCents
        }
        images {
          url
        }
        category { name }
      }
      total
    }
    categories(parentId: null) { id name }
    brands { id name }
  }
`);

export default function ListingPage() {
    const searchParams = useSearchParams();
    const domain = searchParams.get('domain');
    const categoryId = searchParams.get('categoryId');
    const brandId = searchParams.get('brandId');
    const q = searchParams.get('q');

    const filters = {
        domain: domain ? (domain.toUpperCase() as any) : undefined,
        categoryId: categoryId || undefined,
        brandId: brandId || undefined,
        q: q || undefined
    };

    const { data, loading, error } = useQuery(GET_PRODUCTS as any, {
        variables: { filters, paging: { pageSize: 20, page: 1 } }
    });

    if (loading) return <div className="p-12 text-center">Loading products...</div>;
    if (error) return <div className="p-12 text-center text-red-500">{error.message}</div>;

    const products = data.products.items;

    return (
        <div className="container py-8 flex flex-col md:flex-row gap-8">
            {/* Filters Sidebar */}
            <aside className="w-full md:w-64 space-y-8 hidden md:block">
                <div>
                    <h3 className="font-semibold mb-4 flex items-center gap-2"><Filter className="w-4 h-4" /> Filters</h3>
                    <Separator className="mb-4" />

                    <div className="space-y-4">
                        <div>
                            <h4 className="text-sm font-medium mb-2">Categories</h4>
                            <div className="flex flex-col gap-2">
                                {data.categories.map((c: any) => (
                                    <Link
                                        key={c.id}
                                        href={`/p?categoryId=${c.id}`}
                                        className={`text-sm hover:underline ${categoryId === c.id ? 'font-bold' : 'text-muted-foreground'}`}
                                    >
                                        {c.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium mb-2">Brands</h4>
                            <div className="flex flex-col gap-2">
                                {data.brands.map((b: any) => (
                                    <Link
                                        key={b.id}
                                        href={`/p?brandId=${b.id}`}
                                        className={`text-sm hover:underline ${brandId === b.id ? 'font-bold' : 'text-muted-foreground'}`}
                                    >
                                        {b.name}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Product Grid */}
            <div className="flex-1">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold">Products {q && `for "${q}"`}</h1>
                    <p className="text-muted-foreground">{data.products.total} results</p>
                </div>

                {products.length === 0 ? (
                    <div className="text-center py-20 bg-muted/30 rounded-lg">
                        <p>No products found.</p>
                        <Button variant="link" onClick={() => window.location.href = '/p'}>Clear Filters</Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {products.map((p: any) => {
                            const price = p.variants[0]?.priceCents;
                            const image = p.images[0]?.url || "https://placehold.co/400x400/png?text=No+Image"; // Placeholder
                            return (
                                <Link key={p.id} href={`/p/${p.slug}`} className="group">
                                    <Card className="h-full border-transparent hover:border-border transition-all hover:shadow-lg">
                                        <CardContent className="p-0 aspect-square overflow-hidden rounded-t-lg bg-white relative">
                                            {/* Image */}
                                            <div className="absolute inset-0 flex items-center justify-center p-4">
                                                <img
                                                    src={image}
                                                    alt={p.title}
                                                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                                />
                                            </div>
                                            {p.status !== 'ACTIVE' && (
                                                <Badge variant="destructive" className="absolute top-2 right-2">Unavailable</Badge>
                                            )}
                                        </CardContent>
                                        <CardFooter className="flex flex-col items-start p-4 gap-2">
                                            <div className="text-xs text-muted-foreground">{p.category.name}</div>
                                            <h3 className="font-semibold leading-tight line-clamp-2 h-10 group-hover:text-primary transition-colors">
                                                {p.title}
                                            </h3>
                                            <div className="mt-2 font-bold text-lg">
                                                ${(price / 100).toFixed(2)}
                                            </div>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
