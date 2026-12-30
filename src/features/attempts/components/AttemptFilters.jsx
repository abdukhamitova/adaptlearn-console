import { memo } from 'react';
import { countRender } from '../../../shared/perf';

export const AttemptFilters = memo(function AttemptFilters({ filters, onChange }) {
  countRender('AttemptFilters');
  return (
    <div className="row">
      <input
        aria-label="Search attempts"
        placeholder="Search learner, topic or ID…"
        value={filters.query}
        onChange={(e) => onChange({ query: e.target.value })}
      />
      <select aria-label="Subject" value={filters.subject} onChange={(e) => onChange({ subject: e.target.value })}>
        <option value="all">All subjects</option>
        <option>Mathematics</option>
        <option>History of Kazakhstan</option>
      </select>
      <select aria-label="Result" value={filters.result} onChange={(e) => onChange({ result: e.target.value })}>
        <option value="all">All results</option>
        <option value="correct">Correct</option>
        <option value="wrong">Wrong</option>
      </select>
    </div>
  );
});
