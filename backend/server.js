const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_PATH = path.join(__dirname, 'db.json');

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve frontend in production
const frontendBuild = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendBuild)) {
  app.use(express.static(frontendBuild));
}

// ─── Simple JSON "Database" ────────────────────────────────────────────────────
function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { tickets: [], notes: [], counter: 0 };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function generateTicketId(counter) {
  return `TKT-${String(counter).padStart(4, '0')}`;
}

// ─── API Routes ────────────────────────────────────────────────────────────────

// POST /api/tickets — Create a new ticket
app.post('/api/tickets', (req, res) => {
  const { customer_name, customer_email, subject, description, priority } = req.body;

  if (!customer_name || !customer_email || !subject || !description) {
    return res.status(400).json({ error: 'Missing required fields: customer_name, customer_email, subject, description' });
  }

  const db = readDB();
  db.counter += 1;
  const ticket_id = generateTicketId(db.counter);
  const now = new Date().toISOString();

  const ticket = {
    id: uuidv4(),
    ticket_id,
    customer_name: customer_name.trim(),
    customer_email: customer_email.trim().toLowerCase(),
    subject: subject.trim(),
    description: description.trim(),
    status: 'Open',
    priority: priority || 'Medium',
    created_at: now,
    updated_at: now
  };

  db.tickets.unshift(ticket);
  writeDB(db);

  res.status(201).json({ ticket_id, created_at: ticket.created_at, message: 'Ticket created successfully' });
});

// GET /api/tickets — List all tickets with optional filters
app.get('/api/tickets', (req, res) => {
  const { status, search, priority, sort = 'newest' } = req.query;
  const db = readDB();

  let tickets = [...db.tickets];

  // Filter by status
  if (status && status !== 'All') {
    tickets = tickets.filter(t => t.status === status);
  }

  // Filter by priority
  if (priority && priority !== 'All') {
    tickets = tickets.filter(t => t.priority === priority);
  }

  // Search
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    tickets = tickets.filter(t =>
      t.customer_name.toLowerCase().includes(q) ||
      t.customer_email.toLowerCase().includes(q) ||
      t.ticket_id.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
    );
  }

  // Sort
  if (sort === 'oldest') {
    tickets.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  } else {
    tickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // Stats summary
  const all = db.tickets;
  const stats = {
    total: all.length,
    open: all.filter(t => t.status === 'Open').length,
    in_progress: all.filter(t => t.status === 'In Progress').length,
    closed: all.filter(t => t.status === 'Closed').length
  };

  res.json({ tickets: tickets.map(t => ({
    id: t.id,
    ticket_id: t.ticket_id,
    customer_name: t.customer_name,
    customer_email: t.customer_email,
    subject: t.subject,
    status: t.status,
    priority: t.priority,
    created_at: t.created_at,
    updated_at: t.updated_at
  })), stats });
});

// GET /api/tickets/:ticket_id — Get single ticket with notes
app.get('/api/tickets/:ticket_id', (req, res) => {
  const db = readDB();
  const ticket = db.tickets.find(t => t.ticket_id === req.params.ticket_id);

  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const notes = db.notes
    .filter(n => n.ticket_id === ticket.ticket_id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  res.json({ ...ticket, notes });
});

// PUT /api/tickets/:ticket_id — Update status and/or add a note
app.put('/api/tickets/:ticket_id', (req, res) => {
  const { status, note, priority } = req.body;
  const db = readDB();
  const index = db.tickets.findIndex(t => t.ticket_id === req.params.ticket_id);

  if (index === -1) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  const now = new Date().toISOString();

  if (status) db.tickets[index].status = status;
  if (priority) db.tickets[index].priority = priority;
  db.tickets[index].updated_at = now;

  if (note && note.trim()) {
    db.notes.push({
      id: uuidv4(),
      ticket_id: req.params.ticket_id,
      note_text: note.trim(),
      created_at: now
    });
  }

  writeDB(db);
  res.json({ success: true, updated_at: now });
});

// DELETE /api/tickets/:ticket_id — Delete a ticket
app.delete('/api/tickets/:ticket_id', (req, res) => {
  const db = readDB();
  const index = db.tickets.findIndex(t => t.ticket_id === req.params.ticket_id);

  if (index === -1) {
    return res.status(404).json({ error: 'Ticket not found' });
  }

  db.tickets.splice(index, 1);
  db.notes = db.notes.filter(n => n.ticket_id !== req.params.ticket_id);
  writeDB(db);

  res.json({ success: true });
});

// GET /api/stats — Dashboard stats
app.get('/api/stats', (req, res) => {
  const db = readDB();
  const tickets = db.tickets;

  const byStatus = {
    Open: tickets.filter(t => t.status === 'Open').length,
    'In Progress': tickets.filter(t => t.status === 'In Progress').length,
    Closed: tickets.filter(t => t.status === 'Closed').length
  };

  const byPriority = {
    High: tickets.filter(t => t.priority === 'High').length,
    Medium: tickets.filter(t => t.priority === 'Medium').length,
    Low: tickets.filter(t => t.priority === 'Low').length
  };

  // Last 7 days trend
  const trend = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    trend.push({
      date: dateStr,
      count: tickets.filter(t => t.created_at.startsWith(dateStr)).length
    });
  }

  res.json({
    total: tickets.length,
    byStatus,
    byPriority,
    trend
  });
});

// Catch-all for frontend routing
app.get('*', (req, res) => {
  if (fs.existsSync(path.join(frontendBuild, 'index.html'))) {
    res.sendFile(path.join(frontendBuild, 'index.html'));
  } else {
    res.json({ message: 'CRM API is running', version: '1.0.0' });
  }
});

app.listen(PORT, () => {
  console.log(`✅ CRM Backend running on port ${PORT}`);
});
