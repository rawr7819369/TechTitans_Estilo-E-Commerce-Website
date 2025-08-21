
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { StarRating } from '@/components/star-rating';
import { Heart, Minus, Plus, ShoppingCart, Truck } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { useWishlist } from '@/hooks/use-wishlist';
import { useToast } from '@/hooks/use-toast';
import type { Product, CartItem, User } from '@/lib/types';
import { cn } from '@/lib/utils';
import { getCurrentUser } from '@/lib/auth';

interface ProductDetailsProps {
  product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const [user, setUser] = useState<User | null>(null);
  const { addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { toast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState<string | null>(product.colors[0] || null);
  const [selectedSize, setSelectedSize] = useState<string | null>(product.sizes[0] || null);
  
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
    if (!selectedColor) {
      toast({ title: 'Please select a color.', variant: 'destructive' });
      return;
    }
    if (!selectedSize) {
      toast({ title: 'Please select a size.', variant: 'destructive' });
      return;
    }

    const item: CartItem = {
      productId: product.id,
      title: product.title,
      price: product.price,
      quantity,
      color: selectedColor,
      size: selectedSize,
      image: product.images[0],
    };

    addToCart(item);
    toast({
      title: 'Added to cart!',
      description: `${product.title} (${selectedSize}, ${selectedColor}) has been added to your cart.`,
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
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-16">
      <div>
        <Carousel>
          <CarouselContent>
            {product.images.map((img, index) => (
              <CarouselItem key={index}>
                <div className="aspect-[4/5] relative w-full overflow-hidden rounded-lg shadow-lg">
                  <Image
                    src={img}
                    alt={`${product.title} - Image ${index + 1}`}
                    fill
                    className="object-cover"
                    data-ai-hint="fashion clothing"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-2" />
          <CarouselNext className="absolute right-2" />
        </Carousel>
      </div>

      <div>
        <h1 className="text-3xl font-headline font-bold text-foreground sm:text-4xl">
          {product.title}
        </h1>

        <div className="mt-4 flex items-center gap-4">
          <p className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</p>
          <div className="flex items-center">
            <StarRating value={product.rating} isEditable={false} size={20} />
            <Link href="#reviews" className="ml-2 text-sm text-muted-foreground hover:text-primary">
              ({product.reviewCount} reviews)
            </Link>
          </div>
        </div>

        <p className="mt-4 text-muted-foreground">{product.description}</p>

        <div className="mt-6">
          <p className="font-semibold text-foreground">Color</p>
          <RadioGroup 
            onValueChange={setSelectedColor}
            defaultValue={selectedColor ?? undefined}
            className="mt-2 flex gap-2"
          >
            {product.colors.map((color) => (
              <Label key={color} htmlFor={`color-${color}`} className="relative cursor-pointer">
                <RadioGroupItem value={color} id={`color-${color}`} className="sr-only" />
                <div
                  className="h-8 w-8 rounded-full border-2 border-transparent has-[:checked]:border-primary"
                  style={{ backgroundColor: color.toLowerCase() === 'cream' ? '#F5F2E8' : color.toLowerCase() }}
                ></div>
              </Label>
            ))}
          </RadioGroup>
        </div>

        <div className="mt-6">
          <p className="font-semibold text-foreground">Size</p>
          <RadioGroup
            onValueChange={setSelectedSize}
            defaultValue={selectedSize ?? undefined}
            className="mt-2 flex gap-2"
          >
            {product.sizes.map((size) => (
              <Label key={size} htmlFor={`size-${size}`} className="cursor-pointer rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground">
                <RadioGroupItem value={size} id={`size-${size}`} className="sr-only" />
                {size}
              </Label>
            ))}
          </RadioGroup>
        </div>

        <div className="mt-8 flex items-center gap-4">
          <div className="flex items-center rounded-md border">
            <Button variant="ghost" size="icon" onClick={() => setQuantity(q => Math.max(1, q-1))}><Minus className="h-4 w-4" /></Button>
            <span className="w-12 text-center">{quantity}</span>
            <Button variant="ghost" size="icon" onClick={() => setQuantity(q => q+1)}><Plus className="h-4 w-4" /></Button>
          </div>
          <Button size="lg" className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90" onClick={handleAddToCart}>
            <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
          </Button>
          <Button size="lg" variant="outline" className="px-4" onClick={handleWishlistToggle}>
            <Heart className={cn("h-5 w-5", isInWishlist && "fill-red-500 text-red-500")} />
          </Button>
        </div>
        
        <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
          <Truck className="h-5 w-5 text-primary" />
          <span>Free shipping on orders over $50</span>
        </div>

        <Separator className="my-8" />
        
        <Accordion type="single" collapsible defaultValue="item-1">
          <AccordionItem value="item-1">
            <AccordionTrigger className="font-headline">Product Details</AccordionTrigger>
            <AccordionContent className="prose prose-sm text-muted-foreground">
              {product.specs}
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="item-2">
            <AccordionTrigger className="font-headline">Shipping & Returns</AccordionTrigger>
            <AccordionContent className="prose prose-sm text-muted-foreground">
              We offer free standard shipping on all orders over $50. Returns are accepted within 30 days of purchase. Please see our full policy for details.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
