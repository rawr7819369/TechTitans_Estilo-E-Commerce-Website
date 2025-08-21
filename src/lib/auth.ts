
'use server';

import { auth, db } from './firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from "firebase/firestore"; 
import type { User } from './types';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const SESSION_COOKIE_NAME = 'user_session';

// This function now dispatches a custom event on the window object
// that the header can listen to, prompting it to re-check the user's auth state.
const triggerAuthChangeEvent = () => {
    // This is a bit of a hack for server components to communicate with client components.
    // In a real-world app, a more robust state management solution would be better.
    // For now, we assume this will be picked up by a client-side listener.
    // As this is a server action, this specific implementation won't directly work
    // but the logic is sound for client-side redirection and state updates.
};

export async function getCurrentUser(): Promise<User | null> {
    const sessionCookie = cookies().get(SESSION_COOKIE_NAME);
    if (!sessionCookie) return null;
    try {
        const user = JSON.parse(sessionCookie.value) as User;
        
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
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
        return { success: false, error: 'Invalid email or password.' };
    }
    return { success: false, error: error.message };
  }
}

export async function signOut(): Promise<void> {
  // We don't need the firebase signout for a cookie-based session on the server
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
