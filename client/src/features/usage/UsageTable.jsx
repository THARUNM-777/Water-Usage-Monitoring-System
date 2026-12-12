/**
 * @fileoverview Responsive water usage records table with edit and delete controls.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import React from 'react';
import { Pencil, Trash2, Droplets } from 'lucide-react';
import { EmptyState } from '../../components/EmptyState';

const CATEGORY_COLORS = {
  Kitchen: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  Bathroom: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300',
  Garden: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Washing: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  Other: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
};

export function UsageTable({ records, onEdit, onDelete, onAddClick }) {
  if (!records || records.length === 0) {
    return (
      <EmptyState
        title="No usage records found"
        description="Try adjusting your search or category filter, or log a new water usage entry."
        icon={Droplets}
        action={
          onAddClick && (
            <button
              type="button"
              onClick={onAddClick}
              className="rounded-xl bg-aqua-600 px-4 py-2 text-xs font-semibold text-white hover:bg-aqua-700"
            >
              Add Usage Record
            </button>
          )
        }
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-navy-800 dark:bg-navy-900">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-navy-800">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-navy-950/60 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3.5">Activity</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Volume</th>
              <th className="px-5 py-3.5">Recorded At</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-navy-800">
            {records.map((rec) => (
              <tr key={rec.id} className="transition hover:bg-slate-50/70 dark:hover:bg-navy-800/40">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900 dark:text-white">{rec.title}</p>
                  {rec.notes && (
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{rec.notes}</p>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      CATEGORY_COLORS[rec.category] || CATEGORY_COLORS.Other
                    }`}
                  >
                    {rec.category}
                  </span>
                </td>
                <td className="px-5 py-3.5 font-bold text-aqua-700 dark:text-aqua-400">
                  {rec.amount_litres} L
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                  {new Date(rec.recorded_at).toLocaleString()}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(rec)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-aqua-50 hover:text-aqua-600 dark:hover:bg-navy-800 dark:hover:text-aqua-400"
                      title="Edit record"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(rec)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-navy-800 dark:hover:text-rose-400"
                      title="Delete record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
