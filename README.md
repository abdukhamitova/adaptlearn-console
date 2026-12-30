# AdaptLearn Researcher Console

Modular React SPA for **Assignment 1 — Design and Implementation of a Modular Frontend Application Architecture**.

The application is the web console of my master's thesis prototype
*"Development of a Model and Method for Intelligent Adaptation of Educational Content for Mobile Learning Systems Based on Learner Behavior Analysis"*.
Learners use a mobile app (timed test blocks; Mathematics answered by handwriting, History of Kazakhstan by keyboard).
The researcher uses this console to analyse learner behaviour, manage content blocks and tune the adaptation rules.

![Architecture](docs/architecture.png)

## Features (functional modules)

| Module | What it does | Assignment requirement |
|---|---|---|
| `auth` | Login, route guard, researcher profile | Authentication & profile |
| `dashboard` | KPIs, accuracy trend, decision distribution, topic mastery | Dashboard & analytics, data visualization |
| `learners` | Per-learner behaviour analytics (accuracy, response time, mastery, input mode, risk) | Analytics, data visualization |
| `attempts` | Log of 5,000 attempts: search, filters, sorting, flags, topic chart (Assignment 2) | Data-intensive table |
| `content` | Kanban board of content blocks: draft → review → published, create/delete | Project / task management |
| `adaptation` | Adaptation rule parameters + live decision simulator | Business logic of the thesis |
| `notifications` | Server alerts + events from other modules, unread counter | Notifications |
| `settings` | Theme, notification toggle, API error simulation | User settings |

## Assignment 2: performance optimization

| Metric (5,000 rows) | Initial (branch `a2-initial-version`) | Optimized (`main`) |
|---|---:|---:|
| Sort: click to next paint | 2,480 ms | 24 ms |
| Rows rendered when one row is flagged | 5,000 | 1 |
| DOM elements | 70,093 | 369 |
| JavaScript for the first screen (gzip) | 330.6 kB | 195.1 kB |

All results, screenshots and how to repeat the measurements: [docs/performance](docs/performance/README.md).

![React DevTools Profiler, optimized version](docs/performance/screenshots/react-profiler-flame-optimized.png)

## Tech stack

- React 18 + Vite 5
- Redux Toolkit (slices, `createAsyncThunk`, entity adapters, memoised selectors, listener middleware)
- React Router 6 (pages loaded with `React.lazy` + `Suspense`)
- react-window (list virtualization)
- Recharts (charts)
- Mock Service Worker 2 (mock REST API in the browser)
- Vitest (unit tests for business logic and reducers)

## Installation and running

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

Demo login: `researcher@aitu.edu.kz` / `demo123`

Other commands:

```bash
npm test           # 22 unit tests (business logic + reducers)
npm run build      # production build into dist/
npm run analyze    # build + bundle treemap
npm run build:profile  # production build with React Profiler
npm run preview    # serve the production build (mock API works here too)
```

## How to demonstrate the requirements

1. **Loading / success / error states** — every page shows a spinner while the mock API responds (350–800 ms).
   Open *Settings → Simulate API errors*, then press *Refresh* on the Dashboard: the error state with *Try again* appears.
2. **Communication between independent components** — publish a block in *Content blocks* or save rules in
   *Adaptation rules*: the bell counter in the header increases and a message appears in *Notifications*.
   The `content` and `adaptation` features do not import `notifications`; the link is made in `src/app/listeners.js`.
3. **Business logic separated from UI** — `src/features/adaptation/lib/adaptationEngine.js` is a pure function
   used by the simulator, by the mock server and by the unit tests.

## Project structure

See [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).

## Data

All learner data are **simulated** (seeded generator in `src/mocks/data.js`) — no real personal data.
