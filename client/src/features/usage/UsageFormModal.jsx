/**
 * @fileoverview Add / Edit Water Usage Record modal form with validation.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const CATEGORIES = ['Kitchen', 'Bathroom', 'Garden', 'Washing', 'Other'];

export function UsageFormModal({ isOpen, initialRecord, onClose, onSubmit, submitting }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Kitchen');
  const [amountLitres, setAmountLitres] = useState('');
  const [recordedAt, setRecordedAt] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialRecord) {
        setTitle(initialRecord.title || '');
        setCategory(initialRecord.category || 'Kitchen');
        setAmountLitres(String(initialRecord.amount_litres || ''));
        setRecordedAt(
          initialRecord.recorded_at
            ? new Date(initialRecord.recorded_at).toISOString().slice(0, 16)
            : new Date().toISOString().slice(0, 16)
        );
        setNotes(initialRecord.notes || '');
      } else {
        setTitle('');
        setCategory('Kitchen');
        setAmountLitres('');
        setRecordedAt(new Date().toISOString().slice(0, 16));
        setNotes('');
      }
      setFormError('');
    }
  }, [isOpen, initialRecord]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Title is required.');
      return;
    }
    const litres = Number(amountLitres);
    if (!Number.isFinite(litres) || litres <= 0) {
      setFormError('Amount in litres must be greater than 0.');
      return;
    }
    setFormError('');
    onSubmit({
      title: title.trim(),
      category,
      amount_litres: litres,
      recorded_at: recordedAt ? new Date(recordedAt).toISOString() : new Date().toISOString(),
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-navy-800 dark:bg-navy-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-navy-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {initialRecord ? 'Edit Usage Record' : 'Add Water Usage Record'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {formError && (
            <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Title / Activity
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Morning Kitchen Dishwashing"
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Volume (Litres)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={amountLitres}
                onChange={(e) => setAmountLitres(e.target.value)}
                placeholder="e.g., 45"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={recordedAt}
              onChange={(e) => setRecordedAt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional remarks..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-navy-700 dark:text-slate-300 dark:hover:bg-navy-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-aqua-600 px-4 py-2 text-xs font-semibold text-white hover:bg-aqua-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : initialRecord ? 'Update Record' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
