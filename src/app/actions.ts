'use server';

import { analyzeReviewSentiment, type AnalyzeReviewSentimentInput } from '@/ai/flows/review-sentiment-analysis';
import type { Review } from '@/lib/types';
import { signIn, signUp } from '@/lib/auth';
import { redirect } from 'next/navigation';

export interface AuthState {
  message: string | null;
  success: boolean;
}

export async function loginAction(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { message: 'Email and password are required.', success: false };
  }

  const result = await signIn(email, password);

  if (result.success) {
    redirect('/');
  }

  return { message: result.error || 'Login failed.', success: false };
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
    redirect('/login');
  }

  return { message: result.error || 'Sign up failed.', success: false };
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

  if (!reviewText || reviewText.trim().length < 10) {
    return { message: 'Review must be at least 10 characters long.', success: false, errorFields: ['review'] };
  }
  
  if (!ratingStr || parseInt(ratingStr, 10) < 1) {
    return { message: 'Please provide a star rating.', success: false, errorFields: ['rating'] };
  }

  try {
    const input: AnalyzeReviewSentimentInput = { reviewText };
    const sentiment = await analyzeReviewSentiment(input);
    
    const newReview: Review = {
        id: `rev_${Date.now()}`,
        productId,
        userId: 'user_123', // Mock user id
        userName: 'New Reviewer',
        userAvatar: `https://i.pravatar.cc/40?u=${Date.now()}`,
        rating: parseInt(ratingStr, 10),
        text: reviewText,
        createdAt: new Date().toISOString(),
        sentiment,
    };
    
    // In a real application, you would save `newReview` to your database
    // and then revalidate the path to show the new data.
    // e.g., revalidatePath(`/products/${productSlug}`);

    return {
        message: 'Review submitted successfully! Thank you.',
        success: true,
        newReview: newReview,
    };

  } catch (error) {
    console.error('Error analyzing review:', error);
    return { message: 'An unexpected error occurred. Please try again.', success: false };
  }
}
