import { memo } from 'react';
import { countRender } from '../../../shared/perf';

const COLUMNS = [
  ['id', 'ID'], ['timestamp', 'Time'], ['learner', 'Learner'], ['topic', 'Topic'], ['difficulty', 'Level'],
  ['correct', 'Result'], ['responseTimeMs', 'Response'], ['timeRatio', 'vs typical'], ['decision', 'Decision'],
];

export const AttemptTableHeader = memo(function AttemptTableHeader({ sort, onSort }) {
  countRender('AttemptTableHeader');
  return (
    <div className="log-row log-row--head" role="row">
      {COLUMNS.map(([key, label]) => (
        <span
          key={key}
          role="columnheader"
          aria-sort={sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
        >
          <button type="button" onClick={() => onSort(key)}>
            {label}{sort.key === key ? (sort.dir === 'asc' ? ' ▲' : ' ▼') : ''}
          </button>
        </span>
      ))}
      <span role="columnheader">Flag</span>
    </div>
  );
});
