import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { ThemeMode } from '../types/store';
import { applyBrandColor } from '../utils/theme';
import { useStore } from './StoreContext';

const THEME_STORAGE_KEY = 'zeta_theme_mode';

interface ThemeContextType {
  isDark: boolean;
  mode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  return false;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useStore();
  const [userOverride, setUserOverride] = useState<ThemeMode | null>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
      return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : null;
    } catch {
      return null;
    }
  });

  const effectiveMode: ThemeMode = userOverride ?? settings.themeMode ?? 'light';
  const [isDark, setIsDark] = useState<boolean>(() => resolveIsDark(effectiveMode));

  useEffect(() => {
    const nextDark = resolveIsDark(effectiveMode);
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
  }, [effectiveMode]);

  useEffect(() => {
    if (effectiveMode !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      setIsDark(e.matches);
      document.documentElement.classList.toggle('dark', e.matches);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [effectiveMode]);

  useEffect(() => {
    applyBrandColor(settings.primaryColor);
  }, [settings.primaryColor]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setUserOverride(mode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignorar
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode(isDark ? 'light' : 'dark');
  }, [isDark, setThemeMode]);

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        mode: effectiveMode,
        toggleTheme,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return ctx;
}
