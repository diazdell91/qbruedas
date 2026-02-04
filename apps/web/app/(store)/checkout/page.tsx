"use client";

import { useQuery, useMutation } from "@apollo/client";
import { gql } from "@/gql";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Check, Truck, CreditCard, User, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";

// ... (Queries omitted, using same or imports ideally, but redefining for simplicity in one file as per previous pattern)
const GET_CHECKOUT_SESSION = gql(`
  query GetCheckoutSession {
    checkoutSession {
      id step deliveryMethod reservationId expiresAt
      selectedWarehouse { id name }
      selectedBeneficiary { id fullName phone addresses { id addressLine1 city } }
      selectedAddress { id addressLine1 city }
      cart { items { id title quantity: qty totalPrice } totals { subtotal } }
    }
    warehouses { id name }
  }
`);
// ... (Other mutations same as previous step, redefining for clarity/completeness if not imported)
const START_CHECKOUT = gql(`mutation StartCheckout { startCheckout { id step } }`);
const SET_BENEFICIARY = gql(`mutation SetBeneficiary($input: BeneficiaryInput!) { setBeneficiary(input: $input) { id } }`);
const ADD_ADDRESS = gql(`mutation AddAddress($input: AddressInput!) { addAddress(input: $input) { id } }`);
const SELECT_BENEFICIARY = gql(`mutation SelectBeneficiary($benId: ID!, $addrId: ID!) { selectBeneficiary(beneficiaryId: $benId, addressId: $addrId) { id step } }`);
const SET_FULFILLMENT = gql(`mutation SetFulfillment($method: String!, $whId: String) { setFulfillment(method: $method, warehouseId: $whId) { id step } }`);
const RESERVE_FOR_CHECKOUT = gql(`mutation ReserveForCheckout { reserveForCheckout { id step reservationId expiresAt } }`);
const CREATE_ORDER = gql(`mutation CreateOrderFromCheckout { createOrderFromCheckout { id orderNumber totalCents } }`);
const CREATE_PAYMENT_INTENT = gql(`mutation CreatePaymentIntent($orderId: ID!) { createStripePaymentIntent(orderId: $orderId) { clientSecret providerRef } }`);

export default function CheckoutPage() {
    const { data, loading, error, refetch } = useQuery(GET_CHECKOUT_SESSION as any, { fetchPolicy: 'network-only' });
    const [startCheckout] = useMutation(START_CHECKOUT as any);

    useEffect(() => {
        if (!loading && !data?.checkoutSession && !error) {
            startCheckout().then(() => refetch());
        }
    }, [loading, data, error, startCheckout, refetch]);

    if (loading || !data?.checkoutSession) return <div className="min-h-screen grid place-items-center">Loading Checkout...</div>;

    const session = data.checkoutSession;
    const steps = [
        { id: 'BENEFICIARY', label: 'Info', icon: User },
        { id: 'FULFILLMENT', label: 'Delivery', icon: Truck },
        { id: 'REVIEW', label: 'Review', icon: Check },
        { id: 'PAYMENT', label: 'Payment', icon: CreditCard },
    ];

    const currentStepIndex = steps.findIndex(s => s.id === session.step);

    return (
        <main className="min-h-screen bg-gray-50 py-12">
            <div className="container max-w-5xl">
                {/* Stepper */}
                <div className="mb-12">
                    <div className="flex justify-between items-center relative">
                        <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 rounded-full" />
                        <div
                            className="absolute left-0 top-1/2 h-1 bg-primary -z-10 rounded-full transition-all duration-500"
                            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                        />

                        {steps.map((s, i) => {
                            const isCompleted = i < currentStepIndex;
                            const isCurrent = i === currentStepIndex;
                            return (
                                <div key={s.id} className="flex flex-col items-center gap-2 bg-gray-50 px-2 lg:px-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${isCompleted || isCurrent ? 'bg-primary border-primary text-primary-foreground' : 'bg-white border-gray-300 text-gray-400'
                                        }`}>
                                        <s.icon className="w-5 h-5" />
                                    </div>
                                    <span className={`text-xs font-semibold ${isCurrent ? 'text-primary' : 'text-gray-500'}`}>{s.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        {session.step === 'BENEFICIARY' && <StepBeneficiary onNext={refetch} />}
                        {session.step === 'FULFILLMENT' && <StepFulfillment onNext={refetch} session={session} warehouses={data.warehouses} />}
                        {session.step === 'REVIEW' && <StepReview onNext={refetch} session={session} />}
                        {session.step === 'PAYMENT' && <StepPayment session={session} />}
                    </div>

                    {/* Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle>Calculated Total</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    {session.cart.items.map((item: any) => (
                                        <div key={item.id} className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">{item.title} x{item.quantity}</span>
                                            <span>${(item.totalPrice / 100).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-xl">
                                    <span>Total</span>
                                    <span>${(session.cart.totals.subtotal / 100).toFixed(2)}</span>
                                </div>
                            </CardContent>
                            <CardFooter className="bg-muted/50 p-4 text-xs text-muted-foreground rounded-b-lg">
                                Secure Checkout powered by Stripe (Mock)
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </div>
        </main>
    );
}

function StepBeneficiary({ onNext }: any) {
    const [setBeneficiary] = useMutation(SET_BENEFICIARY as any);
    const [addAddress] = useMutation(ADD_ADDRESS as any);
    const [selectBeneficiary] = useMutation(SELECT_BENEFICIARY as any);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({ fullName: '', phone: '', addressLine1: '', city: '', postalCode: '' });

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data: benData } = await setBeneficiary({ variables: { input: { fullName: form.fullName, phone: form.phone } } });
            const benId = benData.setBeneficiary.id;
            const { data: addrData } = await addAddress({ variables: { input: { beneficiaryId: benId, addressLine1: form.addressLine1, city: form.city, postalCode: form.postalCode } } });
            await selectBeneficiary({ variables: { benId, addrId: addrData.addAddress.id } });
            onNext();
        } catch (e: any) {
            alert(e.message);
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader><CardTitle>Customer Information</CardTitle><CardDescription>Who is this order for?</CardDescription></CardHeader>
            <CardContent>
                <form id="ben-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>Full Name</Label><Input value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} required /></div>
                        <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required /></div>
                    </div>
                    <div className="space-y-2"><Label>Address</Label><Input value={form.addressLine1} onChange={e => setForm({ ...form, addressLine1: e.target.value })} required /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>City</Label><Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required /></div>
                        <div className="space-y-2"><Label>Postal Code</Label><Input value={form.postalCode} onChange={e => setForm({ ...form, postalCode: e.target.value })} required /></div>
                    </div>
                </form>
            </CardContent>
            <CardFooter className="flex justify-end">
                <Button type="submit" form="ben-form" disabled={loading} size="lg">{loading ? "Saving..." : "Continue"}</Button>
            </CardFooter>
        </Card>
    );
}

function StepFulfillment({ onNext, session, warehouses }: any) {
    const [setFulfillment, { loading }] = useMutation(SET_FULFILLMENT as any);
    const [method, setMethod] = useState('DELIVERY');
    const [whId, setWhId] = useState(warehouses?.[0]?.id || '');

    const handleSubmit = async () => {
        try {
            await setFulfillment({ variables: { method, whId: method === 'PICKUP' ? whId : null } });
            onNext();
        } catch (e: any) { alert(e.message); }
    };

    return (
        <Card>
            <CardHeader><CardTitle>Delivery Method</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div
                        className={`border rounded-lg p-4 cursor-pointer transition-all hover:border-black ${method === 'DELIVERY' ? 'border-primary bg-primary/5 ring-1 ring-primary' : ''}`}
                        onClick={() => setMethod('DELIVERY')}
                    >
                        <div className="flex items-center gap-2 font-bold mb-1"><Truck className="w-4 h-4" /> Shipping</div>
                        <p className="text-xs text-muted-foreground">Delivered to your door</p>
                    </div>
                    <div
                        className={`border rounded-lg p-4 cursor-pointer transition-all hover:border-black ${method === 'PICKUP' ? 'border-primary bg-primary/5 ring-1 ring-primary' : ''}`}
                        onClick={() => setMethod('PICKUP')}
                    >
                        <div className="flex items-center gap-2 font-bold mb-1"><MapPin className="w-4 h-4" /> Pickup</div>
                        <p className="text-xs text-muted-foreground">Collect at warehouse</p>
                    </div>
                </div>

                {method === 'PICKUP' && (
                    <div className="space-y-2">
                        <Label>Select Warehouse</Label>
                        <select className="w-full p-2 border rounded-md" value={whId} onChange={e => setWhId(e.target.value)}>
                            {warehouses.map((w: any) => <option key={w.id} value={w.id}>{w.name}</option>)}
                        </select>
                    </div>
                )}
            </CardContent>
            <CardFooter className="flex justify-end">
                <Button onClick={handleSubmit} disabled={loading} size="lg">Continue</Button>
            </CardFooter>
        </Card>
    );
}

function StepReview({ onNext, session }: any) {
    const [reserve, { loading }] = useMutation(RESERVE_FOR_CHECKOUT as any);
    return (
        <Card>
            <CardHeader><CardTitle>Review & Confirm</CardTitle><CardDescription>Please verify your details before reserving inventory.</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-6 text-sm bg-muted/30 p-4 rounded-lg">
                    <div>
                        <span className="font-semibold block mb-1">Customer</span>
                        {session.selectedBeneficiary?.fullName}<br />
                        {session.selectedBeneficiary?.phone}
                    </div>
                    <div>
                        <span className="font-semibold block mb-1">Address</span>
                        {session.selectedAddress?.addressLine1}<br />
                        {session.selectedAddress?.city}
                    </div>
                    <div>
                        <span className="font-semibold block mb-1">Method</span>
                        <Badge variant="outline">{session.deliveryMethod}</Badge>
                    </div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end">
                <Button onClick={async () => { try { await reserve(); onNext(); } catch (e: any) { alert(e.message); } }} disabled={loading} size="lg">
                    {loading ? "Processing..." : "Confirm Reservation"}
                </Button>
            </CardFooter>
        </Card>
    );
}

function StepPayment({ session }: any) {
    const [createOrder, { loading: creatingOrder }] = useMutation(CREATE_ORDER as any);
    const [createPayment, { loading: creatingPayment }] = useMutation(CREATE_PAYMENT_INTENT as any);
    const [order, setOrder] = useState<any>(null);
    const [success, setSuccess] = useState(false);

    const handlePay = async () => {
        try {
            let currentOrder = order;
            if (!currentOrder) {
                const { data } = await createOrder();
                currentOrder = data.createOrderFromCheckout;
                setOrder(currentOrder);
            }
            await createPayment({ variables: { orderId: currentOrder.id } });
            setSuccess(true);
        } catch (e: any) { alert(e.message); }
    };

    if (success) {
        return (
            <Card className="text-center py-12">
                <CardContent className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                        <Check className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold">Payment Successful!</h2>
                    <p className="text-muted-foreground">Your order #{order?.orderNumber} has been placed.</p>
                    <Link href={`/order/${order?.id}`}><Button>View Order</Button></Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader><CardTitle>Payment</CardTitle><CardDescription>Complete your purchase securely.</CardDescription></CardHeader>
            <CardContent className="space-y-6">
                <div className="p-4 border rounded bg-blue-50 text-blue-800 text-sm">
                    <strong>Reservation Active!</strong> Valid until {new Date(session.expiresAt).toLocaleTimeString()}.
                </div>
                <div className="space-y-2">
                    <Label>Card Information</Label>
                    <div className="p-3 border rounded bg-white text-muted-foreground">
                        Mock Stripe Element Placeholder
                    </div>
                </div>
            </CardContent>
            <CardFooter>
                <Button className="w-full" size="lg" onClick={handlePay} disabled={creatingOrder || creatingPayment}>
                    {creatingOrder ? 'Creating Order...' : creatingPayment ? 'Processing...' : `Pay $${(session.cart.totals.subtotal / 100).toFixed(2)}`}
                </Button>
            </CardFooter>
        </Card>
    );
}
