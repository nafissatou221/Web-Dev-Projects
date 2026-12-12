import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import express from 'express';
import cors from 'cors';
import { sequelize } from './models/index.js';
import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import budgetRoutes from './routes/budget.js';
import settingsRoutes from './routes/settings.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // No origin = same-origin/health checks; Vercel previews are allowed too.
      if (!origin || allowedOrigins.includes(origin) || /\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/budget', budgetRoutes);
app.use('/api/settings', settingsRoutes);

app.use((_req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
app.use(errorHandler);

async function start() {
  try {
    await sequelize.authenticate();
    if (process.env.DB_SYNC !== 'false') {
      // Some MySQL-compatible hosts (e.g. TiDB Starter) disable foreign keys.
      // Set DB_SYNC_CONSTRAINTS=true to create them when your host supports it.
      await sequelize.sync({ constraints: process.env.DB_SYNC_CONSTRAINTS === 'true' });
    }
    app.listen(PORT, () => {
      console.log(`LifeBalance API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Could not start the API:', error.message);
    process.exit(1);
  }
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) start();

export default app;
