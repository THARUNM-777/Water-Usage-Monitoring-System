# Deploying AquaTrack on Render (Free Web Service)

AquaTrack is configured for single-service full-stack deployment on **Render** using `render.yaml`:
Express serves the compiled React frontend from `client/dist`, handles React Router SPA refreshes, exposes all `/api/*` REST endpoints, and runs Socket.IO on the same origin and `PORT`.

---

## 1. Render Configuration Overview (`render.yaml`)

- **Service Type:** `web` (`plan: free`, `runtime: node`)
- **Node.js Version:** `24.18.0` (required for Node's built-in `node:sqlite`, also pinned in `.node-version` and `package.json` `engines.node`)
- **Build Command:** `npm install --include=dev && npm run build`
  *(Includes devDependencies such as Vite and Tailwind CSS during build even when `NODE_ENV=production`.)*
- **Start Command:** `npm start` (binds Express + Socket.IO to `0.0.0.0:$PORT`)
- **Health Check Path:** `/api/health`
- **Auto-Generated Security Key:** `ADMIN_API_KEY` (`generateValue: true`)

---

## 2. Public API Security (`ADMIN_API_KEY`)

Because the deployed URL is publicly accessible, sensitive state-modifying endpoints are protected by `server/src/middleware/security.js`:

- **Protected endpoints:**
  - `DELETE /api/usage/:id`
  - `POST /api/simulation/reset`
  - `PUT /api/settings`
- **Additional hardening:**
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, and disabled `x-powered-by`.
  - Per-IP sliding-window rate limiting (`240 requests/minute`) on `/api/*` with `trust proxy` enabled for Render's reverse proxy.
- **How to unlock Admin actions in the UI on Render:**
  1. Open your Render Web Service → **Environment** and copy the auto-generated **`ADMIN_API_KEY`** value.
  2. Open your live AquaTrack URL and click the **Admin Lock** button in the top header.
  3. Paste `ADMIN_API_KEY` to unlock Delete, Reset Tank, and Save Settings for your browser session (`sessionStorage`).

---

## 3. SQLite Ephemeral Storage Limitation on Render Free Tier

> **Important Limitation:** Render's **Free** Web Service uses an **ephemeral filesystem** (Persistent Disks require a paid Render plan).
>
> - While your service is awake, SQLite (`./server/data/aquatrack.db`) persists all usage records, sensor readings, alerts, and settings normally.
> - When the free instance spins down due to inactivity (~15 minutes), restarts, or redeploys, Render resets the local disk and AquaTrack automatically re-initializes and seeds a fresh SQLite database on next startup.
> - For permanent cloud persistence across restarts, either upgrade to a Render plan with a Persistent Disk mounted at `/opt/render/project/src/server/data`, or migrate the DB adapter to a managed database.

---

## 4. Deploying via Blueprint (`render.yaml`)

1. Push your updated code to `main` on GitHub.
2. In the [Render Dashboard](https://dashboard.render.com/), click **New + → Blueprint**.
3. Connect `THARUNM-777/Water-Usage-Monitoring-System`, select branch `main`, and click **Apply**.
4. Wait for the build & `/api/health` check to turn **Live**, then open your `.onrender.com` URL.
