import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useToast } from '../components/ui';

export default function NewTicket() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    subject: '',
    description: '',
    priority: 'Medium'
  });
  const [errors, setErrors] = useState({});

  function set(field, value) {
    setForm(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => ({ ...p, [field]: '' }));
  }

  function validate() {
    const e = {};
    if (!form.customer_name.trim()) e.customer_name = 'Name is required';
    if (!form.customer_email.trim()) e.customer_email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) e.customer_email = 'Invalid email address';
    if (!form.subject.trim()) e.subject = 'Subject is required';
    if (!form.description.trim()) e.description = 'Description is required';
    else if (form.description.trim().length < 10) e.description = 'Description must be at least 10 characters';
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const data = await api.createTicket(form);
      toast(`Ticket ${data.ticket_id} created successfully!`, 'success');
      navigate(`/tickets/${data.ticket_id}`);
    } catch (err) {
      toast(err.message || 'Failed to create ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page" style={{ maxWidth: 680, margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 12 }} onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>New Support Ticket</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Fill in the details to open a new support request.</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Customer Name *</label>
              <input
                className="form-control"
                placeholder="e.g. Priya Sharma"
                value={form.customer_name}
                onChange={e => set('customer_name', e.target.value)}
              />
              {errors.customer_name && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 4 }}>{errors.customer_name}</div>}
            </div>
            <div className="form-group">
              <label className="form-label">Customer Email *</label>
              <input
                className="form-control"
                type="email"
                placeholder="e.g. priya@example.com"
                value={form.customer_email}
                onChange={e => set('customer_email', e.target.value)}
              />
              {errors.customer_email && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 4 }}>{errors.customer_email}</div>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Issue Subject *</label>
              <input
                className="form-control"
                placeholder="Brief summary of the issue"
                value={form.subject}
                onChange={e => set('subject', e.target.value)}
              />
              {errors.subject && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 4 }}>{errors.subject}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Low', 'Medium', 'High'].map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => set('priority', p)}
                  style={{
                    flex: 1, padding: '8px', borderRadius: 'var(--radius)',
                    border: `1px solid ${form.priority === p ? 'currentColor' : 'var(--border)'}`,
                    background: form.priority === p
                      ? (p === 'High' ? 'var(--red-dim)' : p === 'Medium' ? 'var(--amber-dim)' : 'var(--green-dim)')
                      : 'var(--bg)',
                    color: form.priority === p
                      ? (p === 'High' ? 'var(--red)' : p === 'Medium' ? 'var(--amber)' : 'var(--green)')
                      : 'var(--text-muted)',
                    fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s'
                  }}
                >
                  {p === 'High' ? '🔴' : p === 'Medium' ? '🟡' : '🟢'} {p}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea
              className="form-control"
              placeholder="Describe the issue in detail — steps to reproduce, expected behavior, error messages…"
              rows={5}
              value={form.description}
              onChange={e => set('description', e.target.value)}
            />
            {errors.description && <div style={{ color: 'var(--red)', fontSize: 12, marginTop: 4 }}>{errors.description}</div>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Creating…</> : '＋ Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
