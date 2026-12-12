/**
 * @fileoverview Main responsive dashboard layout shell wrapping all pages.
 * Owner: Member 2 — Dashboard and Frontend Developer
 */
import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { apiRequest } from '../services/apiClient';

const ROUTE_TITLES = {
  '/': 'Dashboard Overview',
  '/monitoring': 'Live Sensor Monitoring',
  '/usage': 'Water Usage Records',
  '/analytics': 'Consumption Analytics',
  '/alerts': 'Alerts & Warnings',
  '/settings': 'System Settings',
};

export function Layout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [adminProtectionEnabled, setAdminProtectionEnabled] = useState(false);
  const location = useLocation();

  const pageTitle = ROUTE_TITLES[location.pathname] || 'AquaTrack';

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      try {
        const healthRes = await apiRequest('/api/health');
        const alertsRes = await apiRequest('/api/alerts?status=unread');
        if (active) {
          setBackendOnline(true);
          setAdminProtectionEnabled(Boolean(healthRes?.data?.adminProtectionEnabled));
          setUnreadAlerts(alertsRes?.data?.unreadCount || 0);
        }
      } catch {
        if (active) setBackendOnline(false);
      }
    };

    checkStatus();
    const timer = setInterval(checkStatus, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950">
      <Sidebar
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        unreadAlerts={unreadAlerts}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          title={pageTitle}
          onOpenMenu={() => setDrawerOpen(true)}
          backendOnline={backendOnline}
          unreadAlerts={unreadAlerts}
          adminProtectionEnabled={adminProtectionEnabled}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={location.pathname} className="page-transition mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
