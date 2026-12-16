import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  changeStatus, createUnit, deleteUnit, fetchContent, selectBoard, selectContentMutation,
  selectContentRequest, selectSubjectFilter, subjectFilterChanged,
} from '../model/contentSlice';
import { ContentBoard } from '../components/ContentBoard';
import { ContentForm } from '../components/ContentForm';
import { useFetchOnMount } from '../../../shared/hooks';
import { AsyncBoundary, Button, Card, PageHeader } from '../../../shared/ui';
import { AsyncStatus } from '../../../shared/model/asyncState';

export default function ContentPage() {
  const dispatch = useDispatch();
  const columns = useSelector(selectBoard);
  const subject = useSelector(selectSubjectFilter);
  const mutation = useSelector(selectContentMutation);
  const { status, error, reload } = useFetchOnMount(fetchContent, selectContentRequest);
  const [showForm, setShowForm] = useState(false);
  const busy = mutation.status === AsyncStatus.LOADING;

  return (
    <>
      <PageHeader
        title="Content blocks"
        subtitle="Timed test blocks delivered to the mobile app; publish to make them available for adaptation"
        actions={
          <>
            <select value={subject} onChange={(e) => dispatch(subjectFilterChanged(e.target.value))}>
              <option value="all">All subjects</option>
              <option>Mathematics</option>
              <option>History of Kazakhstan</option>
            </select>
            <Button onClick={() => setShowForm((v) => !v)}>{showForm ? 'Close' : 'New block'}</Button>
          </>
        }
      />
      {showForm && (
        <Card title="New content block">
          <ContentForm saving={busy} onCancel={() => setShowForm(false)}
            onSubmit={(unit) => { dispatch(createUnit(unit)); setShowForm(false); }} />
        </Card>
      )}
      {mutation.status === AsyncStatus.FAILED && <p className="form__error">Last change failed: {mutation.error}</p>}
      <AsyncBoundary status={status} error={error} onRetry={reload}>
        <ContentBoard
          columns={columns}
          busy={busy}
          onMove={(id, to) => dispatch(changeStatus({ id, to }))}
          onDelete={(id) => dispatch(deleteUnit(id))}
        />
      </AsyncBoundary>
    </>
  );
}
