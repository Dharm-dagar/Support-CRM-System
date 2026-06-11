import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { StatusBadge, PriorityBadge, Loading, formatDate, useToast } from '../components/ui';

export default function TicketDetail() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [saving, setSaving] = useState(false);
  const [addingNote, setAddingNote] = useState(false);

  const load = () => {
    setLoading(true);
    api.getTicket(ticketId)
      .then(setTicket)
      .catch(() => { toast('Ticket not found', 'error'); navigate('/tickets'); })
      .finally(() => setLoading(false));
  };

  useEffect(load, [ticketId]);

  async function updateStatus(status) {
    setSaving(true);
    try {
      await api.updateTicket(ticketId, { status });
      setTicket(p => ({ ...p, status, updated_at: new Date().toISOString() }));
      toast(`Status updated to "${status}"`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function updatePriority(priority) {
    setSaving(true);
    try {
      await api.updateTicket(ticketId, { priority });
      setTicket(p => ({ ...p, priority, updated_at: new Date().toISOString() }));
      toast(`Priority updated to "${priority}"`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function submitNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await api.updateTicket(ticketId, { note: noteText });
      const now = new Date().toISOString();
      setTicket(p => ({
        ...p,
        updated_at: now,
        notes: [{ id: Date.now(), ticket_id: ticketId, note_text: noteText, created_at: now }, ...(p.notes || [])]
      }));
      setNoteText('');
      toast('Note added', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setAddingNote(false);
    }
  }

  async function deleteTicket() {
    if (!window.confirm(`Delete ticket ${ticketId}? This cannot be undone.`)) return;
    try {
      await api.deleteTicket(ticketId);
      toast('Ticket deleted', 'success');
      navigate('/tickets');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  if (loading) return <Loading />;
  if (!ticket) return null;

  const statusOptions = ['Open', 'In Progress', 'Closed'];

  return (
    <div className="page">
      <div style={{ marginBottom: 20 }}>
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 12 }} onClick={() => navigate('/tickets')}>
          ← All Tickets
        </button>
        <div className="detail-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span className="ticket-id" style={{ fontSize: 14 }}>{ticket.ticket_id}</span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.3 }}>{ticket.subject}</h1>
          </div>
          <button className="btn btn-danger btn-sm" onClick={deleteTicket}>🗑 Delete</button>
        </div>
      </div>

      <div className="detail-grid">
        {/* ── Left Column ─────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Description */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">📋 Issue Description</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Opened {formatDate(ticket.created_at)}
              </span>
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text)', whiteSpace: 'pre-wrap' }}>
              {ticket.description}
            </p>
          </div>

          {/* Add Note */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">💬 Add Note</span>
            </div>
            <form onSubmit={submitNote}>
              <textarea
                className="form-control"
                placeholder="Add an internal note, update, or follow-up…"
                rows={3}
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                style={{ marginBottom: 10 }}
              />
              <button type="submit" className="btn btn-primary btn-sm" disabled={addingNote || !noteText.trim()}>
                {addingNote ? <><div className="spinner" style={{ width: 12, height: 12 }} /> Adding…</> : '＋ Add Note'}
              </button>
            </form>
          </div>

          {/* Notes History */}
          {ticket.notes && ticket.notes.length > 0 && (
            <div className="card">
              <div className="card-header">
                <span className="card-title">📝 Notes ({ticket.notes.length})</span>
              </div>
              <div className="notes-list">
                {ticket.notes.map((note, i) => (
                  <div key={note.id || i} className="note-item">
                    <div className="note-meta">🕐 {formatDate(note.created_at)}</div>
                    <div className="note-text">{note.note_text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right Column ────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Update Status */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">⚙️ Update Status</span>
              {saving && <div className="spinner" style={{ width: 14, height: 14 }} />}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {statusOptions.map(s => (
                <button
                  key={s}
                  onClick={() => updateStatus(s)}
                  disabled={saving || ticket.status === s}
                  className="btn btn-secondary"
                  style={{
                    justifyContent: 'flex-start',
                    opacity: ticket.status === s ? 1 : undefined,
                    background: ticket.status === s ? 'var(--accent-dim)' : undefined,
                    borderColor: ticket.status === s ? 'var(--accent)' : undefined,
                    color: ticket.status === s ? 'var(--accent-light)' : undefined,
                    fontWeight: ticket.status === s ? 600 : undefined
                  }}
                >
                  {ticket.status === s ? '✓ ' : ''}{s}
                </button>
              ))}
            </div>
          </div>

          {/* Update Priority */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">🚦 Priority</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['High', 'var(--red)', 'var(--red-dim)'], ['Medium', 'var(--amber)', 'var(--amber-dim)'], ['Low', 'var(--green)', 'var(--green-dim)']].map(([p, color, bg]) => (
                <button
                  key={p}
                  onClick={() => updatePriority(p)}
                  disabled={saving || ticket.priority === p}
                  className="btn"
                  style={{
                    justifyContent: 'flex-start',
                    background: ticket.priority === p ? bg : 'var(--surface-2)',
                    color: ticket.priority === p ? color : 'var(--text-muted)',
                    border: `1px solid ${ticket.priority === p ? color + '44' : 'var(--border)'}`,
                    fontWeight: ticket.priority === p ? 600 : 400
                  }}
                >
                  {ticket.priority === p ? '✓ ' : ''}{p}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Info */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">👤 Customer</span>
            </div>
            <div>
              <div className="info-row">
                <span className="info-label">Name</span>
                <span className="info-value" style={{ fontWeight: 500 }}>{ticket.customer_name}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email</span>
                <a href={`mailto:${ticket.customer_email}`} style={{ color: 'var(--accent-light)', fontSize: 13 }}>
                  {ticket.customer_email}
                </a>
              </div>
              <div className="info-row">
                <span className="info-label">Created</span>
                <span className="info-value" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {new Date(ticket.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Last Updated</span>
                <span className="info-value" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {formatDate(ticket.updated_at)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
