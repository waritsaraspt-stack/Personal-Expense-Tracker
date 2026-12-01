import { create } from 'zustand';
import { User } from '../types';
import {
  createRegisteredUser,
  updateRegisteredUserProfile,
  verifyUserCredentials
} from '../data/authRepository';
import { seedDefaultCategoriesForUser } from '../data/walletRepository';
import { useWalletStore } from './useWalletStore';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: 'NOT_FOUND' | 'WRONG_PASSWORD';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  register: (name: string, email: string, password: string) => Promise<AuthActionResult>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'avatar'>>) => void;
  logout: () => void;
}

const AUTH_STORAGE_KEY = 'expense_tracker_auth';

const getStoredAuth = (): { user: User | null; isAuthenticated: boolean } => {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { user?: User | null; isAuthenticated?: boolean };
      if (parsed.isAuthenticated && parsed.user && parsed.user.id) {
        return { user: parsed.user, isAuthenticated: true };
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return { user: null, isAuthenticated: false };
};

export const useAuthStore = create<AuthState>((set, get) => ({
  ...getStoredAuth(),

  login: async (email: string, password: string): Promise<AuthActionResult> => {
    const result = await verifyUserCredentials(email, password);
    if ('error' in result) {
      return { ok: false, error: result.error, code: result.code };
    }

    const authData = { user: result.user, isAuthenticated: true };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));

    // Strictly isolate workspace & reset activeWalletId = null on every fresh login
    const walletStore = useWalletStore.getState();
    walletStore.resetForAuthChange();
    walletStore.loadUserWallets(result.user.id);

    set(authData);
    return { ok: true };
  },

  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    const result = await createRegisteredUser({ name, email, password });
    if ('error' in result) {
      return { ok: false, error: result.error };
    }

    // Seed 12 system default categories specifically for this new userId
    seedDefaultCategoriesForUser(result.user.id);

    // Auto-login immediately into /wallets First-time Onboarding (wallets = [])
    const authData = { user: result.user, isAuthenticated: true };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));

    const walletStore = useWalletStore.getState();
    walletStore.resetForAuthChange();
    walletStore.loadUserWallets(result.user.id);

    set(authData);
    return { ok: true };
  },

  updateProfile: (updates) => {
    const currentUser = get().user;
    if (!currentUser) return;

    const updatedUser: User = {
      ...currentUser,
      ...updates
    };
    const authData = { user: updatedUser, isAuthenticated: true };
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    } catch {
      // ignore quota error
    }
    updateRegisteredUserProfile(currentUser.id, updates);
    set(authData);
  },

  logout: () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    useWalletStore.getState().resetForAuthChange();
    set({ user: null, isAuthenticated: false });
  }
}));
