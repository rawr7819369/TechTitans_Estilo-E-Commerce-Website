
'use server';

import { analyzeReviewSentiment, type AnalyzeReviewSentimentInput } from '@/ai/flows/review-sentiment-analysis';
import type { Review, User } from '@/lib/types';
import { signUp, getCurrentUser } from '@/lib/auth';
import {
  updateOrderStatusInDb,
  createProductInDb,
  updateProductInDb,
  deleteProductFromDb,
  seedDatabaseInDb,
  addReviewToDb,
} from '@/lib/db';
import { revalidatePath } from 'next/cache';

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
    return { message: 'Sign up successful! You can now log in.', success: true };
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

    const docRef = await addReviewToDb(newReviewData);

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
export async function updateOrderStatusAction(
  orderId: string,
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled'
) {
  const result = await updateOrderStatusInDb(orderId, status);
  if (result.success) {
    revalidatePath('/admin/orders');
    revalidatePath(`/orders/${orderId}`);
  }
  return result;
}

export async function createProductAction(formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const price = formData.get('price') as string;
  const stock = formData.get('stock') as string;
  const category = formData.get('category') as 'Men' | 'Women' | 'Kids';
  const specs = formData.get('specs') as string;
  const status = formData.get('status') as 'Active' | 'Archived';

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

  const result = await createProductInDb(newProductData);
  if (result.success) {
    revalidatePath('/admin/products');
    revalidatePath('/products');
  }
  return result;
}

export async function updateProductAction(productId: string, formData: FormData) {
  const title = formData.get('title') as string;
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

  const result = await updateProductInDb(productId, updatedProduct);

  if (result.success) {
    revalidatePath('/admin/products');
    revalidatePath(`/products/${updatedProduct.slug}`);
  }
  return result;
}

export async function deleteProductAction(productId: string) {
  const result = await deleteProductFromDb(productId);
  if (result.success) {
    revalidatePath('/admin/products');
    revalidatePath('/products');
  }
  return result;
}

export async function seedDatabaseAction() {
  const result = await seedDatabaseInDb();
  if (result.success) {
    revalidatePath('/admin/products');
    revalidatePath('/products');
  }
  return result;
}
