"use client";

import Link from "next/link";
import { ShoppingBag, Search, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { LoginModal } from "@/components/auth/LoginModal";
import { useState } from "react";

export function StoreShell({ children }: { children: React.ReactNode }) {
    const { user, isAuthenticated, logout } = useAuth();
    const [showLoginModal, setShowLoginModal] = useState(false);

    return (
        <div className="min-h-screen flex flex-col bg-background font-sans">

            {/* Promo Bar */}
            <div className="bg-primary text-primary-foreground text-xs text-center py-2 font-medium tracking-wide">
                FREE SHIPPING ON ORDERS OVER $500 • SPRING SALE IS LIVE
            </div>

            {/* Header */}
            <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between gap-4">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 mr-4">
                        <div className="w-8 h-8 bg-black text-white rounded-lg flex items-center justify-center font-bold text-lg">Q</div>
                        <span className="font-bold text-xl tracking-tight hidden sm:block">QBRuedas</span>
                    </Link>

                    {/* Nav Links (Desktop) */}
                    <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
                        <Link href="/p?domain=AUTO" className="hover:text-foreground transition-colors">Auto</Link>
                        <Link href="/p?domain=MOTO" className="hover:text-foreground transition-colors">Moto</Link>
                        <Link href="/p?domain=BIKE" className="hover:text-foreground transition-colors">Bike</Link>
                        <Link href="/p?status=sale" className="text-red-600 hover:text-red-700">Sale</Link>
                    </nav>

                    {/* Search Bar */}
                    <div className="flex-1 max-w-sm hidden md:flex items-center relative">
                        <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search products..."
                            className="pl-9 h-10 rounded-full bg-secondary/50 border-transparent focus:bg-background focus:border-input transition-all"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                        {isAuthenticated ? (
                            <>
                                <Link href="/account">
                                    <Button variant="ghost" size="sm" className="hidden sm:flex">
                                        <User className="w-4 h-4 mr-2" />
                                        {user?.fullName || user?.email?.split('@')[0] || 'Account'}
                                    </Button>
                                </Link>
                                <Button variant="ghost" size="icon" onClick={logout} title="Logout">
                                    <LogOut className="w-5 h-5" />
                                </Button>
                            </>
                        ) : (
                            <Button variant="ghost" size="sm" onClick={() => setShowLoginModal(true)} className="hidden sm:flex">
                                <User className="w-4 h-4 mr-2" />
                                Sign In
                            </Button>
                        )}

                        <Link href="/cart">
                            <Button variant="ghost" size="icon" className="relative group">
                                <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-primary border-2 border-background">
                                    2
                                </Badge>
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 w-full">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-zinc-950 text-zinc-400 py-12 border-t border-zinc-800">
                <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="space-y-4">
                        <h3 className="text-white font-bold text-lg">QBRuedas</h3>
                        <p className="text-sm leading-relaxed max-w-xs">
                            Premium parts for Auto, Moto, and Bikes.
                            Global shipping and authentic quality guaranteed.
                        </p>
                    </div>

                    <div>
                        <h4 className="text-white font-semibold mb-4">Shop</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="#" className="hover:text-white">New Arrivals</Link></li>
                            <li><Link href="#" className="hover:text-white">Best Sellers</Link></li>
                            <li><Link href="#" className="hover:text-white">Clearance</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-semibold mb-4">Support</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link href="#" className="hover:text-white">Order Status</Link></li>
                            <li><Link href="#" className="hover:text-white">Return Policy</Link></li>
                            <li><Link href="#" className="hover:text-white">Contact Us</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-semibold mb-4">Newsletter</h4>
                        <div className="flex gap-2">
                            <Input placeholder="email@example.com" className="bg-zinc-900 border-zinc-800 focus:border-zinc-700 text-white" />
                            <Button>Sub</Button>
                        </div>
                    </div>
                </div>
                <div className="container mt-12 pt-8 border-t border-zinc-900 text-xs text-center">
                    © 2026 QBRuedas Inc. All rights reserved.
                </div>
            </footer>

            <LoginModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
        </div>
    );
}
