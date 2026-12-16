import { useEffect, useState } from 'react';
import { Button } from '../../../shared/ui';

export function ProfileForm({ user, onSave, saving, saved }) {
  const [form, setForm] = useState(user);
  useEffect(() => setForm(user), [user]);

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <form className="form form--wide" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <label>Full name<input value={form.fullName} onChange={change('fullName')} /></label>
      <label>Email<input value={form.email} disabled /></label>
      <label>Role<input value={form.role} disabled /></label>
      <label>Affiliation<input value={form.affiliation} onChange={change('affiliation')} /></label>
      <label>Research focus
        <textarea rows={3} value={form.researchFocus} onChange={change('researchFocus')} />
      </label>
      <div className="row">
        <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
        {saved && <span className="muted">Saved</span>}
      </div>
    </form>
  );
}
