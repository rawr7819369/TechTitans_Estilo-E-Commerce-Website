'use client';

import Link from "next/link";
import { useWishlist } from "@/hooks/use-wishlist";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { Heart } from "lucide-react";

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <div className="container mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-headline font-bold text-foreground mb-8">
        Your Wishlist
      </h1>
      {wishlist.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <Heart className="mx-auto h-16 w-16 text-muted-foreground" />
            <h2 className="mt-6 text-xl font-semibold">Your wishlist is empty</h2>
            <p className="mt-2 text-muted-foreground">Looks like you haven't added anything to your wishlist yet.</p>
            <Button asChild className="mt-6">
                <Link href="/products">Explore Products</Link>
            </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {wishlist.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
        </div>
      )}
    </div>
  );
}
