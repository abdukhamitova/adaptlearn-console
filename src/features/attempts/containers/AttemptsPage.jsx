import { Profiler, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAttemptLog, flagToggled, selectAttemptItems, selectAttemptLogRequest, selectFlagged,
} from '../model/attemptsSlice';
import {
  accuracyByTopic, enrichAttempts, filterAttempts, sortAttempts, summarize,
} from '../lib/attemptProcessing';
import { AttemptFilters } from '../components/AttemptFilters';
import { AttemptSummary } from '../components/AttemptSummary';
import { AttemptTable } from '../components/AttemptTable';
import TopicChart from '../components/TopicChart';
import { useFetchOnMount } from '../../../shared/hooks';
import { AsyncBoundary, Button, Card, PageHeader } from '../../../shared/ui';
import { countRender, recordCommit } from '../../../shared/perf';

/** EXPERIMENT: only the data processing is optimized (useMemo + one pass). */
function AttemptLog() {
  countRender('AttemptLog');
  const dispatch = useDispatch();
  const items = useSelector(selectAttemptItems);
  const flagged = useSelector(selectFlagged);
  const { status, error, reload } = useFetchOnMount(fetchAttemptLog, selectAttemptLogRequest);
  const [filters, setFilters] = useState({ query: '', subject: 'all', result: 'all' });
  const [sort, setSort] = useState({ key: 'timestamp', dir: 'desc' });
  const [chartOpen, setChartOpen] = useState(false);

  const enriched = useMemo(() => enrichAttempts(items), [items]);
  const filtered = useMemo(() => filterAttempts(enriched, filters), [enriched, filters]);
  const visible = useMemo(() => sortAttempts(filtered, sort), [filtered, sort]);
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const topicData = useMemo(() => (chartOpen ? accuracyByTopic(filtered) : []), [chartOpen, filtered]);

  const handleSort = (key) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));

  return (
    <>
      <PageHeader
        title="Attempt log"
        subtitle="Every recorded answer with the decision of the adaptation engine (simulated data)"
        actions={(
          <Button variant="secondary" onClick={() => setChartOpen((open) => !open)}>
            {chartOpen ? 'Hide topic chart' : 'Show topic chart'}
          </Button>
        )}
      />
      <AsyncBoundary status={status} error={error} onRetry={reload} loadingLabel="Loading attempt log…">
        <AttemptSummary summary={summary} flaggedCount={Object.keys(flagged).length} />
        {chartOpen && <TopicChart data={topicData} />}
        <Card actions={<AttemptFilters filters={filters} onChange={(change) => setFilters((f) => ({ ...f, ...change }))} />}>
          <AttemptTable
            attempts={visible}
            flagged={flagged}
            sort={sort}
            onSort={handleSort}
            onToggleFlag={(id) => dispatch(flagToggled(id))}
          />
        </Card>
      </AsyncBoundary>
    </>
  );
}

/** <Profiler> is outside the page component, so data processing is measured too. */
export default function AttemptsPage() {
  return (
    <Profiler id="AttemptLog" onRender={recordCommit}>
      <AttemptLog />
    </Profiler>
  );
}
