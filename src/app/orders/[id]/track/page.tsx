
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Circle, Package, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const trackingEvents = [
  { status: "Order Confirmed", date: "June 28, 2024", time: "10:30 AM", completed: true },
  { status: "Processing", date: "June 28, 2024", time: "11:00 AM", completed: true },
  { status: "Shipped", date: "June 28, 2024", time: "04:15 PM", completed: true },
  { status: "In Transit", date: "June 29, 2024", time: "08:00 AM", completed: true, details: "Departed from Manila sorting center" },
  { status: "Out for Delivery", date: "June 30, 2024", time: "09:00 AM", completed: false },
  { status: "Delivered", date: "June 30, 2024", time: "Est. 02:00 PM", completed: false },
];

export default function TrackOrderPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-headline font-bold text-foreground">Track Your Order</h1>
        <p className="mt-2 text-muted-foreground">Order ID: #{params.id.substring(0,7)}</p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-6 w-6 text-primary" />
            <span>Shipment Status</span>
          </CardTitle>
          <CardDescription>Estimated Delivery: June 30, 2024</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="relative pl-6">
                {/* Timeline line */}
                <div className="absolute left-[35px] top-2 bottom-2 w-0.5 bg-border -translate-x-1/2"></div>
                
                {trackingEvents.map((event, index) => (
                    <div key={index} className="flex gap-6 relative">
                         <div className={cn(
                            "absolute left-[35px] top-2 bottom-2 w-0.5 -translate-x-1/2",
                             event.completed ? 'bg-primary' : 'bg-border'
                         )}></div>

                        <div className="h-full flex flex-col items-center">
                           <div className={cn(
                               "z-10 h-8 w-8 rounded-full flex items-center justify-center",
                               event.completed ? "bg-primary text-primary-foreground" : "bg-muted border-2"
                           )}>
                                {event.completed ? <CheckCircle className="h-5 w-5" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
                           </div>
                        </div>

                        <div className="pb-10 flex-1">
                            <p className="font-semibold">{event.status}</p>
                            <p className="text-sm text-muted-foreground">{event.date} at {event.time}</p>
                             {event.details && <p className="text-sm mt-1">{event.details}</p>}
                        </div>
                    </div>
                ))}
            </div>
            <Separator />
            <div className="mt-6 text-center">
                <p className="text-muted-foreground">Having issues with your delivery?</p>
                <Button variant="link" asChild><Link href="/contact">Contact Support</Link></Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
