/**
 * @fileoverview Reusable Empty State and Error Banner components.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React from 'react';
import { Droplets, AlertCircle, RefreshCw } from 'lucide-react';

export function EmptyState({
  title = 'No data available',
  description = 'There are no records matching your current selection.',
  icon: Icon = Droplets,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center dark:border-navy-800 dark:bg-navy-900/40">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-aqua-100 text-aqua-600 dark:bg-aqua-900/30 dark:text-aqua-400">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 sm:flex-row sm:items-center sm:justify-between dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 shrink-0 text-rose-500 mt-0.5" />
        <div>
          <p className="text-sm font-semibold">Unable to load data</p>
          <p className="text-xs opacity-90">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700 sm:self-center"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
