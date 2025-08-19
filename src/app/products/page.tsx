'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProductCard } from "@/components/product-card";
import { products as allProducts } from "@/lib/data";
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
import { XIcon } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const _updateUrlParams = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [priceRange, setPriceRange] = useState<[number]>([searchParams.get('price') ? parseInt(searchParams.get('price')!) : 250]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(searchParams.getAll('category'));
  const [selectedSizes, setSelectedSizes] = useState<string[]>(searchParams.getAll('size'));
  
  const products = useMemo(() => {
    let filteredProducts: Product[] = [...allProducts];
    const query = searchParams.get('q')?.toLowerCase();
    const sort = searchParams.get('sort') || 'newest';
    const categories = searchParams.getAll('category');
    const sizes = searchParams.getAll('size');
    const maxPrice = searchParams.get('price');

    if (query) {
      filteredProducts = filteredProducts.filter(p => p.title.toLowerCase().includes(query) || p.description.toLowerCase().includes(query));
    }

    if (maxPrice) {
      filteredProducts = filteredProducts.filter(p => p.price <= parseInt(maxPrice));
    }

    if (categories.length > 0) {
      filteredProducts = filteredProducts.filter(p => categories.includes(p.category));
    }
    
    if (sizes.length > 0) {
      filteredProducts = filteredProducts.filter(p => p.sizes.some(s => sizes.includes(s)));
    }

    switch (sort) {
      case 'price-asc':
        filteredProducts.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filteredProducts.sort((a, b) => b.price - a.price);
        break;
      case 'popularity':
        filteredProducts.sort((a, b) => b.popularity - a.popularity);
        break;
      case 'newest':
      default:
        filteredProducts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }
    
    return filteredProducts;
  }, [searchParams]);

  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
    setPriceRange([searchParams.get('price') ? parseInt(searchParams.get('price')!) : 250]);
    setSelectedCategories(searchParams.getAll('category'));
    setSelectedSizes(searchParams.getAll('size'));
  }, [searchParams]);


  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    _updateUrlParams('q', e.target.value);
  };
  
  const handleSortChange = (value: string) => {
    _updateUrlParams('sort', value);
  };

  const handlePriceChange = (value: number[]) => {
    setPriceRange([value[0]]);
  }

  const handlePriceCommit = (value: number[]) => {
    _updateUrlParams('price', value[0].toString());
  }

  const handleCategoryChange = (category: string) => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter(c => c !== category)
      : [...selectedCategories, category];
    setSelectedCategories(newCategories);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('category');
    newCategories.forEach(c => params.append('category', c));
    router.push(`${pathname}?${params.toString()}`);
  }
  
  const handleSizeChange = (size: string) => {
    const newSizes = selectedSizes.includes(size)
      ? selectedSizes.filter(s => s !== size)
      : [...selectedSizes, size];
    setSelectedSizes(newSizes);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('size');
    newSizes.forEach(s => params.append('size', s));
    router.push(`${pathname}?${params.toString()}`);
  }

  const resetFilters = () => {
    setSearchTerm('');
    setPriceRange([250]);
    setSelectedCategories([]);
    setSelectedSizes([]);
    router.push(pathname);
  };
  
  const allCategories = [...new Set(allProducts.map(p => p.category))];
  const allSizes = [...new Set(allProducts.flatMap(p => p.sizes))];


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
                  onChange={handleSearchChange}
                />
              </div>

              <div className="space-y-4">
                <Label>Category</Label>
                <div className="space-y-2">
                  {allCategories.map(category => (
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
                  onValueChange={handlePriceChange}
                  onValueCommit={handlePriceCommit}
                />
              </div>

               <div className="space-y-4">
                <Label>Size</Label>
                <div className="flex flex-wrap gap-2">
                  {allSizes.map(size => (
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
              <p className="text-sm text-muted-foreground">{products.length} products</p>
              <Select onValueChange={handleSortChange} defaultValue={searchParams.get('sort') || 'newest'}>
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

            {products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-12">
                {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <h3 className="text-xl font-semibold">No Products Found</h3>
                    <p className="text-muted-foreground mt-2">Try adjusting your filters.</p>
                </div>
            )}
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
