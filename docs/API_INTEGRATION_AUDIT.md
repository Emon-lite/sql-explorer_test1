# Frontend-to-Backend API Integration Audit

Scope: the experimental repositories `Emon-lite/sql-explorer_test1` and `Emon-lite/backend_test11` only. The original `VU-Database-Project` repositories were not accessed or modified. No deployment was performed.

## Feature-to-backend mapping

| Frontend feature | Frontend behavior | Backend functionality | Status |
|---|---|---|---|
| Learn topic catalogue | `LearnPage` groups topic summaries by category | `GET /api/topics` returns all 32 `TopicSummary` records | Integrated |
| Topic briefing | `TopicPage` loads overview, rationale, syntax for both dialects, components, example, variations, and related links | `GET /api/topics/:slug` returns a `TopicDetail` with the frontend's shared fields | Integrated |
| Topic-to-playground launch | The selected topic example and dialect are placed in router state; no API call is needed for navigation | The returned topic example includes its `datasetId` and both dialect queries | Integrated |
| Dataset list / active dataset | `PlaygroundPage` loads the available datasets and displays a picker only when more than one exists | `GET /api/datasets` returns the configured dataset summaries | Integrated; one dataset is currently supplied |
| Schema reference | The collapsible panel renders tables, columns, types, primary keys, and foreign-key references | `GET /api/datasets/:id/schema` introspects the live sample schema | Integrated |
| SQL editor and dialect highlighting | CodeMirror selects MySQL or MSSQL highlighting locally | No endpoint; the dialect is sent with analysis and evaluation requests | Integrated |
| Debounced live query interpretation | Shows detected concepts, clause breakdown, plain-language explanation, and diagnostics | `POST /api/query/analyze` accepts `{ query, dialect, datasetId }` and returns `{ status, datasetId, dialect, concepts, explanation, breakdown, diagnostics }` | Integrated |
| Explicit result reveal | Results are requested only after the user clicks the reveal button | `POST /api/query/evaluate` accepts `{ query, dialect, datasetId }` and returns `{ status: "success", datasetId, dialect, columns, rows, rowCount, truncated? }` | Integrated |
| MySQL/T-SQL row caps | MySQL `LIMIT` and T-SQL `SELECT TOP` are checked separately and produce equivalent results for the supplied examples | Dialect-aware validation and a narrow SQLite compatibility translation | Integrated for the documented subset; not a live vendor engine |
| Starter examples and unsafe-query preset | Presets change the editor contents and use the same analysis/evaluation API as typed SQL | No separate endpoint | Integrated |
| Compare Dialects | Shows static MySQL `LIMIT` and T-SQL `TOP` examples; does not translate or execute the current editor query | **No backend endpoint is required for the existing static-reference feature.** No `/api/query/compare` route was added. | Integrated as reference-only; automatic translation is not implemented |
| Stale-result indicator and loading/error UI | Frontend tracks the query settings used for the last result and surfaces backend errors | No separate endpoint; uses analysis/evaluation responses | Integrated |
| Home page, navigation, editor reset/clear, collapsible panels | Client-side presentation and routing | No endpoint | Frontend-only |

## Endpoint contracts and checks

| Route | Expected result | Backend behavior and verification |
|---|---|---|
| `GET /api/topics` | `TopicSummary[]` | Returns 32 topic summaries sourced from `backend_test11/curriculum.json`. |
| `GET /api/topics/:slug` | `TopicDetail` | Returns a full topic, or a structured `TOPIC_NOT_FOUND` 404. |
| `GET /api/datasets` | `DatasetSummary[]` | Returns the single `university-demo-v1` dataset and its six relations (five tables plus the `HonorStudents` view). |
| `GET /api/datasets/:id/schema` | `DatasetSchema` | Returns live table/column metadata; unknown ids return a structured `UNKNOWN_DATASET` 404. |
| `POST /api/query/analyze` | `AnalyzeQueryResponse` | Validates JSON fields, dialect and dataset; accepts an empty query as `incomplete`; reports semantic/syntax/dialect/sandbox diagnostics without executing mutations. |
| `POST /api/query/evaluate` | `EvaluateQueryResponse` on success; `ApiErrorResponse` on failure | Re-analyzes and compiles the request under read-only restrictions before execution; returns `ResultColumn[]`, `ResultCell[][]`, row count, and truncation metadata. |

Error responses use `{ "status": "error", "error": { "code": "...", "message": "..." } }`, which the frontend API client preserves as an `ApiClientError`.

## Audit findings addressed

1. Live `getTopics()` and `getTopicBySlug()` had always used mocks; all API methods now use the backend unless explicit development mock mode is enabled. The mock module is omitted from production bundles.
2. The backend served only five topics while the frontend contained 32; the backend now serves the full frontend curriculum data.
3. The frontend defaulted to mock mode and a port that did not match Flask; it now defaults to the live API and uses a same-origin Vite `/api` proxy to Flask on port 5000.
4. Dialect handling now gives explicit MySQL/T-SQL diagnostics for `TOP` versus `LIMIT`, T-SQL `EXPLAIN`/`WITH RECURSIVE`, MySQL `FULL OUTER JOIN`/bracket quoting, and T-SQL backtick quoting instead of accepting SQLite-only syntax silently.
5. Analysis and evaluation did not validate the selected dataset or dialect consistently; both now reject unknown values instead of echoing a fake dataset id.
6. Existing backend tests described a lowercase `students` table and write-confirmation behavior that did not match the current schema/security model; they were replaced with contract, integration, dialect, CORS, and security tests.
7. The public query executor previously allowed write operations and the reset route could mutate shared data; the sandbox is now read-only, schema-scoped, single-statement, time-bounded, result-bounded, and restricted to approved SQLite functions. Legacy HTTP query/reset confirmation paths cannot enable writes.
8. CORS no longer hard-codes the old production frontend origin. Local origins are the default and alternate origins must be explicitly configured through `FRONTEND_ORIGINS` (or the legacy singular variable).
9. The Compare Dialects UI previously implied a future comparison API. It now clearly identifies itself as a static reference and does not require a backend endpoint.

## Security boundary

- The educational database contains synthetic sample rows. SQL evaluation enables SQLite `query_only`, an authorizer allowlist, a one-second VM execution budget, a 500-row response cap, and a 10,000-character query cap.
- Reads are restricted to `Department`, `Student`, `Course`, `Enrollment`, `Teacher`, and `HonorStudents`; SQLite catalog access, writes, DDL, transaction control, attachment, and unsupported functions are denied.
- The frontend never has a mutation-confirmation flow. DDL, DML, procedure/trigger, and transaction lesson examples remain instructional and are returned as `unsupported` for live execution.
- The existing legacy `/api/query` route remains read-only for compatibility. `/api/query/confirm` and `/api/reset` return explicit disabled errors; neither mutates the shared data.

## Honest limitations / follow-up

- Only `university-demo-v1` exists today. The client can show a dataset selector if a future backend returns multiple datasets, but no alternate dataset is implemented or claimed.
- “MySQL” and “T-SQL” use SQLite for local query planning/execution. The translator covers the curriculum's tested subset (`TOP`, `LIMIT`, `YEAR`/`MONTH`/`DAY`, T-SQL `ISNULL`/`LEN`, and standard SELECT syntax); it is not a replacement for MySQL or SQL Server and does not promise support for all vendor-specific syntax.
- The Compare Dialects feature does not automatically translate arbitrary SQL. That is a separate product feature and would need a deliberate API design if requested.
- Write execution is intentionally disabled. Enabling it would require isolated per-user databases and authorization/transaction controls; it must not be added to this shared sample database.

## Verification performed

- Backend: `python -m unittest discover -s tests -v` (10 tests; includes all curriculum examples in both dialects, result compatibility, read-only protections, dataset/schema routes, and CORS).
- Frontend: `npm test` (5 API contract tests), `npm run lint`, and `npm run build`.
- Cross-process smoke test: after starting Flask and Vite, `GET /api/topics` and `GET /api/datasets` through the Vite origin.
