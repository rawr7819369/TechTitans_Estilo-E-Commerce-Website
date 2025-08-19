'use server';

import { notFound } from 'next/navigation';
import { products, reviews as allReviews } from '@/lib/data';
import { Separator } from '@/components/ui/separator';
import { ProductReviews } from '@/components/product-reviews';
import { ProductDetails } from '@/components/product-details';
import type { Product, Review } from '@/lib/types';

// This is now a Server Component
async function getProductData(slug: string): Promise<{ product: Product, reviews: Review[] } | null> {
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return null;
  }
  const productReviews = allReviews.filter((r) => r.productId === product.id);
  return { product, reviews: productReviews };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const data = await getProductData(params.slug);

  if (!data) {
    notFound();
  }

  const { product, reviews } = data;

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12 lg:py-16">
      <ProductDetails product={product} />

      <Separator className="my-12 lg:my-16" />

      <div id="reviews">
        <ProductReviews productId={product.id} initialReviews={reviews} />
      </div>
    </div>
  );
}

// Generate static paths for all products
export async function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}
