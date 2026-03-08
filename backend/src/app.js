const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { authMiddleware, adminMiddleware, optionalAuthMiddleware } = require('./middleware/auth');
const studentRoutes = require('./routes/student');
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const internalRoutes = require('./routes/internal');
const profileRoutes = require('./routes/profile');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Public routes (no auth)
app.use('/api/public', publicRoutes);

// Student routes (auth required)
app.use('/api/me', authMiddleware, studentRoutes);

// Coding profile aggregation routes (auth required)
app.use('/api/profile', authMiddleware, profileRoutes);

// Admin routes (auth + admin)
app.use('/api/admin', authMiddleware, adminMiddleware, adminRoutes);

// Internal / cron routes (secured via secret header)
app.use('/api/internal', internalRoutes);

// Fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

module.exports = app;

