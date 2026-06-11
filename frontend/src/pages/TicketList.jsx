import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { StatusBadge, PriorityBadge, Loading, formatDate, EmptyState } from '../components/ui';

export default function TicketList() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [sort, setSort] = useState('newest');
  const navigate = useNavigate();

  const fetchTickets = useCallback(() => {
    setLoading(true);
    api.getTickets({ search, status, priority, sort })
      .then(data => { setTickets(data.tickets); setStats(data.stats); })
      .finally(() => setLoading(false));
  }, [search, status, priority, sort]);

  useEffect(() => {
    const t = setTimeout(fetchTickets, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [fetchTickets, search]);

  return (
    <div className="page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>All Tickets</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
            {stats.total ?? 0} total · {stats.open ?? 0} open · {stats.in_progress ?? 0} in progress · {stats.closed ?? 0} closed
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/tickets/new')}>
          ＋ New Ticket
        </button>
      </div>

      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name, email, ID or subject…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="All">All Status</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Closed">Closed</option>
        </select>
        <select className="filter-select" value={priority} onChange={e => setPriority(e.target.value)}>
          <option value="All">All Priority</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select className="filter-select" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <Loading />
      ) : tickets.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No tickets found"
          desc={search || status !== 'All' || priority !== 'All' ? 'Try adjusting your filters.' : 'Create your first ticket to get started.'}
          action={
            !search && status === 'All' && priority === 'All'
              ? <button className="btn btn-primary" onClick={() => navigate('/tickets/new')}>＋ New Ticket</button>
              : <button className="btn btn-secondary" onClick={() => { setSearch(''); setStatus('All'); setPriority('All'); }}>Clear Filters</button>
          }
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
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(t => (
                <tr key={t.id} onClick={() => navigate(`/tickets/${t.ticket_id}`)}>
                  <td><span className="ticket-id">{t.ticket_id}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{t.customer_name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.customer_email}</div>
                  </td>
                  <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {t.subject}
                  </td>
                  <td><PriorityBadge priority={t.priority} /></td>
                  <td><StatusBadge status={t.status} /></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12, whiteSpace: 'nowrap' }}>
                    {formatDate(t.updated_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
