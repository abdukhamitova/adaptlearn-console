import { memo, useMemo } from 'react';
import { FixedSizeList } from 'react-window';
import { EmptyState } from '../../../shared/ui';
import { countRender } from '../../../shared/perf';
import { AttemptRow } from './AttemptRow';
import { AttemptTableHeader } from './AttemptTableHeader';

const ROW_HEIGHT = 40; // must be equal to the height of .log-row in styles.css
const LIST_HEIGHT = 560;

/** Adapter between react-window (index, style, data) and the memoized row. */
function VirtualRow({ index, style, data }) {
  const attempt = data.attempts[index];
  return (
    <AttemptRow
      attempt={attempt}
      flagged={Boolean(data.flagged[attempt.id])}
      onToggleFlag={data.onToggleFlag}
      rowIndex={index + 2}
      style={style}
    />
  );
}

const itemKey = (index, data) => data.attempts[index].id;

/** Only the rows inside the visible window exist in the DOM. */
export const AttemptTable = memo(function AttemptTable({ attempts, flagged, sort, onSort, onToggleFlag }) {
  countRender('AttemptTable');
  const itemData = useMemo(() => ({ attempts, flagged, onToggleFlag }), [attempts, flagged, onToggleFlag]);
  return (
    <div className="log" role="table" aria-label="Attempt log" aria-rowcount={attempts.length + 1}>
      <AttemptTableHeader sort={sort} onSort={onSort} />
      {!attempts.length && <EmptyState>No attempts match the filters.</EmptyState>}
      <div className="log-body" role="rowgroup">
        <FixedSizeList
          height={Math.min(LIST_HEIGHT, attempts.length * ROW_HEIGHT)}
          width="100%"
          itemCount={attempts.length}
          itemSize={ROW_HEIGHT}
          itemData={itemData}
          itemKey={itemKey}
          overscanCount={5}
        >
          {VirtualRow}
        </FixedSizeList>
      </div>
    </div>
  );
});
