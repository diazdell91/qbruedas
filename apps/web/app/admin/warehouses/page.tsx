"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Box, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const GET_WAREHOUSES = gql(`
  query GetWarehouses {
    warehouses {
      id
      name
      code
    }
  }
`);

export default function WarehousesPage() {
    const { data, loading, error } = useQuery(GET_WAREHOUSES);

    if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full" />)}</div>;
    if (error) return <div className="text-destructive">Error: {error.message}</div>;

    const items = data?.warehouses || [];

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
                <div className="p-4 rounded-full bg-muted">
                    <Box className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">No warehouses found</h3>
                <p className="text-muted-foreground max-w-sm">Start by adding your first fulfillment center.</p>
                <Button>Add Warehouse</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Warehouses</h2>
                    <p className="text-muted-foreground">Manage fulfillment centers and stock locations.</p>
                </div>
                <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Warehouse
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((w: any) => (
                    <Card key={w.id} className="hover:shadow-md transition-shadow">
                        <CardHeader>
                            <CardTitle className="flex justify-between items-start">
                                {w.name}
                                <span className="text-xs font-mono bg-secondary px-2 py-1 rounded text-secondary-foreground">{w.code}</span>
                            </CardTitle>
                            <CardDescription className="flex items-center mt-2">
                                <MapPin className="w-3 h-3 mr-1" />
                                {w.code === 'WH-CENTER' ? 'Central Hub' : 'Regional Center'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between text-sm py-2 border-b">
                                <span className="text-muted-foreground">Capacity</span>
                                <span className="font-medium">85%</span>
                            </div>
                            <div className="flex justify-between text-sm py-2">
                                <span className="text-muted-foreground">Active Orders</span>
                                <span className="font-medium">124</span>
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-end gap-2">
                            <Button variant="outline" size="sm">Audit</Button>
                            <Button variant="secondary" size="sm">Manage</Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
