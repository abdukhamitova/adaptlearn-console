/** Pure data processing for the attempt log (no React, no Redux). */

export const SLOW_FACTOR = 1.4;

export function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const groupKey = (a) => `${a.topic}|${a.difficulty}`;

/** Typical (median) response time of every topic + difficulty group, one pass over the data. */
export function typicalTimes(attempts) {
  const groups = new Map();
  for (const a of attempts) {
    const key = groupKey(a);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(a.responseTimeMs);
  }
  return new Map([...groups].map(([key, times]) => [key, median(times)]));
}

/** Adds timeRatio (1 = typical speed) and slow to every attempt. */
export function enrichAttempts(attempts) {
  const typical = typicalTimes(attempts);
  return attempts.map((a) => {
    const timeRatio = a.responseTimeMs / typical.get(groupKey(a));
    return { ...a, timeRatio, slow: timeRatio >= SLOW_FACTOR };
  });
}

export function filterAttempts(attempts, { query, subject, result }) {
  const q = query.trim().toLowerCase();
  return attempts.filter((a) =>
    (subject === 'all' || a.subject === subject)
    && (result === 'all' || a.correct === (result === 'correct'))
    && (!q || `${a.learner} ${a.topic} ${a.id}`.toLowerCase().includes(q)));
}

export function sortAttempts(attempts, { key, dir }) {
  const sign = dir === 'asc' ? 1 : -1;
  return [...attempts].sort((a, b) => {
    const order = typeof a[key] === 'string' ? a[key].localeCompare(b[key]) : a[key] - b[key];
    return sign * order;
  });
}

export function summarize(attempts) {
  const total = attempts.length;
  return {
    total,
    accuracy: total ? attempts.filter((a) => a.correct).length / total : 0,
    avgResponseMs: total ? attempts.reduce((s, a) => s + a.responseTimeMs, 0) / total : 0,
    slow: attempts.filter((a) => a.slow).length,
  };
}

export function accuracyByTopic(attempts) {
  const topics = new Map();
  for (const a of attempts) {
    const t = topics.get(a.topic) ?? { correct: 0, total: 0 };
    t.correct += a.correct ? 1 : 0;
    t.total += 1;
    topics.set(a.topic, t);
  }
  return [...topics.entries()]
    .map(([topic, t]) => ({ topic, accuracy: t.correct / t.total }))
    .sort((a, b) => a.topic.localeCompare(b.topic));
}
