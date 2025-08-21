
'use server';

import {
  createOrder as dbCreateOrder,
  getAllOrders as dbGetAllOrders,
  getOrdersForUser as dbGetOrdersForUser,
  getOrder as dbGetOrder,
} from '@/lib/db';
import type { Order, CartItem, User } from './types';

export async function createOrder(
  cart: CartItem[],
  cartTotal: number,
  shippingDetails: any,
  user: User | null
): Promise<string> {
  if (!user) {
    throw new Error('User must be logged in to create an order.');
  }
  return dbCreateOrder(cart, cartTotal, shippingDetails, user);
}

export async function getAllOrders(): Promise<Order[]> {
  return dbGetAllOrders();
}

export async function getOrdersForUser(userId: string): Promise<Order[]> {
  return dbGetOrdersForUser(userId);
}

export async function getOrder(orderId: string): Promise<Order | null> {
  return dbGetOrder(orderId);
}
