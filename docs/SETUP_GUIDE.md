# BookNest — Setup, Execution & Verification Guide

## Prerequisites

- **Node.js** `>= 18.x` (tested on Node v24)
- **npm** `>= 9.x`
- **Google Chrome** (optional, required for running Playwright E2E browser audits)

---

## 1. Install Dependencies

From the project root (`LIBRARY-MANAGMENT/`):

```bash
npm run install:all
```

Or install each layer individually:

```bash
cd backend && npm install
cd ../frontend && npm install
cd .. && npm install   # Installs Playwright for tests/e2e/
```

---

## 2. Environment Configuration

Copy the backend template and configure environment values in `backend/.env` (never commit `.env` to Git):

```bash
cp backend/.env.example backend/.env
```

Available backend variables (`backend/.env`):
- `PORT=3000` — Port for the Express API server
- `NODE_ENV=development` — Environment mode (`development` or `production`)
- `GEMINI_API_KEY=...` — Optional Google Gemini API key used server-side by `backend/services/chatbotService.js` (Kiara falls back smoothly to catalog + knowledge responses when absent)
- `GEMINI_MODEL=gemini-2.5-flash` — Optional model override

Available frontend build/dev variables (`frontend/.env.example`):
- `VITE_API_BASE_URL=/api`
- `VITE_API_PROXY_TARGET=http://localhost:3000`

---

## 3. Running in Development Mode

Open two terminals from the repository root:

**Terminal 1 — Backend API (`http://localhost:3000`):**
```bash
npm run dev:backend
# or: cd backend && npm start
```

**Terminal 2 — React + Vite Frontend (`http://localhost:5173`):**
```bash
npm run dev
# or: cd frontend && npm run dev
```

Vite proxies `/api/*` requests automatically to `http://localhost:3000` and handles SPA route fallbacks seamlessly on browser refresh.

---

## 4. Production Build & Preview

Build the production React bundle into `frontend/dist/` and serve both UI and REST API from Express:

```bash
npm run build
npm run start:prod
```

Then open **http://localhost:3000**.

---

## 5. Verification & Test Commands

### Frontend Unit & Component Tests (Jest + React Testing Library)
```bash
npm test
# Runs 6 suites inside frontend/src/tests/ cleanly in jsdom
```

### Backend REST & Kiara Chatbot API Tests
Ensure `npm run dev:backend` (or `npm start`) is running on port `3000`, then run:
```bash
npm run test:api
```

### Full-Stack End-to-End Playwright Browser Audit
Build `frontend/dist` (`npm run build`), start the server on port `3000` (`npm run dev:backend`), and run:
```bash
npm run test:e2e
```

---

## 6. Deployment Preparation (Localhost -> Cloud)

The repository is configured (not pre-deployed) for two deployment topologies:

### Option A: Unified Express + Built React SPA (`render.yaml`)
- Uses `render.yaml` (`npm run install:all && npm run build` followed by `npm run start:prod`) with `/api/health` readiness check.
- Express serves `frontend/dist/` directly with SPA fallback routing on `/{*splat}` and mounts `/api/*` on the same origin.

### Option B: Split Frontend & Backend Hosting (`frontend/vercel.json` & `frontend/public/_redirects`)
- **Frontend (Vercel / Netlify):** Deploy `frontend/` with build command `npm run build`, output directory `dist`, environment variable `VITE_API_BASE_URL=https://<your-backend-host>/api`. SPA rewrites in `frontend/vercel.json` and `frontend/public/_redirects` keep nested/dynamic routes working on direct page reloads.
- **Backend (Render / Railway / Node VM):** Deploy `backend/` with `NODE_ENV=production`, `PORT`, `GEMINI_API_KEY` (optional), and `CORS_ORIGIN=https://<your-frontend-host>`.

### Continuous Integration (`.github/workflows/ci.yml`)
- Automated workflow runs on `push` and `pull_request` to `main`/`master` to verify `frontend` Jest suites, Vite production bundle compilation, and `backend/server.js` syntax.
