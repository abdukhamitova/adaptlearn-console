"""Measures rendering, interactions and loading of the Attempt log page.

Usage: python scripts/measure.py <name> [runs]
  dist-profile/ must be served on port 4174 (interactions, React Profiler enabled)
  dist/         must be served on port 4173 (loading)
Result: docs/performance/data/<name>.json (median of all runs + raw values)
"""
import json, pathlib, statistics, sys
from playwright.sync_api import sync_playwright

NAME = sys.argv[1]
RUNS = int(sys.argv[2]) if len(sys.argv) > 2 else 5
OUT = pathlib.Path(__file__).resolve().parent.parent / 'docs/performance/data'
PROFILE, PROD = 'http://localhost:4174', 'http://localhost:4173'

OBSERVER = """
window.__events = [];
new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__events.push(e.duration); })
  .observe({ type: 'event', durationThreshold: 16, buffered: true });
"""


def login(page, base, query=''):
    page.goto(f'{base}/login{query}')
    page.get_by_role('button', name='Sign in').click()
    page.get_by_role('link', name='Attempt log').wait_for()
    page.wait_for_load_state('networkidle')


def interaction(page, action):
    """Runs one user action; returns latency, React render time and render counts."""
    page.evaluate('() => { __events.length = 0; __perf.commits.length = 0; __perf.renders = {}; }')
    action()
    page.wait_for_timeout(700)
    page.evaluate('() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))')
    r = page.evaluate('() => ({ events: [...__events], commits: __perf.commits.map((c) => c.actualDuration), renders: { ...__perf.renders } })')
    return {
        'latencyMs': max(r['events'], default=16),  # Event Timing does not report events faster than 16 ms
        'renderMs': round(sum(r['commits']), 1),
        'slowestCommitMs': round(max(r['commits'], default=0), 1),
        'commits': len(r['commits']),
        'pageRenders': r['renders'].get('AttemptLog', 0),
        'rowRenders': r['renders'].get('AttemptRow', 0),
        'headerRenders': r['renders'].get('AttemptTableHeader', 0),
        'filterRenders': r['renders'].get('AttemptFilters', 0),
        'summaryRenders': r['renders'].get('AttemptSummary', 0),
    }


def run_interactions(browser):
    ctx = browser.new_context(viewport={'width': 1366, 'height': 820})
    ctx.add_init_script(OBSERVER)
    page = ctx.new_page()
    login(page, PROFILE, '?perf=1')
    res = {}
    page.evaluate('() => { __perf.commits.length = 0; }')
    page.get_by_role('link', name='Attempt log').click()
    page.get_by_role('button', name='for review').first.wait_for()
    page.wait_for_timeout(500)
    res['firstRenderMs'] = round(page.evaluate('() => Math.max(...__perf.commits.map((c) => c.actualDuration))'), 1)
    cdp = ctx.new_cdp_session(page)
    cdp.send('Performance.enable')
    cdp.send('HeapProfiler.collectGarbage')
    m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    res['heapMB'] = round(m['JSHeapUsedSize'] / 1048576, 1)
    res['domNodes'] = page.evaluate("() => document.querySelectorAll('*').length")

    search = page.get_by_label('Search attempts')
    search.click()
    res['type'] = interaction(page, lambda: page.keyboard.type('fractions', delay=120))
    search.fill('')
    page.wait_for_timeout(3000)
    res['sort'] = interaction(page, lambda: page.get_by_role('button', name='Response', exact=False).first.click())
    res['flag'] = interaction(page, lambda: page.get_by_role('button', name='for review').nth(2).click())
    page.wait_for_timeout(1500)

    def scroll():
        page.mouse.move(700, 600)
        for _ in range(20):
            page.mouse.wheel(0, 400)
            page.wait_for_timeout(30)
    res['scroll'] = interaction(page, scroll)
    ctx.close()
    return res


def run_loading(browser, path='/login'):
    """Cold load on a throttled 1.6 Mbit/s, 150 ms connection and 4x slower CPU."""
    ctx = browser.new_context(viewport={'width': 1366, 'height': 820}, service_workers='allow')
    page = ctx.new_page()
    cdp = ctx.new_cdp_session(page)
    cdp.send('Network.enable')
    cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6e6 / 8, 'uploadThroughput': 750e3 / 8})
    cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    page.goto(PROD + path)
    page.get_by_role('button', name='Sign in').wait_for()
    r = page.evaluate("""() => ({
      ready: performance.now(),
      fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      js: performance.getEntriesByType('resource').filter((e) => e.name.includes('/assets/') && e.name.endsWith('.js'))
        .map((e) => [e.name.split('/').pop(), e.encodedBodySize]),
    })""")
    ctx.close()
    return {'loginReadyMs': round(r['ready']), 'fcpMs': round(r['fcp'] or 0), 'jsGzipKB': round(sum(s for _, s in r['js']) / 1000, 1), 'files': [n for n, _ in r['js']]}


def median(values):
    first = values[0]
    if isinstance(first, dict):
        return {k: median([v[k] for v in values]) for k in first}
    if isinstance(first, (int, float)):
        return round(statistics.median(values), 1)
    return first


with sync_playwright() as p:
    b = p.chromium.launch()
    inter = [run_interactions(b) for _ in range(RUNS)]
    load = [run_loading(b) for _ in range(RUNS)]
    b.close()
result = {'name': NAME, 'runs': RUNS, 'interactions': median(inter), 'loading': median(load), 'raw': {'interactions': inter, 'loading': load}}
OUT.mkdir(parents=True, exist_ok=True)
(OUT / f'{NAME}.json').write_text(json.dumps(result, indent=1))
print(json.dumps({k: result[k] for k in ('interactions', 'loading')}, indent=1))
