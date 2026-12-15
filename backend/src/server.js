/**
 * Akinator Mini-Project Server
 * Academic Focus: DSA, DBMS, DSBD concepts integration
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDatabase, getActiveEngine, query } = require('./config/db');
const { loadEngine } = require('./controllers/gameController');
const { seedDatabase } = require('./db/seed');

const gameRoutes = require('./routes/gameRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const characterRoutes = require('./routes/characterRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-admin-key']
}));
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api')) {
      console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Routes
app.use('/api/game', gameRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', characterRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    dbEngine: getActiveEngine(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Academic Concepts Info Endpoint
app.get('/api/academic-overview', (req, res) => {
  res.json({
    dsa: {
      title: "Data Structures & Algorithms",
      concepts: [
        "Shannon Entropy calculation: H(S) = - ∑ P(c) log₂(P(c))",
        "Information Gain heuristic: IG(S, q) = H(S) - H(S|q) for greedy decision-tree construction (ID3/C4.5 adaptation)",
        "Bayesian likelihood update: P(c|a,q) ∝ L(a|c,q) * P(c)",
        "Soft fuzzy matching matrix allowing error recovery from noisy user inputs",
        "Candidate priority ranking and dynamic stopping criteria"
      ]
    },
    dbms: {
      title: "Database Management Systems",
      concepts: [
        "Relational MySQL Schema normalized to 3NF (1NF atomic, 2NF no partial dependencies, 3NF no transitive dependencies)",
        "Composite Primary Key: character_answers (character_id, question_id)",
        "Foreign Key Cascades on delete and update for referential integrity",
        "B-Tree Indexes: idx_char_ans_lookup, idx_sessions_status, idx_play_logs_session",
        "ACID Transactions: withTransaction() ensuring atomic insertions in Teaching Mode",
        "Domain constraints: ENUM('yes', 'no', 'probably', 'probably_not', 'unknown')"
      ]
    },
    dsbd: {
      title: "Data Science & Big Data / Analytics",
      concepts: [
        "Descriptive analytics on game outcomes (win rate, average questions, confidence)",
        "Question utility and entropy reduction analysis",
        "Character frequency and guessing popularity distributions",
        "Step-by-step session trace and convergence trajectory logs"
      ]
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Start Server & Bootstrap Knowledge Base
async function startServer() {
  try {
    await initDatabase();

    // Auto-seed if characters table is empty
    const [existing] = await query('SELECT COUNT(*) as count FROM characters');
    const count = existing[0]?.count || existing[0]?.['COUNT(*)'] || 0;
    if (count === 0) {
      console.log('[Bootstrap] No characters found. Auto-seeding initial knowledge base...');
      await seedDatabase(false);
    }

    await loadEngine();

    app.listen(PORT, () => {
      console.log(`\n============================================================`);
      console.log(`🚀 Akinator Backend Engine running on http://localhost:${PORT}`);
      console.log(`📊 Active Database Engine: ${getActiveEngine().toUpperCase()}`);
      console.log(`⚡ Intelligent Deductive Knowledge Base Active`);
      console.log(`============================================================\n`);
    });
  } catch (err) {
    console.error('[Server Startup Failure]:', err);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
