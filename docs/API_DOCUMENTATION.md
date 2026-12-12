# AquaTrack REST API & Socket.IO Documentation

Base URL (local development): `http://localhost:3001/api` (or `/api` via Vite proxy on port `5173`).

All JSON responses follow a standard envelope:
```json
{
  "success": true,
  "data": {}
}
```
Errors return appropriate HTTP status codes (`400`, `404`, `500`) with:
```json
{
  "success": false,
  "error": { "message": "Validation error message", "statusCode": 400 }
}
```

---

## 1. Health & Dashboard (Owner: Member 1 — THARUN M)

### `GET /api/health`
Check Express server and SQLite connectivity.
- **Parameters:** None
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "AquaTrack API",
    "database": "connected",
    "uptimeSeconds": 18,
    "timestamp": "2026-12-12T08:10:00.000Z"
  }
}
```

### `GET /api/dashboard`
Aggregated dashboard metrics, 7-day consumption series, recent usage, and active alerts.
- **Parameters:** None
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "todayConsumption": 343,
    "weeklyConsumption": 2368,
    "tankCapacity": 2000,
    "remainingWater": 1620,
    "tankPercentage": 81,
    "flowRate": 0,
    "dailyTarget": 500,
    "lowWaterThreshold": 20,
    "highFlowThreshold": 25,
    "isSimulated": true,
    "simulationRunning": false,
    "recentUsage": [],
    "weeklyChart": [],
    "currentAlerts": [],
    "unreadAlertsCount": 1
  }
}
```

---

## 2. Usage Records (Owner: Member 3)

### `GET /api/usage`
List usage records with optional search and filtering.
- **Query Params:** `search`, `category` (`All | Kitchen | Bathroom | Garden | Washing | Other`), `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`), `limit` (default `200`).
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "records": [
      {
        "id": 1,
        "title": "Morning Dishwashing & Cooking",
        "category": "Kitchen",
        "amount_litres": 68,
        "recorded_at": "2026-12-12T07:30:00.000Z",
        "notes": "Breakfast prep",
        "source": "manual"
      }
    ],
    "totalCount": 1,
    "totalLitres": 68
  }
}
```

### `POST /api/usage`
Create a new usage record and evaluate daily consumption alerts.
- **Body:** `{ "title": "Garden Watering", "category": "Garden", "amount_litres": 45, "recorded_at": "2026-12-12T10:00:00.000Z", "notes": "Optional" }`
- **Response (`201 Created`):** `{ "success": true, "data": { ... }, "triggeredAlert": null }`

### `PUT /api/usage/:id`
Update an existing usage record.
- **Path Param:** `id` (positive integer)
- **Body:** Partial or full usage fields (`title`, `category`, `amount_litres`, `recorded_at`, `notes`).
- **Response (`200 OK`):** `{ "success": true, "data": { ... }, "triggeredAlert": null }`

### `DELETE /api/usage/:id`
Delete a usage record by ID.
- **Path Param:** `id` (positive integer)
- **Response (`200 OK`):** `{ "success": true, "data": { ... }, "message": "Usage record deleted successfully" }`

---

## 3. Virtual Sensor & Simulation Controls (Owner: Member 3)

### `GET /api/sensors/latest`
Return latest simulated sensor state and tank metrics.
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "isRunning": false,
    "isSimulated": true,
    "deviceId": "SIM-ESP32-01",
    "flowRateLpm": 0,
    "tankLevelLitres": 1620,
    "tankCapacityLitres": 2000,
    "tankPercentage": 81,
    "cumulativeConsumptionLitres": 0
  }
}
```

### `GET /api/sensors/history`
Return recent persisted sensor readings.
- **Query Param:** `limit` (1–200, default `50`)
- **Response (`200 OK`):** `{ "success": true, "data": [ ... ] }`

### `POST /api/simulation/start`
Start background virtual sensor ticks.
- **Body (optional):** `{ "leakMode": false }`
- **Response (`200 OK`):** `{ "success": true, "data": { "isRunning": true, ... }, "message": "Simulated sensor stream started" }`

### `POST /api/simulation/stop`
Stop background virtual sensor ticks.
- **Response (`200 OK`):** `{ "success": true, "data": { "isRunning": false, ... }, "message": "Simulated sensor stream stopped" }`

### `POST /api/simulation/reset`
Refill tank to full configured capacity and reset cumulative counters.
- **Response (`200 OK`):** `{ "success": true, "data": { "tankLevelLitres": 2000, "tankPercentage": 100, ... } }`

---

## 4. Analytics & Export (Owner: Member 4)

### `GET /api/analytics/daily`
Daily consumption series, average daily usage, and highest consumption day.
- **Query Param:** `days` (default `14`, max `90`)
- **Response (`200 OK`):** `{ "success": true, "data": { "days": 14, "series": [...], "summary": { "totalLitres": 2700, "averageDailyLitres": 192.86, "highestDay": { ... } } } }`

### `GET /api/analytics/weekly`
Weekly aggregated totals.
- **Query Param:** `weeks` (default `8`)
- **Response (`200 OK`):** `{ "success": true, "data": { "weeks": 8, "series": [...], "summary": { "totalLitres": ..., "averageWeeklyLitres": ... } } }`

### `GET /api/analytics/monthly`
Monthly aggregated totals.
- **Query Param:** `months` (default `6`)
- **Response (`200 OK`):** `{ "success": true, "data": { "months": 6, "series": [...], "summary": { "totalLitres": ..., "averageMonthlyLitres": ... } } }`

### `GET /api/analytics/categories`
Breakdown across `Kitchen`, `Bathroom`, `Garden`, `Washing`, and `Other`.
- **Response (`200 OK`):** `{ "success": true, "data": { "totalLitres": ..., "categories": [...] } }`

### `GET /api/analytics/export`
Download RFC-4180 CSV report generated from stored SQLite `usage_records`.
- **Query Params:** Optional `category`, `startDate`, `endDate`.
- **Response (`200 OK`, `text/csv`):** CSV attachment stream.

---

## 5. Alerts & Settings (Owner: Member 5)

### `GET /api/alerts`
List alert history with optional filters.
- **Query Params:** `type` (`all | daily_limit | low_tank | high_flow | possible_leak`), `status` (`all | read | unread`), `severity` (`all | info | warning | critical`).
- **Response (`200 OK`):** `{ "success": true, "data": { "alerts": [...], "unreadCount": 1 } }`

### `PATCH /api/alerts/:id/read`
Mark an alert as read (`is_read = 1`).
- **Path Param:** `id` (positive integer)
- **Response (`200 OK`):** `{ "success": true, "data": { "id": 1, "is_read": 1, ... } }`

### `GET /api/settings`
Fetch active system configuration from SQLite.
- **Response (`200 OK`):** `{ "success": true, "data": { "id": 1, "daily_limit": 500, "tank_capacity": 2000, "low_water_threshold": 20, "high_flow_threshold": 25, "simulation_interval_ms": 2000, "theme": "light" } }`

### `PUT /api/settings`
Update and persist monitoring settings.
- **Body:** Any subset of `daily_limit`, `tank_capacity`, `low_water_threshold`, `high_flow_threshold`, `simulation_interval_ms`, `theme` (`light | dark`).
- **Response (`200 OK`):** `{ "success": true, "data": { ... }, "message": "Settings updated successfully" }`

---

## 6. Socket.IO Events (Owner: Member 3)

- **Server → Client `sensor:update`**: Broadcast on every simulation tick or external reading with `{ isRunning, isSimulated, flowRateLpm, tankLevelLitres, tankPercentage, cumulativeConsumptionLitres, latestReading }`.
- **Server → Client `simulation:status`**: Emitted when simulation starts, stops, or resets.
- **Server → Client `alert:new`**: Emitted immediately when a usage record or sensor tick triggers a new threshold/leak alert.
- **Client → Server `sensor:request_snapshot`**: Requests an immediate `sensor:update` snapshot.
