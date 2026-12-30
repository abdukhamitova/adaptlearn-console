import { describe, expect, it } from 'vitest';
import {
  accuracyByTopic, enrichAttempts, filterAttempts, median, sortAttempts, summarize,
} from './attemptProcessing';

const make = (id, over = {}) => ({
  id, learner: 'Learner S001', subject: 'Mathematics', topic: 'Fractions', difficulty: 1,
  correct: true, responseTimeMs: 10000, ...over,
});
const log = [
  make('A1'),
  make('A2', { responseTimeMs: 20000, correct: false }),
  make('A3', { responseTimeMs: 10000, learner: 'Learner S002' }),
  make('A4', { topic: 'Kazakh Khanate', subject: 'History of Kazakhstan', responseTimeMs: 30000 }),
];

describe('attempt log processing', () => {
  it('calculates the median for odd, even and empty lists', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBe(0);
  });

  it('compares each attempt with the same topic and difficulty', () => {
    const rows = enrichAttempts(log);
    expect(rows.map((r) => r.timeRatio)).toEqual([1, 2, 1, 1]);
    expect(rows.map((r) => r.slow)).toEqual([false, true, false, false]);
  });

  it('combines search, subject and result filters', () => {
    const all = { query: '', subject: 'all', result: 'all' };
    expect(filterAttempts(log, all)).toHaveLength(4);
    expect(filterAttempts(log, { ...all, query: 's002' }).map((a) => a.id)).toEqual(['A3']);
    expect(filterAttempts(log, { query: 'fractions', subject: 'Mathematics', result: 'wrong' }).map((a) => a.id)).toEqual(['A2']);
  });

  it('sorts without changing the source array', () => {
    expect(sortAttempts(log, { key: 'responseTimeMs', dir: 'desc' })[0].id).toBe('A4');
    expect(log[0].id).toBe('A1');
  });

  it('summarizes and groups by topic', () => {
    expect(summarize(enrichAttempts(log))).toEqual({ total: 4, accuracy: 0.75, avgResponseMs: 17500, slow: 1 });
    expect(accuracyByTopic(log)).toEqual([
      { topic: 'Fractions', accuracy: 2 / 3 }, { topic: 'Kazakh Khanate', accuracy: 1 },
    ]);
  });
});
