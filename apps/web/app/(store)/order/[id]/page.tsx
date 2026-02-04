"use client";

import { useQuery } from "@apollo/client";
import { gql } from "@/gql";
import Link from "next/link";

const GET_ORDER = gql(`
  query GetOrder($id: ID!) {
    order(id: $id) {
      id
      orderNumber
      status
      totalCents
      items { title qty totalPrice }
    }
  }
`);

export default function OrderPage({ params }: { params: { id: string } }) {
    const { data, loading, error } = useQuery(GET_ORDER as any, { variables: { id: params.id } });

    if (loading) return <div className="p-24 text-center">Loading Order...</div>;
    if (error) return <div className="p-24 text-center text-red-500">Error loading order</div>;

    if (!data?.order) return <div className="p-24 text-center">Order not found</div>;

    const order = data.order;

    return (
        <main className="min-h-screen p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
            <p className="text-gray-500 mb-8">Order #{order.orderNumber} • Status: {order.status}</p>

            <div className="bg-white p-6 rounded shadow mb-8">
                <h2 className="font-bold text-xl mb-4">Items</h2>
                {order.items.map((item: any) => (
                    <div key={item.title} className="flex justify-between py-2 border-b">
                        <span>{item.title} x{item.qty}</span>
                        <span>${(item.totalPrice / 100).toFixed(2)}</span>
                    </div>
                ))}
                <div className="flex justify-between font-bold text-lg mt-4">
                    <span>Total</span>
                    <span>${(order.totalCents / 100).toFixed(2)}</span>
                </div>
            </div>

            <Link href="/" className="block text-center bg-black text-white p-3 rounded">Continue Shopping</Link>
        </main>
    );
}
