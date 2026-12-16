import { ContentCard } from './ContentCard';

const TITLES = { draft: 'Draft', review: 'In review', published: 'Published to app' };

export function ContentBoard({ columns, onMove, onDelete, busy }) {
  return (
    <div className="kanban">
      {columns.map((col) => (
        <div className="kanban-col" key={col.status}>
          <div className="kanban-col__head">
            {TITLES[col.status]} <span className="muted">({col.units.length})</span>
          </div>
          {col.units.map((u) => (
            <ContentCard key={u.id} unit={u} onMove={onMove} onDelete={onDelete} busy={busy} />
          ))}
        </div>
      ))}
    </div>
  );
}
