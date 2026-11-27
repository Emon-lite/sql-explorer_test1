# Full-Stack Integration Notes

## Verified against the experimental Flask backend

- The Learn index and Topic Detail now use `GET /api/topics` and `GET /api/topics/:slug`; all 32 curriculum entries are served from the backend.
- The Playground loads the available dataset and schema from `GET /api/datasets` and `GET /api/datasets/:id/schema`.
- Debounced analysis and explicit result evaluation use `POST /api/query/analyze` and `POST /api/query/evaluate` with the shared `{ query, dialect, datasetId }` contract.
- The backend handles the read-only SELECT examples from all 32 topic briefings, including the tested MySQL/T-SQL row-limit, date, null-handling, CTE, join, aggregate, subquery, set, window, view, and EXPLAIN cases.
- API error envelopes, unknown dataset/topic handling, dialect mismatch diagnostics, and CORS behavior are covered by backend and frontend tests.
- Mocks are opt-in in development. A production build always uses the backend API; the mock module is lazy-loaded only when development mock mode is enabled.
- SQL execution is read-only, limited to the university sample relations and approved functions, uses a bounded result size and execution budget, and rejects multiple statements and write operations.

## Deliberate limitations

- The backend currently contains **one** dataset (`university-demo-v1`). The frontend can display a dataset picker if more than one is returned, but there is no second dataset to select yet.
- DDL, DML, stored procedure/trigger, and transaction topics remain available as learning briefings. The shared playground deliberately does not execute those mutation statements and returns an `unsupported` diagnostic. This is a security boundary, not a missing write endpoint.
- The Compare Dialects panel is a static reference for MySQL `LIMIT` and T-SQL `TOP`; it does not translate or submit the current query. No comparison endpoint is required for the existing feature. Automatic query translation would be a separate future feature.
- SQL is validated and executed by SQLite after translating the curriculum's MySQL/T-SQL subset. This is not a live MySQL or SQL Server engine, so vendor-specific syntax outside the documented subset is not guaranteed to match either engine.

## Test commands

- Backend: `python -m unittest discover -s tests -v`
- Frontend: `npm test`, `npm run lint`, and `npm run build`
- Local proxy smoke test: with both development servers running, request `/api/topics` and `/api/datasets` from the Vite origin.

See [`API_INTEGRATION_AUDIT.md`](./API_INTEGRATION_AUDIT.md) for the route-by-route contract and feature map.
