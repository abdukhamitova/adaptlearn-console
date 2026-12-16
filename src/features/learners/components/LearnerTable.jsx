import { Link } from 'react-router-dom';
import { Badge, EmptyState } from '../../../shared/ui';
import { percent, dateTime } from '../../../shared/lib/format';

const RISK_TONE = { high: 'danger', medium: 'warn', low: 'good' };

export function LearnerTable({ learners }) {
  if (!learners.length) return <EmptyState>No learners match the filter.</EmptyState>;
  return (
    <table className="table">
      <thead>
        <tr>
          <th>Learner</th><th>Grade</th><th>Accuracy</th><th>Attempts</th><th>Last active</th><th>Risk</th>
        </tr>
      </thead>
      <tbody>
        {learners.map((l) => (
          <tr key={l.id}>
            <td><Link to={`/learners/${l.id}`}>{l.alias}</Link></td>
            <td>{l.grade}</td>
            <td>{percent(l.accuracy)}</td>
            <td>{l.attempts}</td>
            <td>{dateTime(l.lastActive)}</td>
            <td><Badge tone={RISK_TONE[l.risk]}>{l.risk}</Badge></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
