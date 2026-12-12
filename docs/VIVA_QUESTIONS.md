# AquaTrack Viva Questions & Answers

1. **Q: Why did you choose SQLite (`node:sqlite`) instead of Firebase or external cloud databases?**
   **A:** SQLite runs embedded inside the Node.js process with zero external API keys, zero network latency, and full local ACID persistence in a single file (`server/data/aquatrack.db`). Using Node 24's built-in `node:sqlite` also avoids native C++ build tool dependencies.

2. **Q: How do the React frontend and Express backend communicate during local development?**
   **A:** Vite runs on port `5173` and proxies `/api/*` HTTP requests and `/socket.io/*` WebSocket connections to Express on port `3001`. This keeps client requests relative (`/api/...`) and prevents exposing backend secrets.

3. **Q: How does the virtual sensor calculate water consumption without double-counting?**
   **A:** On each simulation tick, `SensorSimulator.step()` measures exact elapsed time `elapsedMs = now - lastTickAt`, immediately advances `lastTickAt = now`, and integrates `delta = flowRateLpm * (elapsedMs / 60000)`. Each time slice is integrated exactly once, and `delta` is capped at the remaining `tankLevelLitres`.

4. **Q: How do you ensure the tank water level never goes negative or exceeds capacity?**
   **A:** Every update clamps the tank level with `Math.max(0, Math.min(capacity, nextLevel))`, and when `tankLevelLitres <= 0`, simulated flow drops to `0 L/min`.

5. **Q: How can real ESP32 hardware replace the simulator in the future?**
   **A:** `SensorSimulator.ingestExternalReading(payload)` accepts real sensor payloads (`flowRateLpm`, `tankLevelLitres`, `deltaConsumptionLitres`, `deviceId`), marks `is_simulated = 0`, and reuses the exact same SQLite persistence, alert checks, and Socket.IO broadcast pipeline.

6. **Q: How do you prevent SQL injection in the backend?**
   **A:** Every database query in `db.js` uses `db.prepare(sql)` with positional `?` placeholders (`stmt.all(...params)`, `stmt.run(...params)`), never string-interpolating user input into SQL.

7. **Q: How are duplicate alert notifications prevented during live simulation?**
   **A:** `alertService.js` implements a per-alert-type cooldown window (`createAlertWithCooldown`) that checks the timestamp of the latest alert of the same type before inserting a new one.

8. **Q: Why does the Analytics page compute totals from `usage_records` rather than hardcoded values?**
   **A:** All daily, weekly, monthly, category breakdown, average, and highest-day metrics are dynamically aggregated via parameterized SQL `SUM` / `GROUP BY` queries over `usage_records`, and CSV exports stream live database rows.
