'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingCart } from 'lucide-react';
import type { Product, CartItem } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { StarRating } from './star-rating';
import { cn } from '@/lib/utils';
import { useCart } from '@/hooks/use-cart';
import { useToast } from '@/hooks/use-toast';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = () => {
    // For product card, we add a default size and color
    const item: CartItem = {
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity: 1,
      color: product.colors[0],
      size: product.sizes[0],
      image: product.images[0]
    };

    addToCart(item);
    toast({
      title: "Added to cart!",
      description: `${product.title} has been added to your cart.`,
    });
  };


  return (
    <Card className={cn("overflow-hidden rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300 group", className)}>
      <CardContent className="p-0">
        <div className="relative">
          <Link href={`/products/${product.slug}`} className="block">
            <Image
              src={product.images[0]}
              alt={product.title}
              data-ai-hint="fashion clothing"
              width={500}
              height={650}
              className="w-full h-auto object-cover aspect-[4/5] transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
          <Button variant="ghost" size="icon" className="absolute top-2 right-2 bg-background/50 backdrop-blur-sm rounded-full hover:bg-background/80">
            <Heart className="h-5 w-5 text-foreground/70" />
          </Button>
        </div>
        <div className="p-4">
          <h3 className="text-lg font-semibold text-foreground truncate">
            <Link href={`/products/${product.slug}`} className="hover:text-primary transition-colors">
              {product.title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground mt-1">{product.category}</p>
          <div className="flex items-center mt-2">
            <StarRating value={product.rating} isEditable={false} size={16} />
            <span className="text-xs text-muted-foreground ml-2">({product.reviewCount})</span>
          </div>
          <div className="flex items-center justify-between mt-4">
            <p className="text-xl font-bold text-foreground">${product.price.toFixed(2)}</p>
            <Button size="icon" variant="outline" className="rounded-full" onClick={handleAddToCart}>
              <ShoppingCart className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}