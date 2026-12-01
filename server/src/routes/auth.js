import { Router } from 'express';
import { eq, and, gt } from 'drizzle-orm';
import { getDb, schema } from '../db/client.js';
import { DEMO_USER } from '../db/seedData.js';
import {
  normalizeEmail,
  hashPassword,
  verifyPassword,
  generateSessionToken,
  hashToken,
} from '../lib/auth.js';
import { HttpError, publicUser } from '../services/index.js';

const { users, sessions } = schema;
const router = Router();
const SESSION_DAYS = 7;

export function extractBearer(req) {
  const hdr = req.headers?.authorization || '';
  if (!hdr.toLowerCase().startsWith('bearer ')) return null;
  return hdr.slice(7).trim() || null;
}

export async function createSession(userId) {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await getDb().insert(sessions).values({ userId, tokenHash: hashToken(token), expiresAt });
  return token;
}

export async function getSessionUser(req) {
  const token = extractBearer(req);
  if (!token) return null;
  const db = getDb();
  const [sess] = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
  if (!sess) return null;
  const [user] = await db.select().from(users).where(eq(users.id, sess.userId));
  return user || null;
}

// POST /api/auth/register — create account with email + password in PostgreSQL
router.post('/register', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const passwordHash = hashPassword(req.body?.password);

    const db = getDb();
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists. Please sign in.');
    }

    const fallbackName = email.split('@')[0].replace(/[^a-zA-Z0-9._-]+/g, '').slice(0, 40) || 'Member';
    const [created] = await db
      .insert(users)
      .values({
        name: fallbackName,
        email,
        passwordHash,
        profileCompleted: false,
        age: 25,
        gender: 'male',
        preferredGender: 'everyone',
        city: 'Sector 17, Chandigarh',
        latitude: DEMO_USER.latitude,
        longitude: DEMO_USER.longitude,
        matchRadiusKm: 35,
        tasteVector: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
      })
      .returning();

    const token = await createSession(created.id);
    res.status(201).json({ token, user: publicUser(created) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login — verify email + password directly from PostgreSQL
router.post('/login', async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = String(req.body?.password || '');
    if (!password) throw new HttpError(400, 'Password is required');

    const [user] = await getDb().select().from(users).where(eq(users.email, email));
    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      throw new HttpError(401, 'Invalid email or password');
    }

    const token = await createSession(user.id);
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me — hydrate active user session from PostgreSQL
router.get('/me', async (req, res, next) => {
  try {
    const user = await getSessionUser(req);
    if (!user) throw new HttpError(401, 'Session expired or invalid');
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/logout — revoke current session token
router.post('/logout', async (req, res, next) => {
  try {
    const token = extractBearer(req);
    if (token) {
      await getDb().delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
