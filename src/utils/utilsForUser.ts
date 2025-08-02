import { useState, useEffect } from 'react';
import { getAllRoles, getUserByCodeUser } from '../services/UserService';
import type { User } from '../models/Users';

// Global cache for roles - fetch once and reuse
let rolesCache: { id: number; name: string }[] | null = null;
let rolesCachePromise: Promise<{ id: number; name: string }[]> | null = null;

// Helper function to get roles with caching
export const getCachedRoles = async (): Promise<{ id: number; name: string }[]> => {
    if (rolesCache) {
        return rolesCache;
    }

    if (rolesCachePromise) {
        return rolesCachePromise;
    }

    rolesCachePromise = getAllRoles().then(res => {
        const rolesData = res?.data || res;
        rolesCache = Array.isArray(rolesData) ? rolesData : [];
        rolesCachePromise = null; // Reset promise after completion
        return rolesCache;
    }).catch(err => {
        rolesCachePromise = null; // Reset promise on error
        throw err;
    });

    return rolesCachePromise;
};

// User data cache with TTL
const userCache = new Map<string, { data: User; timestamp: number }>();
const USER_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const getCachedUser = async (codeUser: string): Promise<User> => {
    const cached = userCache.get(codeUser);
    const now = Date.now();

    // Check if cache is valid
    if (cached && (now - cached.timestamp) < USER_CACHE_TTL) {
        return cached.data;
    }

    // Fetch fresh data
    const res = await getUserByCodeUser(codeUser);
    const userData = res?.data || res;

    if (userData) {
        userCache.set(codeUser, { data: userData, timestamp: now });
    }

    return userData;
};

// Update user cache
export const updateUserCache = (codeUser: string, userData: User) => {
    userCache.set(codeUser, { data: userData, timestamp: Date.now() });
};

// Debounce hook for form validation
export const useDebounce = (value: any, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};