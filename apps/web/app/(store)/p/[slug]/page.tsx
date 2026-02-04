"use client";

import { useQuery, useMutation } from "@apollo/client";
import { gql } from "@/gql";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Check, ShieldCheck, Truck } from "lucide-react";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

const GET_PRODUCT_BY_SLUG = gql(`
  query GetProductBySlug($slug: String!) {
    productBySlug(slug: $slug) {
      id
      title
      description
      status
      condition
      brand { name }
      category { name }
      images { url }
      variants {
        id
        sku
        priceCents
        status
      }
    }
  }
`);

const ADD_TO_CART = gql(`
  mutation AddToCart($variantId: ID!, $qty: Int!) {
    addToCart(variantId: $variantId, qty: $qty) {
      id 
      items { id }
    }
  }
`);

export default function ProductPage({ params }: { params: { slug: string } }) {
    const { loading, error, data } = useQuery(GET_PRODUCT_BY_SLUG as any, { variables: { slug: params.slug } });
    const [addToCart, { loading: adding }] = useMutation(ADD_TO_CART as any);
    const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

    if (loading) return <div className="container py-12"><Skeleton className="h-[600px] w-full" /></div>;
    if (error) return <div className="container py-12 text-center text-red-500">Error: {error.message}</div>;

    const product = data.productBySlug;
    if (!product) return <div className="container py-12 text-center">Product not found</div>;

    // Default select first variant
    const activeVariant = selectedVariantId
        ? product.variants.find((v: any) => v.id === selectedVariantId)
        : product.variants[0];

    const handleAddToCart = async () => {
        if (!activeVariant) return;
        try {
            await addToCart({ variables: { variantId: activeVariant.id, qty: 1 } });
            // Ideally show toast or open cart drawer
            alert("Added to cart!");
            window.location.href = "/cart"; // Temporary redirect for Sprint 5 logic
        } catch (e: any) {
            alert(e.message);
        }
    };

    return (
        <div className="container py-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Images */}
                <div className="space-y-4">
                    <div className="aspect-square bg-white rounded-xl border overflow-hidden flex items-center justify-center p-8">
                        <img
                            src={product.images[0]?.url || "https://placehold.co/600x600/png?text=No+Image"}
                            alt={product.title}
                            className="max-h-full max-w-full object-contain"
                        />
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {product.images.map((img: any, i: number) => (
                            <div key={i} className="w-24 h-24 border rounded-lg bg-white p-2 flex-shrink-0 cursor-pointer hover:border-black transition-colors">
                                <img src={img.url} alt="" className="w-full h-full object-contain" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Details */}
                <div className="space-y-8">
                    <div>
                        <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
                            <span>{product.brand.name}</span>
                            <span>•</span>
                            <span>{product.category.name}</span>
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight mb-4">{product.title}</h1>
                        <div className="flex items-center gap-4">
                            <span className="text-3xl font-bold">
                                ${(activeVariant?.priceCents / 100).toFixed(2)}
                            </span>
                            {product.status === 'ACTIVE' ? (
                                <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">In Stock</Badge>
                            ) : (
                                <Badge variant="destructive">Unavailable</Badge>
                            )}
                        </div>
                    </div>

                    <Separator />

                    <div className="space-y-4">
                        <h3 className="font-medium">Variants</h3>
                        <div className="flex flex-wrap gap-3">
                            {product.variants.map((v: any) => (
                                <button
                                    key={v.id}
                                    onClick={() => setSelectedVariantId(v.id)}
                                    className={`px-4 py-2 rounded-md border text-sm font-medium transition-all ${(selectedVariantId === v.id || (!selectedVariantId && v.id === product.variants[0].id))
                                            ? 'border-black bg-black text-white'
                                            : 'hover:border-gray-400'
                                        }`}
                                >
                                    {v.sku} - ${(v.priceCents / 100).toFixed(2)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <Button size="lg" className="w-full text-lg h-14" onClick={handleAddToCart} disabled={adding || product.status !== 'ACTIVE'}>
                            <ShoppingCart className="mr-2 h-5 w-5" />
                            {adding ? "Adding..." : "Add to Cart"}
                        </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm pt-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Truck className="h-4 w-4" /> Fast Shipping
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <ShieldCheck className="h-4 w-4" /> Authentic Guarantee
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Check className="h-4 w-4" /> 30-Day Returns
                        </div>
                    </div>

                    <div className="pt-8">
                        <h3 className="font-bold mb-2">Description</h3>
                        <div className="text-muted-foreground leading-relaxed prose prose-sm max-w-none">
                            <p>{product.description}</p>
                            {/* Mock specs if needed */}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
