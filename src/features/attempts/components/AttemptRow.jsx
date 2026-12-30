import { memo } from 'react';
import { Badge } from '../../../shared/ui';
import { dateTime, seconds } from '../../../shared/lib/format';
import { countRender } from '../../../shared/perf';

const DECISION_TONE = { increase: 'good', decrease: 'warn', review: 'danger', keep: 'neutral' };

/** Re-renders only when its own attempt, flag or position changes. */
export const AttemptRow = memo(function AttemptRow({ attempt, flagged, onToggleFlag, rowIndex, style }) {
  countRender('AttemptRow');
  return (
    <div className="log-row" role="row" aria-rowindex={rowIndex} style={style}>
      <span role="cell">{attempt.id}</span>
      <span role="cell">{dateTime(attempt.timestamp)}</span>
      <span role="cell">{attempt.learner}</span>
      <span role="cell">{attempt.topic}</span>
      <span role="cell">{attempt.difficulty}</span>
      <span role="cell"><Badge tone={attempt.correct ? 'good' : 'danger'}>{attempt.correct ? 'correct' : 'wrong'}</Badge></span>
      <span role="cell">{seconds(attempt.responseTimeMs)}</span>
      <span role="cell" className={attempt.slow ? 'log-slow' : ''}>{attempt.timeRatio.toFixed(2)}×</span>
      <span role="cell"><Badge tone={DECISION_TONE[attempt.decision]}>{attempt.decision}</Badge></span>
      <span role="cell">
        <button
          type="button"
          className={`flag ${flagged ? 'flag--on' : ''}`}
          aria-pressed={flagged}
          aria-label={`Flag ${attempt.id} for review`}
          onClick={() => onToggleFlag(attempt.id)}
        >
          {flagged ? '★' : '☆'}
        </button>
      </span>
    </div>
  );
});
