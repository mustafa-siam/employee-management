'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ClientForm({ client, branches }) {
  const router = useRouter();
  const isEdit = !!client;
  const [form, setForm] = useState({
    id: client?.id ?? '',
    name: client?.name ?? '',
    branch_id: client?.branch_id ?? '',
  });
  const [submitting, setSubmitting] = useState(false);

  function setField(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit() {
    setSubmitting(true);
    try {
      const url = isEdit ? `/api/clients/${client.id}` : '/api/clients';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert('Save failed: ' + (j.error || res.statusText));
        return;
      }
      router.push('/clients');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="ID"><input type="number" value={form.id} disabled={isEdit} onChange={(e) => setField('id', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Name"><input value={form.name} onChange={(e) => setField('name', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Branch">
          <select value={form.branch_id} onChange={(e) => setField('branch_id', e.target.value)} className="border rounded-lg px-3 py-2 w-full">
            <option value="">— None —</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="mt-6 flex gap-3">
        <button onClick={onSubmit} disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg disabled:opacity-50">
          {submitting ? 'Saving…' : (isEdit ? 'Update' : 'Create')}
        </button>
        <button onClick={() => router.push('/clients')} className="px-5 py-2 rounded-lg border">Cancel</button>
      </div>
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
