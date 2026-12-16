import { Card } from '../../../shared/ui';
import { percent, seconds } from '../../../shared/lib/format';

export function InputModeTable({ modes }) {
  return (
    <Card title="Input mode comparison">
      <table className="table">
        <thead><tr><th>Mode</th><th>Attempts</th><th>Accuracy</th><th>Avg time</th></tr></thead>
        <tbody>
          {modes.map((m) => (
            <tr key={m.mode}>
              <td className="capitalize">{m.mode}</td>
              <td>{m.attempts}</td>
              <td>{percent(m.accuracy)}</td>
              <td>{seconds(m.avgResponseMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
