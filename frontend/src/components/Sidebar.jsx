import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { icon: '⊞', label: 'Dashboard', path: '/' },
  { icon: '🎫', label: 'All Tickets', path: '/tickets' },
  { icon: '＋', label: 'New Ticket', path: '/tickets/new' },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  function go(path) {
    navigate(path);
    onClose();
  }

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">🛟</div>
          <div>
            <div className="logo-text">SupportDesk</div>
            <div className="logo-sub">CRM System</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map(item => (
            <button
              key={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => go(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div style={{fontSize:11, color:'var(--text-dim)', padding:'0 12px'}}>
            SupportDesk v1.0 · Datastraw
          </div>
        </div>
      </aside>
    </>
  );
}
