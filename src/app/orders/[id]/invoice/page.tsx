
import { notFound } from 'next/navigation';
import { getOrder } from '@/lib/orders';
import { format } from 'date-fns';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';

export default async function InvoicePage({ params }: { params: { id: string } }) {
  const order = await getOrder(params.id);

  if (!order) {
    notFound();
  }

  return (
    <div className="bg-gray-100 min-h-screen p-4 sm:p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 sm:p-12 rounded-lg shadow-lg">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="font-headline text-4xl font-bold text-primary">ESTILO</h1>
            <p className="text-muted-foreground">Invoice</p>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-semibold">Order #{order.id.substring(0, 7)}</h2>
            <p className="text-muted-foreground">
              Date: {format(new Date(order.createdAt), 'MMMM d, yyyy')}
            </p>
          </div>
        </div>
        
        <Separator />

        {/* Addresses */}
        <div className="grid grid-cols-2 gap-8 my-8">
          <div>
            <h3 className="font-semibold mb-2">Billed To:</h3>
            <div className="text-muted-foreground">
              <p>{order.shippingAddress.name}</p>
              <p>{order.shippingAddress.address}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
              <p>{order.shippingAddress.country}</p>
            </div>
          </div>
          <div className="text-right">
            <h3 className="font-semibold mb-2">Shipped From:</h3>
            <div className="text-muted-foreground">
               <p>ESTILO Warehouse</p>
               <p>123 Fashion Ave</p>
               <p>Manila, Metro Manila 1000</p>
               <p>Philippines</p>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="border rounded-lg overflow-hidden">
            <Table>
            <TableHeader>
                <TableRow className="bg-muted/50">
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Product</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {order.items.map((item, index) => (
                    <TableRow key={`${item.productId}-${index}`}>
                        <TableCell>
                            <Image src={item.image} alt={item.title} width={60} height={75} className="rounded-md" />
                        </TableCell>
                        <TableCell>
                            <p className="font-medium">{item.title}</p>
                            <p className="text-sm text-muted-foreground">{item.size} / {item.color}</p>
                        </TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">${item.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-medium">${(item.price * item.quantity).toFixed(2)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
            </Table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mt-8">
            <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${order.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>$0.00</span>
                </div>
                 <div className="flex justify-between">
                    <span className="text-muted-foreground">Taxes</span>
                    <span>$0.00</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-lg">
                    <span>Grand Total</span>
                    <span className="text-primary">${order.total.toFixed(2)}</span>
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-muted-foreground text-sm">
            <p>Thank you for your business!</p>
            <p>If you have any questions, please contact us at hello@estilo.com.</p>
        </div>
      </div>
    </div>
  );
}
