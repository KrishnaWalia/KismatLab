import './env.js';
import http from 'node:http';
import { Server } from 'socket.io';
import { createApp, ensureReady } from './app.js';
import { dbMode, closeDb } from './db/client.js';
import { registerSocket } from './socket.js';

const PORT = Number(process.env.PORT) || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = createApp({ serveStatic: true });
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: [CLIENT_ORIGIN, /localhost:\d+$/], methods: ['GET', 'POST'] } });
app.set('io', io);
registerSocket(io);

await ensureReady();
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
