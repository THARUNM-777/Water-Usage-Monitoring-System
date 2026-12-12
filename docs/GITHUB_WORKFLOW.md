# GitHub Collaboration Workflow (5-Developer Team)

## 1. Repository & Branch Strategy

The team uses two shared branches:
- `main` — Stable, verified production/demo code (managed by Team Leader THARUN M).
- `development` — Active integration branch where all five members push their assigned contributions.

Original college repository reference:
`https://github.com/senthil-prog/Water-Usage-Monitoring-System`

> **Important Note on Empty Professor Repositories:**
> GitHub does not allow forking a completely empty repository (0 commits). If `https://github.com/senthil-prog/Water-Usage-Monitoring-System` is empty or read-only for students:
> 1. **Option A (Fork if populated):** Fork the professor's repository into THARUN M's GitHub account, then invite Members 2–5 as collaborators.
> 2. **Option B (Team-Owned Repository if empty):** THARUN M creates a new repository (e.g., `AquaTrack-Water-Usage-Monitoring-System`) under his GitHub account, pushes the initial scaffold, invites Members 2–5 as collaborators (**Settings → Collaborators → Add people**), and submits the team repository link (or opens a PR if requested by the faculty later).

---

## 2. Step-by-Step Setup by Team Leader (THARUN M)

Run these commands inside the project folder (`gitpro` / repository root) **only after verifying your Git identity**:

```bash
# 1. Initialize Git repository with main branch
git init -b main

# 2. Configure THARUN M's Git identity
git config user.name "THARUNM-777"
git config user.email "taruntarudvg777@gmail.com"

# 3. Connect to your GitHub remote (team repo or forked repo)
git remote add origin https://github.com/<YOUR-USERNAME>/AquaTrack-Water-Usage-Monitoring-System.git

# 4. Stage ONLY Member 1's assigned files (never use `git add .` if staging selectively)
git add package.json .env.example .gitignore README.md server/package.json server/src/app.js server/src/server.js server/src/config/env.js server/src/database/db.js server/src/database/schema.js server/src/middleware/errorHandler.js server/src/middleware/validateRequest.js server/src/routes/healthRoutes.js server/src/routes/dashboardRoutes.js server/src/services/dashboardService.js server/tests/integration.test.js docs/

# 5. Commit and push main, then create development branch
git commit -m "chore(core): initialize AquaTrack monorepo, Express server, SQLite schema, and docs"
git push -u origin main

git checkout -b development
git push -u origin development
```

> **Note:** Wait until all 5 members' files are committed on `development` before running `npm install` & `npm run dev` on a fresh clone, or push the base `main` scaffold cleanly once Member 2–5 have added their files on `development`.

---

## 3. Collaborator Onboarding (Members 2, 3, 4, 5)

1. Accept the GitHub collaborator invitation email from THARUN M.
2. Each student MUST configure their **own** GitHub account & local Git identity (either globally or inside their local repo clone):
   ```bash
   git config user.name "<Member-GitHub-Username>"
   git config user.email "<Member-GitHub-Email>"
   ```
3. Clone the repository and switch to `development`:
   ```bash
   git clone https://github.com/<TEAM-OWNER>/AquaTrack-Water-Usage-Monitoring-System.git
   cd AquaTrack-Water-Usage-Monitoring-System
   git checkout development
   git pull origin development
   ```
4. Copy your assigned files from your `Member-X-*.zip` package into the matching paths (preserving directory structure).
5. Stage **only your assigned files using explicit paths** (never `git add .`):
   ```bash
   git add <explicit-file-1> <explicit-file-2> ...
   git status
   git commit -m "feat(<scope>): implement <module>"
   git pull --rebase origin development
   git push origin development
   ```
   *(Exact per-member `git add` commands are provided inside each member's `MEMBER_X_INSTRUCTIONS.md` file.)*

---

## 4. Team Leader Review & Merge to `main`

Once all 5 members have pushed their assigned packages to `development`:

```bash
git checkout development
git pull origin development
npm install
npm test
npm run build

# After all tests and build pass:
git checkout main
git merge --no-ff development -m "release: integrate all 5 AquaTrack member modules into main"
git push origin main
```
