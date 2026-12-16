/**
 * Rule-based adaptation engine (the core idea of the thesis, simplified).
 * Given the learner's most recent attempts on a topic, it decides what the
 * mobile app should show next. Pure function -> identical behaviour in the
 * console's simulator, in unit tests and (later) on the mobile client.
 *
 * rules = {
 *   windowSize,       // how many recent attempts are analysed
 *   lowerThreshold,   // accuracy below this -> easier content
 *   upperThreshold,   // accuracy at/above this -> harder content
 *   slowFactor,       // response time / time limit above this = "slow"
 *   minDifficulty, maxDifficulty
 * }
 */
export const DEFAULT_RULES = Object.freeze({
  windowSize: 5,
  lowerThreshold: 0.5,
  upperThreshold: 0.8,
  slowFactor: 0.9,
  minDifficulty: 1,
  maxDifficulty: 3,
});

export const ACTIONS = Object.freeze({
  DECREASE: 'decrease',
  KEEP: 'keep',
  INCREASE: 'increase',
  REVIEW: 'review',
});

/**
 * @param {{ correct: boolean, responseTimeMs: number }[]} recentAttempts newest last
 * @param {number} currentDifficulty 1..3
 * @param {number} timeLimitMs time limit of the current items
 * @param {typeof DEFAULT_RULES} rules
 */
export function decideNextStep(recentAttempts, currentDifficulty, timeLimitMs, rules = DEFAULT_RULES) {
  const window = recentAttempts.slice(-rules.windowSize);
  if (window.length < rules.windowSize) {
    return {
      action: ACTIONS.KEEP, nextDifficulty: currentDifficulty, accuracy: null, timeRatio: null,
      reason: `Not enough data: ${window.length}/${rules.windowSize} attempts`,
    };
  }

  const accuracy = window.filter((a) => a.correct).length / window.length;
  const avgTime = window.reduce((s, a) => s + a.responseTimeMs, 0) / window.length;
  const timeRatio = timeLimitMs > 0 ? avgTime / timeLimitMs : 0;
  const base = { accuracy, timeRatio };

  if (accuracy < rules.lowerThreshold) {
    if (currentDifficulty > rules.minDifficulty) {
      return { ...base, action: ACTIONS.DECREASE, nextDifficulty: currentDifficulty - 1, reason: 'Low accuracy: switch to easier items' };
    }
    return { ...base, action: ACTIONS.REVIEW, nextDifficulty: currentDifficulty, reason: 'Low accuracy at the easiest level: show theory / worked examples' };
  }

  if (accuracy >= rules.upperThreshold) {
    if (timeRatio > rules.slowFactor) {
      return { ...base, action: ACTIONS.KEEP, nextDifficulty: currentDifficulty, reason: 'Accurate but slow: keep level to build fluency' };
    }
    if (currentDifficulty < rules.maxDifficulty) {
      return { ...base, action: ACTIONS.INCREASE, nextDifficulty: currentDifficulty + 1, reason: 'High accuracy and fast responses: move to harder items' };
    }
    return { ...base, action: ACTIONS.KEEP, nextDifficulty: currentDifficulty, reason: 'Topic mastered at the highest level' };
  }

  return { ...base, action: ACTIONS.KEEP, nextDifficulty: currentDifficulty, reason: 'Accuracy in the target zone: keep the level' };
}

/** Rules must be internally consistent before they are saved. */
export function validateRules(r) {
  const errors = {};
  if (!(r.windowSize >= 3 && r.windowSize <= 20)) errors.windowSize = 'Window must be 3–20 attempts';
  if (!(r.lowerThreshold > 0 && r.lowerThreshold < 1)) errors.lowerThreshold = 'Must be between 0 and 1';
  if (!(r.upperThreshold > r.lowerThreshold && r.upperThreshold <= 1)) errors.upperThreshold = 'Must be above the lower threshold and ≤ 1';
  if (!(r.slowFactor > 0 && r.slowFactor <= 2)) errors.slowFactor = 'Must be between 0 and 2';
  return errors;
}
