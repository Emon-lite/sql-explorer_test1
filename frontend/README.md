# SQL Explorer — Frontend

React + TypeScript + Vite interface for the experimental SQL Explorer. It supports MySQL and Microsoft SQL Server (T-SQL) learning examples and connects to the Flask backend in `Emon-lite/backend_test11`.

## Local setup

1. Start the backend on port 5000 (see [`../docs/SETUP.md`](../docs/SETUP.md)).
2. Run:

   ```bash
   npm ci
   cp .env.example .env
   npm run dev
   ```

The frontend uses the live API by default and Vite proxies same-origin `/api/*` requests to the backend. Mock responses are only available when explicitly enabled during development; production builds always use the backend.

## Commands

- `npm test` — frontend API contract tests
- `npm run lint` — ESLint
- `npm run build` — TypeScript check and Vite production build

See [`../docs/API_INTEGRATION_AUDIT.md`](../docs/API_INTEGRATION_AUDIT.md) for the feature-to-endpoint map and known limitations.
