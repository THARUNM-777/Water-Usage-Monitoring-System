/**
 * @fileoverview Top application header with current date, backend connection status,
 * optional Admin Key unlock modal (for protected public deployments), and theme toggle.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Wifi, WifiOff, Calendar, Lock, Unlock, X } from 'lucide-react';
import { useTheme } from '../services/themeContext';
import { getStoredAdminKey, setStoredAdminKey } from '../services/apiClient';
import { useToast } from '../services/toastContext';

export function Header({
  title,
  onOpenMenu,
  backendOnline,
  unreadAlerts = 0,
  adminProtectionEnabled = false,
}) {
  const { theme, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [hasAdminKey, setHasAdminKey] = useState(() => Boolean(getStoredAdminKey()));

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const handleSaveAdminKey = (e) => {
    e.preventDefault();
    setStoredAdminKey(adminKeyInput);
    const saved = Boolean(getStoredAdminKey());
    setHasAdminKey(saved);
    setModalOpen(false);
    setAdminKeyInput('');
    addToast({
      title: saved ? 'Admin Key Saved' : 'Admin Key Cleared',
      message: saved
        ? 'Protected actions (Delete, Tank Reset, Settings) are unlocked for this session.'
        : 'Protected admin actions are locked again.',
      type: 'info',
    });
  };

  const handleClearKey = () => {
    setStoredAdminKey('');
    setHasAdminKey(false);
    setAdminKeyInput('');
    setModalOpen(false);
    addToast({
      title: 'Admin Key Cleared',
      message: 'Session admin authorization removed.',
      type: 'info',
    });
  };

  return (
    <>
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

          {adminProtectionEnabled && (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                hasAdminKey
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
              }`}
              title="Enter ADMIN_API_KEY to unlock Delete, Reset, and Settings"
            >
              {hasAdminKey ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              <span className="hidden md:inline">{hasAdminKey ? 'Admin Unlocked' : 'Admin Lock'}</span>
            </button>
          )}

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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-navy-800 dark:bg-navy-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-navy-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Admin Authorization
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveAdminKey} className="mt-4 space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Enter your server <code className="font-semibold">ADMIN_API_KEY</code> to authorize{' '}
                <strong>Delete Usage</strong>, <strong>Reset Tank</strong>, and{' '}
                <strong>Save Settings</strong> in this browser session.
              </p>
              <input
                type="password"
                value={adminKeyInput}
                onChange={(e) => setAdminKeyInput(e.target.value)}
                placeholder="Paste ADMIN_API_KEY..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
                autoFocus
              />
              <div className="flex justify-end gap-2">
                {hasAdminKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    Lock / Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-xl bg-aqua-600 px-4 py-2 text-xs font-semibold text-white hover:bg-aqua-700"
                >
                  Unlock Session
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
