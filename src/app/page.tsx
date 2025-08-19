import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { ProductCard } from '@/components/product-card';
import { products } from '@/lib/data';
import { ArrowRight } from 'lucide-react';

const heroSlides = [
  {
    image: 'https://placehold.co/1600x800',
    hint: 'fashion model',
    title: 'Summer Collection is Here',
    subtitle: "Discover the latest trends in Filipino fashion. Fresh designs, vibrant colors.",
    buttonText: 'Shop Now',
    href: '/products',
  },
  {
    image: 'https://placehold.co/1600x800',
    hint: 'clothing rack',
    title: 'Sale: Up to 30% Off',
    subtitle: 'Limited time offer on selected items. Dont miss out on great deals.',
    buttonText: 'View Sale',
    href: '/products?sale=true',
  },
  {
    image: 'https://placehold.co/1600x800',
    hint: 'tailor sewing',
    title: 'Handcrafted with Passion',
    subtitle: 'Each piece tells a story of heritage and modern craftsmanship.',
    buttonText: 'Learn More',
    href: '/about',
  },
];

const categories = [
  {
    name: "Women's",
    image: 'https://placehold.co/600x800',
    hint: 'woman fashion',
    href: '/products?category=Women',
  },
  {
    name: "Men's",
    image: 'https://placehold.co/600x800',
    hint: 'man fashion',
    href: '/products?category=Men',
  },
  {
    name: 'Kids',
    image: 'https://placehold.co/600x800',
    hint: 'child fashion',
    href: '/products?category=Kids',
  },
];

export default function Home() {
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="flex flex-col">
      <section className="relative w-full">
        <Carousel
          opts={{ loop: true }}
          className="w-full"
        >
          <CarouselContent>
            {heroSlides.map((slide, index) => (
              <CarouselItem key={index}>
                <div className="relative h-[60vh] md:h-[80vh] w-full">
                  <Image
                    src={slide.image}
                    alt={slide.title}
                    data-ai-hint={slide.hint}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
                    <h1 className="font-headline text-4xl md:text-6xl lg:text-7xl font-bold">
                      {slide.title}
                    </h1>
                    <p className="mt-4 max-w-xl text-lg md:text-xl">
                      {slide.subtitle}
                    </p>
                    <Button asChild size="lg" className="mt-8 bg-primary text-primary-foreground hover:bg-primary/90 rounded-full">
                      <Link href={slide.href}>{slide.buttonText}</Link>
                    </Button>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <div className="hidden md:block">
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/20 hover:bg-black/50 border-none" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/20 hover:bg-black/50 border-none" />
          </div>
        </Carousel>
      </section>

      <section className="py-16 lg:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
              Start Shopping
            </h2>
            <p className="mt-2 text-lg text-muted-foreground">
              Explore our curated collections for everyone.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {categories.map((category) => (
              <Link href={category.href} key={category.name} className="group relative block overflow-hidden rounded-lg shadow-lg">
                <Image
                  src={category.image}
                  alt={category.name}
                  data-ai-hint={category.hint}
                  width={600}
                  height={800}
                  className="h-full w-full object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6">
                  <h3 className="font-headline text-2xl font-bold text-white">
                    {category.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      
      <section className="py-16 lg:py-24 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
             <h2 className="font-headline text-3xl md:text-4xl font-bold text-foreground">
              Featured Products
            </h2>
            <Button asChild variant="link" className="text-primary hover:text-primary/80">
              <Link href="/products">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
