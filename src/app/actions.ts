
'use server';

import { analyzeReviewSentiment, type AnalyzeReviewSentimentInput } from '@/ai/flows/review-sentiment-analysis';
import type { Review, User } from '@/lib/types';
import { signUp, getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/firebase';
import { doc, updateDoc, addDoc, collection, deleteDoc, writeBatch, getDocs } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';
import type { Product } from '@/lib/types';
import { products as staticProducts } from '@/lib/data';


export interface AuthState {
  message: string | null;
  success: boolean;
}

export async function signupAction(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!name || !email || !password) {
    return { message: 'All fields are required.', success: false };
  }
  
  const result = await signUp(name, email, password);

  if (result.success) {
    return { message: "Sign up successful! You can now log in.", success: true };
  }
  
  return { message: result.error || 'An unknown error occurred.', success: false };
}

export interface ReviewFormState {
  message: string | null;
  success: boolean;
  newReview?: Review;
  errorFields?: string[];
}

export async function submitReviewAction(
  productId: string,
  prevState: ReviewFormState,
  formData: FormData
): Promise<ReviewFormState> {
  const reviewText = formData.get('review') as string;
  const ratingStr = formData.get('rating') as string;
  const user = await getCurrentUser();

  if (!user) {
    return { message: 'You must be logged in to submit a review.', success: false };
  }

  if (!reviewText || reviewText.trim().length < 10) {
    return { message: 'Review must be at least 10 characters long.', success: false, errorFields: ['review'] };
  }
  
  if (!ratingStr || parseInt(ratingStr, 10) < 1) {
    return { message: 'Please provide a star rating.', success: false, errorFields: ['rating'] };
  }

  try {
    const input: AnalyzeReviewSentimentInput = { reviewText };
    const sentiment = await analyzeReviewSentiment(input);
    
    const newReviewData = {
        productId,
        userId: user.id,
        userName: user.name,
        userAvatar: `https://i.pravatar.cc/40?u=${user.id}`,
        rating: parseInt(ratingStr, 10),
        text: reviewText,
        createdAt: new Date().toISOString(),
        sentiment,
    };
    
    const docRef = await addDoc(collection(db, "reviews"), newReviewData);
    
    revalidatePath(`/products/${productId}`);

    return {
        message: 'Review submitted successfully! Thank you.',
        success: true,
        newReview: { id: docRef.id, ...newReviewData },
    };

  } catch (error) {
    console.error('Error analyzing review:', error);
    return { message: 'An unexpected error occurred. Please try again.', success: false };
  }
}

// Admin actions
export async function updateOrderStatusAction(orderId: string, status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled') {
    try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { status });
        revalidatePath('/admin/orders');
        revalidatePath(`/orders/${orderId}`);
        return { success: true, message: `Order ${orderId} status updated to ${status}.` };
    } catch (error) {
        console.error("Error updating order status:", error);
        return { success: false, message: "Failed to update order status." };
    }
}

export async function createProductAction(formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const price = formData.get('price') as string;
    const stock = formData.get('stock') as string;
    const category = formData.get('category') as 'Men' | 'Women' | 'Kids';
    const specs = formData.get('specs') as string;
    const status = formData.get('status') as 'Active' | 'Archived';
    
    try {
        const newProductData = {
            title,
            slug: title.toLowerCase().replace(/\s+/g, '-'),
            description,
            price: parseFloat(price),
            category,
            stock: parseInt(stock, 10),
            specs,
            status,
            images: ['/products/placeholder.png'], // Placeholder
            sizes: ['S', 'M', 'L', 'XL', 'XXL'], // Placeholder
            colors: ['Black', 'White'], // Placeholder
            createdAt: new Date().toISOString(),
            rating: 0,
            reviewCount: 0,
            popularity: 0,
        };

        await addDoc(collection(db, 'products'), newProductData);
        revalidatePath('/admin/products');
        revalidatePath('/products');
        return { success: true, message: 'Product created successfully.' };
    } catch (error) {
        console.error("Error creating product:", error);
        return { success: false, message: 'Failed to create product.' };
    }
}

export async function updateProductAction(productId: string, formData: FormData) {
    const title = formData.get('title') as string;

    try {
        const updatedProduct = {
            title,
            slug: title.toLowerCase().replace(/\s+/g, '-'),
            description: formData.get('description') as string,
            price: parseFloat(formData.get('price') as string),
            category: formData.get('category') as 'Men' | 'Women' | 'Kids',
            stock: parseInt(formData.get('stock') as string, 10),
            specs: formData.get('specs') as string,
            status: formData.get('status') as 'Active' | 'Archived',
        };

        const productRef = doc(db, 'products', productId);
        await updateDoc(productRef, updatedProduct);
        revalidatePath('/admin/products');
        revalidatePath(`/products/${updatedProduct.slug}`);
        return { success: true, message: 'Product updated successfully.' };

    } catch (error) {
        console.error("Error updating product:", error);
        return { success: false, message: 'Failed to update product.' };
    }
}

export async function deleteProductAction(productId: string) {
    try {
        await deleteDoc(doc(db, "products", productId));
        revalidatePath('/admin/products');
        revalidatePath('/products');
        return { success: true, message: 'Product deleted successfully.' };
    } catch (error) {
        console.error("Error deleting product:", error);
        return { success: false, message: 'Failed to delete product.' };
    }
}

export async function seedDatabaseAction() {
  try {
    const productsCollection = collection(db, 'products');
    const existingProductsSnap = await getDocs(productsCollection);
    if (!existingProductsSnap.empty) {
      return { success: false, message: 'Database has already been seeded.' };
    }

    const batch = writeBatch(db);
    staticProducts.forEach((product) => {
      const docRef = doc(productsCollection); // Let firestore generate ID
      batch.set(docRef, product);
    });

    await batch.commit();
    revalidatePath('/admin/products');
    revalidatePath('/products');
    return { success: true, message: 'Database seeded successfully with all products.' };
  } catch (error) {
    console.error("Error seeding database:", error);
    return { success: false, message: 'Failed to seed database.' };
  }
}
