/**
 * Small measurement helper used in BOTH versions of the application.
 * It is active only when the page is opened with ?perf=1.
 *  - recordCommit: onRender callback of <Profiler>, same numbers as React DevTools
 *  - countRender:  how many times a component function was executed
 */
export const perfEnabled = typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).has('perf');

const data = { commits: [], renders: {} };
if (perfEnabled) window.__perf = data;

export function recordCommit(id, phase, actualDuration) {
  if (perfEnabled) data.commits.push({ id, phase, actualDuration });
}

export function countRender(name) {
  if (perfEnabled) data.renders[name] = (data.renders[name] ?? 0) + 1;
}
