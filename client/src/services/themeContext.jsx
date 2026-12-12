/**
 * @fileoverview Global Light/Dark theme context synced with backend settings and localStorage.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from './apiClient';

const ThemeContext = createContext({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    return localStorage.getItem('aquatrack_theme') || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('aquatrack_theme', theme);
  }, [theme]);

  // Hydrate theme preference from SQLite settings on initial load
  useEffect(() => {
    let active = true;
    apiRequest('/api/settings')
      .then((res) => {
        if (active && res?.data?.theme) {
          setThemeState(res.data.theme);
        }
      })
      .catch(() => {
        // Fallback silently to localStorage if backend is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback((nextTheme, persist = false) => {
    setThemeState(nextTheme);
    if (persist) {
      apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ theme: nextTheme }),
      }).catch(() => {});
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      apiRequest('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ theme: next }),
      }).catch(() => {});
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
