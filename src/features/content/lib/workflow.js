/**
 * Content unit lifecycle (business rules, framework-independent):
 *   draft -> review -> published, and published -> draft (withdraw).
 */
export const CONTENT_STATUSES = ['draft', 'review', 'published'];

const TRANSITIONS = {
  draft: ['review'],
  review: ['draft', 'published'],
  published: ['draft'],
};

export const canTransition = (from, to) => TRANSITIONS[from]?.includes(to) ?? false;
export const nextStatuses = (from) => TRANSITIONS[from] ?? [];

/** Validation shared by the form and (in a real system) the server. */
export function validateUnit(unit) {
  const errors = {};
  if (!unit.title?.trim()) errors.title = 'Title is required';
  if (!unit.topic?.trim()) errors.topic = 'Topic is required';
  if (!(unit.difficulty >= 1 && unit.difficulty <= 3)) errors.difficulty = 'Difficulty must be 1–3';
  if (!(unit.timeLimitSec >= 10 && unit.timeLimitSec <= 600)) errors.timeLimitSec = 'Time limit must be 10–600 s';
  return errors;
}

/** Mathematics is answered by handwriting, the humanities subject by keyboard. */
export const defaultInputModeFor = (subject) => (subject === 'Mathematics' ? 'handwriting' : 'keyboard');
