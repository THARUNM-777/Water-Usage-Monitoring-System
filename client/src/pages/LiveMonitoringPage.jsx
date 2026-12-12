/**
 * @fileoverview Live Monitoring page displaying real-time Socket.IO simulated sensor metrics.
 * Owner: Member 3 — Monitoring and Usage Developer
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Gauge, Droplets, Cpu, Activity, Wifi, WifiOff } from 'lucide-react';
import {
  createSensorSocket,
  getLatestSensorStatus,
  getSensorHistory,
  resetSimulation,
  startSimulation,
  stopSimulation,
} from '../features/monitoring/monitoringService';
import { SimulationControls } from '../features/monitoring/SimulationControls';
import { LiveSensorChart } from '../features/monitoring/LiveSensorChart';
import { StatCard } from '../components/StatCard';
import { WaterTankVisual } from '../components/WaterTankVisual';
import { CardSkeleton, PanelSkeleton } from '../components/LoadingSkeleton';
import { ErrorBanner } from '../components/EmptyState';
import { useToast } from '../services/toastContext';
import { apiRequest } from '../services/apiClient';

export function LiveMonitoringPage() {
  const [sensor, setSensor] = useState(null);
  const [history, setHistory] = useState([]);
  const [lowThresholdPct, setLowThresholdPct] = useState(20);
  const [socketConnected, setSocketConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const loadInitial = useCallback(async () => {
    try {
      setError('');
      const [latest, hist, settingsRes] = await Promise.all([
        getLatestSensorStatus(),
        getSensorHistory(35),
        apiRequest('/api/settings'),
      ]);
      setSensor(latest);
      setHistory(hist);
      if (settingsRes?.data?.low_water_threshold) {
        setLowThresholdPct(Number(settingsRes.data.low_water_threshold));
      }
    } catch (err) {
      setError(err.message || 'Failed to load live sensor telemetry');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitial();

    const socket = createSensorSocket();

    socket.on('connect', () => {
      setSocketConnected(true);
      socket.emit('sensor:request_snapshot');
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('sensor:update', (payload) => {
      setSensor(payload);
      if (payload.latestReading) {
        setHistory((prev) => [...prev.slice(-34), payload.latestReading]);
      }
    });

    socket.on('simulation:status', (statusPayload) => {
      setSensor((prev) => ({ ...(prev || {}), ...statusPayload }));
    });

    socket.on('alert:new', (alert) => {
      addToast({
        title: alert.title,
        message: alert.message,
        type: alert.severity === 'critical' ? 'error' : 'warning',
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [loadInitial, addToast]);

  const handleStart = async (leakMode = false) => {
    try {
      setBusy(true);
      const status = await startSimulation(leakMode);
      setSensor((prev) => ({ ...(prev || {}), ...status }));
      addToast({
        title: leakMode ? 'Leak Simulation Started' : 'Simulation Started',
        message: leakMode
          ? 'Streaming continuous simulated flow to test leak detection.'
          : 'Simulated water flow telemetry is now streaming.',
        type: 'info',
      });
    } catch (err) {
      addToast({ title: 'Start Failed', message: err.message, type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleStop = async () => {
    try {
      setBusy(true);
      const status = await stopSimulation();
      setSensor((prev) => ({ ...(prev || {}), ...status }));
      addToast({
        title: 'Simulation Stopped',
        message: 'Simulated sensor stream paused.',
        type: 'info',
      });
    } catch (err) {
      addToast({ title: 'Stop Failed', message: err.message, type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    try {
      setBusy(true);
      const status = await resetSimulation();
      setSensor((prev) => ({ ...(prev || {}), ...status }));
      const hist = await getSensorHistory(35);
      setHistory(hist);
      addToast({
        title: 'Tank Reset',
        message: 'Tank refilled to configured capacity and counters cleared.',
        type: 'success',
      });
    } catch (err) {
      addToast({ title: 'Reset Failed', message: err.message, type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <CardSkeleton count={4} />
        <PanelSkeleton height="h-80" />
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={loadInitial} />;
  }

  return (
    <div className="space-y-6">
      <SimulationControls
        isRunning={Boolean(sensor?.isRunning)}
        leakSimulationMode={Boolean(sensor?.leakSimulationMode)}
        busy={busy}
        onStart={handleStart}
        onStop={handleStop}
        onReset={handleReset}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Simulated Flow Rate"
          value={`${sensor?.flowRateLpm ?? 0} L/min`}
          subtitle="Instantaneous pipe flow (Simulated)"
          icon={Gauge}
          accent="blue"
          badge="Simulated"
        />
        <StatCard
          title="Tank Water Level"
          value={`${sensor?.tankLevelLitres ?? 0} L`}
          subtitle={`${sensor?.tankPercentage ?? 0}% of ${sensor?.tankCapacityLitres ?? 2000} L`}
          icon={Droplets}
          accent="navy"
          badge="Simulated"
        />
        <StatCard
          title="Total Sim. Consumption"
          value={`${sensor?.cumulativeConsumptionLitres ?? 0} L`}
          subtitle="Integrated over elapsed time (no double-count)"
          icon={Activity}
          accent="emerald"
          badge="Simulated"
        />
        <StatCard
          title="Sensor Socket Status"
          value={socketConnected ? 'Connected' : 'Disconnected'}
          subtitle={`Device ID: ${sensor?.deviceId || 'SIM-ESP32-01'}`}
          icon={socketConnected ? Wifi : WifiOff}
          accent={socketConnected ? 'emerald' : 'rose'}
          badge={sensor?.isRunning ? 'Streaming' : 'Standby'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-navy-800 dark:bg-navy-900">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Simulated Tank Gauge
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Clamped [0, {sensor?.tankCapacityLitres ?? 2000} L]
              </p>
            </div>
            <Cpu className="h-5 w-5 text-aqua-500" />
          </div>

          <WaterTankVisual
            levelLitres={sensor?.tankLevelLitres ?? 0}
            capacityLitres={sensor?.tankCapacityLitres ?? 2000}
            percentage={sensor?.tankPercentage ?? 0}
            lowThresholdPct={lowThresholdPct}
            isSimulated
          />
        </div>

        <div className="lg:col-span-2">
          <LiveSensorChart history={history} />
        </div>
      </div>
    </div>
  );
}
