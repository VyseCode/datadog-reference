# SignalDeck

SignalDeck is a local, Datadog-inspired observability console built as a reference app. It has an overview dashboard, log search, APM trace explorer and detail timelines, and editable threshold monitors. The name, mark, UI, and sample content are original; the app does not use external logos or downloaded assets.

## Run locally

Requirements: Node.js 22+ and a local MongoDB server.

```bash
npm install
cp .env.example .env.local
npm run seed
npm run dev
```

Open [http://127.0.0.1:4001](http://127.0.0.1:4001). The app binds to loopback only. The default MongoDB database is `datadog_ref`; override `MONGODB_URI` for tests, for example:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/datadog_ref_test npm run seed
```

`npm run seed` uses `$setOnInsert` upserts for the overview dashboard and its example monitors. Re-running it preserves edits and never drops, clears, or replaces a database. Sample logs, metrics, and traces are generated locally by deterministic fixtures; they are demonstration data, not live telemetry.

## Features

- Overview with summary signals, SVG time-series charts, time-range selection, recent events, and saved widget visibility/order.
- Logs explorer with text search, service and severity facets, and range filtering.
- Trace list with search/service/range filters plus per-trace span waterfall details.
- Monitor create/edit and enable/disable controls, with status calculated against the local seeded metric values.
- Responsive navigation, loading/empty/error states, and validated JSON API routes.
- MongoDB persistence for dashboard layout and monitors; no auth or third-party integrations.

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Local API

- `GET/PUT /api/dashboards`
- `GET /api/metrics?range=15m|1h|6h|24h`
- `GET /api/logs?q=&service=&level=&range=`
- `GET /api/traces?q=&service=&range=`
- `GET /api/traces/:id`
- `GET/POST /api/monitors`
- `PATCH /api/monitors/:id`

All API and database access is local to this app. No account credentials or secrets are needed.
