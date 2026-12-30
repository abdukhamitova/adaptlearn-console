import { memo } from 'react';
import { BarChartCard } from '../../../shared/ui';
import { percent } from '../../../shared/lib/format';
import { countRender } from '../../../shared/perf';

const SERIES = [{ key: 'accuracy', label: 'Accuracy' }];

export default memo(function TopicChart({ data }) {
  countRender('TopicChart');
  return <BarChartCard title="Accuracy by topic (filtered attempts)" data={data} xKey="topic" yFormatter={percent} series={SERIES} />;
});
