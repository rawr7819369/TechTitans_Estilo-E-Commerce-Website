'use server';

import { analyzeReviewSentiment, type AnalyzeReviewSentimentInput } from '@/ai/flows/review-sentiment-analysis';
import type { Review } from '@/lib/types';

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
