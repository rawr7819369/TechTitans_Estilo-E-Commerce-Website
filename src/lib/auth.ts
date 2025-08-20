
'use server';

import { auth } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import type { User } from './types';
import { cookies } from 'next/headers';

// This is a mock database of users. In a real app, this would be a Firestore collection.
const users: User[] = [
    { id: '1', name: 'Juan dela Cruz', email: 'juan.delacruz@example.com' },
];

const SESSION_COOKIE_NAME = 'user_session';

// Note: This is a simplified session management for server components.
// In a production app, you might use a more robust solution like NextAuth.js or JWTs.
export async function getCurrentUser(): Promise<User | null> {
    const sessionCookie = cookies().get(SESSION_COOKIE_NAME);
    if (!sessionCookie) return null;
    try {
        const user = JSON.parse(sessionCookie.value) as User;
        // In a real app, you would verify the session/token against Firebase Admin SDK.
        return user;
    } catch (e) {
        return null;
    }
}

export async function signIn(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    if (firebaseUser) {
       // In a real app, you'd fetch the user profile from Firestore here.
       const user: User = {
         id: firebaseUser.uid,
         name: firebaseUser.displayName || 'New User',
         email: firebaseUser.email!,
       }
       
       // Set session cookie
       cookies().set(SESSION_COOKIE_NAME, JSON.stringify(user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // one week
        path: '/',
       });

       return { success: true, user };
    }
    return { success: false, error: 'Login failed.' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function signOut(): Promise<void> {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error("Error signing out:", error)
  }
  cookies().delete(SESSION_COOKIE_NAME);
}

export async function signUp(name: string, email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

     if (firebaseUser) {
        // Here you would also create a user document in your Firestore 'users' collection.
        // For example: await db.collection('users').doc(firebaseUser.uid).set({ name, email, role: 'customer' });
        const user: User = {
          id: firebaseUser.uid,
          name: name,
          email: email,
        };
        return { success: true, user };
    }
    return { success: false, error: 'Sign up failed.' };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
