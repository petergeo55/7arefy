'use strict';
// src/server.js
require('dotenv').config();

const express    = require('express');
const http       = require('http');
const cors       = require('cors');
const helmet     = require('helmet');
const compression = require('compression');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');

// ── IMPORTANT: import sequelize from models (not database.js directly) ──
// models/index.js configures the same connection but also wires all models.
const { sequelize } = require('../models');

// Routes
const authRoutes     = require('./routes/auth');
const userRoutes     = require('./routes/users');
const workerRoutes   = require('./routes/workers');
const bookingRoutes  = require('./routes/bookings');
const chatRoutes     = require('./routes/chat');
const reviewRoutes   = require('./routes/reviews');
const adminRoutes    = require('./routes/admin');
const categoryRoutes = require('./routes/categories');

const errorHandler = require('./middleware/errorHandler');

const app    = express();
const server = http.createServer(app);

// ── Socket.io ────────────────────────────────────────────────────
const { initializeSocket } = require('./config/socket');
initializeSocket(server);

// ── Security ─────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(cors({
  origin: (origin, callback) => {
    // Mobile apps (Expo Go, APK) send no Origin header — always allow
    if (!origin) return callback(null, true);
    // Allow any local-network IP and Expo scheme
    const isLocal = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(origin);
    const isExpo  = /^exp:\/\//.test(origin);
    if (isLocal || isExpo) return callback(null, true);
    callback(new Error('CORS: origin not allowed'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language', 'Bypass-Tunnel-Reminder'],
}));

// ── Body parsing ──────────────────────────────────────────────────
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Logging ───────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ── Language middleware ───────────────────────────────────────────
app.use((req, _res, next) => {
  req.language = (req.headers['accept-language'] || '').startsWith('ar') ? 'ar' : 'en';
  next();
});

// ── Rate limiting ─────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  max:      parseInt(process.env.RATE_LIMIT_MAX       || '100',    10),
  message:  { success: false, message: 'Too many requests, please slow down.' },
  standardHeaders: true,
  legacyHeaders:   false,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 min
  max: 1000,
  message: { success: false, message: 'Too many login attempts, please try again later.' },
});

app.use('/api/', globalLimiter);

// ── Health check (before routes) ─────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    success:   true,
    status:    'healthy',
    timestamp: new Date().toISOString(),
    version:   '1.0.0',
    app:       '7arefy حرفي',
  });
});

// ── API routes ────────────────────────────────────────────────────
app.use('/api/auth',       authLimiter, authRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/workers',    workerRoutes);
app.use('/api/bookings',   bookingRoutes);
app.use('/api/chat',       chatRoutes);
app.use('/api/reviews',    reviewRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/categories', categoryRoutes);

// API index
app.get('/api', (_req, res) => {
  res.json({
    app: '7arefy API حرفي',
    version: '1.0.0',
    endpoints: [
      '/api/auth', '/api/users', '/api/workers',
      '/api/bookings', '/api/chat', '/api/reviews',
      '/api/admin', '/api/categories',
    ],
  });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler (must be last)
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '5000', 10);

async function start() {
  try {
    // Verify DB is reachable — do NOT call sequelize.sync()
    await sequelize.authenticate();
    console.log('✓  PostgreSQL connected');

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n✗  Port ${PORT} is already in use.`);
        console.error(`   Run: netstat -ano | findstr :${PORT}  then: taskkill /F /PID <PID>\n`);
      } else {
        console.error('✗  Server error:', err.message);
      }
      process.exit(1);
    });

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`\n🚀  7arefy server running on http://0.0.0.0:${PORT}`);
      console.log(`📖  Local:      http://localhost:${PORT}/api`);
      console.log(`📱  Network:    http://192.168.1.11:${PORT}/api`);
      console.log(`💚  Health:     http://192.168.1.11:${PORT}/health\n`);
    });
  } catch (err) {
    console.error('✗  Failed to start:', err.message);
    console.error('   Check DB credentials in .env and that PostgreSQL is running.');
    process.exit(1);
  }
}

start();

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received — shutting down');
  server.close(() => {
    sequelize.close();
    process.exit(0);
  });
});

module.exports = { app, server };
