/**
 * @fileoverview System Settings page connecting SQLite settings persistence with global theme state.
 * Owner: Member 5 — Alerts and Settings Developer
 */
import React, { useCallback, useEffect, useState } from 'react';
import { fetchSettings, saveSettings } from '../features/settings/settingsService';
import { SettingsForm } from '../features/settings/SettingsForm';
import { PanelSkeleton } from '../components/LoadingSkeleton';
import { ErrorBanner } from '../components/EmptyState';
import { useTheme } from '../services/themeContext';
import { useToast } from '../services/toastContext';

export function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const { setTheme } = useTheme();
  const { addToast } = useToast();

  const loadSettings = useCallback(async () => {
    try {
      setError('');
      const data = await fetchSettings();
      setSettings(data);
    } catch (err) {
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async (payload) => {
    try {
      setSaving(true);
      const updated = await saveSettings(payload);
      setSettings(updated);
      setTheme(updated.theme, false);
      addToast({
        title: 'Settings Saved',
        message: 'Thresholds and preferences updated in SQLite.',
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Save Failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <PanelSkeleton height="h-96" />;
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={loadSettings} />;
  }

  return (
    <div className="mx-auto max-w-4xl">
      <SettingsForm initialSettings={settings} onSubmit={handleSave} saving={saving} />
    </div>
  );
}
