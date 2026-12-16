import { StatCard } from '../../../shared/ui';
import { percent, seconds } from '../../../shared/lib/format';

export function KpiRow({ kpis }) {
  return (
    <div className="grid grid--4">
      <StatCard label="Active learners (7 days)" value={kpis.activeLearners} hint={`of ${kpis.totalLearners} enrolled`} />
      <StatCard label="Average accuracy" value={percent(kpis.avgAccuracy)} hint="all attempts" tone="good" />
      <StatCard label="Avg response time" value={seconds(kpis.avgResponseMs)} hint="per test item" />
      <StatCard label="Learners at risk" value={kpis.atRiskLearners} hint="accuracy below threshold" tone={kpis.atRiskLearners ? 'warn' : 'default'} />
    </div>
  );
}
