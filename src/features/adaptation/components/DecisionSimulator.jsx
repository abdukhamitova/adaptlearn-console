import { useMemo, useState } from 'react';
import { Badge, Button } from '../../../shared/ui';
import { decideNextStep, ACTIONS } from '../lib/adaptationEngine';
import { percent } from '../../../shared/lib/format';

const TONE = { [ACTIONS.INCREASE]: 'good', [ACTIONS.DECREASE]: 'warn', [ACTIONS.REVIEW]: 'danger', [ACTIONS.KEEP]: 'neutral' };

/**
 * Lets the researcher try the CURRENT (unsaved) rules on a hand-made
 * sequence of attempts and see the engine's decision instantly.
 */
export function DecisionSimulator({ rules }) {
  const [attempts, setAttempts] = useState([true, false, true, true, false, true]);
  const [difficulty, setDifficulty] = useState(2);
  const [timeLimitSec, setTimeLimitSec] = useState(60);
  const [avgTimeSec, setAvgTimeSec] = useState(30);

  const decision = useMemo(
    () => decideNextStep(
      attempts.map((correct) => ({ correct, responseTimeMs: avgTimeSec * 1000 })),
      difficulty, timeLimitSec * 1000, rules,
    ),
    [attempts, difficulty, timeLimitSec, avgTimeSec, rules],
  );

  const toggle = (i) => setAttempts(attempts.map((v, j) => (j === i ? !v : v)));

  return (
    <div className="stack">
      <div>
        <div className="muted small">Recent attempts (oldest → newest), click to toggle</div>
        <div className="attempts">
          {attempts.map((ok, i) => (
            <button key={i} type="button" className={`attempt ${ok ? 'attempt--ok' : 'attempt--fail'}`} onClick={() => toggle(i)}>
              {ok ? '✓' : '✗'}
            </button>
          ))}
          <Button size="sm" variant="secondary" onClick={() => setAttempts([...attempts, true])}>+ add</Button>
          <Button size="sm" variant="ghost" onClick={() => setAttempts(attempts.slice(0, -1))} disabled={!attempts.length}>− remove</Button>
        </div>
      </div>
      <div className="form form--grid">
        <label>Current difficulty
          <select value={difficulty} onChange={(e) => setDifficulty(Number(e.target.value))}>
            <option value={1}>1 (easy)</option><option value={2}>2 (medium)</option><option value={3}>3 (hard)</option>
          </select>
        </label>
        <label>Item time limit (s)<input type="number" value={timeLimitSec} onChange={(e) => setTimeLimitSec(Number(e.target.value))} /></label>
        <label>Average response time: {avgTimeSec}s
          <input type="range" min={5} max={timeLimitSec} value={avgTimeSec} onChange={(e) => setAvgTimeSec(Number(e.target.value))} />
        </label>
      </div>
      <div className="decision">
        <Badge tone={TONE[decision.action]}>{decision.action}</Badge>
        <span>next difficulty: <strong>{decision.nextDifficulty}</strong></span>
        {decision.accuracy !== null && <span className="muted">window accuracy {percent(decision.accuracy)}, time ratio {decision.timeRatio.toFixed(2)}</span>}
        <p>{decision.reason}</p>
      </div>
    </div>
  );
}
