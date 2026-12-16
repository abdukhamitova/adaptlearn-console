import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRules, saveRules, selectRules, selectRulesRequest, selectSaveRulesRequest } from '../model/adaptationSlice';
import { RulesForm } from '../components/RulesForm';
import { DecisionSimulator } from '../components/DecisionSimulator';
import { useFetchOnMount } from '../../../shared/hooks';
import { AsyncBoundary, Card, PageHeader } from '../../../shared/ui';
import { AsyncStatus } from '../../../shared/model/asyncState';

export default function AdaptationPage() {
  const dispatch = useDispatch();
  const rules = useSelector(selectRules);
  const save = useSelector(selectSaveRulesRequest);
  const { status, error, reload } = useFetchOnMount(fetchRules, selectRulesRequest);
  const [draft, setDraft] = useState(rules);
  useEffect(() => setDraft(rules), [rules]);

  return (
    <>
      <PageHeader title="Adaptation rules" subtitle="How the mobile app chooses the next content block from learner behaviour" />
      <AsyncBoundary status={status} error={error} onRetry={reload}>
        <div className="grid grid--sidebar">
          <Card title="Rule parameters">
            <RulesForm rules={rules} onChange={setDraft} onSave={(r) => dispatch(saveRules(r))}
              saving={save.status === AsyncStatus.LOADING} />
            {save.status === AsyncStatus.FAILED && <p className="form__error">{save.error}</p>}
          </Card>
          <Card title="Decision simulator (uses the values in the form, even unsaved)">
            <DecisionSimulator rules={draft} />
          </Card>
        </div>
      </AsyncBoundary>
    </>
  );
}
