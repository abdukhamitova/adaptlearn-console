import { useSelector } from 'react-redux';
import { fetchSummary, selectSummary, selectSummaryRequest } from '../model/dashboardSlice';
import { KpiRow } from '../components/KpiRow';
import { useFetchOnMount } from '../../../shared/hooks';
import {
  AsyncBoundary, BarChartCard, Button, LineChartCard, PageHeader, PieChartCard,
} from '../../../shared/ui';
import { percent, shortDate } from '../../../shared/lib/format';

export default function DashboardPage() {
  const summary = useSelector(selectSummary);
  const { status, error, reload } = useFetchOnMount(fetchSummary, selectSummaryRequest);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of learner behaviour and adaptation decisions"
        actions={<Button variant="secondary" onClick={reload}>Refresh</Button>}
      />
      <AsyncBoundary status={status} error={error} onRetry={reload} loadingLabel="Loading analytics…">
        {summary && (
          <div className="stack">
            <KpiRow kpis={summary.kpis} />
            <div className="grid grid--2">
              <LineChartCard
                title="Daily accuracy by subject"
                data={summary.accuracyTrend.map((d) => ({ ...d, day: shortDate(d.date) }))}
                xKey="day"
                yFormatter={percent}
                series={[
                  { key: 'mathematics', label: 'Mathematics (handwriting)' },
                  { key: 'history', label: 'History of Kazakhstan (keyboard)' },
                ]}
              />
              <PieChartCard title="Adaptation decisions (last 14 days)" data={summary.decisionDistribution} />
            </div>
            <BarChartCard
              title="Topic mastery across all learners"
              data={summary.topicMastery}
              xKey="topic"
              yFormatter={percent}
              series={[{ key: 'mastery', label: 'Mean mastery' }]}
            />
          </div>
        )}
      </AsyncBoundary>
    </>
  );
}
