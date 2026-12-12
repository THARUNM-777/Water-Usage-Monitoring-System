/**
 * @fileoverview Water Usage Records management page (search, category filter, CRUD).
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import {
  createUsage,
  deleteUsage,
  fetchUsageRecords,
  updateUsage,
} from '../features/usage/usageService';
import { UsageTable } from '../features/usage/UsageTable';
import { UsageFormModal } from '../features/usage/UsageFormModal';
import { PanelSkeleton } from '../components/LoadingSkeleton';
import { ErrorBanner } from '../components/EmptyState';
import { useToast } from '../services/toastContext';

const FILTER_CATEGORIES = ['All', 'Kitchen', 'Bathroom', 'Garden', 'Washing', 'Other'];

export function UsageRecordsPage() {
  const [records, setRecords] = useState([]);
  const [totalLitres, setTotalLitres] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { addToast } = useToast();

  const loadRecords = useCallback(async () => {
    try {
      setError('');
      const data = await fetchUsageRecords({ search, category });
      setRecords(data.records || []);
      setTotalLitres(data.totalLitres || 0);
    } catch (err) {
      setError(err.message || 'Failed to load usage records');
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const timer = setTimeout(loadRecords, 200);
    return () => clearTimeout(timer);
  }, [loadRecords]);

  const handleOpenAdd = () => {
    setEditingRecord(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (rec) => {
    setEditingRecord(rec);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    try {
      setSubmitting(true);
      let res;
      if (editingRecord) {
        res = await updateUsage(editingRecord.id, payload);
        addToast({ title: 'Record Updated', message: 'Usage entry saved to SQLite.', type: 'success' });
      } else {
        res = await createUsage(payload);
        addToast({ title: 'Record Added', message: 'New water usage logged.', type: 'success' });
      }
      if (res?.triggeredAlert) {
        addToast({
          title: res.triggeredAlert.title,
          message: res.triggeredAlert.message,
          type: 'warning',
        });
      }
      setModalOpen(false);
      await loadRecords();
    } catch (err) {
      addToast({ title: 'Save Failed', message: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (rec) => {
    try {
      await deleteUsage(rec.id);
      addToast({ title: 'Record Deleted', message: `Removed "${rec.title}".`, type: 'info' });
      await loadRecords();
    } catch (err) {
      addToast({ title: 'Delete Failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-navy-800 dark:bg-navy-900">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search records by title or notes..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-aqua-500 focus:bg-white focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-aqua-500 focus:outline-none dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            >
              {FILTER_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="rounded-xl bg-aqua-50 px-3 py-2 text-xs font-bold text-aqua-700 dark:bg-aqua-900/30 dark:text-aqua-300">
            Filtered Total: {totalLitres} L
          </span>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-aqua-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-aqua-700"
          >
            <Plus className="h-4 w-4" />
            Add Record
          </button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadRecords} />}

      {loading ? (
        <PanelSkeleton height="h-96" />
      ) : (
        <UsageTable
          records={records}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          onAddClick={handleOpenAdd}
        />
      )}

      <UsageFormModal
        isOpen={modalOpen}
        initialRecord={editingRecord}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      />
    </div>
  );
}
