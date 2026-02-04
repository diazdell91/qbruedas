"use client";

import { useQuery, useMutation } from "@apollo/client";
import { gql } from "@/gql";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ShoppingBag, Trash2, Minus, Plus, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const GET_MY_CART = gql(`
  query GetMyCart {
    myCart {
      id
      items {
        id
        title
        sku
        unitPrice
        totalPrice
        qty
        variant {
          id
          product {
             images { url }
          }
        }
      }
      totals {
        subtotal
        itemsCount
      }
    }
  }
`);

const UPDATE_CART_ITEM = gql(`
  mutation UpdateCartItem($cartItemId: ID!, $qty: Int!) {
    updateCartItem(cartItemId: $cartItemId, qty: $qty) {
      id
      items { id qty totalPrice }
      totals { subtotal itemsCount }
    }
  }
`);

const REMOVE_CART_ITEM = gql(`
  mutation RemoveCartItem($cartItemId: ID!) {
    removeCartItem(cartItemId: $cartItemId) {
      id
      items { id }
      totals { subtotal }
    }
  }
`);

export default function CartPage() {
  const { data, loading, error } = useQuery(GET_MY_CART as any);
  const [updateItem, { loading: updating }] = useMutation(UPDATE_CART_ITEM as any);
  const [removeItem, { loading: removing }] = useMutation(REMOVE_CART_ITEM as any);

  if (loading) return <div className="container py-16"><Skeleton className="h-64 w-full" /></div>;
  if (error) return <div className="container py-16 text-center text-destructive">Error loading cart</div>;

  const cart = data?.myCart;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container min-h-[60vh] flex flex-col items-center justify-center space-y-6 text-center">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Your Cart is Empty</h1>
        <p className="text-muted-foreground max-w-sm">Looks like you haven't added anything to your cart yet.</p>
        <Link href="/">
          <Button size="lg">Start Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {cart.items.map((item: any) => (
            <div key={item.id} className="flex gap-6 p-6 border rounded-xl bg-card hover:shadow-sm transition-shadow">
              <div className="w-24 h-24 bg-muted rounded-lg flex-shrink-0 overflow-hidden border">
                <img
                  src={item.variant.product.images[0]?.url || "https://placehold.co/150x150/png?text=Item"}
                  alt={item.title}
                  className="w-full h-full object-contain bg-white"
                />
              </div>

              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-lg hover:underline cursor-pointer">
                      <Link href={`/p/product`}>{item.title}</Link>
                    </h3>
                    <div className="font-bold text-lg">
                      ${(item.totalPrice / 100).toFixed(2)}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">SKU: {item.sku}</p>
                  <p className="text-sm text-muted-foreground mt-1">${(item.unitPrice / 100).toFixed(2)} / unit</p>
                </div>

                <div className="flex justify-between items-center mt-4">
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline" size="icon" className="h-8 w-8 rounded-full"
                      onClick={() => updateItem({ variables: { cartItemId: item.id, qty: item.qty - 1 } })}
                      disabled={item.qty <= 1 || updating}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center text-sm font-medium">{item.qty}</span>
                    <Button
                      variant="outline" size="icon" className="h-8 w-8 rounded-full"
                      onClick={() => updateItem({ variables: { cartItemId: item.id, qty: item.qty + 1 } })}
                      disabled={updating}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>

                  <Button
                    variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10"
                    onClick={() => removeItem({ variables: { cartItemId: item.id } })}
                    disabled={removing}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Remove
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24 shadow-md">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal ({cart.totals.itemsCount} items)</span>
                <span className="font-medium">${(cart.totals.subtotal / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium text-green-600">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span className="font-medium">$0.00</span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${(cart.totals.subtotal / 100).toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Link href="/checkout" className="w-full">
                <Button className="w-full h-12 text-lg" size="lg">
                  Checkout <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
