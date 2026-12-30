"""Builds docs/performance/RESULTS.md from the measurement files."""
import json, pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'docs/performance'
load = lambda n: json.loads((P / 'data' / f'{n}.json').read_text())
a, b, lh = load('initial'), load('optimized'), load('lighthouse')
ia, ib, la, lb = a['interactions'], b['interactions'], a['loading'], b['loading']
fmt = lambda v: f'{v:,.1f}'.rstrip('0').rstrip('.')
rows = [
    ('First render of the page, ms', ia['firstRenderMs'], ib['firstRenderMs']),
    ('Sort: click to next paint, ms', ia['sort']['latencyMs'], ib['sort']['latencyMs']),
    ('Sort: React render time, ms', ia['sort']['renderMs'], ib['sort']['renderMs']),
    ('Search: slowest key press, ms', ia['type']['latencyMs'], ib['type']['latencyMs']),
    ('Search: React render time for 9 letters, ms', ia['type']['renderMs'], ib['type']['renderMs']),
    ('Flag one row: click to next paint, ms', ia['flag']['latencyMs'], ib['flag']['latencyMs']),
    ('Flag one row: rows rendered', ia['flag']['rowRenders'], ib['flag']['rowRenders']),
    ('DOM elements', ia['domNodes'], ib['domNodes']),
    ('JavaScript heap, MB', ia['heapMB'], ib['heapMB']),
    ('JavaScript for the first screen (gzip), kB', la['jsGzipKB'], lb['jsGzipKB']),
    ('Login page ready (slow network), ms', la['loginReadyMs'], lb['loginReadyMs']),
    ('Lighthouse: Total Blocking Time, ms', lh['initial']['TBT'], lh['optimized']['TBT']),
    ('Lighthouse: First Contentful Paint, ms', lh['initial']['FCP'], lh['optimized']['FCP']),
    ('Lighthouse: performance score', lh['initial']['score'], lh['optimized']['score']),
]
out = ['# Performance results', '', 'Median of 5 runs (Lighthouse: 3 runs). Improvement = (initial - optimized) / initial.', '',
       '| Metric | Initial | Optimized | Improvement |', '| --- | ---: | ---: | ---: |']
for n, x, y in rows:
    out.append(f'| {n} | {fmt(x)} | {fmt(y)} | {(x - y) / x * 100:.1f}% |')
out += ['', '## Effect of each technique', '', 'Median of 3 runs for the experiments. Values: click to next paint, ms.', '',
        '| Version | First render | Sort | Slowest key press | Flag one row | Rows rendered on flag | DOM elements |', '| --- | ---: | ---: | ---: | ---: | ---: | ---: |']
for t, n in [('Initial', 'initial'), ('Virtualization only', 'exp-virt'), ('Data processing only', 'exp-data'),
             ('Data processing + memo/useCallback', 'exp-memo'), ('All techniques', 'optimized')]:
    i = load(n)['interactions']
    out.append(f"| {t} | {fmt(i['firstRenderMs'])} | {fmt(i['sort']['latencyMs'])} | {fmt(i['type']['latencyMs'])} | {fmt(i['flag']['latencyMs'])} | {fmt(i['flag']['rowRenders'])} | {fmt(i['domNodes'])} |")
(P / 'RESULTS.md').write_text('\n'.join(out) + '\n')
print('\n'.join(out))
