import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchLearners, selectAllLearners, selectLearnersRequest } from '../model/learnersSlice';
import { LearnerTable } from '../components/LearnerTable';
import { useDebouncedValue, useFetchOnMount } from '../../../shared/hooks';
import { AsyncBoundary, Card, PageHeader } from '../../../shared/ui';

export default function LearnersPage() {
  const learners = useSelector(selectAllLearners);
  const { status, error, reload } = useFetchOnMount(fetchLearners, selectLearnersRequest);
  const [query, setQuery] = useState('');
  const [risk, setRisk] = useState('all');
  const debouncedQuery = useDebouncedValue(query);

  const visible = useMemo(
    () => learners.filter((l) =>
      l.alias.toLowerCase().includes(debouncedQuery.toLowerCase()) && (risk === 'all' || l.risk === risk)),
    [learners, debouncedQuery, risk],
  );

  return (
    <>
      <PageHeader title="Learners" subtitle="Behaviour analytics per learner (pseudonymised)" />
      <Card
        actions={
          <div className="row">
            <input placeholder="Search alias…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select value={risk} onChange={(e) => setRisk(e.target.value)}>
              <option value="all">All risk levels</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        }
      >
        <AsyncBoundary status={status} error={error} onRetry={reload}>
          <LearnerTable learners={visible} />
        </AsyncBoundary>
      </Card>
    </>
  );
}
