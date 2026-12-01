import './src/env.js';
import { defineConfig } from 'drizzle-kit';

// `npm run db:push` syncs src/db/schema.js to your Neon database.
// NOTE: the earthdistance/cube extensions + GiST geo index live in
// src/db/schema.sql, which the server applies automatically on boot.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.js',
  out: './drizzle',
  dbCredentials: { url: process.env.DATABASE_URL },
});
