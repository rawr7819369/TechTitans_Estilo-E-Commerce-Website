
'use client';

import { useEffect, useState } from 'react';
import type { Order } from '@/lib/types';
import { getAllOrders } from '@/lib/orders';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, FileText, CheckCircle, Truck, Package, XCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { updateOrderStatusAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchOrders = async () => {
        setLoading(true);
        const allOrders = await getAllOrders();
        setOrders(allOrders);
        setLoading(false);
    }

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleUpdateStatus = async (orderId: string, status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled') => {
        const originalOrders = [...orders];
        // Optimistic update
        setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? {...o, status} : o));

        const result = await updateOrderStatusAction(orderId, status);
        if (result.success) {
            toast({
                title: "Status Updated",
                description: result.message,
            });
        } else {
            // Revert on failure
            setOrders(originalOrders);
            toast({
                title: "Update Failed",
                description: result.message,
                variant: 'destructive',
            });
        }
    };


    const TableSkeleton = () => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Orders</CardTitle>
                <CardDescription>A list of all orders placed by customers.</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <TableSkeleton />
                ) : orders.length > 0 ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Customer</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {orders.map((order) => (
                                <TableRow key={order.id}>
                                    <TableCell className="font-mono text-xs">{order.id.substring(0, 7)}</TableCell>
                                    <TableCell>{order.userName || order.shippingAddress.name}</TableCell>
                                    <TableCell>{format(new Date(order.createdAt), 'MMMM d, yyyy')}</TableCell>
                                    <TableCell>${order.total.toFixed(2)}</TableCell>
                                    <TableCell>
                                        <Badge 
                                            variant={order.status === 'Delivered' ? 'default' : order.status === 'Cancelled' ? 'destructive' : 'secondary'}
                                            className={
                                                order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                                order.status === 'Cancelled' ? 'bg-red-100 text-red-800' : ''
                                            }
                                        >
                                            {order.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                    <span className="sr-only">Toggle menu</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/orders/${order.id}/invoice`} target="_blank">
                                                        <FileText className="mr-2 h-4 w-4" />
                                                        View Invoice
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuSub>
                                                    <DropdownMenuSubTrigger>
                                                        Update Status
                                                    </DropdownMenuSubTrigger>
                                                    <DropdownMenuPortal>
                                                        <DropdownMenuSubContent>
                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'Processing')}>
                                                                <Package className="mr-2 h-4 w-4" />
                                                                Processing
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'Shipped')}>
                                                                <Truck className="mr-2 h-4 w-4" />
                                                                Shipped
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'Delivered')}>
                                                                <CheckCircle className="mr-2 h-4 w-4" />
                                                                Delivered
                                                            </DropdownMenuItem>
                                                             <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50" onClick={() => handleUpdateStatus(order.id, 'Cancelled')}>
                                                                <XCircle className="mr-2 h-4 w-4" />
                                                                Cancelled
                                                            </DropdownMenuItem>
                                                        </DropdownMenuSubContent>
                                                    </DropdownMenuPortal>
                                                </DropdownMenuSub>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">No orders found.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
