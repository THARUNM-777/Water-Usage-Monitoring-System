/**
 * @fileoverview Alerts center page with alert type, severity, and read-status filters.
 * Owner: Member 5 — Alerts and Settings Developer
 */
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { fetchAlerts, markAlertRead } from '../features/alerts/alertsService';
import { AlertList } from '../features/alerts/AlertList';
import { PanelSkeleton } from '../components/LoadingSkeleton';
import { ErrorBanner } from '../components/EmptyState';
import { useToast } from '../services/toastContext';

export function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const loadAlerts = useCallback(async () => {
    try {
      setError('');
      const data = await fetchAlerts({ type: typeFilter, status: statusFilter });
      setAlerts(data.alerts || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, statusFilter]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleMarkRead = async (id) => {
    try {
      setBusyId(id);
      await markAlertRead(id);
      addToast({ title: 'Alert Acknowledged', message: 'Marked as read.', type: 'success' });
      await loadAlerts();
    } catch (err) {
      addToast({ title: 'Update Failed', message: err.message, type: 'error' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-navy-800 dark:bg-navy-900">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-slate-200"
          >
            <option value="all">All Alert Types</option>
            <option value="daily_limit">Daily Limit Warnings</option>
            <option value="low_tank">Low Tank Warnings</option>
            <option value="high_flow">High Flow Alerts</option>
            <option value="possible_leak">Possible Leakage Alerts</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="unread">Unread Only</option>
            <option value="read">Read Only</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {unreadCount} Unread
          </span>
          <button
            type="button"
            onClick={loadAlerts}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-200 dark:hover:bg-navy-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadAlerts} />}

      {loading ? (
        <PanelSkeleton height="h-64" />
      ) : (
        <AlertList alerts={alerts} onMarkRead={handleMarkRead} busyId={busyId} />
      )}
    </div>
  );
}
