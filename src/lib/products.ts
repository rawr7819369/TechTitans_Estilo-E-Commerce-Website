
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter } from 'firebase/firestore';
import type { Product, Review } from './types';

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

export async function getProducts(options: {
    limit?: number;
    query?: string;
    category?: string;
    categories?: string[];
    sizes?: string[];
    maxPrice?: number;
    sort?: string;
    onlyActive?: boolean;
}): Promise<Product[]> {
    let q = query(collection(db, "products"));

    // Build the query based on options
    let queryConstraints = [];
    if (options.category) {
        queryConstraints.push(where("category", "==", options.category));
    }
    if (options.categories && options.categories.length > 0) {
        queryConstraints.push(where("category", "in", options.categories));
    }
     if (options.maxPrice) {
        queryConstraints.push(where("price", "<=", options.maxPrice));
    }
    if (options.onlyActive) {
        queryConstraints.push(where("status", "==", "Active"));
    }

    if (options.sort) {
        switch(options.sort) {
            case 'price-asc':
                queryConstraints.push(orderBy('price', 'asc'));
                break;
            case 'price-desc':
                queryConstraints.push(orderBy('price', 'desc'));
                break;
            case 'popularity':
                queryConstraints.push(orderBy('popularity', 'desc'));
                break;
             case 'newest':
            default:
                 queryConstraints.push(orderBy('createdAt', 'desc'));
                break;
        }
    } else {
         queryConstraints.push(orderBy('createdAt', 'desc'));
    }

    if (options.limit) {
        queryConstraints.push(limit(options.limit));
    }
    
    q = query(collection(db, "products"), ...queryConstraints);

    const querySnapshot = await getDocs(q);
    let products = querySnapshot.docs.map(toProduct);

    // Manual filters for fields that can't be combined in a single Firestore query
    if (options.query) {
        products = products.filter(p => 
            p.title.toLowerCase().includes(options.query!.toLowerCase()) ||
            p.description.toLowerCase().includes(options.query!.toLowerCase())
        );
    }
    if (options.sizes && options.sizes.length > 0) {
      products = products.filter(p => p.sizes.some(s => options.sizes!.includes(s)));
    }


    return products;
}

export async function getAllProductsForAdmin(): Promise<Product[]> {
    const querySnapshot = await getDocs(query(collection(db, "products"), orderBy('createdAt', 'desc')));
    return querySnapshot.docs.map(toProduct);
}


export async function getProduct(slug: string): Promise<Product | null> {
    const q = query(collection(db, "products"), where("slug", "==", slug), limit(1));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
        // Fallback to check by ID for older data
        const docRef = doc(db, "products", slug);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return toProduct(docSnap);
        }
        return null;
    }
    
    return toProduct(querySnapshot.docs[0]);
}

export async function getProductById(id: string): Promise<Product | null> {
    const docRef = doc(db, "products", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return toProduct(docSnap);
    }
    return null;
}


export async function getReviewsForProduct(productId: string): Promise<Review[]> {
    const q = query(collection(db, "reviews"), where("productId", "==", productId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
}


export async function getUniqueFilterValues(): Promise<{ categories: string[], sizes: string[] }> {
    const querySnapshot = await getDocs(collection(db, "products"));
    const products = querySnapshot.docs.map(toProduct);
    
    const categories = [...new Set(products.map(p => p.category))];
    const sizes = [...new Set(products.flatMap(p => p.sizes))];

    return { categories, sizes };
}
