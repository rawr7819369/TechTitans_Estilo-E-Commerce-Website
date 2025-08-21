
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createProductAction, updateProductAction } from '@/app/actions';
import type { Product } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

const productSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  price: z.coerce.number().min(0.01, "Price must be a positive number."),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative."),
  category: z.enum(['Men', 'Women', 'Kids']),
  specs: z.string().min(5, "Specifications must be at least 5 characters."),
  status: z.enum(['Active', 'Archived']),
});

export function ProductForm({ product }: { product?: Product }) {
  const isEditMode = !!product;
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: product?.title || '',
      description: product?.description || '',
      price: product?.price || 0,
      stock: product?.stock || 0,
      category: product?.category || 'Men',
      specs: product?.specs || '',
      status: product?.status || 'Active',
    },
  });

  const onSubmit = async (values: z.infer<typeof productSchema>) => {
    setLoading(true);
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    const action = isEditMode
        ? updateProductAction.bind(null, product.id)
        : createProductAction;
    
    const result = await action(formData);

    if (result.success) {
        toast({
            title: isEditMode ? "Product Updated" : "Product Created",
            description: result.message,
        });
        router.push('/admin/products');
        router.refresh();
    } else {
        toast({
            title: "Error",
            description: result.message,
            variant: "destructive",
        });
    }
    setLoading(false);
  }
  
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
            <Label htmlFor="title">Product Title</Label>
            <Input id="title" {...form.register('title')} />
            {form.formState.errors.title && <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>}
        </div>
        <div className="space-y-2">
            <Label htmlFor="price">Price</Label>
            <Input id="price" type="number" step="0.01" {...form.register('price')} />
            {form.formState.errors.price && <p className="text-sm text-destructive">{form.formState.errors.price.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" rows={5} {...form.register('description')} />
        {form.formState.errors.description && <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>}
      </div>

       <div className="space-y-2">
        <Label htmlFor="specs">Specifications</Label>
        <Textarea id="specs" rows={3} {...form.register('specs')} />
        {form.formState.errors.specs && <p className="text-sm text-destructive">{form.formState.errors.specs.message}</p>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
           <Select name="category" defaultValue={form.getValues('category')} onValueChange={(value) => form.setValue('category', value as 'Men' | 'Women' | 'Kids')}>
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Men">Men</SelectItem>
                <SelectItem value="Women">Women</SelectItem>
                <SelectItem value="Kids">Kids</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.category && <p className="text-sm text-destructive">{form.formState.errors.category.message}</p>}
        </div>
         <div className="space-y-2">
          <Label htmlFor="stock">Stock</Label>
          <Input id="stock" type="number" {...form.register('stock')} />
          {form.formState.errors.stock && <p className="text-sm text-destructive">{form.formState.errors.stock.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={form.getValues('status')} onValueChange={(value) => form.setValue('status', value as 'Active' | 'Archived')}>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Archived">Archived</SelectItem>
            </SelectContent>
          </Select>
           {form.formState.errors.status && <p className="text-sm text-destructive">{form.formState.errors.status.message}</p>}
        </div>
      </div>
      
      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" disabled={loading}>
            {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Product' : 'Create Product')}
        </Button>
      </div>
    </form>
  );
}
