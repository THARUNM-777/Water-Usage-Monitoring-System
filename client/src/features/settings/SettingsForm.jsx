/**
 * @fileoverview Validated settings configuration form for thresholds, tank capacity, simulation interval, and theme.
 * Owner: Member 5 — Alerts and Settings Developer
 */
import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';

export function SettingsForm({ initialSettings, onSubmit, saving }) {
  const [form, setForm] = useState({
    daily_limit: 500,
    tank_capacity: 2000,
    low_water_threshold: 20,
    high_flow_threshold: 25,
    simulation_interval_ms: 2000,
    theme: 'light',
  });

  useEffect(() => {
    if (initialSettings) {
      setForm({
        daily_limit: initialSettings.daily_limit ?? 500,
        tank_capacity: initialSettings.tank_capacity ?? 2000,
        low_water_threshold: initialSettings.low_water_threshold ?? 20,
        high_flow_threshold: initialSettings.high_flow_threshold ?? 25,
        simulation_interval_ms: initialSettings.simulation_interval_ms ?? 2000,
        theme: initialSettings.theme ?? 'light',
      });
    }
  }, [initialSettings]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      daily_limit: Number(form.daily_limit),
      tank_capacity: Number(form.tank_capacity),
      low_water_threshold: Number(form.low_water_threshold),
      high_flow_threshold: Number(form.high_flow_threshold),
      simulation_interval_ms: Number(form.simulation_interval_ms),
      theme: form.theme,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900"
    >
      <div className="mb-6 border-b border-slate-100 pb-4 dark:border-navy-800">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Monitoring Thresholds & Preferences
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          All settings are persisted directly in the SQLite database.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Daily Consumption Limit (Litres)
          </label>
          <input
            type="number"
            min="10"
            max="100000"
            value={form.daily_limit}
            onChange={(e) => handleChange('daily_limit', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            required
          />
          <p className="mt-1 text-[11px] text-slate-400">Triggers a warning if daily usage reaches this target.</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Tank Capacity (Litres)
          </label>
          <input
            type="number"
            min="50"
            max="1000000"
            value={form.tank_capacity}
            onChange={(e) => handleChange('tank_capacity', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            required
          />
          <p className="mt-1 text-[11px] text-slate-400">Maximum tank volume used to clamp sensor levels.</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Low Water Alert Threshold (%)
          </label>
          <input
            type="number"
            min="1"
            max="95"
            value={form.low_water_threshold}
            onChange={(e) => handleChange('low_water_threshold', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            required
          />
          <p className="mt-1 text-[11px] text-slate-400">
            Alert triggers below {Math.round((form.tank_capacity * form.low_water_threshold) / 100)} L.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            High Flow Alert Threshold (L/min)
          </label>
          <input
            type="number"
            min="1"
            max="500"
            step="0.5"
            value={form.high_flow_threshold}
            onChange={(e) => handleChange('high_flow_threshold', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            required
          />
          <p className="mt-1 text-[11px] text-slate-400">Triggers a high-flow alert above this flow rate.</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Simulation Interval (ms)
          </label>
          <input
            type="number"
            min="500"
            max="60000"
            step="500"
            value={form.simulation_interval_ms}
            onChange={(e) => handleChange('simulation_interval_ms', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            required
          />
          <p className="mt-1 text-[11px] text-slate-400">Delay between simulated sensor ticks (500–60000 ms).</p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Default Theme Preference
          </label>
          <select
            value={form.theme}
            onChange={(e) => handleChange('theme', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
          >
            <option value="light">Light Theme</option>
            <option value="dark">Dark Navy Theme</option>
          </select>
          <p className="mt-1 text-[11px] text-slate-400">Synchronizes across page reloads.</p>
        </div>
      </div>

      <div className="mt-6 flex justify-end border-t border-slate-100 pt-4 dark:border-navy-800">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-aqua-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-aqua-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving Settings...' : 'Save Configuration'}
        </button>
      </div>
    </form>
  );
}
