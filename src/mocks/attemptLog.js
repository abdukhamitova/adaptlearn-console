/**
 * Large simulated behaviour log for the "Attempt log" page (Assignment 2):
 * 5,000 attempts of 120 simulated learners. Seeded generator, so every run and
 * every version of the application gets exactly the same records.
 */
import { decideNextStep, DEFAULT_RULES } from '../features/adaptation/lib/adaptationEngine';
import { mulberry32, SUBJECTS } from './data';

export const ATTEMPT_COUNT = 5000;
const LEARNER_COUNT = 120;
const START = Date.UTC(2026, 9, 1, 6); // 1 October 2026

function generate() {
  const rand = mulberry32(5000);
  const between = (a, b) => a + rand() * (b - a);
  const subjects = Object.keys(SUBJECTS);
  const learners = Array.from({ length: LEARNER_COUNT }, (_, i) => ({
    id: `S${String(i + 1).padStart(3, '0')}`,
    ability: between(0.35, 0.92),
    level: {},
    history: {},
  }));

  const list = [];
  for (let i = 0; i < ATTEMPT_COUNT; i += 1) {
    const learner = learners[Math.floor(rand() * LEARNER_COUNT)];
    const subject = subjects[Math.floor(rand() * subjects.length)];
    const cfg = SUBJECTS[subject];
    const topic = cfg.topics[Math.floor(rand() * cfg.topics.length)];
    const difficulty = learner.level[topic] ?? 1;
    const correct = rand() < Math.min(0.97, learner.ability + 0.1 - 0.12 * (difficulty - 1));
    const base = cfg.inputMode === 'handwriting' ? between(18, 55) : between(10, 38);
    const responseTimeMs = Math.round((base + (correct ? 0 : between(3, 12)) + difficulty * 3) * 1000);

    const history = [...(learner.history[topic] ?? []), { correct, responseTimeMs }].slice(-DEFAULT_RULES.windowSize);
    const decision = decideNextStep(history, difficulty, cfg.limitSec * 1000, DEFAULT_RULES);
    learner.history[topic] = decision.nextDifficulty === difficulty ? history : [];
    learner.level[topic] = decision.nextDifficulty;

    list.push({
      id: `A${String(i + 1).padStart(4, '0')}`,
      learner: `Learner ${learner.id}`,
      subject, topic, difficulty, correct, responseTimeMs,
      inputMode: cfg.inputMode,
      decision: decision.action,
      timestamp: new Date(START + i * 17 * 60 * 1000).toISOString(),
    });
  }
  return list;
}

let cache = null;
export const getAttemptLog = () => { cache ??= generate(); return cache; };
