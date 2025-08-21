
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingCart } from 'lucide-react';
import type { Product, CartItem, User } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { StarRating } from './star-rating';
import { cn } from '@/lib/utils';
import { useCart } from '@/hooks/use-cart';
import { useWishlist } from '@/hooks/use-wishlist';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/auth';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [user, setUser] = useState<User | null>(null);
  const { addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { toast } = useToast();

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    };
    fetchUser();
  }, []);

  const isInWishlist = wishlist.some((item) => item.id === product.id);

  const handleAddToCart = () => {
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to add items to your cart.",
        variant: 'destructive',
      });
      return;
    }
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

  const handleWishlistToggle = () => {
    if (!user) {
      toast({
        title: "Please log in",
        description: "You need to be logged in to manage your wishlist.",
        variant: 'destructive',
      });
      return;
    }

    if (isInWishlist) {
      removeFromWishlist(product.id);
      toast({
        title: "Removed from wishlist",
        description: `${product.title} has been removed from your wishlist.`,
      });
    } else {
      addToWishlist(product);
      toast({
        title: "Added to wishlist!",
        description: `${product.title} has been added to your wishlist.`,
      });
    }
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
          <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-2 right-2 bg-background/50 backdrop-blur-sm rounded-full hover:bg-background/80"
            onClick={handleWishlistToggle}
          >
            <Heart className={cn("h-5 w-5 text-foreground/70", isInWishlist && "fill-red-500 text-red-500")} />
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
