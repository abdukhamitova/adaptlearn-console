/**
 * In-memory "database" for the mock REST API.
 * Data are SIMULATED learners (seeded random generator -> same data on every
 * run), matching the thesis setting: Mathematics answered by handwriting,
 * History of Kazakhstan answered with the keyboard, timed test items.
 */
import { decideNextStep, DEFAULT_RULES } from '../features/adaptation/lib/adaptationEngine';

export function mulberry32(seed) {
  return function rand() {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(2027);
const between = (a, b) => a + rand() * (b - a);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

export const SUBJECTS = {
  Mathematics: { inputMode: 'handwriting', topics: ['Fractions', 'Linear equations', 'Percentages', 'Angles'], limitSec: 60 },
  'History of Kazakhstan': { inputMode: 'keyboard', topics: ['Ancient Turks', 'Kazakh Khanate', 'Soviet period', 'Independence'], limitSec: 45 },
};

const DAY = 24 * 60 * 60 * 1000;
const today = new Date();

// ---- learners & attempts --------------------------------------------------
const devices = ['iPad + stylus', 'Android phone', 'iPhone', 'Android tablet'];
export const learners = [];
export const attemptsByLearner = {};
export const decisionLog = [];

for (let i = 1; i <= 12; i += 1) {
  const id = `L${String(i).padStart(2, '0')}`;
  const ability = { Mathematics: between(0.35, 0.9), 'History of Kazakhstan': between(0.4, 0.92) };
  const learnRate = between(0.0, 0.02);
  const attempts = [];
  const level = {}; // topic -> difficulty
  const history = {}; // topic -> recent attempts

  for (let d = 13; d >= 0; d -= 1) {
    if (rand() < 0.25) continue; // learner skipped this day
    const perDay = Math.floor(between(4, 9));
    for (let k = 0; k < perDay; k += 1) {
      const subject = pick(Object.keys(SUBJECTS));
      const cfg = SUBJECTS[subject];
      const topic = pick(cfg.topics);
      const difficulty = level[topic] ?? 1;
      const pCorrect = Math.min(0.97, Math.max(0.05, ability[subject] + learnRate * (13 - d) - 0.13 * (difficulty - 1)));
      const correct = rand() < pCorrect;
      const base = cfg.inputMode === 'handwriting' ? between(22, 52) : between(12, 36);
      const responseTimeMs = Math.round((base + (correct ? 0 : between(3, 12)) + difficulty * 3) * 1000);
      const ts = new Date(today.getTime() - d * DAY - between(0, 9) * 60 * 60 * 1000);
      const attempt = {
        id: `${id}-${attempts.length + 1}`, learnerId: id, itemId: `${topic}-${difficulty}-${Math.floor(between(1, 20))}`,
        subject, topic, difficulty, correct, responseTimeMs, inputMode: cfg.inputMode, timestamp: ts.toISOString(),
      };
      attempts.push(attempt);

      // Same engine as the console uses -> realistic decision statistics.
      history[topic] = [...(history[topic] ?? []), attempt].slice(-DEFAULT_RULES.windowSize);
      const decision = decideNextStep(history[topic], difficulty, cfg.limitSec * 1000, DEFAULT_RULES);
      if (decision.accuracy !== null) {
        decisionLog.push({ learnerId: id, action: decision.action, timestamp: attempt.timestamp });
        if (decision.nextDifficulty !== difficulty) history[topic] = [];
      }
      level[topic] = decision.nextDifficulty;
    }
  }
  attempts.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  attemptsByLearner[id] = attempts;

  const recent = attempts.slice(-10);
  const acc = attempts.filter((a) => a.correct).length / (attempts.length || 1);
  const recentAcc = recent.filter((a) => a.correct).length / (recent.length || 1);
  learners.push({
    id, alias: `Learner ${String(i).padStart(2, '0')}`, grade: 7 + (i % 3), device: pick(devices),
    attempts: attempts.length, accuracy: acc, lastActive: attempts.at(-1)?.timestamp ?? today.toISOString(),
    risk: recentAcc < 0.5 ? 'high' : recentAcc < 0.7 ? 'medium' : 'low', recentAccuracy: recentAcc,
  });
}

// ---- content blocks ---------------------------------------------------------
let nextContentId = 1;
const unit = (title, subject, topic, difficulty, status) => ({
  id: `c${nextContentId++}`, title, subject, topic, difficulty, status,
  inputMode: SUBJECTS[subject].inputMode, timeLimitSec: SUBJECTS[subject].limitSec,
});
export const content = [
  unit('Adding fractions with unlike denominators', 'Mathematics', 'Fractions', 1, 'published'),
  unit('Fraction word problems', 'Mathematics', 'Fractions', 2, 'published'),
  unit('Solving one-step equations', 'Mathematics', 'Linear equations', 1, 'published'),
  unit('Equations with brackets', 'Mathematics', 'Linear equations', 2, 'review'),
  unit('Systems of two equations', 'Mathematics', 'Linear equations', 3, 'draft'),
  unit('Percent of a number', 'Mathematics', 'Percentages', 1, 'published'),
  unit('Angles in triangles', 'Mathematics', 'Angles', 2, 'draft'),
  unit('Turkic Khaganate: key dates', 'History of Kazakhstan', 'Ancient Turks', 1, 'published'),
  unit('Formation of the Kazakh Khanate', 'History of Kazakhstan', 'Kazakh Khanate', 2, 'published'),
  unit('The three zhuzes', 'History of Kazakhstan', 'Kazakh Khanate', 2, 'review'),
  unit('Collectivisation and famine of 1930s', 'History of Kazakhstan', 'Soviet period', 3, 'draft'),
  unit('Independence: 1991 milestones', 'History of Kazakhstan', 'Independence', 1, 'published'),
];
export const newContentId = () => `c${nextContentId++}`;

// ---- adaptation rules, profile, alerts ---------------------------------------
export const db = {
  rules: { ...DEFAULT_RULES },
  profile: {
    id: 'u1', email: 'researcher@aitu.edu.kz', fullName: 'Dinara Abdukhamitova', role: 'Researcher (admin)',
    affiliation: 'Astana IT University, CSE master’s programme',
    researchFocus: 'Intelligent adaptation of educational content for mobile learning based on learner behaviour analysis',
  },
};

export const serverNotifications = learners
  .filter((l) => l.risk === 'high')
  .map((l, i) => ({
    id: `srv-${i + 1}`, type: 'warning', source: 'analytics', read: false,
    text: `${l.alias}: accuracy ${Math.round(l.recentAccuracy * 100)}% in the last 10 attempts — consider review content`,
    createdAt: new Date(today.getTime() - i * 3 * 60 * 60 * 1000).toISOString(),
  }));

// ---- analytics summary ----------------------------------------------------------
export function buildSummary() {
  const all = Object.values(attemptsByLearner).flat();
  const acc = (list) => (list.length ? list.filter((a) => a.correct).length / list.length : 0);
  const weekAgo = today.getTime() - 7 * DAY;

  const days = new Map();
  for (const a of all) {
    const day = a.timestamp.slice(0, 10);
    const entry = days.get(day) ?? { math: [], hist: [] };
    (a.subject === 'Mathematics' ? entry.math : entry.hist).push(a);
    days.set(day, entry);
  }
  const accuracyTrend = [...days.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([date, e]) => ({ date, mathematics: acc(e.math), history: acc(e.hist) }));

  const counts = {};
  for (const d of decisionLog) counts[d.action] = (counts[d.action] ?? 0) + 1;

  const topics = new Map();
  for (const a of all) {
    const t = topics.get(a.topic) ?? { earned: 0, possible: 0 };
    t.earned += a.correct ? a.difficulty : 0; t.possible += a.difficulty;
    topics.set(a.topic, t);
  }

  return {
    kpis: {
      totalLearners: learners.length,
      activeLearners: learners.filter((l) => new Date(l.lastActive).getTime() >= weekAgo).length,
      avgAccuracy: acc(all),
      avgResponseMs: all.reduce((s, a) => s + a.responseTimeMs, 0) / all.length,
      atRiskLearners: learners.filter((l) => l.risk === 'high').length,
    },
    accuracyTrend,
    decisionDistribution: Object.entries(counts).map(([name, value]) => ({ name, value })),
    topicMastery: [...topics.entries()].map(([topic, t]) => ({ topic, mastery: t.earned / t.possible })),
  };
}
