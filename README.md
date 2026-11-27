# SQL Explorer (experimental frontend)

An interactive SQL learning interface for **MySQL** and **Microsoft SQL Server (T-SQL)**. It provides topic briefings, a SQL playground, live query analysis, an explicit result reveal action, dataset schema reference, and a static dialect comparison.

## Experimental repositories

- Frontend: `Emon-lite/sql-explorer_test1`
- Backend: `Emon-lite/backend_test11` (Flask + SQLite educational sandbox)

This repository is independent of the original production repositories. Development and review should stay on the experimental repositories and their feature branches; this project does not deploy to production.

## Quick start

See [`docs/SETUP.md`](docs/SETUP.md) for starting the backend and frontend together. The frontend uses the live backend by default; mock data is an opt-in development-only fallback.

## API and audit

- [`docs/API_INTEGRATION_AUDIT.md`](docs/API_INTEGRATION_AUDIT.md) — feature-to-endpoint mapping, contracts, security boundaries, and remaining limitations.
- [`docs/FRONTEND_SPECIFICATION.md`](docs/FRONTEND_SPECIFICATION.md) — frontend architecture and API types.
- [`docs/IMPLEMENTATION_NOTES.md`](docs/IMPLEMENTATION_NOTES.md) — verified behavior and test commands.
