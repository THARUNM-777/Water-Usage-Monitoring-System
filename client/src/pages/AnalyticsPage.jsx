/**
 * @fileoverview Analytics page with Daily/Weekly/Monthly views, summary stats, charts, and CSV export.
 * Owner: Member 4 — Analytics Developer
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Download, TrendingUp, Award, BarChart2 } from 'lucide-react';
import {
  downloadAnalyticsCsv,
  fetchCategoryAnalytics,
  fetchDailyAnalytics,
  fetchMonthlyAnalytics,
  fetchWeeklyAnalytics,
} from '../features/analytics/analyticsService';
import { ConsumptionBarChart } from '../features/analytics/ConsumptionBarChart';
import { ConsumptionLineChart } from '../features/analytics/ConsumptionLineChart';
import { CategoryBreakdownChart } from '../features/analytics/CategoryBreakdownChart';
import { StatCard } from '../components/StatCard';
import { CardSkeleton, PanelSkeleton } from '../components/LoadingSkeleton';
import { ErrorBanner } from '../components/EmptyState';
import { useToast } from '../services/toastContext';

const PERIODS = [
  { key: 'daily', label: 'Daily (14 Days)' },
  { key: 'weekly', label: 'Weekly (8 Weeks)' },
  { key: 'monthly', label: 'Monthly (6 Months)' },
];

export function AnalyticsPage() {
  const [period, setPeriod] = useState('daily');
  const [daily, setDaily] = useState(null);
  const [weekly, setWeekly] = useState(null);
  const [monthly, setMonthly] = useState(null);
  const [categories, setCategories] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const loadAnalytics = useCallback(async () => {
    try {
      setError('');
      const [d, w, m, c] = await Promise.all([
        fetchDailyAnalytics(14),
        fetchWeeklyAnalytics(8),
        fetchMonthlyAnalytics(6),
        fetchCategoryAnalytics(),
      ]);
      setDaily(d);
      setWeekly(w);
      setMonthly(m);
      setCategories(c);
    } catch (err) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExport = async () => {
    try {
      setExporting(true);
      await downloadAnalyticsCsv();
      addToast({
        title: 'CSV Report Exported',
        message: 'Downloaded water consumption report from stored records.',
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Export Failed', message: err.message, type: 'error' });
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={3} />
        <PanelSkeleton height="h-80" />
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={loadAnalytics} />;
  }

  const activeData =
    period === 'daily'
      ? daily?.series || []
      : period === 'weekly'
      ? weekly?.series || []
      : monthly?.series || [];

  const periodTotal =
    period === 'daily'
      ? daily?.summary?.totalLitres || 0
      : period === 'weekly'
      ? weekly?.summary?.totalLitres || 0
      : monthly?.summary?.totalLitres || 0;

  const periodAverage =
    period === 'daily'
      ? daily?.summary?.averageDailyLitres || 0
      : period === 'weekly'
      ? weekly?.summary?.averageWeeklyLitres || 0
      : monthly?.summary?.averageMonthlyLitres || 0;

  const highestDay = daily?.summary?.highestDay;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-navy-800 dark:bg-navy-900">
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPeriod(p.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                period === p.key
                  ? 'bg-aqua-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-navy-800 dark:text-slate-300 dark:hover:bg-navy-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 disabled:opacity-50 dark:bg-aqua-600 dark:hover:bg-aqua-700"
        >
          <Download className="h-4 w-4" />
          {exporting ? 'Exporting...' : 'Export CSV Report'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Period Total Consumption"
          value={`${periodTotal} L`}
          subtitle={`Calculated from stored SQLite records (${period})`}
          icon={BarChart2}
          accent="blue"
        />
        <StatCard
          title={`Average ${period === 'daily' ? 'Daily' : period === 'weekly' ? 'Weekly' : 'Monthly'} Usage`}
          value={`${periodAverage} L`}
          subtitle="Mean consumption per interval"
          icon={TrendingUp}
          accent="emerald"
        />
        <StatCard
          title="Highest Consumption Day"
          value={highestDay ? `${highestDay.totalLitres} L` : '0 L'}
          subtitle={highestDay ? `Recorded on ${highestDay.date}` : 'No records in range'}
          icon={Award}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ConsumptionBarChart
          data={activeData}
          title={`${period.charAt(0).toUpperCase() + period.slice(1)} Consumption (Bar)`}
          subtitle="Volume in Litres grouped by selected interval"
        />
        <ConsumptionLineChart
          data={activeData}
          title={`${period.charAt(0).toUpperCase() + period.slice(1)} Trend (Line)`}
          subtitle="Trajectory across recent intervals"
        />
      </div>

      <CategoryBreakdownChart
        categories={categories?.categories || []}
        totalLitres={categories?.totalLitres || 0}
      />
    </div>
  );
}
