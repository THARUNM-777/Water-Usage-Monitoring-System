# Testing & Verification Guide

## 1. Automated Backend & Integration Tests

Run all four member test suites from the project root:

```bash
npm test
```

Individual test files (using Node.js built-in `node:test`):
- `server/tests/integration.test.js` (Member 1): Server startup, `/api/health`, `/api/dashboard`, 404 handling, SQLite persistence across server/DB restarts.
- `server/tests/monitoringUsage.test.js` (Member 3): Usage CRUD, invalid input rejection (`400`), sensor consumption formula `flowRate * elapsedTime` with no double-counting, tank `[0, capacity]` clamping, simulation start/stop/reset, Socket.IO `sensor:update`.
- `server/tests/analytics.test.js` (Member 4): Daily/weekly/monthly calculations from stored SQLite records, category totals, highest consumption day, average consumption, RFC-4180 CSV export.
- `server/tests/alertsSettings.test.js` (Member 5): Settings validation & persistence, daily usage alert trigger, low tank alert, high flow alert, simulated continuous-flow leakage alert, alert filtering, mark-as-read.

---

## 2. Frontend Production Build Check

```bash
npm run build
```

Verifies Vite bundling, JSX compilation, Tailwind CSS generation, and import resolution across all 6 pages.

---

## 3. Postman Collection Testing

Import `docs/AquaTrack.postman_collection.json` into Postman, ensure `npm run dev` is running, and execute the requests across Health, Dashboard, Usage, Sensors, Analytics, Alerts, and Settings.

---

## 4. Manual UI & Responsive Checklist

1. **Dashboard (`/`)**: Verify KPIs, 7-day chart, animated tank wave, recent usage, and alerts load without errors.
2. **Live Monitoring (`/monitoring`)**: Click **Start Simulation**, observe live L/min updates and tank percentage drop via Socket.IO; click **Simulate Leak** and verify leak alert after ~20s; click **Stop Simulation** and **Reset Tank**.
3. **Usage Records (`/usage`)**: Add a record, edit it, search by keyword, filter by category (`Kitchen`, `Bathroom`, `Garden`, `Washing`, `Other`), delete it.
4. **Analytics (`/analytics`)**: Switch between Daily / Weekly / Monthly tabs and click **Export CSV Report**.
5. **Alerts (`/alerts`)**: Filter by type & read status, click **Mark as Read**, confirm unread badge count decreases.
6. **Settings (`/settings`)**: Update daily limit / capacity / theme, refresh page, confirm values persist from SQLite.
7. **Mobile Responsiveness**: Resize browser to `< 1024px` (e.g., `375x812`) and verify hamburger button opens the mobile navigation drawer cleanly.
