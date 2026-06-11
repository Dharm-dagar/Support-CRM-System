import { useState, useEffect, createContext, useContext } from 'react';

// ─── Badge Component ─────────────────────────────────
export function StatusBadge({ status }) {
  const cls = {
    'Open': 'badge-open',
    'In Progress': 'badge-progress',
    'Closed': 'badge-closed'
  }[status] || 'badge-open';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  const cls = {
    'High': 'badge-high',
    'Medium': 'badge-medium',
    'Low': 'badge-low'
  }[priority] || 'badge-medium';
  return <span className={`badge ${cls}`}>{priority}</span>;
}

// ─── Toast System ────────────────────────────────────
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  };

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            <span>{t.type === 'success' ? '✓' : '✕'}</span>
            {t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ─── Loading ─────────────────────────────────────────
export function Loading({ text = 'Loading...' }) {
  return (
    <div className="loading-page">
      <div className="spinner" />
      <span>{text}</span>
    </div>
  );
}

// ─── Date formatter ──────────────────────────────────
export function formatDate(iso) {
  const d = new Date(iso);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  if (diff < 86400*7) return `${Math.floor(diff/86400)}d ago`;
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

// ─── Empty State ─────────────────────────────────────
export function EmptyState({ icon, title, desc, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <div className="empty-title">{title}</div>
      <div className="empty-desc">{desc}</div>
      {action && <div style={{marginTop:16}}>{action}</div>}
    </div>
  );
}

// ─── Confirm Dialog ──────────────────────────────────
export function useConfirm() {
  return (message) => window.confirm(message);
}
