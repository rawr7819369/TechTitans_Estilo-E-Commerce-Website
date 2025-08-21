
'use client';

import { useEffect, useRef, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import type { Review } from '@/lib/types';
import { StarRating } from './star-rating';
import { formatDistanceToNow } from 'date-fns';
import { Frown, Meh, Send, Smile } from 'lucide-react';
import { submitReviewAction, type ReviewFormState } from '@/app/actions';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { useToast } from '@/hooks/use-toast';
import { getCurrentUser } from '@/lib/auth';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Submitting...' : 'Submit Review'}
      <Send className="ml-2 h-4 w-4" />
    </Button>
  );
}

const SentimentIcon = ({ label }: { label: string }) => {
  switch (label.toLowerCase()) {
    case 'positive':
      return <Smile className="h-5 w-5 text-green-500" />;
    case 'negative':
      return <Frown className="h-5 w-5 text-red-500" />;
    default:
      return <Meh className="h-5 w-5 text-yellow-500" />;
  }
};

export function ProductReviews({ productId, initialReviews }: { productId: string; initialReviews: Review[] }) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [rating, setRating] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const initialState: ReviewFormState = { message: null, success: false };
  const submitReviewWithId = submitReviewAction.bind(null, productId);
  const [state, formAction] = useActionState(submitReviewWithId, initialState);
  
   useEffect(() => {
        const checkLoginStatus = async () => {
            const user = await getCurrentUser();
            setIsLoggedIn(!!user);
        };
        checkLoginStatus();
    }, []);

  useEffect(() => {
    if (state.success && state.newReview) {
      setReviews(prev => [state.newReview!, ...prev]);
      formRef.current?.reset();
      setRating(0);
      toast({
        title: "Review Submitted!",
        description: state.message
      });
    } else if (!state.success && state.message) {
      toast({
        title: "Error",
        description: state.message,
        variant: 'destructive'
      });
    }
  }, [state, toast]);

  return (
    <div className="mt-12">
      <h3 className="text-2xl font-headline text-foreground mb-6">Customer Reviews</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Leave a Review</CardTitle>
              <CardDescription>Share your thoughts about this product.</CardDescription>
            </CardHeader>
            {isLoggedIn ? (
                <form ref={formRef} action={formAction}>
                <CardContent className="space-y-4">
                    <div>
                        <input type="hidden" name="rating" value={rating} />
                        <StarRating value={rating} onChange={setRating} size={28} />
                        {state.errorFields?.includes('rating') && <p className="text-sm text-destructive mt-1">{state.message}</p>}
                    </div>
                    <Textarea
                    name="review"
                    placeholder="Write your review here..."
                    rows={5}
                    className={state.errorFields?.includes('review') ? 'border-destructive' : ''}
                    />
                    {state.errorFields?.includes('review') && <p className="text-sm text-destructive mt-1">{state.message}</p>}
                </CardContent>
                <CardFooter className="flex justify-end">
                    <SubmitButton />
                </CardFooter>
                </form>
            ) : (
                <CardContent>
                    <p className='text-center text-muted-foreground'>Please <a href="/login" className='text-primary underline'>log in</a> to leave a review.</p>
                </CardContent>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {reviews.length > 0 ? (
            reviews.map((review) => (
              <div key={review.id} className="flex gap-4">
                <Avatar>
                  <AvatarImage src={review.userAvatar} alt={review.userName} />
                  <AvatarFallback>{review.userName.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{review.userName}</p>
                    <StarRating value={review.rating} size={16} isEditable={false} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                  </p>
                  <p className="mt-2 text-foreground/90">{review.text}</p>
                  {review.sentiment && (
                     <div className="mt-3 p-3 bg-secondary/50 rounded-lg border border-border/50">
                        <div className="flex items-center gap-2">
                            <SentimentIcon label={review.sentiment.sentimentLabel} />
                            <Badge variant={
                                review.sentiment.sentimentLabel.toLowerCase() === 'positive' ? 'default' :
                                review.sentiment.sentimentLabel.toLowerCase() === 'negative' ? 'destructive' : 'secondary'
                            }
                            className={
                                review.sentiment.sentimentLabel.toLowerCase() === 'positive' ? 'bg-green-100 text-green-800' :
                                review.sentiment.sentimentLabel.toLowerCase() === 'negative' ? 'bg-red-100 text-red-800' :
                                'bg-yellow-100 text-yellow-800'
                            }>
                            {review.sentiment.sentimentLabel}
                            </Badge>
                            <span className="text-xs text-muted-foreground">Score: {review.sentiment.sentimentScore.toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 italic">
                            {review.sentiment.reasoning}
                        </p>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p>No reviews yet. Be the first to share your thoughts!</p>
          )}
        </div>
      </div>
    </div>
  );
}
