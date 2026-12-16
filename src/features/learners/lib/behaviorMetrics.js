/**
 * Pure business logic for learner-behaviour analysis.
 * No React, no Redux, no HTTP: easy to unit-test and to reuse on the
 * mobile client or on the server.
 *
 * An attempt: { id, itemId, subject, topic, difficulty, correct,
 *               responseTimeMs, inputMode, timestamp }
 */

export function accuracy(attempts) {
  if (!attempts.length) return 0;
  return attempts.filter((a) => a.correct).length / attempts.length;
}

export function averageResponseMs(attempts) {
  if (!attempts.length) return 0;
  return attempts.reduce((sum, a) => sum + a.responseTimeMs, 0) / attempts.length;
}

/**
 * Mastery per topic: accuracy weighted by item difficulty (1..3), so that
 * answering hard items correctly counts more than easy ones.
 */
export function topicMastery(attempts) {
  const byTopic = new Map();
  for (const a of attempts) {
    const t = byTopic.get(a.topic) ?? { topic: a.topic, subject: a.subject, earned: 0, possible: 0, count: 0 };
    t.earned += a.correct ? a.difficulty : 0;
    t.possible += a.difficulty;
    t.count += 1;
    byTopic.set(a.topic, t);
  }
  return [...byTopic.values()]
    .map((t) => ({ topic: t.topic, subject: t.subject, attempts: t.count, mastery: t.possible ? t.earned / t.possible : 0 }))
    .sort((a, b) => a.mastery - b.mastery);
}

/** Daily accuracy and response time, oldest day first. */
export function dailyTrend(attempts) {
  const byDay = new Map();
  for (const a of attempts) {
    const day = a.timestamp.slice(0, 10);
    const list = byDay.get(day) ?? [];
    list.push(a);
    byDay.set(day, list);
  }
  return [...byDay.entries()]
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .map(([date, list]) => ({ date, accuracy: accuracy(list), avgResponseMs: averageResponseMs(list), attempts: list.length }));
}

export function inputModeBreakdown(attempts) {
  const modes = ['handwriting', 'keyboard'];
  return modes.map((mode) => {
    const list = attempts.filter((a) => a.inputMode === mode);
    return { mode, attempts: list.length, accuracy: accuracy(list), avgResponseMs: averageResponseMs(list) };
  });
}

/**
 * Risk level from the most recent attempts.
 * high: recent accuracy < 0.5, medium: < 0.7, otherwise low.
 */
export function riskLevel(attempts, recentWindow = 10) {
  const recent = [...attempts].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, recentWindow);
  if (!recent.length) return 'unknown';
  const acc = accuracy(recent);
  if (acc < 0.5) return 'high';
  if (acc < 0.7) return 'medium';
  return 'low';
}
