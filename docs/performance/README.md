# Performance study (Assignment 2)

Page under test: **Attempt log** (`/attempts`), 5,000 simulated attempts. Numbers: [RESULTS.md](RESULTS.md).

| Version | Git reference |
|---|---|
| Initial, without optimizations | tag `a2-initial` (branch `a2-initial-version`) |
| Optimized | tag `a2-optimized` (branch `main`) |
| Only virtualization | branch `experiment/virtualization-only` |
| Only data processing (one pass + `useMemo`) | branch `experiment/data-processing-only` |
| Data processing + `React.memo` / `useCallback`, no virtualization | branch `experiment/no-virtualization` |

The pages were already lazy-loaded in Assignment 1. For the initial version they were changed to static
imports on purpose, so that the effect of code splitting can be measured.

## Files

- `data/*.json`: raw measurements of every run and medians. `attempt-all-pages-lazy.json` is a rejected variant where LoginPage was lazy too.
- `screenshots/`: React DevTools Profiler, Chrome Performance panel, Lighthouse, bundle treemaps
- `lighthouse/*.html`, `bundle-*.html`: full reports, open in a browser
- `traces/*.json.gz`: unpack and load in Chrome DevTools, Performance tab

## How to repeat

```bash
git checkout a2-initial      # or main
npm install
npm run build                # dist/
npm run build:profile        # dist-profile/, React Profiler works in this production build
npx vite preview --port 4173
npx vite preview --outDir dist-profile --port 4174     # second terminal
pip install playwright && playwright install chromium
python scripts/measure.py my-test 5
```

Manual check: open http://localhost:4174, React DevTools, Profiler, record, click a star in the table.
For readable component names run `npm run dev`.

## Conditions

Headless Chromium on a 2-core Linux machine, window 1366 x 820. Interactions: no throttling. Loading:
1.6 Mbit/s, 150 ms latency, CPU 4x slower. The browser reports event durations with 8 ms steps, and values
under 16 ms are recorded as 16. Results on another computer will be different, the ratio should be similar.
DevTools screenshots were made on builds without minification and include the overhead of the tools.
