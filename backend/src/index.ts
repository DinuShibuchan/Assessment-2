import express from 'express';
import cors from 'cors';
import { initDatabase } from './db.js';
import { seedDatabase } from './seed.js';
import { ticketsRouter } from './routes/tickets.js';
import { dashboardRouter } from './routes/dashboard.js';
import { aiRouter } from './routes/ai.js';
import { db } from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Users endpoint for assignees
app.get('/api/users', (req, res) => {
  try {
    const users = db.prepare('SELECT id, name, email, role, avatar FROM users').all();
    res.json({ success: true, data: users });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Mount Routes
app.use('/api/tickets', ticketsRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/ai', aiRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Initialize and start
initDatabase();
seedDatabase();

app.listen(PORT, () => {
  console.log(`🚀 Support Platform REST API running at http://localhost:${PORT}`);
});
