# Performance results

Median of 5 runs (Lighthouse: 3 runs). Improvement = (initial - optimized) / initial.

| Metric | Initial | Optimized | Improvement |
| --- | ---: | ---: | ---: |
| First render of the page, ms | 1,606.4 | 18.6 | 98.8% |
| Sort: click to next paint, ms | 2,480 | 24 | 99.0% |
| Sort: React render time, ms | 1,490.3 | 4.5 | 99.7% |
| Search: slowest key press, ms | 1,360 | 32 | 97.6% |
| Search: React render time for 9 letters, ms | 10,461.8 | 20.2 | 99.8% |
| Flag one row: click to next paint, ms | 1,560 | 16 | 99.0% |
| Flag one row: rows rendered | 5,000 | 1 | 100.0% |
| DOM elements | 70,093 | 369 | 99.5% |
| JavaScript heap, MB | 35.3 | 10.6 | 70.0% |
| JavaScript for the first screen (gzip), kB | 330.6 | 195.1 | 41.0% |
| Login page ready (slow network), ms | 2,574 | 1,828 | 29.0% |
| Lighthouse: Total Blocking Time, ms | 139.5 | 113 | 19.0% |
| Lighthouse: First Contentful Paint, ms | 758.9 | 764.3 | -0.7% |
| Lighthouse: performance score | 99 | 99 | 0.0% |

## Effect of each technique

Median of 3 runs for the experiments. Values: click to next paint, ms.

| Version | First render | Sort | Slowest key press | Flag one row | Rows rendered on flag | DOM elements |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Initial | 1,606.4 | 2,480 | 1,360 | 1,560 | 5,000 | 70,093 |
| Virtualization only | 1,133.2 | 1,128 | 1,168 | 1,104 | 19 | 361 |
| Data processing only | 500.1 | 1,328 | 224 | 432 | 5,000 | 70,093 |
| Data processing + memo/useCallback | 511.5 | 928 | 152 | 72 | 1 | 70,101 |
| All techniques | 18.6 | 24 | 32 | 16 | 1 | 369 |
