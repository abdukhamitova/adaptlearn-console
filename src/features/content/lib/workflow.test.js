import { describe, it, expect } from 'vitest';
import { canTransition, validateUnit, defaultInputModeFor } from './workflow';

describe('content workflow', () => {
  it('allows only defined transitions', () => {
    expect(canTransition('draft', 'review')).toBe(true);
    expect(canTransition('draft', 'published')).toBe(false);
    expect(canTransition('published', 'draft')).toBe(true);
  });

  it('validates a content unit', () => {
    expect(validateUnit({ title: '', topic: 'x', difficulty: 2, timeLimitSec: 60 })).toHaveProperty('title');
    expect(validateUnit({ title: 'a', topic: 'b', difficulty: 2, timeLimitSec: 60 })).toEqual({});
  });

  it('picks input mode by subject', () => {
    expect(defaultInputModeFor('Mathematics')).toBe('handwriting');
    expect(defaultInputModeFor('History of Kazakhstan')).toBe('keyboard');
  });
});
