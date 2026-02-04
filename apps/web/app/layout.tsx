import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ApolloWrapper } from "../lib/apollo-wrapper";
import { AuthProvider } from "@/lib/auth-context";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "QBRuedas",
    description: "Built for Speed. Designed for Performance",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <ApolloWrapper>
                    <AuthProvider>
                        {children}
                    </AuthProvider>
                </ApolloWrapper>
            </body>
        </html>
    );
}
