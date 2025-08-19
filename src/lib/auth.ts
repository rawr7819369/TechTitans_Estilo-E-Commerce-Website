'use server';

import type { User } from './types';
import { cookies } from 'next/headers';

// This is a mock database of users.
const users: User[] = [
    { id: '1', name: 'Juan dela Cruz', email: 'juan.delacruz@example.com' },
];

const MOCK_SESSION_COOKIE_NAME = 'mock_session';

export async function getCurrentUser(): Promise<User | null> {
    const cookieStore = cookies();
    const session = cookieStore.get(MOCK_SESSION_COOKIE_NAME);
    if (!session) return null;
    try {
        const user = JSON.parse(session.value) as User;
        return users.find(u => u.id === user.id) || null;
    } catch (e) {
        return null;
    }
}

export async function signIn(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    // In a real app, you'd validate the password against a hash.
    // For this mock, we'll just check if the user exists.
    const user = users.find(u => u.email === email);

    if (!user) {
        return { success: false, error: 'Invalid email or password.' };
    }

    // Set a mock session cookie
    const cookieStore = cookies();
    cookieStore.set(MOCK_SESSION_COOKIE_NAME, JSON.stringify(user), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // One week
        path: '/',
    });

    return { success: true };
}

export async function signOut(): Promise<void> {
    const cookieStore = cookies();
    cookieStore.delete(MOCK_SESSION_COOKIE_NAME);
}

export async function signUp(name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> {
    if (users.some(u => u.email === email)) {
        return { success: false, error: 'User with this email already exists.' };
    }

    const newUser: User = {
        id: (users.length + 1).toString(),
        name,
        email,
    };
    users.push(newUser);
    
    console.log('New user created:', newUser);
    console.log('All users:', users);

    return { success: true };
}
