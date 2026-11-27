# Experimental Full-Stack Setup

Use only the experimental repositories:

- `Emon-lite/backend_test11`
- `Emon-lite/sql-explorer_test1`

Do not clone, change, push to, or deploy the original production repositories as part of this workflow.

## 1. Start the backend

From the experimental backend checkout:

```bash
python -m venv .venv
source .venv/bin/activate                 # Windows: .venv\\Scripts\\activate
python -m pip install -r requirements.txt
export FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
python app.py
```

The Flask development server listens on `http://127.0.0.1:5000` by default. `DATABASE_PATH` may be set to choose a local SQLite file; otherwise the backend creates `database/learning.db` alongside `app.py`. The public HTTP API is read-only. The sample database reset helper is not exposed as an HTTP mutation.

`backend_test11/.env.example` is a reference for environment variables; the backend does not automatically load a `.env` file. Export the values in the shell or set them in the process manager.

## 2. Start the frontend

From `sql-explorer_test1/frontend`:

```bash
npm ci
cp .env.example .env
npm run dev
```

Vite sends same-origin `/api/*` requests through its development proxy to `http://127.0.0.1:5000`. The `.env.example` sets `VITE_USE_MOCK_API=false`, so the backend is used by default. Mock responses can be enabled explicitly for local UI work with `VITE_USE_MOCK_API=true`; mock mode is forcibly disabled in production builds.

To point the frontend at a separately hosted backend intentionally, set `VITE_API_BASE_URL` to that backend's origin and configure `FRONTEND_ORIGINS` on the backend. Leave `VITE_API_BASE_URL` blank for the local Vite proxy.

## 3. Verify

Backend tests (contract, examples, security, and CORS):

```bash
cd backend_test11
python -m unittest discover -s tests -v
```

Frontend API mapping tests, lint, and production build:

```bash
cd sql-explorer_test1/frontend
npm test
npm run lint
npm run build
```

For an HTTP proxy smoke test with both servers running:

```bash
curl http://localhost:5173/api/topics
curl http://localhost:5173/api/datasets
```

## 4. Deployment boundary

No deployment or production configuration is performed here. A separately hosted frontend must provide an explicit `VITE_API_BASE_URL` to its experimental backend; the empty base URL is intended for same-origin local development through Vite's proxy, not for an unconfigured hosted deployment.
