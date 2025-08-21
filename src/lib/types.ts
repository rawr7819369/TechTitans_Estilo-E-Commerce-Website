
import type { AnalyzeReviewSentimentOutput } from "@/ai/flows/review-sentiment-analysis";

export interface User {
  id: string;
  name: string;
  email: string;
  role?: 'customer' | 'admin';
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: 'Women' | 'Men' | 'Kids';
  images: string[];
  price: number;
  sizes: string[];
  colors: string[];
  stock: number;
  description: string;
  specs: string;
  createdAt: string;
  popularity?: number;
  rating?: number;
  reviewCount?: number;
  status?: 'Active' | 'Archived';
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  text: string;
  createdAt: string;
  sentiment?: AnalyzeReviewSentimentOutput;
}

export type CartItem = {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
};

export type Order = {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    createdAt: string;
    status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
    items: CartItem[];
    total: number;
    shippingAddress: {
        name: string;
        address: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    };
}
