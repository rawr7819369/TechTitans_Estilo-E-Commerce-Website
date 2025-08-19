'use server';

/**
 * @fileOverview Analyzes user reviews to provide sentiment scores.
 *
 * - analyzeReviewSentiment - A function that analyzes the sentiment of a product review.
 * - AnalyzeReviewSentimentInput - The input type for the analyzeReviewSentiment function.
 * - AnalyzeReviewSentimentOutput - The return type for the analyzeReviewSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeReviewSentimentInputSchema = z.object({
  reviewText: z
    .string()
    .describe('The text content of the product review.'),
});
export type AnalyzeReviewSentimentInput = z.infer<typeof AnalyzeReviewSentimentInputSchema>;

const AnalyzeReviewSentimentOutputSchema = z.object({
  sentimentScore: z
    .number()
    .describe(
      'A numerical score between -1 and 1 indicating the sentiment of the review. -1 is very negative, 0 is neutral, and 1 is very positive.'
    ),
  sentimentLabel: z
    .string()
    .describe(
      'A label describing the sentiment of the review, such as "Positive", "Negative", or "Neutral".'
    ),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the sentiment classification, explaining why the review was classified as positive, negative, or neutral.'
    ),
});
export type AnalyzeReviewSentimentOutput = z.infer<typeof AnalyzeReviewSentimentOutputSchema>;

export async function analyzeReviewSentiment(
  input: AnalyzeReviewSentimentInput
): Promise<AnalyzeReviewSentimentOutput> {
  return analyzeReviewSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeReviewSentimentPrompt',
  input: {schema: AnalyzeReviewSentimentInputSchema},
  output: {schema: AnalyzeReviewSentimentOutputSchema},
  prompt: `You are a sentiment analysis expert tasked with analyzing product reviews.

Analyze the following review text and determine its sentiment score, sentiment label, and reasoning.

Review Text: {{{reviewText}}}

Provide the sentiment score as a number between -1 and 1, where -1 is very negative, 0 is neutral, and 1 is very positive.
Provide a sentiment label such as "Positive", "Negative", or "Neutral".
Explain your reasoning for the sentiment classification.

Your output should be structured as follows:
{
  "sentimentScore": <score>,
  "sentimentLabel": <label>,
  "reasoning": <reasoning>
}
`,
});

const analyzeReviewSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeReviewSentimentFlow',
    inputSchema: AnalyzeReviewSentimentInputSchema,
    outputSchema: AnalyzeReviewSentimentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
