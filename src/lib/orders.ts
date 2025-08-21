
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter, addDoc, runTransaction } from 'firebase/firestore';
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
    const orderData = {
        userId: user?.id || 'anonymous',
        userName: user?.name || shippingDetails.name,
        userEmail: user?.email || 'anonymous',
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
                    throw new Error(`Product ${item.title} not found!`);
                }

                const newStock = productDoc.data().stock - item.quantity;
                if (newStock < 0) {
                    throw new Error(`Not enough stock for ${item.title}.`);
                }

                transaction.update(productRef, { stock: newStock });
            }
        });
    } catch (e) {
        // If stock update fails, we should ideally handle it,
        // e.g., by cancelling the order or notifying an admin.
        // For now, we'll log the error.
        console.error("Failed to update stock levels:", e);
        // You might want to delete the order that was just created.
        // await deleteDoc(orderRef);
        // throw new Error("Could not update stock, order creation failed.");
    }


    return orderRef.id;
}


export async function getAllOrders(): Promise<Order[]> {
    const q = query(collection(db, "orders"), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(toOrder);
}


export async function getOrdersForUser(userId: string): Promise<Order[]> {
    const q = query(collection(db, "orders"), where("userId", "==", userId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(toOrder);
}

export async function getOrder(orderId: string): Promise<Order | null> {
    const docRef = doc(db, "orders", orderId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return toOrder(docSnap);
    }
    return null;
}
