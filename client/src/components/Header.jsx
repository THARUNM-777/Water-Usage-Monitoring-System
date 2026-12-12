/**
 * @fileoverview Top application header with current date, backend connection status, and theme toggle.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Wifi, WifiOff, Calendar } from 'lucide-react';
import { useTheme } from '../services/themeContext';

export function Header({
  title,
  onOpenMenu,
  backendOnline,
  unreadAlerts = 0,
}) {
  const { theme, toggleTheme } = useTheme();
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-navy-800 dark:bg-navy-900/90">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-navy-800 dark:text-slate-300 dark:hover:bg-navy-800"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
            {title}
          </h2>
          <p className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex dark:text-slate-400">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formattedDate}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            backendOnline
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
          }`}
          title="Express API & SQLite backend status"
        >
          {backendOnline ? (
            <>
              <Wifi className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Backend Connected</span>
              <span className="sm:hidden">Online</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Backend Offline</span>
              <span className="sm:hidden">Offline</span>
            </>
          )}
        </div>

        <Link
          to="/alerts"
          className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-navy-800 dark:text-slate-300 dark:hover:bg-navy-800"
          aria-label="View alerts"
        >
          <Bell className="h-4 w-4" />
          {unreadAlerts > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {unreadAlerts > 9 ? '9+' : unreadAlerts}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-navy-800 dark:text-slate-300 dark:hover:bg-navy-800"
          aria-label="Toggle color theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
