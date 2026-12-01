import './env.js';
import express from 'express';
import cors from 'cors';
import http from 'node:http';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { initDb, dbMode, getDbHealth, closeDb } from './db/client.js';
import { ensureSeeded } from './db/seed.js';
import usersRouter from './routes/users.js';
import matchesRouter from './routes/matches.js';
import { restaurantsRouter, bookingsRouter, plansRouter } from './routes/planning.js';
import { registerSocket } from './socket.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: [CLIENT_ORIGIN, /localhost:\d+$/], methods: ['GET', 'POST'] } });
app.set('io', io);

app.use(cors({ origin: [CLIENT_ORIGIN, /localhost:\d+$/] }));
app.use(express.json({ limit: '200kb' }));

app.get('/api/health', async (_req, res) => {
  try {
    res.json(await getDbHealth());
  } catch (err) {
    res.status(500).json({ ok: false, db: dbMode(), error: err.message });
  }
});
app.use('/api/users', usersRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/restaurants', restaurantsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/plans', plansRouter);

// Serve the built client in production (npm run build → client/dist)
const dist = path.resolve(__dirname, '../../client/dist');
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|socket\.io).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: err.message || 'Internal server error' });
});

registerSocket(io);

await initDb();
await ensureSeeded();
server.listen(PORT, () => {
  console.log(`💞  KismatLab API + Socket.io on http://localhost:${PORT}  (db: ${dbMode()})`);
  if (dbMode() === 'pglite') {
    console.log('ℹ️  Add your Neon DATABASE_URL to .env.local (project root) or server/.env to connect Neon Serverless PostgreSQL.');
  }
});

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n🛑  Shutting down cleanly (${signal})...`);
  io.close();
  server.close(async () => {
    await closeDb();
    process.exit(0);
  });
  setTimeout(async () => {
    await closeDb();
    process.exit(0);
  }, 2000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
