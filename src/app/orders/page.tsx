
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Order } from '@/lib/types';
import { getOrdersForUser } from '@/lib/orders';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { FileText, Package, Truck } from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/use-auth';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const { user, loading } = useAuth();

  // Renaming `loading` from useAuth to `authLoading` to avoid conflict
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    async function fetchUserData() {
      if (user) {
        const userOrders = await getOrdersForUser(user.id);
        setOrders(userOrders);
      }
      setOrdersLoading(false);
    }
    if (!loading) {
      fetchUserData();
    }
  }, [user, loading]);
  
  if (loading || ordersLoading) {
      return (
        <div className="container mx-auto max-w-4xl px-4 py-12">
            <Skeleton className="h-8 w-1/3 mb-2" />
            <Skeleton className="h-4 w-1/2 mb-8" />
            <div className="space-y-6">
                <Card>
                    <CardHeader className="flex flex-row justify-between items-start">
                        <div>
                            <Skeleton className="h-6 w-32 mb-2" />
                            <Skeleton className="h-4 w-48" />
                        </div>
                        <Skeleton className="h-6 w-24 rounded-full" />
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-10 w-full" />
                        <Separator className="my-4" />
                        <div className="flex justify-between items-center">
                            <Skeleton className="h-12 w-1/3" />
                            <Skeleton className="h-12 w-1/4" />
                        </div>
                    </CardContent>
                    <CardFooter className="gap-2 justify-end">
                        <Skeleton className="h-10 w-32" />
                        <Skeleton className="h-10 w-36" />
                    </CardFooter>
                </Card>
            </div>
        </div>
      )
  }

  if (!user) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-12 text-center">
        <h1 className="text-2xl font-bold">Please log in</h1>
        <p className="text-muted-foreground mt-2">You need to be logged in to view your order history.</p>
        <Button asChild className="mt-6">
          <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-headline font-bold text-foreground mb-2">My Orders</h1>
      <p className="text-muted-foreground mb-8">View your order history and check the status of your purchases.</p>
      
      {orders.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <Package className="mx-auto h-16 w-16 text-muted-foreground" />
            <h2 className="mt-6 text-xl font-semibold">No orders yet</h2>
            <p className="mt-2 text-muted-foreground">You haven't placed any orders with us.</p>
            <Button asChild className="mt-6">
                <Link href="/products">Start Shopping</Link>
            </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle>Order #{order.id.substring(0, 7)}</CardTitle>
                  <CardDescription>
                    Placed on {format(new Date(order.createdAt), 'MMMM d, yyyy')}
                  </CardDescription>
                </div>
                <Badge 
                  variant={order.status === 'Delivered' ? 'default' : order.status === 'Cancelled' ? 'destructive' : 'secondary'}
                   className={
                    order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                    order.status === 'Cancelled' ? 'bg-red-100 text-red-800' : ''
                  }
                >
                  {order.status}
                </Badge>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  <AccordionItem value="items">
                    <AccordionTrigger>{order.items.length} items</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-4">
                        {order.items.map((item, index) => (
                          <div key={`${item.productId}-${index}`} className="flex items-center gap-4">
                            <Image
                              src={item.image}
                              alt={item.title}
                              width={60}
                              height={75}
                              className="rounded-md object-cover"
                            />
                            <div className="flex-grow">
                              <p className="font-medium">{item.title}</p>
                              <p className="text-sm text-muted-foreground">
                                Qty: {item.quantity} &bull; ${item.price.toFixed(2)}
                              </p>
                            </div>
                            <p className="font-semibold">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
                <Separator className="my-4" />
                <div className="flex justify-between items-center">
                    <div className="text-sm">
                        <p className="font-semibold">Shipping to:</p>
                        <p className="text-muted-foreground">{order.shippingAddress.name}</p>
                        <p className="text-muted-foreground">{order.shippingAddress.address}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="text-xl font-bold">${order.total.toFixed(2)}</p>
                    </div>
                </div>
              </CardContent>
              <CardFooter className="gap-2 justify-end">
                <Button asChild variant="outline">
                    <Link href={`/orders/${order.id}/invoice`} target="_blank">
                        <FileText className="mr-2 h-4 w-4" />
                        View Invoice
                    </Link>
                </Button>
                 {order.status === 'Shipped' && (
                  <Button asChild>
                    <Link href={`/orders/${order.id}/track`}>
                      <Truck className="mr-2 h-4 w-4" />
                      Track Package
                    </Link>
                  </Button>
                 )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
