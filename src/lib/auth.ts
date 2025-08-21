
'use server';

import { auth, db } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from "firebase/firestore"; 
import type { User } from './types';
import { cookies } from 'next/headers';

const SESSION_COOKIE_NAME = 'user_session';

export async function getCurrentUser(): Promise<User | null> {
    const sessionCookie = cookies().get(SESSION_COOKIE_NAME);
    if (!sessionCookie) return null;
    
    let userFromCookie: User | null = null;
    try {
        userFromCookie = JSON.parse(sessionCookie.value) as User;
    } catch (e) {
        // Corrupted cookie
        return null;
    }

    try {
        // This ensures if user data changes (like role), it's reflected.
        const userDoc = await getDoc(doc(db, "users", userFromCookie.id));
        if (userDoc.exists()) {
             return userDoc.data() as User;
        }
        // If doc doesn't exist, something is wrong, but we can still return the cookie user
        return userFromCookie;
    } catch (e) {
        // If firestore is inaccessible (e.g. permission denied), fall back to the cookie data.
        console.error("Firestore permission error in getCurrentUser, falling back to cookie data.", e);
        return userFromCookie;
    }
}

export async function signIn(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    if (firebaseUser) {
       const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
       if (!userDoc.exists()) {
           // This case can happen if the user record was deleted from firestore but not auth
           return { success: false, error: 'User profile not found.' };
       }
       const user = userDoc.data() as User;
       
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
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        return { success: false, error: 'Invalid email or password.' };
    }
    return { success: false, error: error.message };
  }
}

export async function signOut(): Promise<void> {
  cookies().delete(SESSION_COOKIE_NAME);
}

export async function signUp(name: string, email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

     if (firebaseUser) {
        const user: User = {
          id: firebaseUser.uid,
          name: name,
          email: email,
          role: 'customer', // Assign 'customer' role by default
          createdAt: new Date().toISOString(),
        };
        
        await setDoc(doc(db, "users", firebaseUser.uid), user);

        return { success: true, user };
    }
    return { success: false, error: 'Sign up failed.' };
  } catch (error: any)
   {
    if (error.code === 'auth/email-already-in-use') {
        return { success: false, error: 'This email is already registered.' };
    }
    return { success: false, error: error.message };
  }
}
