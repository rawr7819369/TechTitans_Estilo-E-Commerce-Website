
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter } from 'firebase/firestore';
import type { Product, Review } from './types';
import { products as staticProducts } from './data';
import { getCurrentUser } from './auth';


// Helper function to convert Firestore doc to Product
function toProduct(doc: any): Product {
    const data = doc.data();
    const product: Product = {
        id: doc.id,
        title: data.title || '',
        slug: data.slug || '',
        category: data.category || 'Men',
        images: data.images && data.images.length > 0 ? data.images : ['/products/placeholder.png'],
        price: data.price || 0,
        sizes: data.sizes || ['N/A'],
        colors: data.colors || ['N/A'],
        stock: data.stock !== undefined ? data.stock : 0,
        description: data.description || '',
        specs: data.specs || '',
        createdAt: data.createdAt || new Date().toISOString(),
        status: data.status || 'Active',
        rating: data.rating !== undefined ? data.rating : 0,
        reviewCount: data.reviewCount !== undefined ? data.reviewCount : 0,
        popularity: data.popularity !== undefined ? data.popularity : 0,
    };
    return product;
}

export async function getAllProductsForAdmin(): Promise<Product[]> {
    const user = await getCurrentUser();
    if (!user) {
        return staticProducts;
    }
    try {
        const querySnapshot = await getDocs(query(collection(db, "products"), orderBy('createdAt', 'desc')));
        if (!querySnapshot.empty) {
            return querySnapshot.docs.map(toProduct);
        }
    } catch (e) {
        console.error("Firestore permission error in getAllProductsForAdmin, falling back to static data.", e);
    }
    return staticProducts;
}


export async function getProducts(options?: { limit?: number, category?: string, onlyActive?: boolean }): Promise<Product[]> {
    const user = await getCurrentUser();
    if (!user) {
         // If no user, immediately return static data to avoid permission errors
        let products = staticProducts;
        if (options?.category) {
            products = products.filter(p => p.category === options.category);
        }
        if (options?.onlyActive) {
            products = products.filter(p => p.status !== 'Archived');
        }
        if (options?.limit) {
            products = products.slice(0, options.limit);
        }
        return products;
    }

    try {
        let productQuery = query(collection(db, "products"));

        const queryConstraints = [];
        if (options?.category) {
            queryConstraints.push(where('category', '==', options.category));
        }
        
        if (options?.onlyActive !== false) {
        queryConstraints.push(where('status', '==', 'Active'));
        }

        if (options?.limit) {
            queryConstraints.push(limit(options.limit));
        }
        
        productQuery = query(collection(db, "products"), ...queryConstraints);

        const querySnapshot = await getDocs(productQuery);
        
        if (!querySnapshot.empty) {
            let products = querySnapshot.docs.map(toProduct);
            if (options?.onlyActive) {
                products = products.filter(p => p.status !== 'Archived');
            }
            return products;
        }
    } catch (e) {
        console.error("Firestore permission error in getProducts, falling back to static data.", e);
    }

    // Fallback logic if firestore is empty or inaccessible
    let products = staticProducts;
    if (options?.category) {
        products = products.filter(p => p.category === options.category);
    }
    if (options?.onlyActive) {
        products = products.filter(p => p.status !== 'Archived');
    }
    if (options?.limit) {
        products = products.slice(0, options.limit);
    }
    return products;
}

export async function getProduct(slug: string): Promise<Product | null> {
    const user = await getCurrentUser();
    if (user) {
        try {
            const q = query(collection(db, "products"), where("slug", "==", slug), limit(1));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                return toProduct(querySnapshot.docs[0]);
            }
        } catch (e) {
             console.error(`Firestore permission error getting product by slug ${slug}, falling back to static.`, e);
        }
    }
    // Fallback to static data
    const staticProduct = staticProducts.find(p => p.slug === slug);
    return staticProduct || null;
}

export async function getProductById(id: string): Promise<Product | null> {
    const user = await getCurrentUser();
    if (user) {
        try {
            const docRef = doc(db, 'products', id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return toProduct(docSnap);
            }
        } catch(e) {
            console.error(`Firestore permission error getting product by ID ${id}, falling back to static.`, e);
        }
    }
    
    // Fallback to static data
    const staticProduct = staticProducts.find(p => p.id === id);
    return staticProduct || null;
}


export async function getReviewsForProduct(productId: string): Promise<Review[]> {
    try {
        const q = query(collection(db, "reviews"), where("productId", "==", productId), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
    } catch (e) {
        console.error(`Firestore permission error getting reviews for product ${productId}.`, e);
        return [];
    }
}

export async function getLowStockProducts(threshold: number): Promise<Product[]> {
    try {
        const q = query(
            collection(db, "products"), 
            where("stock", "<=", threshold),
            orderBy("stock", "asc")
        );
        const querySnapshot = await getDocs(q);
        
        return querySnapshot.docs.map(toProduct);
    } catch (e) {
        console.error("Firestore permission error in getLowStockProducts.", e);
        return [];
    }
}
