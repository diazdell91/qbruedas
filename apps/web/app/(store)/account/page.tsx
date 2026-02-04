"use client";

import { useAuth } from '@/lib/auth-context';
import { useQuery } from '@apollo/client';
import { gql } from '@/gql';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Mail, Phone, Shield, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

const ME_QUERY = gql(`
  query Me {
    me {
      id
      email
      phone
      fullName
      avatarUrl
      emailVerifiedAt
      phoneVerifiedAt
      identities {
        id
        provider
        email
        phone
        verifiedAt
      }
    }
  }
`);

export default function AccountPage() {
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();
    const { data, loading } = useQuery(ME_QUERY as any);

    if (!isAuthenticated) {
        router.push('/');
        return null;
    }

    const me = data?.me;

    const handleLogout = async () => {
        await logout();
        router.push('/');
    };

    return (
        <div className="container max-w-4xl py-12">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
                    <p className="text-muted-foreground">Manage your profile and authentication methods</p>
                </div>
                <Button variant="outline" onClick={handleLogout}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                </Button>
            </div>

            <div className="space-y-6">
                {/* Profile Card */}
                <Card>
                    <CardHeader>
                        <CardTitle>Profile</CardTitle>
                        <CardDescription>Your personal information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            {me?.avatarUrl ? (
                                <img src={me.avatarUrl} alt={me.fullName || 'Avatar'} className="w-16 h-16 rounded-full" />
                            ) : (
                                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-2xl font-bold">
                                    {me?.fullName?.[0] || me?.email?.[0] || '?'}
                                </div>
                            )}
                            <div>
                                <p className="font-semibold text-lg">{me?.fullName || 'No name set'}</p>
                                <p className="text-sm text-muted-foreground">{me?.email || me?.phone}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Authentication Methods */}
                <Card>
                    <CardHeader>
                        <CardTitle>Authentication Methods</CardTitle>
                        <CardDescription>Manage how you sign in to your account</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Email */}
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                    <Mail className="w-5 h-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="font-medium">Email</p>
                                    <p className="text-sm text-muted-foreground">
                                        {me?.email || 'Not connected'}
                                    </p>
                                </div>
                            </div>
                            {me?.emailVerifiedAt ? (
                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                    <Shield className="w-3 h-3 mr-1" />
                                    Verified
                                </Badge>
                            ) : (
                                <Button variant="outline" size="sm">Add Email</Button>
                            )}
                        </div>

                        {/* Phone */}
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                                    <Phone className="w-5 h-5 text-orange-600" />
                                </div>
                                <div>
                                    <p className="font-medium">Phone</p>
                                    <p className="text-sm text-muted-foreground">
                                        {me?.phone || 'Not connected'}
                                    </p>
                                </div>
                            </div>
                            {me?.phoneVerifiedAt ? (
                                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                    <Shield className="w-3 h-3 mr-1" />
                                    Verified
                                </Badge>
                            ) : (
                                <Button variant="outline" size="sm">Add Phone</Button>
                            )}
                        </div>

                        <Separator />

                        {/* Connected Providers */}
                        <div>
                            <h3 className="font-medium mb-3">Connected Accounts</h3>
                            <div className="space-y-2">
                                {me?.identities?.map((identity: any) => (
                                    <div key={identity.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <Badge variant="secondary">{identity.provider}</Badge>
                                            <span className="text-sm">{identity.email || identity.phone}</span>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {new Date(identity.verifiedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
