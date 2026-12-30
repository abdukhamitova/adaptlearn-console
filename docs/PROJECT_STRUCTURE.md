# Project structure

```
src/
├── main.jsx                 # starts the mock API (MSW), renders <App/>
├── app/                     # APP LAYER — composition root
│   ├── App.jsx              # Redux Provider, theme, RouterProvider
│   ├── store.js             # combineReducers of all features, reset on logout
│   ├── listeners.js         # listener middleware: cross-feature reactions, persistence
│   ├── router.jsx           # routes, lazy-loaded feature pages, auth guard
│   ├── layout/AppLayout.jsx # shell: sidebar, top bar, notification bell
│   └── styles.css           # design tokens (light/dark) and component styles
├── features/                # FEATURES LAYER — one folder per functional module
│   └── <feature>/
│       ├── index.js         # PUBLIC API: the only file other layers may import
│       ├── api/             # data access: HTTP calls only
│       ├── model/           # Redux slice, async thunks, selectors (state + business flow)
│       ├── lib/             # pure business logic (no React/Redux), unit-tested
│       ├── containers/      # smart components: read store, dispatch actions
│       └── components/      # presentational components: props in, events out
│   ├── auth/  dashboard/  learners/  attempts/  content/  adaptation/  notifications/  settings/
├── shared/                  # SHARED LAYER — domain-agnostic, reused by all features
│   ├── api/httpClient.js    # single fetch wrapper (base URL, token, errors)
│   ├── model/asyncState.js  # one shape for async status + reducer helper
│   ├── hooks/               # useFetchOnMount, useDebouncedValue
│   ├── ui/                  # Card, StatCard, Button, Badge, AsyncBoundary, PageHeader
│   │   └── charts/          # LineChartCard, BarChartCard, PieChartCard
│   ├── perf/                # render counters and Profiler callback, active with ?perf=1
│   └── lib/                 # format.js, storage.js
└── mocks/                   # DATA LAYER for development
    ├── data.js              # seeded simulated learners, attempts, content
    ├── attemptLog.js        # 5,000 simulated attempts for the attempt log
    ├── handlers.js          # REST endpoints with latency and error simulation
    └── browser.js           # MSW worker setup
```

## Dependency rules

1. `app` → may import any feature, **only through its `index.js`**.
2. `features/X` → may import its own folders and `shared`. **Never another feature.**
3. `shared` → imports nothing from `features` or `app`.
4. Inside a feature: `containers` → `components` (props) and `model`; `model` → `api` and `lib`; `lib` depends on nothing.

## Layers inside a feature (example: `content`)

| Layer | File | Responsibility |
|---|---|---|
| Data access | `api/contentApi.js` | `GET/POST/PATCH/DELETE /api/content` |
| Business logic | `lib/workflow.js` | allowed status transitions, validation, input mode by subject |
| State | `model/contentSlice.js` | entity adapter, thunks, `condition` check, board selector |
| Container | `containers/ContentPage.jsx` | connects store ↔ UI |
| Presenters | `components/ContentBoard.jsx`, `ContentCard.jsx`, `ContentForm.jsx` | rendering only |
