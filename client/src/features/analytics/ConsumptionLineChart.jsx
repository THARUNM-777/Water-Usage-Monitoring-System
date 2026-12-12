/**
 * @fileoverview Interactive Recharts Line Chart showing water consumption trajectory.
 * Owner: Member 4 — Analytics Developer
 */
import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function ConsumptionLineChart({ data, title, subtitle }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#64748b" />
            <YAxis tick={{ fontSize: 11 }} stroke="#64748b" unit=" L" />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #334155',
                backgroundColor: '#0f1b33',
                color: '#fff',
              }}
              formatter={(value) => [`${value} L`, 'Consumption']}
            />
            <Line
              type="monotone"
              dataKey="totalLitres"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 3, fill: '#0ea5e9' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
