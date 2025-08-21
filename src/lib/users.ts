
'use server';

import { getAllUsers as dbGetAllUsers } from '@/lib/db';
import type { User } from './types';
import { getCurrentUser } from './auth';

export async function getAllUsers(): Promise<User[]> {
    const user = await getCurrentUser();
    if (user?.role !== 'admin') {
        return [];
    }
    return dbGetAllUsers();
}
