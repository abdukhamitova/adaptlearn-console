import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import {
  fetchAttempts, fetchLearners, selectAttemptsState, selectLearnerAnalytics, selectLearnerById, selectLearnersRequest,
} from '../model/learnersSlice';
import { InputModeTable } from '../components/InputModeTable';
import { useFetchOnMount } from '../../../shared/hooks';
import {
  AsyncBoundary, Badge, BarChartCard, LineChartCard, PageHeader, StatCard,
} from '../../../shared/ui';
import { AsyncStatus } from '../../../shared/model/asyncState';
import { percent, seconds, shortDate } from '../../../shared/lib/format';

export default function LearnerDetailPage() {
  const { learnerId } = useParams();
  const dispatch = useDispatch();
  useFetchOnMount(fetchLearners, selectLearnersRequest);
  const learner = useSelector((s) => selectLearnerById(s, learnerId));
  const attemptsState = useSelector((s) => selectAttemptsState(s, learnerId));
  const analytics = useSelector((s) => selectLearnerAnalytics(s, learnerId));

  useEffect(() => {
    if (attemptsState.status === AsyncStatus.IDLE) dispatch(fetchAttempts(learnerId));
  }, [dispatch, learnerId, attemptsState.status]);

  return (
    <>
      <PageHeader
        title={learner ? learner.alias : 'Learner'}
        subtitle={learner ? `Grade ${learner.grade} · device: ${learner.device}` : ''}
        actions={<Link to="/learners" className="btn btn--secondary btn--md">Back to list</Link>}
      />
      <AsyncBoundary
        status={attemptsState.status}
        error={attemptsState.error}
        onRetry={() => dispatch(fetchAttempts(learnerId))}
        loadingLabel="Loading behaviour log…"
      >
        <div className="stack">
          <div className="grid grid--4">
            <StatCard label="Attempts" value={analytics.total} />
            <StatCard label="Accuracy" value={percent(analytics.accuracy)} tone="good" />
            <StatCard label="Avg response time" value={seconds(analytics.avgResponseMs)} />
            <StatCard label="Risk level" value={<Badge tone={{ high: 'danger', medium: 'warn', low: 'good' }[analytics.risk]}>{analytics.risk}</Badge>} />
          </div>
          <div className="grid grid--2">
            <LineChartCard
              title="Accuracy over time"
              data={analytics.trend.map((d) => ({ ...d, day: shortDate(d.date) }))}
              xKey="day"
              yFormatter={percent}
              series={[{ key: 'accuracy', label: 'Accuracy' }]}
            />
            <LineChartCard
              title="Response time over time"
              data={analytics.trend.map((d) => ({ ...d, day: shortDate(d.date), sec: d.avgResponseMs / 1000 }))}
              xKey="day"
              yFormatter={(v) => `${Number(v).toFixed(0)} s`}
              series={[{ key: 'sec', label: 'Avg seconds', color: '#f59e0b' }]}
            />
          </div>
          <div className="grid grid--2">
            <BarChartCard
              title="Mastery by topic (difficulty-weighted)"
              data={analytics.mastery}
              xKey="topic"
              yFormatter={percent}
              series={[{ key: 'mastery', label: 'Mastery', color: '#16a34a' }]}
            />
            <InputModeTable modes={analytics.inputModes} />
          </div>
        </div>
      </AsyncBoundary>
    </>
  );
}
