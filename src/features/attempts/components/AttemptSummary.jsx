import { memo } from 'react';
import { StatCard } from '../../../shared/ui';
import { percent, seconds } from '../../../shared/lib/format';
import { countRender } from '../../../shared/perf';

export const AttemptSummary = memo(function AttemptSummary({ summary, flaggedCount }) {
  countRender('AttemptSummary');
  return (
    <div className="grid grid--4">
      <StatCard label="Attempts shown" value={summary.total.toLocaleString('en-US')} hint={`${flaggedCount} flagged for review`} />
      <StatCard label="Accuracy" value={percent(summary.accuracy)} tone="good" />
      <StatCard label="Avg response time" value={seconds(summary.avgResponseMs)} />
      <StatCard label="Slow answers" value={summary.slow.toLocaleString('en-US')} tone="warn" hint="1.4× the typical time or more" />
    </div>
  );
});
