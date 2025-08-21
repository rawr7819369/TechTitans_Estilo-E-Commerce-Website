
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { DollarSign, Package, ShoppingCart, Users, TrendingUp, UserPlus, FileText, AlertTriangle, Database } from "lucide-react";
import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query, limit, where } from 'firebase/firestore';
import type { Order, Product, User } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import Link from 'next/link';
import { getLowStockProducts } from '@/lib/products';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { seedDatabaseAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

interface MonthlySales {
  name: string;
  total: number;
}

interface TopProduct {
    id: string;
    title: string;
    image: string;
    sales: number;
    revenue: number;
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalSales: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [dbProductCount, setDbProductCount] = useState(0);
  const [monthlySales, setMonthlySales] = useState<MonthlySales[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<User[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ordersSnapshot, productsSnapshot, usersSnapshot, lowStockSnapshot] = await Promise.all([
          getDocs(collection(db, "orders")),
          getDocs(collection(db, "products")),
          getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"), limit(5))),
          getLowStockProducts(10),
        ]);

        const orders = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
        const products = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        const customers = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
        setRecentCustomers(customers);
        setLowStockProducts(lowStockSnapshot);
        setDbProductCount(productsSnapshot.size);

        // Process overall stats
        const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
        const totalSales = orders.length;
        const totalProducts = products.length;
        const totalCustomers = usersSnapshot.size;
        setStats({ totalRevenue, totalSales, totalProducts, totalCustomers });

        // Process monthly sales
        const salesByMonth: { [key: string]: number } = {};
        orders.forEach(order => {
            const month = new Date(order.createdAt).toLocaleString('default', { month: 'short' });
            salesByMonth[month] = (salesByMonth[month] || 0) + order.total;
        });

        const last6Months: MonthlySales[] = [];
        const today = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthName = d.toLocaleString('default', { month: 'short' });
            last6Months.push({ name: monthName, total: salesByMonth[monthName] || 0 });
        }
        setMonthlySales(last6Months);

        // Process top products
        const productSales: { [key: string]: { sales: number; revenue: number } } = {};
        orders.forEach(order => {
            order.items.forEach(item => {
                if (!productSales[item.productId]) {
                    productSales[item.productId] = { sales: 0, revenue: 0 };
                }
                productSales[item.productId].sales += item.quantity;
                productSales[item.productId].revenue += item.quantity * item.price;
            });
        });

        const topProductsData = Object.entries(productSales)
            .map(([productId, data]) => {
                const product = products.find(p => p.id === productId);
                return {
                    id: productId,
                    title: product?.title || 'Unknown Product',
                    image: product?.images[0] || '/products/placeholder.png',
                    ...data,
                };
            })
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        setTopProducts(topProductsData);

      } catch (error) {
        console.error("Error fetching admin analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    const result = await seedDatabaseAction();
    if (result.success) {
      toast({
        title: "Database Seeded!",
        description: result.message,
      });
      // Refresh data after seeding
      window.location.reload();
    } else {
      toast({
        title: "Seeding Failed",
        description: result.message,
        variant: 'destructive',
      });
    }
    setIsSeeding(false);
  }
  
  const StatCard = ({ title, value, icon: Icon, isLoading, format = "number" }: { title: string, value: number, icon: React.ElementType, isLoading: boolean, format?: "number" | "currency" }) => {
      const formattedValue = format === 'currency' ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : value.toLocaleString();
      return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? <Skeleton className="h-8 w-3/4" /> : <div className="text-2xl font-bold">{formattedValue}</div>}
            </CardContent>
        </Card>
      )
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-start">
            <div>
                <h1 className="text-2xl font-semibold">Dashboard</h1>
                <p className="text-muted-foreground">Here's an overview of your store's performance.</p>
            </div>
            {dbProductCount === 0 && !loading && (
                <Button onClick={handleSeedDatabase} disabled={isSeeding}>
                    <Database className="mr-2 h-4 w-4" />
                    {isSeeding ? 'Seeding Database...' : 'Seed Database'}
                </Button>
            )}
       </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={stats.totalRevenue} icon={DollarSign} isLoading={loading} format="currency" />
        <StatCard title="Total Sales" value={stats.totalSales} icon={ShoppingCart} isLoading={loading} />
        <StatCard title="Total Products" value={stats.totalProducts} icon={Package} isLoading={loading} />
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} isLoading={loading} />
      </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="lg:col-span-2">
                <CardHeader>
                <CardTitle>Sales Overview</CardTitle>
                <CardDescription>Total sales over the last 6 months.</CardDescription>
                </CardHeader>
                <CardContent>
                {loading ? <Skeleton className="h-[350px] w-full" /> : (
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={monthlySales}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis tickFormatter={(value) => `$${value}`} />
                            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--background))", border: "1px solid hsl(var(--border))" }} formatter={(value) => [`$${(value as number).toFixed(2)}`, "Sales"]} />
                            <Legend />
                            <Bar dataKey="total" fill="hsl(var(--primary))" name="Monthly Sales" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Top Selling Products</CardTitle>
                    <CardDescription>Your best-performing products by revenue.</CardDescription>
                </CardHeader>
                <CardContent>
                     {loading ? (
                        <div className="space-y-4">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-4">
                                    <Skeleton className="h-12 w-12 rounded-md" />
                                    <div className="flex-1 space-y-1">
                                        <Skeleton className="h-4 w-3/4" />
                                        <Skeleton className="h-3 w-1/2" />
                                    </div>
                                    <Skeleton className="h-5 w-12" />
                                </div>
                            ))}
                        </div>
                    ) : topProducts.length > 0 ? (
                        <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Revenue</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                            {topProducts.map(product => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 rounded-md">
                                                <AvatarImage src={product.image} />
                                                <AvatarFallback>{product.title.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <Link href={`/products/${product.title.toLowerCase().replace(/\s+/g, '-')}`} target="_blank" className="font-medium hover:underline truncate">{product.title}</Link>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right font-mono">${product.revenue.toFixed(2)}</TableCell>
                                </TableRow>
                            ))}
                            </TableBody>
                        </Table>
                    ) : (
                         <div className="text-center py-10 text-muted-foreground">
                            <FileText className="mx-auto h-12 w-12" />
                            <p className="mt-4">No sales data yet.</p>
                        </div>
                    )}
                </CardContent>
            </Card>

        </div>
        <div className="grid gap-6 md:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" /> Low Stock Products</CardTitle>
                    <CardDescription>Products with 10 or fewer items in stock.</CardDescription>
                </CardHeader>
                <CardContent>
                     {loading ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Stock</TableHead>
                                </TableRow>
                            </TableHeader>
                             <TableBody>
                                {Array.from({length: 5}).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell>
                                             <div className="flex items-center gap-3">
                                                <Skeleton className="h-10 w-10 rounded-md" />
                                                <Skeleton className="h-4 w-32" />
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-4 w-8 ml-auto" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : lowStockProducts.length > 0 ? (
                         <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Stock</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                            {lowStockProducts.map(product => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                         <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 rounded-md">
                                                <AvatarImage src={product.images[0]} />
                                                <AvatarFallback>{product.title.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <Link href={`/admin/products/${product.id}/edit`} className="font-medium hover:underline truncate">{product.title}</Link>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant="destructive">{product.stock}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                            </TableBody>
                        </Table>
                    ) : (
                         <div className="text-center py-10 text-muted-foreground">
                            <Package className="mx-auto h-12 w-12" />
                            <p className="mt-4">No products are low on stock. Great job!</p>
                        </div>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" /> Recent Customers</CardTitle>
                    <CardDescription>The latest users to sign up for an account.</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Date Joined</TableHead>
                                </TableRow>
                            </TableHeader>
                             <TableBody>
                                {Array.from({length: 5}).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell>
                                             <div className="flex items-center gap-3">
                                                <Skeleton className="h-10 w-10 rounded-full" />
                                                <div className='space-y-1'>
                                                    <Skeleton className="h-4 w-24" />
                                                    <Skeleton className="h-3 w-32" />
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : recentCustomers.length > 0 ? (
                         <Table>
                             <TableHeader>
                                <TableRow>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Date Joined</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                            {recentCustomers.map(customer => (
                                <TableRow key={customer.id}>
                                    <TableCell>
                                         <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={`https://i.pravatar.cc/40?u=${customer.id}`} />
                                                <AvatarFallback>{customer.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <div className="font-medium">{customer.name}</div>
                                                <div className="text-sm text-muted-foreground">{customer.email}</div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{format(new Date(customer.createdAt), "MMMM d, yyyy")}</TableCell>
                                </TableRow>
                            ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-10 text-muted-foreground">
                            <Users className="mx-auto h-12 w-12" />
                            <p className="mt-4">No customers have signed up yet.</p>
                        </div>
                    )}
                </CardContent>
             </Card>
        </div>
    </div>
  );
}
