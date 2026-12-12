/**
 * @fileoverview Reusable loading skeleton placeholders for cards, charts, and tables.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React from 'react';

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 dark:border-navy-800 dark:bg-navy-900"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-slate-200 dark:bg-navy-800" />
            <div className="h-9 w-9 rounded-xl bg-slate-200 dark:bg-navy-800" />
          </div>
          <div className="mt-4 h-7 w-28 rounded bg-slate-200 dark:bg-navy-800" />
          <div className="mt-2 h-3 w-36 rounded bg-slate-100 dark:bg-navy-800/70" />
        </div>
      ))}
    </div>
  );
}

export function PanelSkeleton({ height = 'h-72' }) {
  return (
    <div
      className={`animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-navy-800 dark:bg-navy-900 ${height}`}
    >
      <div className="h-5 w-44 rounded bg-slate-200 dark:bg-navy-800" />
      <div className="mt-4 h-4/5 w-full rounded-xl bg-slate-100 dark:bg-navy-800/60" />
    </div>
  );
}
