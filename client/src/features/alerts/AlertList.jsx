/**
 * @fileoverview Alert history list with severity styling, simulated badges, and mark-as-read action.
 * Owner: Member 5 — Alerts and Settings Developer
 */
import React from 'react';
import { BellRing, Check, AlertTriangle, ShieldAlert, Info } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';

const TYPE_LABELS = {
  daily_limit: 'Daily Limit',
  low_tank: 'Low Tank Level',
  high_flow: 'High Flow Rate',
  possible_leak: 'Possible Leakage',
};

export function AlertList({ alerts, onMarkRead, busyId }) {
  if (!alerts || alerts.length === 0) {
    return (
      <EmptyState
        title="No alerts match your filters"
        description="Your water system is operating normally within configured thresholds."
        icon={BellRing}
      />
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => {
        const isCritical = alert.severity === 'critical';
        const isWarning = alert.severity === 'warning';
        const Icon = isCritical ? ShieldAlert : isWarning ? AlertTriangle : Info;

        return (
          <div
            key={alert.id}
            className={`flex flex-col justify-between gap-4 rounded-2xl border p-4 shadow-sm transition sm:flex-row sm:items-center ${
              alert.is_read
                ? 'border-slate-200 bg-white/70 opacity-80 dark:border-navy-800 dark:bg-navy-900/60'
                : isCritical
                ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30'
                : isWarning
                ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/60 dark:bg-amber-950/30'
                : 'border-aqua-200 bg-aqua-50/60 dark:border-aqua-900/60 dark:bg-navy-900'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  isCritical
                    ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-300'
                    : isWarning
                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300'
                    : 'bg-aqua-100 text-aqua-600 dark:bg-aqua-900/50 dark:text-aqua-300'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {alert.title}
                  </h4>
                  <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-navy-800 dark:text-slate-300">
                    {TYPE_LABELS[alert.type] || alert.type}
                  </span>
                  {Boolean(alert.is_simulated) && (
                    <span className="rounded-full bg-aqua-100 px-2 py-0.5 text-[11px] font-semibold text-aqua-800 dark:bg-aqua-900/40 dark:text-aqua-300">
                      Simulated Sensor
                    </span>
                  )}
                  {!alert.is_read && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      Unread
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {alert.message}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  {new Date(alert.created_at).toLocaleString()}
                </p>
              </div>
            </div>

            {!alert.is_read && (
              <button
                type="button"
                disabled={busyId === alert.id}
                onClick={() => onMarkRead(alert.id)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:self-center dark:border-navy-700 dark:bg-navy-800 dark:text-slate-200 dark:hover:bg-navy-700"
              >
                <Check className="h-3.5 w-3.5" />
                {busyId === alert.id ? 'Updating...' : 'Mark as Read'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
