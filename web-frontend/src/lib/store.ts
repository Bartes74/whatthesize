import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// Types (will be imported from shared types later)
interface UserProfile {
  id: string;
  email: string;
  subscription: {
    tier: 'free' | 'premium' | 'premium_plus' | 'pro_b2b';
    status: 'active' | 'cancelled' | 'expired';
  };
}

interface AppState {
  // Auth state
  user: UserProfile | null;
  isAuthenticated: boolean;
  
  // UI state
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  
  // Actions
  setUser: (user: UserProfile | null) => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      sidebarOpen: false,
      theme: 'light',
      
      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      setTheme: (theme) => set({ theme }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'sizevault-store',
    }
  )
);
