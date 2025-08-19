
'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, ArrowRight } from 'lucide-react';
import type { CartItem } from '@/lib/types';
import { useRouter } from 'next/navigation';

function ConfirmationContent() {
    const [order, setOrder] = useState<{orderId: string, total: number, items: CartItem[]} | null>(null);
    const router = useRouter();

    useEffect(() => {
        const orderData = sessionStorage.getItem('lastOrder');
        if (orderData) {
            setOrder(JSON.parse(orderData));
            // sessionStorage.removeItem('lastOrder'); // Optional: clear after showing
        } else {
            // No order data, maybe redirect to home
            router.push('/');
        }
    }, [router]);

    if (!order) {
        return (
            <div className="container mx-auto max-w-2xl px-4 py-20 text-center">
                <p>Loading order details...</p>
            </div>
        );
    }
    
    return (
        <div className="container mx-auto max-w-2xl px-4 py-12 sm:py-16">
            <Card>
                <CardHeader className="text-center">
                    <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
                    <CardTitle className="text-3xl font-headline">Thank You for Your Order!</CardTitle>
                    <CardDescription className="text-lg text-muted-foreground">
                        Your order has been placed successfully.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center bg-secondary/50 p-4 rounded-lg">
                        <p className="text-muted-foreground">Your Order ID is:</p>
                        <p className="text-2xl font-bold font-mono text-primary">{order.orderId}</p>
                    </div>
                    
                    <div>
                        <h3 className="font-semibold mb-2">Order Summary</h3>
                        <div className="space-y-3 rounded-md border p-4">
                            {order.items.map(item => (
                                <div key={item.productId} className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <Image src={item.image} alt={item.title} width={50} height={65} className="rounded-md object-cover"/>
                                        <div>
                                            <p className="font-medium">{item.title}</p>
                                            <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Separator />

                    <div className="space-y-1 text-right">
                        <p className="text-muted-foreground">Subtotal: ${order.total.toFixed(2)}</p>
                        <p className="text-muted-foreground">Shipping: $0.00</p>
                        <p className="text-lg font-bold">Total: ${order.total.toFixed(2)}</p>
                    </div>
                    
                    <p className="text-center text-sm text-muted-foreground">
                        You will receive an email confirmation shortly with your order details and tracking information.
                    </p>

                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="w-full">
                        <Link href="/products">
                            Continue Shopping
                        </Link>
                    </Button>
                     <Button asChild variant="outline" className="w-full">
                        <Link href="/orders">
                            View My Orders <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

export default function ConfirmationPage() {
    // Use suspense to handle client-side only rendering
    return (
        <Suspense fallback={<div className="container mx-auto max-w-2xl px-4 py-20 text-center">Loading...</div>}>
            <ConfirmationContent />
        </Suspense>
    )
}

    