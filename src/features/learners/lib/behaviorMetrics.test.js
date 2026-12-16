import { describe, it, expect } from 'vitest';
import { accuracy, topicMastery, riskLevel, dailyTrend } from './behaviorMetrics';

const attempt = (over) => ({
  id: Math.random().toString(36), itemId: 'i1', subject: 'Mathematics', topic: 'Fractions',
  difficulty: 1, correct: true, responseTimeMs: 10000, inputMode: 'handwriting',
  timestamp: '2026-12-01T10:00:00.000Z', ...over,
});

describe('behaviorMetrics', () => {
  it('computes accuracy and handles empty input', () => {
    expect(accuracy([])).toBe(0);
    expect(accuracy([attempt(), attempt({ correct: false })])).toBe(0.5);
  });

  it('weights topic mastery by difficulty', () => {
    const result = topicMastery([attempt({ difficulty: 3 }), attempt({ difficulty: 1, correct: false })]);
    expect(result[0].mastery).toBeCloseTo(0.75);
  });

  it('classifies risk from recent attempts', () => {
    const bad = Array.from({ length: 10 }, () => attempt({ correct: false }));
    expect(riskLevel(bad)).toBe('high');
    expect(riskLevel([attempt()])).toBe('low');
    expect(riskLevel([])).toBe('unknown');
  });

  it('groups attempts by day in order', () => {
    const trend = dailyTrend([
      attempt({ timestamp: '2026-12-02T09:00:00.000Z' }),
      attempt({ timestamp: '2026-12-01T09:00:00.000Z', correct: false }),
    ]);
    expect(trend.map((d) => d.date)).toEqual(['2026-12-01', '2026-12-02']);
    expect(trend[0].accuracy).toBe(0);
  });
});
