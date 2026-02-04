"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useApolloClient } from '@apollo/client';

interface User {
    id: string;
    email?: string;
    phone?: string;
    fullName?: string;
    avatarUrl?: string;
    emailVerifiedAt?: string;
    phoneVerifiedAt?: string;
}

interface AuthContextType {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const client = useApolloClient();

    useEffect(() => {
        // Check for existing session on mount
        const token = localStorage.getItem('accessToken');
        const userData = localStorage.getItem('user');

        if (token && userData) {
            setAccessToken(token);
            setUser(JSON.parse(userData));
        }

        setIsLoading(false);
    }, []);

    const login = (token: string, userData: User) => {
        setAccessToken(token);
        setUser(userData);
        localStorage.setItem('accessToken', token);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = async () => {
        // Call logout mutation
        try {
            await client.mutate({
                mutation: require('@/gql').gql(`
                    mutation Logout {
                        logout { ok }
                    }
                `)
            });
        } catch (error) {
            console.error('Logout error:', error);
        }

        // Clear local state
        setAccessToken(null);
        setUser(null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');

        // Clear Apollo cache
        await client.clearStore();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                isAuthenticated: !!user,
                isLoading,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
