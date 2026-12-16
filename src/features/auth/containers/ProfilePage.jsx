import { useDispatch, useSelector } from 'react-redux';
import { ProfileForm } from '../components/ProfileForm';
import {
  fetchProfile, updateProfile, selectCurrentUser, selectProfileRequest, selectSaveProfileRequest,
} from '../model/authSlice';
import { useFetchOnMount } from '../../../shared/hooks';
import { AsyncBoundary, Card, PageHeader } from '../../../shared/ui';
import { AsyncStatus } from '../../../shared/model/asyncState';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const save = useSelector(selectSaveProfileRequest);
  const { status, error, reload } = useFetchOnMount(fetchProfile, selectProfileRequest);

  return (
    <>
      <PageHeader title="Profile" subtitle="Researcher account used to manage the experiment" />
      <Card>
        <AsyncBoundary status={status} error={error} onRetry={reload}>
          {user && (
            <ProfileForm
              user={user}
              onSave={(form) => dispatch(updateProfile(form))}
              saving={save.status === AsyncStatus.LOADING}
              saved={save.status === AsyncStatus.SUCCEEDED}
            />
          )}
        </AsyncBoundary>
      </Card>
    </>
  );
}
