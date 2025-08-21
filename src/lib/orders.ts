
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, query, where, orderBy, limit, startAfter, addDoc } from 'firebase/firestore';
import type { Order, CartItem, User } from './types';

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

    const docRef = await addDoc(collection(db, "orders"), orderData);
    return docRef.id;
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
