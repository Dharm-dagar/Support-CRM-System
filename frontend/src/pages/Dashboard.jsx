import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { StatusBadge, PriorityBadge, Loading, formatDate, EmptyState } from '../components/ui';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.getStats(), api.getTickets({ sort: 'newest' })])
      .then(([s, t]) => {
        setStats(s);
        setRecent(t.tickets.slice(0, 8));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;

  return (
    <div className="page">
      <div style={{marginBottom: 24}}>
        <h1 style={{fontSize: 22, fontWeight: 700, marginBottom: 4}}>Dashboard</h1>
        <p style={{color: 'var(--text-muted)', fontSize: 13}}>Overview of your support queue</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-label">Total Tickets</div>
          <div className="stat-value">{stats?.total ?? 0}</div>
        </div>
        <div className="stat-card open">
          <div className="stat-label">Open</div>
          <div className="stat-value">{stats?.byStatus?.Open ?? 0}</div>
        </div>
        <div className="stat-card progress">
          <div className="stat-label">In Progress</div>
          <div className="stat-value">{stats?.byStatus?.['In Progress'] ?? 0}</div>
        </div>
        <div className="stat-card closed">
          <div className="stat-label">Resolved</div>
          <div className="stat-value">{stats?.byStatus?.Closed ?? 0}</div>
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr auto', gap:20, marginBottom:8, alignItems:'center'}}>
        <h2 style={{fontSize:15, fontWeight:600}}>Recent Tickets</h2>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tickets')}>
          View all →
        </button>
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon="🎫"
          title="No tickets yet"
          desc="Create your first support ticket to get started."
          action={<button className="btn btn-primary" onClick={() => navigate('/tickets/new')}>＋ New Ticket</button>}
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Customer</th>
                <th>Subject</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {recent.map(t => (
                <tr key={t.id} onClick={() => navigate(`/tickets/${t.ticket_id}`)}>
                  <td><span className="ticket-id">{t.ticket_id}</span></td>
                  <td>
                    <div style={{fontWeight:500}}>{t.customer_name}</div>
                    <div style={{fontSize:11,color:'var(--text-muted)'}}>{t.customer_email}</div>
                  </td>
                  <td style={{maxWidth:240,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{t.subject}</td>
                  <td><PriorityBadge priority={t.priority} /></td>
                  <td><StatusBadge status={t.status} /></td>
                  <td style={{color:'var(--text-muted)', fontSize:12}}>{formatDate(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {stats?.byPriority && (
        <div style={{marginTop:24}}>
          <h2 style={{fontSize:15, fontWeight:600, marginBottom:12}}>Priority Breakdown</h2>
          <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12}}>
            {[['High','var(--red)','var(--red-dim)'], ['Medium','var(--amber)','var(--amber-dim)'], ['Low','var(--green)','var(--green-dim)']].map(([p, color, bg]) => (
              <div key={p} style={{background:bg, border:`1px solid ${color}22`, borderRadius:'var(--radius-lg)', padding:'14px 16px'}}>
                <div style={{fontSize:11, fontWeight:600, color, textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6}}>{p} Priority</div>
                <div style={{fontSize:26, fontWeight:700, color, fontFamily:'JetBrains Mono, monospace'}}>{stats.byPriority[p] ?? 0}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
