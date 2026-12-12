# File Ownership Manifest (Strict Non-Overlapping Ownership)

Every source file in AquaTrack has **exactly one designated owner**. No file appears in more than one member's package.

## Member 1 — THARUN M (Team Leader) — 25 Files
- `package.json`
- `.env.example`
- `.gitignore`
- `README.md`
- `server/package.json`
- `server/src/app.js`
- `server/src/server.js`
- `server/src/config/env.js`
- `server/src/database/db.js`
- `server/src/database/schema.js`
- `server/src/middleware/errorHandler.js`
- `server/src/middleware/validateRequest.js`
- `server/src/routes/healthRoutes.js`
- `server/src/routes/dashboardRoutes.js`
- `server/src/services/dashboardService.js`
- `server/tests/integration.test.js`
- `docs/AquaTrack.postman_collection.json`
- `docs/ARCHITECTURE.md`
- `docs/API_DOCUMENTATION.md`
- `docs/TEAM_ROLES.md`
- `docs/FILE_OWNERSHIP.md`
- `docs/GITHUB_WORKFLOW.md`
- `docs/INSTALLATION.md`
- `docs/TESTING.md`
- `docs/VIVA_QUESTIONS.md`

## Member 2 — Dashboard & Frontend Developer — 19 Files
- `client/package.json`
- `client/index.html`
- `client/vite.config.js`
- `client/tailwind.config.js`
- `client/postcss.config.js`
- `client/src/main.jsx`
- `client/src/App.jsx`
- `client/src/index.css`
- `client/src/services/apiClient.js`
- `client/src/services/themeContext.jsx`
- `client/src/services/toastContext.jsx`
- `client/src/components/Layout.jsx`
- `client/src/components/Sidebar.jsx`
- `client/src/components/Header.jsx`
- `client/src/components/StatCard.jsx`
- `client/src/components/LoadingSkeleton.jsx`
- `client/src/components/EmptyState.jsx`
- `client/src/components/WaterTankVisual.jsx`
- `client/src/pages/DashboardPage.jsx`

## Member 3 — Monitoring & Usage Developer — 14 Files
- `server/src/services/sensorSimulator.js`
- `server/src/services/usageService.js`
- `server/src/routes/usageRoutes.js`
- `server/src/routes/sensorRoutes.js`
- `server/src/sockets/sensorSocket.js`
- `server/tests/monitoringUsage.test.js`
- `client/src/features/monitoring/monitoringService.js`
- `client/src/features/monitoring/SimulationControls.jsx`
- `client/src/features/monitoring/LiveSensorChart.jsx`
- `client/src/features/usage/usageService.js`
- `client/src/features/usage/UsageFormModal.jsx`
- `client/src/features/usage/UsageTable.jsx`
- `client/src/pages/LiveMonitoringPage.jsx`
- `client/src/pages/UsageRecordsPage.jsx`

## Member 4 — Analytics Developer — 9 Files
- `server/src/services/analyticsService.js`
- `server/src/services/csvExportService.js`
- `server/src/routes/analyticsRoutes.js`
- `server/tests/analytics.test.js`
- `client/src/features/analytics/analyticsService.js`
- `client/src/features/analytics/ConsumptionBarChart.jsx`
- `client/src/features/analytics/ConsumptionLineChart.jsx`
- `client/src/features/analytics/CategoryBreakdownChart.jsx`
- `client/src/pages/AnalyticsPage.jsx`

## Member 5 — Alerts & Settings Developer — 11 Files
- `server/src/services/settingsService.js`
- `server/src/services/alertService.js`
- `server/src/routes/settingsRoutes.js`
- `server/src/routes/alertRoutes.js`
- `server/tests/alertsSettings.test.js`
- `client/src/features/alerts/alertsService.js`
- `client/src/features/alerts/AlertList.jsx`
- `client/src/features/settings/settingsService.js`
- `client/src/features/settings/SettingsForm.jsx`
- `client/src/pages/AlertsPage.jsx`
- `client/src/pages/SettingsPage.jsx`

**Total Tracked Source Files:** `25 + 19 + 14 + 9 + 11 = 78 files` (0 overlaps).
