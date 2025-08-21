
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import type { User } from './types';
import { getCurrentUser } from './auth';

export async function getAllUsers(): Promise<User[]> {
    const user = await getCurrentUser();
    if (user?.role !== 'admin') {
        return [];
    }
    try {
        const q = query(collection(db, "users"), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    } catch (e) {
        console.error("Firestore permission error in getAllUsers.", e);
        return [];
    }
}
