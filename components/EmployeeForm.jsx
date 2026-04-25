'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function EmployeeForm({ employee, branches, supervisors }) {
  const router = useRouter();
  const isEdit = !!employee;
  const [form, setForm] = useState({
    id: employee?.id ?? '',
    first_name: employee?.first_name ?? '',
    last_name: employee?.last_name ?? '',
    birth_date: employee?.birth_date ? employee.birth_date.toString().slice(0, 10) : '',
    sex: employee?.sex ?? '',
    salary: employee?.salary ?? '',
    supervisor_id: employee?.supervisor_id ?? '',
    branch_id: employee?.branch_id ?? '',
  });
  const [submitting, setSubmitting] = useState(false);

  function setField(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit() {
    setSubmitting(true);
    try {
      const url = isEdit ? `/api/employees/${employee.id}` : '/api/employees';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert('Save failed: ' + (j.error || res.statusText));
        return;
      }
      router.push('/employees');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="ID" disabled={isEdit}>
          <input type="number" value={form.id} disabled={isEdit} onChange={(e) => setField('id', e.target.value)} className="input" />
        </Field>
        <Field label="Salary">
          <input type="number" value={form.salary} onChange={(e) => setField('salary', e.target.value)} className="input" />
        </Field>
        <Field label="First Name">
          <input value={form.first_name} onChange={(e) => setField('first_name', e.target.value)} className="input" />
        </Field>
        <Field label="Last Name">
          <input value={form.last_name} onChange={(e) => setField('last_name', e.target.value)} className="input" />
        </Field>
        <Field label="Birth Date">
          <input type="date" value={form.birth_date} onChange={(e) => setField('birth_date', e.target.value)} className="input" />
        </Field>
        <Field label="Sex">
          <select value={form.sex} onChange={(e) => setField('sex', e.target.value)} className="input">
            <option value="">—</option>
            <option value="M">M</option>
            <option value="F">F</option>
          </select>
        </Field>
        <Field label="Branch">
          <select value={form.branch_id} onChange={(e) => setField('branch_id', e.target.value)} className="input">
            <option value="">— None —</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Supervisor">
          <select value={form.supervisor_id} onChange={(e) => setField('supervisor_id', e.target.value)} className="input">
            <option value="">— None —</option>
            {supervisors.map((s) => <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
          </select>
        </Field>
      </div>

      <div className="mt-6 flex gap-3">
        <button onClick={onSubmit} disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg disabled:opacity-50">
          {submitting ? 'Saving…' : (isEdit ? 'Update' : 'Create')}
        </button>
        <button onClick={() => router.push('/employees')} className="px-5 py-2 rounded-lg border">Cancel</button>
      </div>

      <style jsx>{`.input { @apply border rounded-lg px-3 py-2 w-full; }`}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-600">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
