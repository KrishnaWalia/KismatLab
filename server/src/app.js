// Shared Express application factory — used by both local Socket.io server
// (`src/index.js`) and Vercel Serverless Function (`api/index.js`).
import './env.js';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { initDb, dbMode, getDbHealth } from './db/client.js';
import { ensureSeeded } from './db/seed.js';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';
import matchesRouter from './routes/matches.js';
import { restaurantsRouter, bookingsRouter, plansRouter } from './routes/planning.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let readyPromise = null;
export function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await initDb();
      await ensureSeeded();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}

export function createApp({ serveStatic = false } = {}) {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '200kb' }));

  app.use('/api', async (_req, _res, next) => {
    try {
      await ensureReady();
      next();
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/health', async (_req, res) => {
    try {
      res.json(await getDbHealth());
    } catch (err) {
      res.status(500).json({ ok: false, db: dbMode(), error: err.message });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  app.use('/api/matches', matchesRouter);
  app.use('/api/restaurants', restaurantsRouter);
  app.use('/api/bookings', bookingsRouter);
  app.use('/api/plans', plansRouter);

  if (serveStatic) {
    const dist = path.resolve(__dirname, '../../client/dist');
    if (existsSync(dist)) {
      app.use(express.static(dist));
      app.get(/^\/(?!api|socket\.io).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
    }
  }

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: err.message || 'Internal server error' });
  });

  return app;
}
