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
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { CreditCard, Lock } from 'lucide-react';

const shippingSchema = z.object({
  name: z.string().min(2, "Name is required"),
  address: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State/Province is required"),
  zip: z.string().min(5, "ZIP/Postal code is required"),
  country: z.string().min(2, "Country is required"),
});

const paymentSchema = z.object({
  cardNumber: z.string().regex(/^(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13}|3(?:0[0-5]|[68][0-9])[0-9]{11}|6(?:011|5[0-9]{2})[0-9]{12}|(?:2131|1800|35\d{3})\d{11})$/, "Invalid card number"),
  expiryDate: z.string().regex(/^(0[1-9]|1[0-2])\/?([0-9]{4}|[0-9]{2})$/, "Invalid expiry date (MM/YY)"),
  cvc: z.string().min(3).max(4, "Invalid CVC"),
  nameOnCard: z.string().min(2, "Name on card is required"),
});

const checkoutSchema = shippingSchema.merge(paymentSchema);

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const methods = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
        country: 'USA'
    }
  });

  const onSubmit = (data: z.infer<typeof checkoutSchema>) => {
    console.log('Order submitted:', data);
    // In a real app, you would send this to a backend to process the payment
    // and create the order in the database.
    alert('Order placed successfully! (This is a simulation)');
    clearCart();
    // Redirect to an order confirmation page
    window.location.href = '/orders';
  };
  
  if (cart.length === 0) {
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
            
            {/* Left Side: Form */}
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
                  <CardTitle>Payment Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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
                </CardContent>
              </Card>
            </div>

            {/* Right Side: Order Summary */}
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

                    <Button type="submit" size="lg" className="w-full mt-6">
                        <Lock className="mr-2 h-5 w-5" />
                        Pay ${cartTotal.toFixed(2)}
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                        Secure payment powered by a simulation.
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
