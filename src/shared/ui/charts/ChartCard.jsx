import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { Card } from '../Card';

export const CHART_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'];

/**
 * Reusable, data-agnostic chart wrappers (Data Visualization layer).
 * They receive plain arrays + keys, so any feature can reuse them.
 */
export function LineChartCard({ title, data, xKey, series, yFormatter, height = 260 }) {
  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid)" />
          <XAxis dataKey={xKey} tick={{ fontSize: 12 }} stroke="var(--muted)" />
          <YAxis tickFormatter={yFormatter} tick={{ fontSize: 12 }} stroke="var(--muted)" />
          <Tooltip formatter={yFormatter ? (v) => yFormatter(v) : undefined} />
          <Legend />
          {series.map((s, i) => (
            <Line key={s.key} type="monotone" dataKey={s.key} name={s.label}
              stroke={s.color ?? CHART_COLORS[i]} strokeWidth={2} dot={false} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function BarChartCard({ title, data, xKey, series, yFormatter, height = 260 }) {
  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--grid)" />
          <XAxis dataKey={xKey} interval={0} tick={{ fontSize: 11 }} stroke="var(--muted)" />
          <YAxis tickFormatter={yFormatter} tick={{ fontSize: 12 }} stroke="var(--muted)" />
          <Tooltip formatter={yFormatter ? (v) => yFormatter(v) : undefined} />
          <Legend />
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.label}
              fill={s.color ?? CHART_COLORS[i]} radius={[4, 4, 0, 0]} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function PieChartCard({ title, data, nameKey = 'name', valueKey = 'value', height = 260 }) {
  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={55} outerRadius={90} paddingAngle={2}>
            {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
