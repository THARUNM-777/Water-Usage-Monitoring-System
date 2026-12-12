/**
 * @fileoverview Reusable KPI statistic card component.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React from 'react';

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  progress,
  badge,
}) {
  const accentStyles = {
    blue: 'bg-aqua-50 text-aqua-600 dark:bg-aqua-500/15 dark:text-aqua-400',
    navy: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-navy-800 dark:bg-navy-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h3>
            {badge && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
                {badge}
              </span>
            )}
          </div>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accentStyles[accent] || accentStyles.blue}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      {subtitle && (
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      )}

      {typeof progress === 'number' && (
        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                progress >= 100
                  ? 'bg-rose-500'
                  : progress >= 80
                  ? 'bg-amber-500'
                  : 'bg-aqua-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
