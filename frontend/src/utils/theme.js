import { useState, useEffect, useCallback } from 'react';

const THEME_STORAGE_KEY = 'theme';
const THEME_EVENT_NAME = 'hireimpact-theme-change';

export function getInitialIsDark() {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
  } catch {
    return true;
  }
}

export function applyThemeToDocument(isDark) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!isDark) {
    root.classList.add('light-mode');
    root.setAttribute('data-theme', 'light');
  } else {
    root.classList.remove('light-mode');
    root.setAttribute('data-theme', 'dark');
  }
}

export function setGlobalTheme(isDark) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch {
    // ignore storage errors
  }
  applyThemeToDocument(isDark);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_EVENT_NAME, { detail: { isDark } }));
  }
}

export function useTheme() {
  const [isDarkMode, setIsDarkMode] = useState(getInitialIsDark);

  useEffect(() => {
    applyThemeToDocument(isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const handleThemeChange = (e) => {
      if (e?.detail && typeof e.detail.isDark === 'boolean') {
        setIsDarkMode(e.detail.isDark);
      } else {
        setIsDarkMode(getInitialIsDark());
      }
    };

    const handleStorageChange = (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        const nextDark = e.newValue !== 'light';
        setIsDarkMode(nextDark);
        applyThemeToDocument(nextDark);
      }
    };

    window.addEventListener(THEME_EVENT_NAME, handleThemeChange);
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener(THEME_EVENT_NAME, handleThemeChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const nextDark = !getInitialIsDark();
    setIsDarkMode(nextDark);
    setGlobalTheme(nextDark);
  }, []);

  return { isDarkMode, toggleTheme, setTheme: setGlobalTheme };
}

