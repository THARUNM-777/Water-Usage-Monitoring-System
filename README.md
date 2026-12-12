# AquaTrack — Water Usage Monitoring System

A full-stack academic mini-project built with **React (Vite)**, **Tailwind CSS**, **Recharts**, **Node.js**, **Express.js**, **Socket.IO**, and **SQLite** (`node:sqlite`).

> **Note on Sensor Data:** AquaTrack includes a virtual backend water sensor simulator (`SIM-ESP32-01`) for live flow and tank telemetry over Socket.IO. All live readings are clearly labeled as **Simulated Data**—no physical hardware is required, though the simulator exposes `ingestExternalReading()` for future ESP32 hardware integration.

---

## Key Features

- **Dashboard Overview**: Today's consumption vs daily target, weekly consumption, remaining tank water, live flow rate, 7-day trend chart, animated water tank gauge, recent usage records, and active alerts.
- **Live Monitoring**: Real-time Socket.IO streaming of simulated flow rate (L/min), tank level (Litres & %), cumulative consumption (computed cleanly without double-counting), and Start / Stop / Leak-Test / Reset controls.
- **Usage Records**: Full CRUD (`Kitchen`, `Bathroom`, `Garden`, `Washing`, `Other`) with search, category filter, and SQLite persistence.
- **Analytics & CSV Export**: Daily, weekly, and monthly bar/line charts, category breakdown donut chart, average consumption, highest consumption day, and one-click CSV report export.
- **Alerts & Thresholds**: Daily limit warnings, low tank level alerts, high flow alerts, and simulated possible leakage detection, with read-state tracking and filters.
- **Settings & Themes**: Configurable thresholds, tank capacity, simulation interval, and Light / Dark Navy theme persisted in SQLite.

---

## Quick Start

```bash
# 1. Copy environment template (optional; defaults work out of the box)
cp .env.example .env

# 2. Install all workspace dependencies (root, client, server)
npm install

# 3. Start both backend (port 3001) and frontend (port 5173)
npm run dev
```

- **Frontend URL:** http://localhost:5173
- **Backend API URL:** http://localhost:3001/api/health

### Run Tests & Production Build

```bash
npm test
npm run build
```

---

## Documentation Index

- [Architecture Overview](docs/ARCHITECTURE.md)
- [REST API & Socket.IO Documentation](docs/API_DOCUMENTATION.md)
- [Team Roles & Responsibilities](docs/TEAM_ROLES.md)
- [File Ownership Manifest](docs/FILE_OWNERSHIP.md)
- [GitHub Collaboration Workflow](docs/GITHUB_WORKFLOW.md)
- [Installation Guide](docs/INSTALLATION.md)
- [Render Free Web Service Deployment](docs/DEPLOYMENT_RENDER.md)
- [Testing Guide](docs/TESTING.md)
- [Viva Questions & Answers](docs/VIVA_QUESTIONS.md)
- [Postman Collection](docs/AquaTrack.postman_collection.json)
