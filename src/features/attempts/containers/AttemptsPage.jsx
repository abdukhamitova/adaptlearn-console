import {
  lazy, Profiler, Suspense, useCallback, useMemo, useState,
} from 'react';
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
import { useFetchOnMount } from '../../../shared/hooks';
import {
  AsyncBoundary, Button, Card, PageHeader, Spinner,
} from '../../../shared/ui';
import { countRender, recordCommit } from '../../../shared/perf';

/** The chart library is downloaded only when the researcher opens the chart. */
const TopicChart = lazy(() => import('../components/TopicChart'));

/** OPTIMIZED VERSION: memoized data steps, stable callbacks, virtualized table, lazy chart. */
function AttemptLog() {
  countRender('AttemptLog');
  const dispatch = useDispatch();
  const items = useSelector(selectAttemptItems);
  const flagged = useSelector(selectFlagged);
  const { status, error, reload } = useFetchOnMount(fetchAttemptLog, selectAttemptLogRequest);
  const [filters, setFilters] = useState({ query: '', subject: 'all', result: 'all' });
  const [sort, setSort] = useState({ key: 'timestamp', dir: 'desc' });
  const [chartOpen, setChartOpen] = useState(false);

  // Each step runs again only when its own input changes.
  const enriched = useMemo(() => enrichAttempts(items), [items]);
  const filtered = useMemo(() => filterAttempts(enriched, filters), [enriched, filters]);
  const visible = useMemo(() => sortAttempts(filtered, sort), [filtered, sort]);
  const summary = useMemo(() => summarize(filtered), [filtered]);
  const topicData = useMemo(() => (chartOpen ? accuracyByTopic(filtered) : []), [chartOpen, filtered]);

  // Stable references, otherwise React.memo in the children would not work.
  const handleFilters = useCallback((change) => setFilters((f) => ({ ...f, ...change })), []);
  const handleSort = useCallback((key) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' })), []);
  const handleToggleFlag = useCallback((id) => dispatch(flagToggled(id)), [dispatch]);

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
        {chartOpen && (
          <Suspense fallback={<Spinner label="Loading chart…" />}><TopicChart data={topicData} /></Suspense>
        )}
        <Card actions={<AttemptFilters filters={filters} onChange={handleFilters} />}>
          <AttemptTable
            attempts={visible}
            flagged={flagged}
            sort={sort}
            onSort={handleSort}
            onToggleFlag={handleToggleFlag}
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
