"use client";

import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth-context';
import { Mail, Phone, Loader2 } from 'lucide-react';

const REQUEST_OTP = gql`
  mutation RequestOtp($input: RequestOtpInput!) {
    requestOtp(input: $input) {
      ok
      message
    }
  }
`;

const VERIFY_OTP = gql`
  mutation VerifyOtp($input: VerifyOtpInput!) {
    verifyOtp(input: $input) {
      accessToken
      user {
        id
        email
        phone
        fullName
        avatarUrl
        emailVerifiedAt
        phoneVerifiedAt
      }
    }
  }
`;

interface LoginModalProps {
    open: boolean;
    onClose: () => void;
}

export function LoginModal({ open, onClose }: LoginModalProps) {
    const [step, setStep] = useState<'input' | 'verify'>('input');
    const [channel, setChannel] = useState<'EMAIL' | 'SMS'>('EMAIL');
    const [destination, setDestination] = useState('');
    const [code, setCode] = useState('');
    const [countdown, setCountdown] = useState(0);

    const { login } = useAuth();

    const [requestOtp, { loading: requesting }] = useMutation(REQUEST_OTP);
    const [verifyOtp, { loading: verifying }] = useMutation(VERIFY_OTP);

    const handleRequestOtp = async () => {
        if (!destination) return;

        try {
            await requestOtp({
                variables: {
                    input: {
                        channel,
                        destination,
                        purpose: 'LOGIN'
                    }
                }
            });

            setStep('verify');
            setCountdown(60);

            // Start countdown
            const interval = setInterval(() => {
                setCountdown(prev => {
                    if (prev <= 1) {
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } catch (error: any) {
            alert(error.message);
        }
    };

    const handleVerifyOtp = async () => {
        if (!code || code.length !== 6) return;

        try {
            const { data } = await verifyOtp({
                variables: {
                    input: {
                        channel,
                        destination,
                        code,
                        purpose: 'LOGIN'
                    }
                }
            });

            if (data?.verifyOtp) {
                login(data.verifyOtp.accessToken, data.verifyOtp.user);
                onClose();
                setStep('input');
                setDestination('');
                setCode('');
            }
        } catch (error: any) {
            alert(error.message || 'Invalid code');
        }
    };

    const handleBack = () => {
        setStep('input');
        setCode('');
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Sign In</DialogTitle>
                    <DialogDescription>
                        {step === 'input'
                            ? 'Enter your email or phone to continue'
                            : 'Enter the 6-digit code we sent you'}
                    </DialogDescription>
                </DialogHeader>

                {step === 'input' ? (
                    <div className="space-y-4">
                        <Tabs value={channel} onValueChange={(v) => setChannel(v as any)}>
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="EMAIL">
                                    <Mail className="w-4 h-4 mr-2" />
                                    Email
                                </TabsTrigger>
                                <TabsTrigger value="SMS">
                                    <Phone className="w-4 h-4 mr-2" />
                                    Phone
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="EMAIL" className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Email Address</Label>
                                    <Input
                                        type="email"
                                        placeholder="you@example.com"
                                        value={destination}
                                        onChange={(e) => setDestination(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRequestOtp()}
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="SMS" className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Phone Number</Label>
                                    <Input
                                        type="tel"
                                        placeholder="+1 (555) 000-0000"
                                        value={destination}
                                        onChange={(e) => setDestination(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleRequestOtp()}
                                    />
                                </div>
                            </TabsContent>
                        </Tabs>

                        <Button
                            className="w-full"
                            onClick={handleRequestOtp}
                            disabled={requesting || !destination}
                        >
                            {requesting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Sending...
                                </>
                            ) : (
                                'Continue'
                            )}
                        </Button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Button variant="outline" disabled>
                                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Google
                            </Button>
                            <Button variant="outline" disabled>
                                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                                </svg>
                                Apple
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Verification Code</Label>
                            <Input
                                type="text"
                                placeholder="000000"
                                value={code}
                                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                onKeyDown={(e) => e.key === 'Enter' && handleVerifyOtp()}
                                className="text-center text-2xl tracking-widest"
                                maxLength={6}
                            />
                            <p className="text-sm text-muted-foreground text-center">
                                Sent to {destination}
                            </p>
                            <p className="text-xs text-amber-600 text-center font-medium">
                                💡 Check the API console for the OTP code (DEV mode)
                            </p>
                        </div>

                        <Button
                            className="w-full"
                            onClick={handleVerifyOtp}
                            disabled={verifying || code.length !== 6}
                        >
                            {verifying ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Verifying...
                                </>
                            ) : (
                                'Verify'
                            )}
                        </Button>

                        <div className="flex items-center justify-between text-sm">
                            <Button variant="ghost" size="sm" onClick={handleBack}>
                                ← Back
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleRequestOtp}
                                disabled={countdown > 0}
                            >
                                {countdown > 0 ? `Resend (${countdown}s)` : 'Resend code'}
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
