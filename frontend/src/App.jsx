import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import TicketList from './pages/TicketList';
import NewTicket from './pages/NewTicket';
import TicketDetail from './pages/TicketDetail';
import { ToastProvider } from './components/ui';

const pageTitles = {
  '/': { title: 'Dashboard', subtitle: 'Support overview' },
  '/tickets': { title: 'All Tickets', subtitle: 'Manage support queue' },
  '/tickets/new': { title: 'New Ticket', subtitle: 'Open a support request' },
};

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isDetail = location.pathname.match(/^\/tickets\/TKT-/);
  const meta = pageTitles[location.pathname] || (isDetail ? { title: 'Ticket Detail', subtitle: 'View & update ticket' } : { title: 'SupportDesk', subtitle: '' });

  return (
    <div className="app">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button className="hamburger" onClick={() => setSidebarOpen(true)}>☰</button>
            <div>
              <div className="topbar-title">{meta.title}</div>
              {meta.subtitle && <div className="topbar-subtitle">{meta.subtitle}</div>}
            </div>
          </div>
          <div className="topbar-actions">
            <span style={{ fontSize: 11, color: 'var(--text-dim)', fontFamily: 'JetBrains Mono, monospace' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tickets" element={<TicketList />} />
          <Route path="/tickets/new" element={<NewTicket />} />
          <Route path="/tickets/:ticketId" element={<TicketDetail />} />
          <Route path="*" element={
            <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
              <h2 style={{ marginBottom: 8 }}>Page not found</h2>
              <a href="/" className="btn btn-primary">Go to Dashboard</a>
            </div>
          } />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Layout />
      </ToastProvider>
    </BrowserRouter>
  );
}
