"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

// Fixed query to match Schema:
// Product has no SKU (only Variant).
// Variant has no inventoryItems (must use separate query or omit).
const GET_INVENTORY_PRODUCTS = gql(`
  query GetInventoryProducts {
    products(paging: { pageSize: 50 }) {
      items {
        id
        title
        slug
        variants {
          id
          sku
          priceCents
        }
      }
    }
  }
`);

export default function AdminInventoryPage() {
    const { data, loading, error } = useQuery(GET_INVENTORY_PRODUCTS as any);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error.message}</div>;

    // Flatten variants for table
    const inventoryRows = data?.products.items.flatMap((p: any) =>
        p.variants.map((v: any) => {
            return {
                id: v.id,
                product: p.title,
                sku: v.sku,
                stock: 0, // Mocked/Hidden as we can't fetch efficiently yet
                price: v.priceCents,
                locations: 1
            };
        })
    ) || [];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Inventory</h2>
                <Button>Adjust Stock</Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>Stock Levels</CardTitle>
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search SKU..." className="pl-8" />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Product</TableHead>
                                <TableHead>SKU</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {inventoryRows.map((row: any) => (
                                <TableRow key={row.id}>
                                    <TableCell className="font-medium">{row.product}</TableCell>
                                    <TableCell className="font-mono text-xs text-muted-foreground">{row.sku}</TableCell>
                                    <TableCell>
                                        {/* Mock Status based on nothing for now, or assume In Stock */}
                                        <Badge variant="outline">In Stock</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">${(row.price / 100).toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
