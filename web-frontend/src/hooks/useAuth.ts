'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { userService } from '@/lib/api';
import { getStoredToken, clearStoredTokens } from '@/lib/auth';

export function useAuth() {
  const { user, isAuthenticated, setUser, logout } = useAppStore();
  const router = useRouter();

  // Check authentication status on mount
  useEffect(() => {
    const token = getStoredToken();
    if (token && !user) {
      // Try to get user profile
      userService.getProfile()
        .then((userProfile) => {
          setUser(userProfile);
        })
        .catch(() => {
          // Token is invalid, clear it
          clearStoredTokens();
          logout();
        });
    }
  }, [user, setUser, logout]);

  const signOut = () => {
    clearStoredTokens();
    logout();
    router.push('/login');
  };

  return {
    user,
    isAuthenticated,
    signOut,
  };
}

export function useRequireAuth() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  return { isAuthenticated };
}
