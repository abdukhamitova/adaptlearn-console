import { useState } from 'react';
import { Button } from '../../../shared/ui';
import { defaultInputModeFor, validateUnit } from '../lib/workflow';

const EMPTY = { title: '', subject: 'Mathematics', topic: '', difficulty: 1, timeLimitSec: 60 };

export function ContentForm({ onSubmit, onCancel, saving }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const change = (field, toNumber = false) => (e) =>
    setForm({ ...form, [field]: toNumber ? Number(e.target.value) : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const found = validateUnit(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    onSubmit({ ...form, inputMode: defaultInputModeFor(form.subject), status: 'draft' });
    setForm(EMPTY);
  };

  return (
    <form className="form form--grid" onSubmit={submit}>
      <label>Title<input value={form.title} onChange={change('title')} />
        {errors.title && <small className="form__error">{errors.title}</small>}</label>
      <label>Subject
        <select value={form.subject} onChange={change('subject')}>
          <option>Mathematics</option>
          <option>History of Kazakhstan</option>
        </select>
      </label>
      <label>Topic<input value={form.topic} onChange={change('topic')} />
        {errors.topic && <small className="form__error">{errors.topic}</small>}</label>
      <label>Difficulty (1–3)<input type="number" min={1} max={3} value={form.difficulty} onChange={change('difficulty', true)} />
        {errors.difficulty && <small className="form__error">{errors.difficulty}</small>}</label>
      <label>Time limit (s)<input type="number" value={form.timeLimitSec} onChange={change('timeLimitSec', true)} />
        {errors.timeLimitSec && <small className="form__error">{errors.timeLimitSec}</small>}</label>
      <div className="row form__actions">
        <Button type="submit" disabled={saving}>Add block</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
