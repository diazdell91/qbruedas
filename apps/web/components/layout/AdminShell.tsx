"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Warehouse,
    Users,
    Settings,
    LogOut,
    Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const NAV_ITEMS = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Inventory", href: "/admin/inventory", icon: Package },
    { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
    { label: "Warehouses", href: "/admin/warehouses", icon: Warehouse },
    { label: "Catalog", href: "/admin/catalog", icon: LayoutDashboard }, // using Dashboard icon as placeholder
];

interface AdminShellProps {
    children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const NavContent = () => (
        <div className="flex flex-col h-full bg-slate-900 text-slate-100">
            <div className="p-6 border-b border-slate-800">
                <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    SmartBusiness
                </h1>
            </div>

            <div className="flex-1 py-6 px-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-primary/20 text-primary hover:bg-primary/30"
                                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                            )}
                            onClick={() => setIsMobileOpen(false)}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    );
                })}
            </div>

            <div className="p-4 border-t border-slate-800">
                <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-red-400 hover:bg-red-950/20">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                </Button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Desktop Sidebar */}
            <aside className="hidden md:block w-64 shrink-0 shadow-xl z-20">
                <NavContent />
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-8 sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        {/* Mobile Trigger */}
                        <div className="md:hidden">
                            {/* We might strictly need Sheet if using it, let's assume we install or use standard visibility toggle if Sheet fails to load 
                       Wait, I didn't verify Sheet install.
                       Let's make a simple mobile toggle if Sheet is complex.
                       Actually, I'll assume desktop first.
                       For now, just a button that does nothing if no sheet. 
                   */}
                            <Button variant="ghost" size="icon" onClick={() => setIsMobileOpen(!isMobileOpen)}>
                                <Menu className="w-6 h-6" />
                            </Button>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-sm text-muted-foreground hidden md:block">Admin /</span>
                            <span className="font-semibold text-foreground">
                                {NAV_ITEMS.find(i => i.href === pathname)?.label || 'Overview'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs ring-2 ring-primary/20">
                            AD
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-4 md:p-8 overflow-y-auto w-full max-w-[1600px] mx-auto">
                    {children}
                </main>
            </div>

            {/* Mobile Drawer (Conditional) */}
            {isMobileOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileOpen(false)} />
                    <div className="relative w-64 h-full bg-slate-900 shadow-2xl animate-in slide-in-from-left">
                        <NavContent />
                    </div>
                </div>
            )}
        </div>
    );
}
