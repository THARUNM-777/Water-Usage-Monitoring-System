/**
 * @fileoverview Animated water tank visualization with wave motion, threshold indicator, and capacity metrics.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React from 'react';
import { Waves } from 'lucide-react';

export function WaterTankVisual({
  levelLitres = 0,
  capacityLitres = 2000,
  percentage = 0,
  lowThresholdPct = 20,
  isSimulated = true,
  compact = false,
}) {
  const safePct = Math.min(100, Math.max(0, Number(percentage) || 0));
  const isLow = safePct <= Number(lowThresholdPct || 20);
  const fillColor = isLow
    ? 'from-amber-400 to-rose-500'
    : 'from-aqua-400 via-aqua-500 to-blue-600';

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className={`relative overflow-hidden rounded-3xl border-4 border-slate-200 bg-slate-100 shadow-inner dark:border-navy-700 dark:bg-navy-950 ${
          compact ? 'h-48 w-36' : 'h-64 w-44'
        }`}
      >
        {/* Low-level threshold dashed line */}
        <div
          className="absolute inset-x-0 z-20 border-t-2 border-dashed border-amber-500/80 pointer-events-none"
          style={{ bottom: `${Math.min(95, Math.max(5, lowThresholdPct))}%` }}
          title={`Low water alert threshold (${lowThresholdPct}%)`}
        >
          <span className="absolute right-1.5 -top-4 rounded bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-semibold text-white">
            Min {lowThresholdPct}%
          </span>
        </div>

        {/* Liquid fill body */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-b ${fillColor} transition-all duration-700 ease-out`}
          style={{ height: `${safePct}%` }}
        >
          {/* Animated SVG wave crest */}
          {safePct > 2 && (
            <div className="absolute -top-4 left-0 w-[200%] overflow-hidden opacity-85">
              <svg
                viewBox="0 0 200 20"
                preserveAspectRatio="none"
                className="tank-wave h-5 w-full fill-current text-white/30"
              >
                <path d="M0,10 C25,0 50,20 75,10 C100,0 125,20 150,10 C175,0 200,20 200,10 L200,20 L0,20 Z" />
              </svg>
            </div>
          )}
        </div>

        {/* Center percentage overlay */}
        <div className="relative z-30 flex h-full flex-col items-center justify-center text-center drop-shadow-sm">
          <Waves
            className={`mb-1 h-5 w-5 ${
              safePct > 55 ? 'text-white' : 'text-aqua-600 dark:text-aqua-400'
            }`}
          />
          <span
            className={`text-2xl font-extrabold ${
              safePct > 45 ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            {safePct.toFixed(1)}%
          </span>
          <span
            className={`mt-0.5 text-xs font-medium ${
              safePct > 45 ? 'text-white/90' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {Number(levelLitres).toFixed(0)} / {Number(capacityLitres).toFixed(0)} L
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
            isLow
              ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
          }`}
        >
          {isLow ? 'Low Tank Warning' : 'Healthy Level'}
        </span>
        {isSimulated && (
          <span className="rounded-full bg-aqua-100 px-2.5 py-0.5 font-medium text-aqua-700 dark:bg-aqua-900/40 dark:text-aqua-300">
            Simulated Sensor
          </span>
        )}
      </div>
    </div>
  );
}
