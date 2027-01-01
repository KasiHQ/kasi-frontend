import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext();

const APPEARANCE_KEY = 'kasi-appearance';
const VALID_MODES = ['light', 'dark', 'system'];

export const THEMES = [
  { id: 'light', name: 'Light', body: '#F4F6F1', card: '#FFFFFF', accent: '#1A7A4A', isDark: false },
  { id: 'dark', name: 'Dark', body: '#121412', card: '#1d211e', accent: '#4cc38a', isDark: true },
  { id: 'system', name: 'System', body: '#F4F6F1', card: '#1d211e', accent: '#4cc38a', isDark: false },
];

const readStoredAppearance = () => {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(APPEARANCE_KEY);
    if (saved && VALID_MODES.includes(saved)) return saved;
  } catch {}
  return 'light';
};

const getSystemPrefersDark = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
};

export const ThemeProvider = ({ children }) => {
  const [appearance, setAppearanceState] = useState(readStoredAppearance);
  const [systemDark, setSystemDark] = useState(getSystemPrefersDark);
  const [appShellActive, setAppShellActiveState] = useState(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.getAttribute('data-app-shell') === 'true';
  });

  // Listen for OS color-scheme changes so 'system' updates live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => setSystemDark(e.matches);
    setSystemDark(mql.matches);
    if (mql.addEventListener) {
      mql.addEventListener('change', handleChange);
      return () => mql.removeEventListener('change', handleChange);
    }
    mql.addListener(handleChange);
    return () => mql.removeListener(handleChange);
  }, []);

  const resolvedTheme = appearance === 'system' ? (systemDark ? 'dark' : 'light') : appearance;

  const applyRootAttributes = useCallback((active, resolved) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.classList.remove('dark');
    if (active) {
      root.setAttribute('data-app-shell', 'true');
      root.setAttribute('data-theme', resolved);
    } else {
      root.removeAttribute('data-app-shell');
      root.removeAttribute('data-theme');
    }
  }, []);

  const setAppearance = useCallback(
    (mode) => {
      const nextMode = VALID_MODES.includes(mode) ? mode : 'light';
      setAppearanceState(nextMode);
      try {
        localStorage.setItem(APPEARANCE_KEY, nextMode);
      } catch {}
      const nextResolved = nextMode === 'system' ? (getSystemPrefersDark() ? 'dark' : 'light') : nextMode;
      applyRootAttributes(appShellActive, nextResolved);
    },
    [appShellActive, applyRootAttributes]
  );

  const setAppShellActive = useCallback(
    (active) => {
      const isActive = Boolean(active);
      setAppShellActiveState(isActive);
      applyRootAttributes(isActive, resolvedTheme);
    },
    [applyRootAttributes, resolvedTheme]
  );

  useEffect(() => {
    applyRootAttributes(appShellActive, resolvedTheme);
  }, [appShellActive, resolvedTheme, applyRootAttributes]);

  const toggleTheme = useCallback(() => {
    setAppearance(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setAppearance]);

  const isDark = appShellActive && resolvedTheme === 'dark';
  const currentTheme = THEMES.find((t) => t.id === resolvedTheme) || THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        appearance,
        setAppearance,
        resolvedTheme,
        systemDark,
        theme: appearance,
        setTheme: setAppearance,
        toggleTheme,
        isDark,
        currentTheme,
        THEMES,
        appShellActive,
        setAppShellActive,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};

export default ThemeContext;
