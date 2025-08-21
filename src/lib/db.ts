
'use server';

import { db } from '@/lib/firebase';
import {
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import type { Product, Review, Order, CartItem, User } from './types';
import { products as staticProducts, reviews as staticReviews, orders as staticOrders } from './data';

// --- Product Functions ---

export async function getAllProducts(): Promise<Product[]> {
  // Fallback to static data
  return staticProducts;
}

export async function getProducts(options?: {
  limit?: number;
  category?: string;
  onlyActive?: boolean;
}): Promise<Product[]> {
  // Fallback logic using static data
  let products = staticProducts;
  if (options?.category) {
    products = products.filter((p) => p.category === options.category);
  }
  if (options?.onlyActive) {
    products = products.filter((p) => p.status !== 'Archived');
  }
  if (options?.limit) {
    products = products.slice(0, options.limit);
  }
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  // Fallback to static data
  return staticProducts.find((p) => p.slug === slug) || null;
}

export async function getProductById(id: string): Promise<Product | null> {
    // Fallback to static data
  return staticProducts.find((p) => p.id === id) || null;
}

export async function getLowStockProducts(threshold: number): Promise<Product[]> {
    // Fallback to static data
    return staticProducts.filter(p => p.stock <= threshold).sort((a,b) => a.stock - b.stock);
}


// --- Review Functions ---

export async function getReviewsForProduct(productId: string): Promise<Review[]> {
  // Fallback to static data
  return staticReviews.filter((r) => r.productId === productId);
}

export async function addReviewToDb(reviewData: Omit<Review, 'id'>) {
    return await addDoc(collection(db, "reviews"), reviewData);
}

// --- Order Functions ---

export async function createOrder(
  cart: CartItem[],
  cartTotal: number,
  shippingDetails: any,
  user: User
): Promise<string> {
  const orderData = {
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    createdAt: new Date().toISOString(),
    status: 'Processing' as const,
    items: cart,
    total: cartTotal,
    shippingAddress: {
      name: shippingDetails.name,
      address: shippingDetails.address,
      city: shippingDetails.city,
      state: shippingDetails.state,
      zip: shippingDetails.zip,
      country: shippingDetails.country,
    },
  };
  const orderRef = await addDoc(collection(db, 'orders'), orderData);
  return orderRef.id;
}

export async function getAllOrders(): Promise<Order[]> {
    // Fallback to static data
  return staticOrders;
}

export async function getOrdersForUser(userId: string): Promise<Order[]> {
    // Fallback to static data
  return staticOrders.filter((o) => o.userId === userId);
}

export async function getOrder(orderId: string): Promise<Order | null> {
    // Fallback to static data
  return staticOrders.find((o) => o.id === orderId) || null;
}

// --- User Functions ---

export async function getAllUsers(): Promise<User[]> {
    try {
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    } catch (e) {
        console.error('Firestore error in getAllUsers. Returning empty array.', e);
        return [];
    }
}

// --- Admin Write Actions ---

export async function updateOrderStatusInDb(orderId: string, status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled') {
    try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status });
        return { success: true, message: `Order ${orderId} status updated to ${status}.` };
    } catch (error) {
        console.error("Error updating order status:", error);
        return { success: false, message: "Failed to update order status." };
    }
}

export async function createProductInDb(productData: Omit<Product, 'id'>) {
    try {
        await addDoc(collection(db, 'products'), productData);
        return { success: true, message: 'Product created successfully.' };
    } catch (error) {
        console.error("Error creating product:", error);
        return { success: false, message: 'Failed to create product.' };
    }
}

export async function updateProductInDb(productId: string, productData: Partial<Product>) {
     try {
        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, productData);
        return { success: true, message: 'Product updated successfully.' };
    } catch (error) {
        console.error("Error updating product:", error);
        return { success: false, message: 'Failed to update product.' };
    }
}

export async function deleteProductFromDb(productId: string) {
     try {
        await deleteDoc(doc(db, "products", productId));
        return { success: true, message: 'Product deleted successfully.' };
    } catch (error) {
        console.error("Error deleting product:", error);
        return { success: false, message: 'Failed to delete product.' };
    }
}

export async function seedDatabaseInDb() {
  try {
    const productsCollection = collection(db, 'products');
    const existingProductsSnap = await getDocs(productsCollection);
    if (!existingProductsSnap.empty) {
      return { success: false, message: 'Database has already been seeded.' };
    }

    const batch = writeBatch(db);
    staticProducts.forEach((product) => {
      const docRef = doc(productsCollection, product.id); // Use static ID
      batch.set(docRef, product);
    });

    await batch.commit();
    return { success: true, message: 'Database seeded successfully with all products.' };
  } catch (error) {
    console.error("Error seeding database:", error);
    return { success: false, message: 'Failed to seed database.' };
  }
}
