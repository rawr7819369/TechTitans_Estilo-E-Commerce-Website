
'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { CreditCard, Lock, Truck, DollarSign } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useEffect, useState } from 'react';
import { createOrder } from '@/lib/orders';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';


const shippingSchema = z.object({
  name: z.string().min(2, "Name is required"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State/Province is required"),
  zip: z.string().min(5, "ZIP/Postal code is required"),
  country: z.string().min(2, "Country is required"),
});

const paymentObjectSchema = z.object({
  paymentMethod: z.enum(['card', 'cod']),
  cardNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  cvc: z.string().optional(),
  nameOnCard: z.string().optional(),
});

const checkoutSchema = shippingSchema.merge(paymentObjectSchema).refine(data => {
    if (data.paymentMethod === 'card') {
        return !!data.cardNumber && /^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|6(?:011|5[0-9]{2})[0-9]{12}|(?:2131|1800|35\d{3})\d{11})$/.test(data.cardNumber.replace(/\s/g,''));
    }
    return true;
}, { message: "Invalid card number", path: ["cardNumber"] })
.refine(data => {
    if (data.paymentMethod === 'card') {
        return !!data.expiryDate && /^(0[1-9]|1[0-2])\/?([0-9]{4}|[0-9]{2})$/.test(data.expiryDate);
    }
    return true;
}, { message: "Invalid expiry date (MM/YY)", path: ["expiryDate"] })
.refine(data => {
    if (data.paymentMethod === 'card') {
        return !!data.cvc && /^\d{3,4}$/.test(data.cvc);
    }
    return true;
}, { message: "Invalid CVC", path: ["cvc"] })
.refine(data => {
    if (data.paymentMethod === 'card') {
        return !!data.nameOnCard && data.nameOnCard.length >= 2;
    }
    return true;
}, { message: "Name on card is required", path: ["nameOnCard"] });


export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user, loading } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  
  const methods = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
        country: 'USA',
        paymentMethod: 'card',
    }
  });

  useEffect(() => {
    if (!loading && !user) {
        router.push('/login?redirect=/checkout');
    }
    if (user) {
        // Pre-fill name if available
        methods.setValue('name', user.name);
    }
  }, [user, loading, router, methods]);


  const onSubmit = async (data: z.infer<typeof checkoutSchema>) => {
    setIsSubmitting(true);
    try {
        if (!user) throw new Error("User not authenticated");
        const orderId = await createOrder(cart, cartTotal, data, user);
        
        toast({
            title: "Order Placed!",
            description: `Your order #${orderId.substring(0,7)} has been successfully placed.`,
        });

        clearCart();
        router.push(`/orders/confirmation?orderId=${orderId}`);

    } catch (error) {
        console.error("Failed to create order:", error);
        toast({
            title: "Order Failed",
            description: "There was a problem placing your order. Please try again.",
            variant: "destructive",
        });
    } finally {
        setIsSubmitting(false);
    }
  };
  
  if (loading || !user) {
    return (
      <div className="container mx-auto text-center py-20">
        <h1 className="text-2xl font-bold">Loading...</h1>
        <p className="text-muted-foreground mt-2">Please wait while we prepare the checkout.</p>
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-8 max-w-6xl mx-auto">
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-1/2" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
            </div>
            <div>
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-48 w-full" />
                </CardContent>
              </Card>
            </div>
          </div>
      </div>
    );
  }

  if (cart.length === 0 && !isSubmitting) {
    return (
        <div className="container mx-auto text-center py-20">
            <h1 className="text-2xl font-bold">Your cart is empty.</h1>
            <p className="text-muted-foreground mt-2">Add items to your cart to proceed to checkout.</p>
            <Button asChild className="mt-6">
                <Link href="/products">Continue Shopping</Link>
            </Button>
        </div>
    )
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)}>
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-headline font-bold text-foreground mb-8 text-center">Checkout</h1>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Shipping Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" {...methods.register('name')} />
                    {methods.formState.errors.name && <p className="text-destructive text-sm mt-1">{methods.formState.errors.name.message}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" {...methods.register('address')} />
                     {methods.formState.errors.address && <p className="text-destructive text-sm mt-1">{methods.formState.errors.address.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" {...methods.register('city')} />
                     {methods.formState.errors.city && <p className="text-destructive text-sm mt-1">{methods.formState.errors.city.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="state">State / Province</Label>
                    <Input id="state" {...methods.register('state')} />
                     {methods.formState.errors.state && <p className="text-destructive text-sm mt-1">{methods.formState.errors.state.message}</p>}
                  </div>
                   <div>
                    <Label htmlFor="zip">ZIP / Postal Code</Label>
                    <Input id="zip" {...methods.register('zip')} />
                     {methods.formState.errors.zip && <p className="text-destructive text-sm mt-1">{methods.formState.errors.zip.message}</p>}
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Input id="country" {...methods.register('country')} />
                     {methods.formState.errors.country && <p className="text-destructive text-sm mt-1">{methods.formState.errors.country.message}</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                  <CardDescription>Choose how you would like to pay.</CardDescription>
                </CardHeader>
                <CardContent>
                  <RadioGroup
                    {...methods.register('paymentMethod')}
                    defaultValue="card"
                    onValueChange={(value: 'card' | 'cod') => {
                      methods.setValue('paymentMethod', value)
                      setPaymentMethod(value);
                    }}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    <Label htmlFor="payment-card" className="border rounded-lg p-4 flex flex-col items-start gap-2 cursor-pointer has-[:checked]:border-primary">
                      <RadioGroupItem value="card" id="payment-card" />
                      <div className="flex items-center gap-2 font-semibold">
                          <CreditCard className="h-5 w-5" />
                          Credit Card (Simulated)
                      </div>
                      <p className="text-sm text-muted-foreground">Pay with Visa, Mastercard, etc. (test mode)</p>
                    </Label>
                     <Label htmlFor="payment-cod" className="border rounded-lg p-4 flex flex-col items-start gap-2 cursor-pointer has-[:checked]:border-primary">
                      <RadioGroupItem value="cod" id="payment-cod" />
                       <div className="flex items-center gap-2 font-semibold">
                          <DollarSign className="h-5 w-5" />
                          Cash on Delivery
                      </div>
                      <p className="text-sm text-muted-foreground">Pay with cash when your order arrives.</p>
                    </Label>
                  </RadioGroup>

                  {paymentMethod === 'card' && (
                  <div className="mt-6 space-y-4">
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <div className="relative">
                        <Input id="cardNumber" placeholder="xxxx xxxx xxxx xxxx" {...methods.register('cardNumber')} />
                        <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"/>
                      </div>
                      {methods.formState.errors.cardNumber && <p className="text-destructive text-sm mt-1">{methods.formState.errors.cardNumber.message}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiryDate">Expiry Date</Label>
                        <Input id="expiryDate" placeholder="MM/YY" {...methods.register('expiryDate')} />
                        {methods.formState.errors.expiryDate && <p className="text-destructive text-sm mt-1">{methods.formState.errors.expiryDate.message}</p>}
                      </div>
                      <div>
                        <Label htmlFor="cvc">CVC</Label>
                        <Input id="cvc" placeholder="123" {...methods.register('cvc')} />
                        {methods.formState.errors.cvc && <p className="text-destructive text-sm mt-1">{methods.formState.errors.cvc.message}</p>}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="nameOnCard">Name on Card</Label>
                      <Input id="nameOnCard" {...methods.register('nameOnCard')} />
                      {methods.formState.errors.nameOnCard && <p className="text-destructive text-sm mt-1">{methods.formState.errors.nameOnCard.message}</p>}
                    </div>
                  </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-8">
               <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible>
                        <AccordionItem value="item-1">
                            <AccordionTrigger>{cart.length} items in cart</AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                    {cart.map(item => (
                                        <div key={item.productId} className="flex items-center gap-4">
                                            <Image src={item.image} alt={item.title} width={60} height={75} className="rounded-md object-cover" />
                                            <div className="flex-grow">
                                                <p className="font-medium">{item.title}</p>
                                                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                                            </div>
                                            <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    ))}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                         <div className="flex justify-between">
                            <span className='text-muted-foreground'>Subtotal</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className='text-muted-foreground'>Shipping</span>
                            <span>$0.00</span>
                        </div>
                         <div className="flex justify-between">
                            <span className='text-muted-foreground'>Taxes</span>
                            <span>$0.00</span>
                        </div>
                        <Separator />
                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span>${cartTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    <Button type="submit" size="lg" className="w-full mt-6" disabled={isSubmitting}>
                        <Lock className="mr-2 h-5 w-5" />
                        {isSubmitting ? 'Placing Order...' : 'Place Order'}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                        <Truck className="inline h-4 w-4 mr-1" />
                        Secure and Trackable Shipping
                    </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
