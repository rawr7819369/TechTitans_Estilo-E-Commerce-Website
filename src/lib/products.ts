
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter } from 'firebase/firestore';
import type { Product, Review } from './types';
// Remove static products as we are moving to Firestore
// import { products as staticProducts } from './data';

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
    const querySnapshot = await getDocs(query(collection(db, "products"), orderBy('createdAt', 'desc')));
    return querySnapshot.docs.map(toProduct);
}


export async function getProducts(options?: { limit?: number, category?: string, onlyActive?: boolean }): Promise<Product[]> {
    let productQuery = query(collection(db, "products"));

    const queryConstraints = [];
    if (options?.category) {
        queryConstraints.push(where('category', '==', options.category));
    }
    
    // By default, only fetch active products for the customer-facing site
    if (options?.onlyActive !== false) {
       queryConstraints.push(where('status', '==', 'Active'));
    }

    if (options?.limit) {
        queryConstraints.push(limit(options.limit));
    }
    
    // We can't order by createdAt if we have an inequality filter like `status != 'Archived'`
    // So for now, we remove the ordering when filtering by status on the main products page.
    // Or, we can just filter for 'Active' status.
    
    productQuery = query(collection(db, "products"), ...queryConstraints);


    const querySnapshot = await getDocs(productQuery);
    
    let products = querySnapshot.docs.map(toProduct);

    // If no status filter was applied at the query level, filter here.
    // This ensures old products without a `status` field are included.
    if (options?.onlyActive) {
        products = products.filter(p => p.status !== 'Archived');
    }
    
    return products;
}

export async function getProduct(slug: string): Promise<Product | null> {
    const q = query(collection(db, "products"), where("slug", "==", slug), limit(1));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null;
    }
    return toProduct(querySnapshot.docs[0]);
}

export async function getProductById(id: string): Promise<Product | null> {
    const docRef = doc(db, 'products', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return toProduct(docSnap);
    } else {
        return null;
    }
}


export async function getReviewsForProduct(productId: string): Promise<Review[]> {
    const q = query(collection(db, "reviews"), where("productId", "==", productId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
}

export async function getLowStockProducts(threshold: number): Promise<Product[]> {
    const q = query(
        collection(db, "products"), 
        where("stock", "<=", threshold),
        orderBy("stock", "asc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(toProduct);
}
