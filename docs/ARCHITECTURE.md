# AquaTrack System Architecture

## 1. High-Level Overview

AquaTrack follows a clean **monorepo** client–server architecture using npm workspaces (`client/` and `server/`):

```
┌───────────────────────────┐       HTTP REST (/api/*)        ┌──────────────────────────────┐
│  React + Vite Frontend    │ ──────────────────────────────► │  Express.js Server (:3001)   │
│  (:5173, Tailwind,        │ ◄────────────────────────────── │  - Routes & Validation       │
│   Recharts, Lucide)       │       Socket.IO (/socket.io)    │  - Business Services         │
└───────────────────────────┘                                 │  - Virtual Sensor Simulator  │
                                                              └──────────────┬───────────────┘
                                                                             │ SQL (node:sqlite)
                                                                             ▼
                                                              ┌──────────────────────────────┐
                                                              │  SQLite Database             │
                                                              │  (server/data/aquatrack.db)  │
                                                              │  - usage_records             │
                                                              │  - sensor_readings           │
                                                              │  - alerts                    │
                                                              │  - settings                  │
                                                              └──────────────────────────────┘
```

## 2. How Frontend, API, Backend, and Database Communicate

1. **Development Proxy (`client/vite.config.js`):**
   - Frontend runs on `http://localhost:5173`.
   - Any browser request to `/api/*` or `/socket.io/*` is proxied by Vite directly to `http://localhost:3001`.
   - This avoids CORS issues in the browser and keeps secrets/environment variables strictly on the server.
2. **REST API Layer (`server/src/routes/`):**
   - Requests pass through `cors()`, `express.json()`, route-specific validation (`validateRequest.js`), and centralized error handling (`errorHandler.js`).
   - Every route delegates business logic to `server/src/services/`.
3. **Real-Time Telemetry (`Socket.IO` + `sensorSimulator.js`):**
   - When the simulation runs, `sensorSimulator.step()` computes elapsed time since the previous tick (`now - lastTickAt`), updates `lastTickAt` atomically to avoid double-counting, calculates `deltaConsumption = flowRateLpm * (elapsedMs / 60000)`, clamps `tankLevelLitres` to `[0, tank_capacity]`, saves the reading to `sensor_readings`, checks `alertService.evaluateSensorAlerts()`, and broadcasts `sensor:update` and `alert:new` to all connected clients.
4. **SQLite Persistence (`server/src/database/db.js` & `schema.js`):**
   - Uses Node.js 24 built-in `node:sqlite` (`DatabaseSync`) with WAL mode enabled for concurrent reads/writes and parameterized prepared statements (`?`) across every query.
   - On startup, `initializeDatabase()` creates all four tables and seeds realistic baseline records only if tables are empty.

## 3. ESP32 Hardware Extensibility

`SensorSimulator.ingestExternalReading(payload)` accepts real hardware payloads (`{ flowRateLpm, tankLevelLitres, deltaConsumptionLitres, deviceId }`) and routes them through the same SQLite persistence, alert evaluation, and Socket.IO broadcast pipeline with `is_simulated = 0`.
