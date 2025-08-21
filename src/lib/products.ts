
'use server';

import {
  getAllProducts as dbGetAllProducts,
  getProducts as dbGetProducts,
  getProductBySlug as dbGetProductBySlug,
  getProductById as dbGetProductById,
  getReviewsForProduct as dbGetReviewsForProduct,
  getLowStockProducts as dbGetLowStockProducts,
} from '@/lib/db';
import type { Product, Review } from './types';

export async function getAllProductsForAdmin(): Promise<Product[]> {
  return dbGetAllProducts();
}

export async function getProducts(options?: {
  limit?: number;
  category?: string;
  onlyActive?: boolean;
}): Promise<Product[]> {
  return dbGetProducts(options);
}

export async function getProduct(slug: string): Promise<Product | null> {
  return dbGetProductBySlug(slug);
}

export async function getProductById(id: string): Promise<Product | null> {
  return dbGetProductById(id);
}

export async function getReviewsForProduct(productId: string): Promise<Review[]> {
  return dbGetReviewsForProduct(productId);
}

export async function getLowStockProducts(threshold: number): Promise<Product[]> {
    return dbGetLowStockProducts(threshold);
}
