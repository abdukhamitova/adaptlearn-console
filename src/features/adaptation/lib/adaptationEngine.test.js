import { describe, it, expect } from 'vitest';
import { decideNextStep, validateRules, DEFAULT_RULES, ACTIONS } from './adaptationEngine';

const seq = (pattern, ms = 20000) => pattern.split('').map((c) => ({ correct: c === '1', responseTimeMs: ms }));
const LIMIT = 60000;

describe('adaptationEngine', () => {
  it('waits for enough data', () => {
    expect(decideNextStep(seq('11'), 2, LIMIT).action).toBe(ACTIONS.KEEP);
  });
  it('decreases difficulty on low accuracy', () => {
    const d = decideNextStep(seq('00010'), 2, LIMIT);
    expect(d.action).toBe(ACTIONS.DECREASE);
    expect(d.nextDifficulty).toBe(1);
  });
  it('suggests review at the easiest level', () => {
    expect(decideNextStep(seq('00000'), 1, LIMIT).action).toBe(ACTIONS.REVIEW);
  });
  it('increases difficulty when accurate and fast', () => {
    expect(decideNextStep(seq('11111'), 1, LIMIT).nextDifficulty).toBe(2);
  });
  it('keeps the level when accurate but slow', () => {
    expect(decideNextStep(seq('11111', 58000), 1, LIMIT).action).toBe(ACTIONS.KEEP);
  });
  it('only looks at the last windowSize attempts', () => {
    expect(decideNextStep(seq('0000011111'), 1, LIMIT).action).toBe(ACTIONS.INCREASE);
  });
  it('validates rule consistency', () => {
    expect(validateRules(DEFAULT_RULES)).toEqual({});
    expect(validateRules({ ...DEFAULT_RULES, upperThreshold: 0.4 })).toHaveProperty('upperThreshold');
  });
});
