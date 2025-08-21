
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter } from 'firebase/firestore';
import type { Product, Review } from './types';
import { products as staticProducts } from './data';

// Helper function to convert Firestore doc to Product
function toProduct(doc: any): Product {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
         // Ensure all fields are present
        title: data.title || '',
        slug: data.slug || '',
        category: data.category || 'Men',
        images: data.images || ['/products/placeholder.png'],
        price: data.price || 0,
        sizes: data.sizes || ['N/A'],
        colors: data.colors || ['N/A'],
        stock: data.stock || 0,
        description: data.description || '',
        specs: data.specs || '',
        createdAt: data.createdAt || new Date().toISOString(),
        status: data.status || 'Active',
    } as Product;
}

export async function getProducts(options?: { limit?: number, category?: string }): Promise<Product[]> {
    // For now, we return the static product list.
    // This can be replaced with a Firestore query later.
    let products = staticProducts;

    if (options?.category) {
        products = products.filter(p => p.category === options.category);
    }

    if (options?.limit) {
        return products.slice(0, options.limit);
    }
    
    return products;
}

export async function getProduct(slug: string): Promise<Product | null> {
    // For now, we find from the static product list.
    const product = staticProducts.find(p => p.slug === slug);
    return product || null;
}

export async function getReviewsForProduct(productId: string): Promise<Review[]> {
    const q = query(collection(db, "reviews"), where("productId", "==", productId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
}
