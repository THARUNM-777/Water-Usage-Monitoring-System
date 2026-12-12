/**
 * @fileoverview Main AquaTrack Dashboard showing KPIs, tank level, weekly chart, recent usage, and alerts.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Droplets,
  CalendarDays,
  Gauge,
  Target,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { apiRequest } from '../services/apiClient';
import { StatCard } from '../components/StatCard';
import { WaterTankVisual } from '../components/WaterTankVisual';
import { CardSkeleton, PanelSkeleton } from '../components/LoadingSkeleton';
import { EmptyState, ErrorBanner } from '../components/EmptyState';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setError('');
      const res = await apiRequest('/api/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard summary');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 10000);
    return () => clearInterval(interval);
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={4} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PanelSkeleton height="h-80" />
          </div>
          <PanelSkeleton height="h-80" />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={fetchDashboard} />;
  }

  if (!data) {
    return <EmptyState title="No dashboard metrics yet" />;
  }

  const targetProgress =
    data.dailyTarget > 0
      ? Math.round((data.todayConsumption / data.dailyTarget) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top action strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Real-time overview of household water consumption, storage capacity, and active alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchDashboard}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-navy-800 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Today's Consumption"
          value={`${data.todayConsumption} L`}
          subtitle={`Daily target: ${data.dailyTarget} L (${targetProgress}% used)`}
          icon={Droplets}
          accent={targetProgress >= 100 ? 'rose' : 'blue'}
          progress={targetProgress}
        />
        <StatCard
          title="Weekly Consumption"
          value={`${data.weeklyConsumption} L`}
          subtitle="Last 7 days recorded total"
          icon={CalendarDays}
          accent="navy"
        />
        <StatCard
          title="Remaining Tank Water"
          value={`${data.remainingWater} L`}
          subtitle={`Capacity: ${data.tankCapacity} L (${data.tankPercentage}%)`}
          icon={Target}
          accent={data.tankPercentage <= data.lowWaterThreshold ? 'amber' : 'emerald'}
          badge={data.isSimulated ? 'Simulated' : 'Sensor'}
        />
        <StatCard
          title="Current Flow Rate"
          value={`${data.flowRate} L/min`}
          subtitle={data.simulationRunning ? 'Live simulation active' : 'Simulation paused'}
          icon={Gauge}
          accent="blue"
          badge={data.simulationRunning ? 'Streaming' : 'Idle'}
        />
      </div>

      {/* Weekly Chart + Tank Visualization */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2 dark:border-navy-800 dark:bg-navy-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Consumption Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily water usage (Litres) over the past 7 days
              </p>
            </div>
            <Link
              to="/analytics"
              className="inline-flex items-center gap-1 text-xs font-semibold text-aqua-600 hover:text-aqua-700 dark:text-aqua-400"
            >
              Full Analytics <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.weeklyChart} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashWaterGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" unit=" L" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#0f1b33',
                    color: '#fff',
                  }}
                  formatter={(value) => [`${value} L`, 'Consumption']}
                />
                <Area
                  type="monotone"
                  dataKey="litres"
                  stroke="#0ea5e9"
                  strokeWidth={2.5}
                  fill="url(#dashWaterGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Storage Tank Status
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Capacity: {data.tankCapacity} L
              </p>
            </div>
            <Link
              to="/monitoring"
              className="text-xs font-semibold text-aqua-600 hover:text-aqua-700 dark:text-aqua-400"
            >
              Live View
            </Link>
          </div>
          <div className="my-2">
            <WaterTankVisual
              levelLitres={data.remainingWater}
              capacityLitres={data.tankCapacity}
              percentage={data.tankPercentage}
              lowThresholdPct={data.lowWaterThreshold}
              isSimulated={data.isSimulated}
              compact
            />
          </div>
        </div>
      </div>

      {/* Recent Usage + Current Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Recent Usage Records
            </h3>
            <Link
              to="/usage"
              className="inline-flex items-center gap-1 text-xs font-semibold text-aqua-600 hover:text-aqua-700 dark:text-aqua-400"
            >
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.recentUsage.length === 0 ? (
            <EmptyState title="No usage records" description="Add your first water consumption log." />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-navy-800">
              {data.recentUsage.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-3">
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · {new Date(item.recorded_at).toLocaleString()}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-aqua-50 px-2.5 py-1 text-xs font-bold text-aqua-700 dark:bg-aqua-900/30 dark:text-aqua-300">
                    {item.amount_litres} L
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Current Alerts
            </h3>
            <Link
              to="/alerts"
              className="inline-flex items-center gap-1 text-xs font-semibold text-aqua-600 hover:text-aqua-700 dark:text-aqua-400"
            >
              Alert Center <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {data.currentAlerts.length === 0 ? (
            <EmptyState
              title="All clear"
              description="No active threshold warnings or leak alerts."
              icon={AlertTriangle}
            />
          ) : (
            <div className="space-y-2.5">
              {data.currentAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 ${
                    alert.is_read
                      ? 'border-slate-100 bg-slate-50/70 opacity-75 dark:border-navy-800 dark:bg-navy-950/40'
                      : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/50 dark:bg-amber-950/20'
                  }`}
                >
                  <AlertTriangle
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      alert.severity === 'critical'
                        ? 'text-rose-500'
                        : alert.severity === 'warning'
                        ? 'text-amber-500'
                        : 'text-aqua-500'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {alert.title}
                      </p>
                      {!alert.is_read && (
                        <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                      {alert.message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
