"use client";

import Link from 'next/link';
import { ShoppingCart, Search, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { LoginModal } from '@/components/auth/LoginModal';
import { useState } from 'react';

export function StoreHeader() {
    const { user, isAuthenticated, logout } = useAuth();
    const [showLoginModal, setShowLoginModal] = useState(false);

    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="font-bold text-2xl bg-gradient-to-r from-primary to-emerald-600 bg-clip-text text-transparent">
                            QBruedas
                        </div>
                    </Link>

                    {/* Search */}
                    <div className="flex-1 max-w-md mx-8">
                        <div className="relative">
                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="Search products..." className="pl-8" />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        {isAuthenticated ? (
                            <>
                                <Link href="/account">
                                    <Button variant="ghost" size="sm">
                                        <User className="h-4 w-4 mr-2" />
                                        {user?.fullName || user?.email || 'Account'}
                                    </Button>
                                </Link>
                                <Button variant="ghost" size="sm" onClick={logout}>
                                    <LogOut className="h-4 w-4" />
                                </Button>
                            </>
                        ) : (
                            <Button variant="ghost" size="sm" onClick={() => setShowLoginModal(true)}>
                                <User className="h-4 w-4 mr-2" />
                                Sign In
                            </Button>
                        )}

                        <Link href="/cart">
                            <Button variant="ghost" size="icon">
                                <ShoppingCart className="h-5 w-5" />
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Navigation */}
                <div className="border-t">
                    <div className="container flex h-12 items-center gap-6 text-sm">
                        <Link href="/p?domain=AUTO" className="hover:text-primary transition-colors">
                            Auto Parts
                        </Link>
                        <Link href="/p?domain=MOTO" className="hover:text-primary transition-colors">
                            Motorcycle
                        </Link>
                        <Link href="/p?domain=BIKE" className="hover:text-primary transition-colors">
                            Bicycle
                        </Link>
                    </div>
                </div>
            </header>

            <LoginModal open={showLoginModal} onClose={() => setShowLoginModal(false)} />
        </>
    );
}
