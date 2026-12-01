import { create } from 'zustand';
import { User } from '../types';
import {
  ApiError,
  apiGetMe,
  apiLogin,
  apiLogout,
  apiRegister,
  apiUpdateProfile
} from '../services/api';
import { useWalletStore } from './useWalletStore';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: 'NOT_FOUND' | 'WRONG_PASSWORD';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  hydrateSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  register: (name: string, email: string, password: string) => Promise<AuthActionResult>;
  updateProfile: (updates: Partial<Pick<User, 'name' | 'avatar'>>) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isHydrating: true,

  hydrateSession: async () => {
    set({ isHydrating: true });
    try {
      const { user } = await apiGetMe();
      if (user) {
        set({ user, isAuthenticated: true, isHydrating: false });
        await useWalletStore.getState().loadUserWallets();
        return;
      }
    } catch {
      // treat network/unauth as signed out
    }
    useWalletStore.getState().resetForAuthChange();
    set({ user: null, isAuthenticated: false, isHydrating: false });
  },

  login: async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      const { user } = await apiLogin({ email, password });

      const walletStore = useWalletStore.getState();
      walletStore.resetForAuthChange();
      set({ user, isAuthenticated: true, isHydrating: false });
      await walletStore.loadUserWallets();

      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        const code =
          err.code === 'NOT_FOUND' || err.code === 'WRONG_PASSWORD'
            ? err.code
            : undefined;
        return { ok: false, error: err.message, code };
      }
      return { ok: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่' };
    }
  },

  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    try {
      const { user } = await apiRegister({ name, email, password });

      const walletStore = useWalletStore.getState();
      walletStore.resetForAuthChange();
      set({ user, isAuthenticated: true, isHydrating: false });
      await walletStore.loadUserWallets();

      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message };
      }
      return { ok: false, error: 'ไม่สามารถสร้างบัญชีได้ กรุณาลองใหม่อีกครั้ง' };
    }
  },

  updateProfile: async (
    updates: Partial<Pick<User, 'name' | 'avatar'>>
  ): Promise<AuthActionResult> => {
    try {
      const { user } = await apiUpdateProfile(updates);
      set({ user, isAuthenticated: true });
      return { ok: true };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, error: err.message };
      }
      return { ok: false, error: 'ไม่สามารถบันทึกโปรไฟล์ได้' };
    }
  },

  logout: async () => {
    try {
      await apiLogout();
    } catch {
      // ignore network error on logout and clear local client state anyway
    }
    useWalletStore.getState().resetForAuthChange();
    set({ user: null, isAuthenticated: false, isHydrating: false });
  }
}));
