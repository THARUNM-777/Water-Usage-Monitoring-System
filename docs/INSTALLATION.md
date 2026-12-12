# Installation & Local Setup Guide

## Prerequisites

- **Node.js**: v22+ or v24+ (tested on `v24.18.0`, which provides built-in `node:sqlite` with zero C++ compilation)
- **npm**: v10+ / v11+
- **Git**: Latest version for collaboration

No external database server, Docker container, paid API key, Firebase, or Supabase account is needed.

---

## Setup Steps

1. **Navigate to the project root:**
   ```bash
   cd AquaTrack-Water-Usage-Monitoring-System
   ```

2. **Create `.env` from template (optional):**
   ```bash
   cp .env.example .env
   ```
   Default values:
   - `PORT=3001`
   - `CLIENT_ORIGIN=http://localhost:5173`
   - `DB_PATH=./server/data/aquatrack.db`

3. **Install all dependencies with one root command:**
   ```bash
   npm install
   ```

4. **Start both Backend & Frontend concurrently:**
   ```bash
   npm run dev
   ```
   - Backend Express + Socket.IO server runs on `http://localhost:3001`
   - Frontend Vite + React app runs on `http://localhost:5173`
   - Vite automatically proxies `/api/*` and `/socket.io/*` to `http://localhost:3001`

5. **Production Frontend Build:**
   ```bash
   npm run build
   ```
   Outputs optimized static assets to `client/dist/`.
