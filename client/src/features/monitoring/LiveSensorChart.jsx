/**
 * @fileoverview Real-time rolling Recharts telemetry chart for Flow Rate and Tank Percentage.
 * Owner: Member 3 — Monitoring and Usage Developer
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
  Legend,
} from 'recharts';

export function LiveSensorChart({ history }) {
  const chartData = history.map((item) => ({
    time: new Date(item.recorded_at).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    flowRate: Number(item.flow_rate_lpm),
    tankPct: Number(item.tank_percentage),
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-navy-800 dark:bg-navy-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Live Simulated Flow & Tank Level Telemetry
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Streaming updates received via WebSocket (Socket.IO) — Simulated readings
          </p>
        </div>
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-navy-800 dark:text-slate-300">
          Last {chartData.length} ticks
        </span>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.35} />
            <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="#64748b" />
            <YAxis
              yAxisId="flow"
              tick={{ fontSize: 11 }}
              stroke="#0ea5e9"
              label={{ value: 'L/min', angle: -90, position: 'insideLeft', fontSize: 11 }}
            />
            <YAxis
              yAxisId="tank"
              orientation="right"
              domain={[0, 100]}
              tick={{ fontSize: 11 }}
              stroke="#10b981"
              label={{ value: 'Tank %', angle: 90, position: 'insideRight', fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #334155',
                backgroundColor: '#0f1b33',
                color: '#fff',
              }}
            />
            <Legend />
            <Line
              yAxisId="flow"
              type="monotone"
              dataKey="flowRate"
              name="Flow Rate (L/min)"
              stroke="#0ea5e9"
              strokeWidth={2.5}
              dot={false}
              isAnimationActive={false}
            />
            <Line
              yAxisId="tank"
              type="monotone"
              dataKey="tankPct"
              name="Tank Level (%)"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
