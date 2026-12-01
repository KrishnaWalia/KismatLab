// Unified environment loader.
// Priority order (first real value wins; existing shell env vars are preserved):
//   1. server/.env.local
//   2. .env.local (repo root)
//   3. server/.env
//   4. .env (repo root)
import dotenv from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(serverRoot, '..');

export const isPlaceholderDbUrl = (url) => {
  const v = String(url || '').trim();
  return !v || v.includes('ep-xxxx') || v.includes('user:pass@');
};

const envFiles = [
  path.join(serverRoot, '.env.local'),
  path.join(repoRoot, '.env.local'),
  path.join(serverRoot, '.env'),
  path.join(repoRoot, '.env'),
];

for (const file of envFiles) {
  if (!existsSync(file)) continue;
  const parsed = dotenv.parse(readFileSync(file, 'utf8'));
  for (const [key, rawVal] of Object.entries(parsed)) {
    const val = String(rawVal ?? '').trim();
    if (key === 'DATABASE_URL') {
      if (isPlaceholderDbUrl(val)) continue;
      if (isPlaceholderDbUrl(process.env.DATABASE_URL)) {
        process.env.DATABASE_URL = val;
      }
    } else if (process.env[key] === undefined || process.env[key] === '') {
      process.env[key] = val;
    }
  }
}
