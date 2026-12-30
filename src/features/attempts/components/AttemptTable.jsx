import { EmptyState } from '../../../shared/ui';
import { countRender } from '../../../shared/perf';
import { AttemptRow } from './AttemptRow';
import { AttemptTableHeader } from './AttemptTableHeader';

export function AttemptTable({ attempts, flagged, sort, onSort, onToggleFlag }) {
  countRender('AttemptTable');
  return (
    <div className="log" role="table" aria-label="Attempt log" aria-rowcount={attempts.length + 1}>
      <AttemptTableHeader sort={sort} onSort={onSort} />
      {!attempts.length && <EmptyState>No attempts match the filters.</EmptyState>}
      <div className="log-body" role="rowgroup">
        {attempts.map((a) => (
          <AttemptRow
            key={a.id}
            attempt={a}
            flagged={Boolean(flagged[a.id])}
            onToggleFlag={() => onToggleFlag(a.id)}
          />
        ))}
      </div>
    </div>
  );
}
