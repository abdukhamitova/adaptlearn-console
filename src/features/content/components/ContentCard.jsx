import { Badge, Button } from '../../../shared/ui';
import { nextStatuses } from '../lib/workflow';

const LABEL = { draft: 'Move to draft', review: 'Send to review', published: 'Publish' };

export function ContentCard({ unit, onMove, onDelete, busy }) {
  return (
    <article className="kanban-card">
      <div className="kanban-card__title">{unit.title}</div>
      <div className="muted small">{unit.subject} · {unit.topic}</div>
      <div className="row small">
        <Badge>difficulty {unit.difficulty}</Badge>
        <Badge tone={unit.inputMode === 'handwriting' ? 'info' : 'neutral'}>{unit.inputMode}</Badge>
        <Badge>{unit.timeLimitSec}s</Badge>
      </div>
      <div className="row">
        {nextStatuses(unit.status).map((to) => (
          <Button key={to} size="sm" variant={to === 'published' ? 'primary' : 'secondary'} disabled={busy} onClick={() => onMove(unit.id, to)}>
            {LABEL[to]}
          </Button>
        ))}
        {unit.status === 'draft' && (
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => onDelete(unit.id)}>Delete</Button>
        )}
      </div>
    </article>
  );
}
