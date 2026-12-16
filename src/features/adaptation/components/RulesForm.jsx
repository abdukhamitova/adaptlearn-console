import { useEffect, useState } from 'react';
import { Button } from '../../../shared/ui';
import { validateRules } from '../lib/adaptationEngine';

const FIELDS = [
  { key: 'windowSize', label: 'Analysis window (attempts)', step: 1 },
  { key: 'lowerThreshold', label: 'Lower accuracy threshold', step: 0.05 },
  { key: 'upperThreshold', label: 'Upper accuracy threshold', step: 0.05 },
  { key: 'slowFactor', label: 'Slow response factor (time / limit)', step: 0.05 },
];

export function RulesForm({ rules, onChange, onSave, saving }) {
  const [form, setForm] = useState(rules);
  const [errors, setErrors] = useState({});
  useEffect(() => setForm(rules), [rules]);

  const update = (key) => (e) => {
    const next = { ...form, [key]: Number(e.target.value) };
    setForm(next);
    onChange?.(next);
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validateRules(form);
    setErrors(found);
    if (!Object.keys(found).length) onSave(form);
  };

  return (
    <form className="form" onSubmit={submit}>
      {FIELDS.map((f) => (
        <label key={f.key}>{f.label}
          <input type="number" step={f.step} value={form[f.key]} onChange={update(f.key)} />
          {errors[f.key] && <small className="form__error">{errors[f.key]}</small>}
        </label>
      ))}
      <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save rules'}</Button>
    </form>
  );
}
