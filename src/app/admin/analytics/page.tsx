
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { DollarSign, Package, ShoppingCart, Users } from "lucide-react";
import { db } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Order } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

interface MonthlySales {
  name: string;
  total: number;
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalSales: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [monthlySales, setMonthlySales] = useState<MonthlySales[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch all data in parallel
        const [ordersSnapshot, productsSnapshot, usersSnapshot] = await Promise.all([
          getDocs(collection(db, "orders")),
          getDocs(collection(db, "products")),
          getDocs(collection(db, "users")),
        ]);

        // Process orders for revenue and sales count
        const orders = ordersSnapshot.docs.map(doc => doc.data() as Order);
        const totalRevenue = orders.reduce((acc, order) => acc + order.total, 0);
        const totalSales = orders.length;

        // Process monthly sales
        const salesByMonth: { [key: string]: number } = {};
        orders.forEach(order => {
            const month = new Date(order.createdAt).toLocaleString('default', { month: 'short' });
            salesByMonth[month] = (salesByMonth[month] || 0) + order.total;
        });

        // Format for chart, ensuring we have the last 6 months
        const last6Months: MonthlySales[] = [];
        const today = new Date();
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthName = d.toLocaleString('default', { month: 'short' });
            last6Months.push({
                name: monthName,
                total: salesByMonth[monthName] || 0,
            });
        }
        setMonthlySales(last6Months);

        // Set other stats
        const totalProducts = productsSnapshot.size;
        const totalCustomers = usersSnapshot.size;

        setStats({ totalRevenue, totalSales, totalProducts, totalCustomers });
      } catch (error) {
        console.error("Error fetching admin analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  
  const StatCard = ({ title, value, icon: Icon, isLoading, format = "number" }: { title: string, value: number, icon: React.ElementType, isLoading: boolean, format?: "number" | "currency" }) => {
      const formattedValue = format === 'currency' ? `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : value.toLocaleString();
      return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-8 w-3/4" />
                ) : (
                    <div className="text-2xl font-bold">{formattedValue}</div>
                )}
            </CardContent>
        </Card>
      )
  };


  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground">Here's an overview of your store's performance.</p>
       </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Revenue" value={stats.totalRevenue} icon={DollarSign} isLoading={loading} format="currency" />
        <StatCard title="Total Sales" value={stats.totalSales} icon={ShoppingCart} isLoading={loading} />
        <StatCard title="Total Products" value={stats.totalProducts} icon={Package} isLoading={loading} />
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} isLoading={loading} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales Overview</CardTitle>
          <CardDescription>Total sales over the last 6 months.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
             <Skeleton className="h-[350px] w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis tickFormatter={(value) => `$${value}`} />
                    <Tooltip
                        contentStyle={{
                        backgroundColor: "hsl(var(--background))",
                        border: "1px solid hsl(var(--border))",
                        }}
                        formatter={(value) => [`$${(value as number).toFixed(2)}`, "Sales"]}
                    />
                    <Legend />
                    <Bar dataKey="total" fill="hsl(var(--primary))" name="Monthly Sales" />
                </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
