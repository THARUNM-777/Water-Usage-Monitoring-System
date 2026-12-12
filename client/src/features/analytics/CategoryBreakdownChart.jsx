/**
 * @fileoverview Interactive category breakdown Donut chart & percentage breakdown list.
 * Owner: Member 4 — Analytics Developer
 */
import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

const PIE_COLORS = ['#0ea5e9', '#3b82f6', '#10b981', '#f59e0b', '#64748b'];

export function CategoryBreakdownChart({ categories = [], totalLitres = 0 }) {
  const nonZero = categories.filter((c) => c.totalLitres > 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
      <div className="mb-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Category Breakdown
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Distribution across all stored records ({totalLitres} L total)
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-2">
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero.length > 0 ? nonZero : [{ category: 'No Data', totalLitres: 1 }]}
                dataKey="totalLitres"
                nameKey="category"
                innerRadius={55}
                outerRadius={88}
                paddingAngle={3}
              >
                {(nonZero.length > 0 ? nonZero : [{ category: 'No Data' }]).map((entry, idx) => (
                  <Cell
                    key={entry.category}
                    fill={nonZero.length > 0 ? PIE_COLORS[idx % PIE_COLORS.length] : '#cbd5e1'}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f1b33',
                  color: '#fff',
                }}
                formatter={(value) => [`${value} L`, 'Volume']}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          {categories.map((item, idx) => (
            <div key={item.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                  />
                  {item.category}
                </span>
                <span className="text-slate-600 dark:text-slate-300">
                  {item.totalLitres} L ({item.percentage}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-800">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${item.percentage}%`,
                    backgroundColor: PIE_COLORS[idx % PIE_COLORS.length],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
