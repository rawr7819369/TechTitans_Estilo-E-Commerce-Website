
'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { use, useEffect, useState } from "react";
import { getCurrentUser } from "@/lib/auth";
import type { User } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

function AccountPageContent() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            const currentUser = await getCurrentUser();
            setUser(currentUser);
            setLoading(false);
        }
        fetchUser();
    }, []);

    if (loading) {
        return (
             <div className="container mx-auto max-w-2xl px-4 py-12">
                <Skeleton className="h-8 w-1/3 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-8" />
                <div className="space-y-8">
                   <Card>
                       <CardHeader>
                            <Skeleton className="h-6 w-1/4" />
                       </CardHeader>
                       <CardContent className="space-y-6">
                           <div className="space-y-2">
                               <Skeleton className="h-4 w-24" />
                               <Skeleton className="h-10 w-full" />
                           </div>
                           <div className="space-y-2">
                               <Skeleton className="h-4 w-24" />
                               <Skeleton className="h-10 w-full" />
                           </div>
                           <Skeleton className="h-10 w-32" />
                       </CardContent>
                   </Card>
                    <Separator />
                     <Card>
                       <CardHeader>
                            <Skeleton className="h-6 w-1/3" />
                       </CardHeader>
                       <CardContent className="space-y-6">
                           <div className="space-y-2">
                               <Skeleton className="h-4 w-24" />
                               <Skeleton className="h-10 w-full" />
                           </div>
                           <div className="space-y-2">
                               <Skeleton className="h-4 w-24" />
                               <Skeleton className="h-10 w-full" />
                           </div>
                           <div className="space-y-2">
                               <Skeleton className="h-4 w-24" />
                               <Skeleton className="h-10 w-full" />
                           </div>
                           <Skeleton className="h-10 w-40" />
                       </CardContent>
                   </Card>
                </div>
            </div>
        )
    }

    if (!user) {
        return (
             <div className="container mx-auto max-w-lg px-4 py-20 text-center">
                <h1 className="text-2xl font-bold">Please log in</h1>
                <p className="text-muted-foreground mt-2">You need to be logged in to view your account details.</p>
                <Button asChild className="mt-6">
                <Link href="/login">Login</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="container mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-headline font-bold text-foreground">My Account</h1>
        <p className="mt-2 text-muted-foreground">Manage your profile and account settings.</p>
        <Separator className="my-8" />
        <div className="space-y-8">
            <Card>
            <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                 <CardDescription>This is how your name and email will appear.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" defaultValue={user.name} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" defaultValue={user.email} disabled />
                    </div>
                    <Button type="submit">Update Profile</Button>
                </form>
            </CardContent>
            </Card>

            <Card>
            <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>For your security, we recommend choosing a strong password.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="mt-4 space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input id="current-password" type="password" />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input id="new-password" type="password" />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm New Password</Label>
                    <Input id="confirm-password" type="password" />
                    </div>
                    <Button type="submit">Change Password</Button>
                </form>
            </CardContent>
            </Card>
        </div>
        </div>
    );
}


export default function AccountPage() {
    return <AccountPageContent />
}
