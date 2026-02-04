"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, MoreHorizontal } from "lucide-react";

// Mock Data
const ORDERS = [
    { id: "ORD-2026-001", customer: "John Doe", total: 12500, status: "PAID", date: "2026-02-03", method: "Delivery" },
    { id: "ORD-2026-002", customer: "Jane Smith", total: 4500, status: "PENDING", date: "2026-02-03", method: "Pickup" },
    { id: "ORD-2026-003", customer: "Bob Wilson", total: 8900, status: "SHIPPED", date: "2026-02-02", method: "Delivery" },
    { id: "ORD-2026-004", customer: "Alice Brown", total: 2200, status: "DELIVERED", date: "2026-02-01", method: "Pickup" },
];

export default function AdminOrdersPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Orders</h2>
                    <p className="text-muted-foreground">Manage and track customer orders.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline">Export</Button>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <CardTitle>All Orders</CardTitle>
                    <div className="flex items-center gap-2">
                        <div className="relative w-64">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search orders..." className="pl-8" />
                        </div>
                        <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order #</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Method</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {ORDERS.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-medium">{order.id}</TableCell>
                                    <TableCell>{order.customer}</TableCell>
                                    <TableCell>{order.date}</TableCell>
                                    <TableCell>{order.method}</TableCell>
                                    <TableCell>
                                        <Badge variant={
                                            order.status === 'PAID' ? 'default' :
                                                order.status === 'PENDING' ? 'secondary' :
                                                    order.status === 'SHIPPED' ? 'outline' : 'default'
                                        }>
                                            {order.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">${(order.total / 100).toFixed(2)}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
