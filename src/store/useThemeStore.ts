import { create } from 'zustand';
import { ThemeMode } from '../types';

const THEME_STORAGE_KEY = 'expense_tracker_theme';

function getSystemDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return getSystemDark() ? 'dark' : 'light';
  }
  return mode;
}

function readStoredThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

function applyThemeClass(resolved: 'light' | 'dark'): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

interface ThemeState {
  themeMode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => void;
  initTheme: () => void;
}

let mediaListenerBound = false;

export const useThemeStore = create<ThemeState>((set, get) => {
  const initialMode = readStoredThemeMode();
  const initialResolved = resolveTheme(initialMode);

  return {
    themeMode: initialMode,
    resolvedTheme: initialResolved,

    setThemeMode: (mode) => {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, mode);
      } catch {
        // ignore
      }
      const resolved = resolveTheme(mode);
      applyThemeClass(resolved);
      set({ themeMode: mode, resolvedTheme: resolved });
    },

    initTheme: () => {
      const mode = get().themeMode;
      const resolved = resolveTheme(mode);
      applyThemeClass(resolved);
      set({ resolvedTheme: resolved });

      if (!mediaListenerBound && typeof window !== 'undefined' && window.matchMedia) {
        mediaListenerBound = true;
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
          if (get().themeMode === 'system') {
            const nextResolved = mq.matches ? 'dark' : 'light';
            applyThemeClass(nextResolved);
            set({ resolvedTheme: nextResolved });
          }
        };
        mq.addEventListener?.('change', onChange);
      }
    }
  };
});
