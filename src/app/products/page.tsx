

'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from "@/components/product-card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { XIcon, PackageSearch } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation';
import { getProducts } from '@/lib/products';
import { Skeleton } from '@/components/ui/skeleton';

function ProductCardSkeleton() {
    return (
        <div className="space-y-2">
            <Skeleton className="h-[400px] w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-6 w-1/4" />
        </div>
    )
}

function ProductsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Get initial filter values from URL
  const initialCategory = searchParams.get('category');
  const initialSearch = searchParams.get('q');
  
  const [searchTerm, setSearchTerm] = useState(initialSearch || '');
  const [priceRange, setPriceRange] = useState([250]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(initialCategory ? [initialCategory] : []);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    async function fetchProducts() {
        setLoading(true);
        const fetchedProducts = await getProducts({ onlyActive: true });
        setProducts(fetchedProducts);
        setLoading(false);
    }
    fetchProducts();
  }, [])

  const uniqueCategories = useMemo(() => [...new Set(products.map(p => p.category))], [products]);
  const uniqueSizes = useMemo(() => [...new Set(products.flatMap(p => p.sizes))], [products]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by category
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(p => selectedCategories.includes(p.category));
    }

    // Filter by price
    filtered = filtered.filter(p => p.price <= priceRange[0]);
    
    // Filter by size
    if (selectedSizes.length > 0) {
      filtered = filtered.filter(p => p.sizes.some(s => selectedSizes.includes(s)));
    }

    // Sort
    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'popularity':
        filtered.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    return filtered;
  }, [products, searchTerm, selectedCategories, priceRange, selectedSizes, sortBy]);


  const resetFilters = () => {
    setSearchTerm('');
    setPriceRange([250]);
    setSelectedCategories([]);
    setSelectedSizes([]);
    setSortBy('newest');
    router.push(pathname);
  };
  
  const handleCategoryChange = (category: string) => {
      const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter(c => c !== category)
      : [...selectedCategories, category];
      setSelectedCategories(newCategories);
  };

  const handleSizeChange = (size: string) => {
    const newSizes = selectedSizes.includes(size)
      ? selectedSizes.filter(s => s !== size)
      : [...selectedSizes, size];
    setSelectedSizes(newSizes);
  }

  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-headline text-foreground tracking-tight sm:text-5xl lg:text-6xl">
            All Products
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our collection of modern, minimal, and lifestyle-ready Filipino clothing.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="sticky top-20 space-y-8">
              <h2 className="text-2xl font-headline font-semibold">Filters</h2>
              
              <div className="space-y-4">
                <Label htmlFor="search">Search</Label>
                <Input 
                  id="search" 
                  placeholder="Jacket, dress, etc." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="space-y-4">
                <Label>Category</Label>
                <div className="space-y-2">
                  {uniqueCategories.map(category => (
                    <div key={category} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`cat-${category}`} 
                        checked={selectedCategories.includes(category)}
                        onCheckedChange={() => handleCategoryChange(category)}
                      />
                      <Label htmlFor={`cat-${category}`} className="font-normal">{category}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label htmlFor="price-range">Price Range</Label>
                  <span className="text-sm font-medium text-primary">${priceRange[0]}</span>
                </div>
                <Slider 
                  id="price-range"
                  min={0}
                  max={250}
                  step={10}
                  value={priceRange}
                  onValueChange={setPriceRange}
                />
              </div>

               <div className="space-y-4">
                <Label>Size</Label>
                <div className="flex flex-wrap gap-2">
                  {uniqueSizes.map(size => (
                     <div key={size} className="flex items-center">
                      <Checkbox 
                        id={`size-${size}`} 
                        className="peer hidden"
                        checked={selectedSizes.includes(size)}
                        onCheckedChange={() => handleSizeChange(size)}
                      />
                      <Label htmlFor={`size-${size}`} className="cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-accent hover:text-accent-foreground peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground">
                        {size}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={resetFilters} variant="outline" className="w-full">
                <XIcon className="mr-2 h-4 w-4" />
                Reset Filters
              </Button>
            </div>
          </aside>

          <main className="lg:col-span-3">
            <div className="flex items-center justify-between mb-8">
              <div className="text-sm text-muted-foreground">
                {loading ? <Skeleton className="h-4 w-24" /> : `${filteredAndSortedProducts.length} products`}
              </div>
              <Select onValueChange={setSortBy} value={sortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="popularity">Popularity</SelectItem>
                  <SelectItem value="price-asc">Price: Low to High</SelectItem>
                  <SelectItem value="price-desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Separator className="mb-8" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12">
                {loading ? (
                    Array.from({length: 6}).map((_, i) => <ProductCardSkeleton key={i} />)
                ) : filteredAndSortedProducts.length > 0 ? (
                    filteredAndSortedProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))
                ) : (
                    <div className="text-center py-16 border-2 border-dashed rounded-lg col-span-full">
                        <PackageSearch className="mx-auto h-16 w-16 text-muted-foreground" />
                        <h2 className="mt-6 text-xl font-semibold">No Products Found</h2>
                        <p className="mt-2 text-muted-foreground">Try adjusting your filters or seeding the database.</p>
                        <Button onClick={resetFilters} variant="outline" className="mt-6">
                            <XIcon className="mr-2 h-4 w-4" />
                            Reset All Filters
                        </Button>
                    </div>
                )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ProductsContent />
        </Suspense>
    )
}
