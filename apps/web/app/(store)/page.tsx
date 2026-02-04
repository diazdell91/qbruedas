"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bike, Car, Gauge } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

// Queries remain the same
const GET_ROOT_CATEGORIES = gql(`
  query GetRootCategories {
    categories(parentId: null) {
      id name slug domain isActive
    }
    # Mock Featured Products if we had them
    # products(paging: { pageSize: 4 }) { items { id title slug brand { name } variants { priceCents } images { url } } }
  }
`);

export default function Home() {
    const { loading, error, data } = useQuery(GET_ROOT_CATEGORIES as any);

    if (loading) return <div className="min-h-screen grid place-items-center">Loading...</div>;

    const domains = [
        { name: "Auto", key: "AUTO", desc: "Performance parts for your car", icon: Car, color: "bg-blue-100 text-blue-700" },
        { name: "Moto", key: "MOTO", desc: "Upgrades for your motorcycle", icon: Gauge, color: "bg-orange-100 text-orange-700" },
        { name: "Bike", key: "BIKE", desc: "Gear for your bicycle", icon: Bike, color: "bg-green-100 text-green-700" },
    ];

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <section className="relative bg-zinc-900 text-white overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=2600&auto=format&fit=crop')] bg-cover bg-center opacity-30" />
                <div className="relative container py-24 md:py-32 lg:py-40 flex flex-col items-start gap-4">
                    <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight">
                        Built for Speed.<br />Designed for Performance.
                    </h1>
                    <p className="text-lg text-zinc-300 max-w-xl">
                        Premium aftermarket parts for cars, motorcycles, and bikes.
                        Global shipping and authentic quality guaranteed.
                    </p>
                    <div className="flex gap-4 mt-4">
                        <Button size="lg" className="rounded-full px-8 text-base">Shop Now</Button>
                        <Button size="lg" variant="outline" className="rounded-full px-8 text-base border-white text-white hover:bg-white hover:text-black">
                            Explore Catalog
                        </Button>
                    </div>
                </div>
            </section>

            {/* Domains Grid */}
            <section className="container py-16">
                <h2 className="text-2xl font-bold tracking-tight mb-8">Shop by Domain</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {domains.map((d) => (
                        <Link key={d.key} href={`/${d.key.toLowerCase()}/c/all`} className="group">
                            <Card className="h-full border-2 border-transparent hover:border-black/5 transition-all hover:shadow-lg overflow-hidden">
                                <CardContent className="p-8 flex flex-col items-center text-center gap-6">
                                    <div className={`w-20 h-20 rounded-full flex items-center justify-center ${d.color} mb-4 transition-transform group-hover:scale-110`}>
                                        <d.icon className="w-10 h-10" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-2xl font-bold">{d.name}</h3>
                                        <p className="text-muted-foreground">{d.desc}</p>
                                    </div>
                                    <Button variant="ghost" className="group-hover:translate-x-1 transition-transform">
                                        Browse {d.name} <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Categories Chips */}
            <section className="bg-zinc-50 py-16 border-y">
                <div className="container">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-2xl font-bold tracking-tight">Popular Categories</h2>
                        <Link href="/p" className="text-sm font-medium text-primary hover:underline">View all</Link>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        {data?.categories?.slice(0, 10).map((c: any) => (
                            <Link
                                key={c.id}
                                href={`/search?c=${c.id}`}
                                className="px-5 py-2.5 rounded-full bg-white border shadow-sm hover:shadow-md hover:border-primary transition-all text-sm font-medium"
                            >
                                {c.name}
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
