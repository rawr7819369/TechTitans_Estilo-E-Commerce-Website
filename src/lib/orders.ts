
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter, addDoc, runTransaction, deleteDoc } from 'firebase/firestore';
import type { Order, CartItem, User, Product } from './types';

function toOrder(doc: any): Order {
    const data = doc.data();
    return {
        id: doc.id,
        ...data
    } as Order;
}

export async function createOrder(
    cart: CartItem[], 
    cartTotal: number, 
    shippingDetails: any, 
    user: User | null
): Promise<string> {
    if (!user) {
        throw new Error("User must be logged in to create an order.");
    }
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
        }
    };

    const orderRef = await addDoc(collection(db, "orders"), orderData);

    // Decrement stock levels
    try {
        await runTransaction(db, async (transaction) => {
            for (const item of cart) {
                const productRef = doc(db, 'products', item.productId);
                const productDoc = await transaction.get(productRef);

                if (!productDoc.exists()) {
                    // If product doesn't exist in DB, maybe it's a static one.
                    // For now, we will throw error if trying to order a product not in DB.
                    // A more robust solution might check static data, but that complicates inventory.
                    throw new Error(`Product ${item.title} not found in database inventory!`);
                }

                const newStock = productDoc.data().stock - item.quantity;
                if (newStock < 0) {
                    throw new Error(`Not enough stock for ${item.title}.`);
                }

                transaction.update(productRef, { stock: newStock });
            }
        });
    } catch (e) {
        console.error("Failed to update stock levels:", e);
        // If stock update fails, delete the order that was just created to prevent inconsistency.
        await deleteDoc(orderRef);
        throw new Error("Could not update stock, order creation failed. Please try again.");
    }


    return orderRef.id;
}


export async function getAllOrders(): Promise<Order[]> {
    try {
        const q = query(collection(db, "orders"), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(toOrder);
    } catch (e) {
        console.error("Firestore permission error in getAllOrders.", e);
        return [];
    }
}


export async function getOrdersForUser(userId: string): Promise<Order[]> {
    if (!userId) {
        return [];
    }
    try {
        const q = query(collection(db, "orders"), where("userId", "==", userId), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(toOrder);
    } catch (e) {
        console.error(`Firestore permission error getting orders for user ${userId}.`, e);
        return [];
    }
}

export async function getOrder(orderId: string): Promise<Order | null> {
    try {
        const docRef = doc(db, "orders", orderId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return toOrder(docSnap);
        }
        return null;
    } catch (e) {
        console.error(`Firestore permission error getting order ${orderId}.`, e);
        return null;
    }
}
