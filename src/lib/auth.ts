
'use server';

import { auth, db } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from "firebase/firestore"; 
import type { User } from './types';
import { cookies } from 'next/headers';

const SESSION_COOKIE_NAME = 'user_session';

export async function getCurrentUser(): Promise<User | null> {
    const sessionCookie = cookies().get(SESSION_COOKIE_NAME);
    if (!sessionCookie) return null;
    try {
        const user = JSON.parse(sessionCookie.value) as User;
        
        // Fetch the latest user data from Firestore to get the role
        const userDoc = await getDoc(doc(db, "users", user.id));
        if (userDoc.exists()) {
             return userDoc.data() as User;
        }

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
       const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
       if (!userDoc.exists()) {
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
    if (error.code === 'auth/invalid-credential') {
        return { success: false, error: 'Invalid email or password.' };
    }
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
  redirect('/login');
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
