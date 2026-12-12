/**
 * @fileoverview Simulation start, stop, reset, and leak-test controls with explicit Simulated Data notice.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import React from 'react';
import { Play, Square, RotateCcw, AlertOctagon, Radio } from 'lucide-react';

export function SimulationControls({
  isRunning,
  leakSimulationMode,
  busy,
  onStart,
  onStop,
  onReset,
}) {
  return (
    <div className="rounded-2xl border border-aqua-200/80 bg-gradient-to-r from-aqua-50/80 to-blue-50/70 p-4 dark:border-aqua-900/50 dark:from-navy-900 dark:to-navy-800/80">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-aqua-500/15 text-aqua-600 dark:text-aqua-400">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Virtual ESP32 Sensor Simulator
              </h3>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                Simulated Data — No Physical Hardware
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Generates realistic flow rates and tank levels over Socket.IO. Ready for future ESP32 hardware integration.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isRunning ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => onStart(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-aqua-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-aqua-700 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                Start Simulation
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onStart(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                title="Simulate sustained continuous flow to trigger a possible leak alert after 20s"
              >
                <AlertOctagon className="h-3.5 w-3.5" />
                Simulate Leak
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={onStop}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-50"
            >
              <Square className="h-3.5 w-3.5" />
              Stop Simulation {leakSimulationMode ? '(Leak Mode)' : ''}
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-navy-700 dark:bg-navy-900 dark:text-slate-200 dark:hover:bg-navy-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Tank
          </button>
        </div>
      </div>
    </div>
  );
}
