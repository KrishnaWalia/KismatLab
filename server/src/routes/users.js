import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { getDb, schema } from '../db/client.js';
import { DEMO_USER, NEIGHBOURHOODS } from '../db/seedData.js';
import { QUESTIONS, CATEGORIES, normaliseVector } from '../lib/taste.js';
import { hashPassword } from '../lib/auth.js';
import { HttpError, clampRadius, getUser, publicUser } from '../services/index.js';
import { createSession, getSessionUser } from './auth.js';

const { users } = schema;
const router = Router();
const GENDERS = ['male', 'female', 'non_binary'];
const PREFS = ['male', 'female', 'everyone'];

// Meta used by the onboarding UI (neighbourhood coordinates + slider labels)
router.get('/meta', (_req, res) => {
  res.json({
    neighbourhoods: NEIGHBOURHOODS,
    categories: CATEGORIES,
    questions: QUESTIONS.map(({ quiz, tip, ...q }) => q),
    demoVector: DEMO_USER.tasteVector,
    radius: { min: 30, max: 40, default: 35 },
  });
});

// POST /api/users/onboard — create (or update by email) a user with coords + taste vector
router.post('/onboard', async (req, res, next) => {
  try {
    const b = req.body || {};
    const name = String(b.name || '').trim().slice(0, 40);
    const age = Number(b.age);
    if (!name) throw new HttpError(400, 'Name is required');
    if (!Number.isFinite(age) || age < 18 || age > 99) throw new HttpError(400, 'Age must be between 18 and 99');
    if (!GENDERS.includes(b.gender)) throw new HttpError(400, 'Invalid gender');
    if (!PREFS.includes(b.preferredGender)) throw new HttpError(400, 'Invalid preferred gender');

    const hood = NEIGHBOURHOODS.find((n) => n.id === b.neighbourhoodId);
    const latitude = hood ? hood.lat : Number(b.latitude);
    const longitude = hood ? hood.lng : Number(b.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new HttpError(400, 'Valid coordinates are required');

    const values = {
      name, age,
      gender: b.gender,
      preferredGender: b.preferredGender,
      city: hood ? hood.label : String(b.city || 'Chandigarh'),
      latitude, longitude,
      matchRadiusKm: clampRadius(b.matchRadiusKm),
      tasteVector: normaliseVector(b.tasteVector),
      occupation: b.occupation ? String(b.occupation).slice(0, 60) : null,
      bio: b.bio ? String(b.bio).slice(0, 280) : null,
    };

    const db = getDb();
    const authed = await getSessionUser(req);
    if (authed) {
      const [updated] = await db
        .update(users)
        .set({ ...values, profileCompleted: true })
        .where(eq(users.id, authed.id))
        .returning();
      return res.json({ user: publicUser(updated), updated: true });
    }

    const email = String(b.email || '').trim().toLowerCase();
    if (email) {
      const [existing] = await db.select().from(users).where(eq(users.email, email));
      if (existing) {
        const [updated] = await db
          .update(users)
          .set({ ...values, profileCompleted: true })
          .where(eq(users.id, existing.id))
          .returning();
        return res.json({ user: publicUser(updated), updated: true });
      }
    }
    const [created] = await db.insert(users)
      .values({
        ...values,
        profileCompleted: true,
        email: email || `${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}-${randomUUID().slice(0, 6)}@kismatlab.local`,
      })
      .returning();
    res.status(201).json({ user: publicUser(created) });
  } catch (err) {
    next(err);
  }
});

// POST /api/users/demo-login — 1-click demo account (re-created if missing)
router.post('/demo-login', async (_req, res, next) => {
  try {
    const db = getDb();
    const demoPass = hashPassword('demo1234');
    let [demo] = await db.select().from(users).where(eq(users.email, DEMO_USER.email));
    if (!demo) {
      [demo] = await db
        .insert(users)
        .values({ ...DEMO_USER, passwordHash: demoPass, profileCompleted: true })
        .returning();
    } else {
      // reset demo taste/radius so the showcase is always deterministic
      [demo] = await db.update(users)
        .set({
          tasteVector: DEMO_USER.tasteVector,
          matchRadiusKm: DEMO_USER.matchRadiusKm,
          latitude: DEMO_USER.latitude,
          longitude: DEMO_USER.longitude,
          city: DEMO_USER.city,
          profileCompleted: true,
          passwordHash: demo.passwordHash || demoPass,
        })
        .where(eq(users.id, demo.id)).returning();
    }
    const token = await createSession(demo.id);
    res.json({ token, user: publicUser(demo) });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    res.json({ user: publicUser(await getUser(req.params.id)) });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/users/:id — live updates (profile fields, age, location, radius, taste vector)
router.patch('/:id', async (req, res, next) => {
  try {
    const b = req.body || {};
    const patch = {};
    if (b.name !== undefined) {
      const nextName = String(b.name || '').trim().slice(0, 40);
      if (!nextName) throw new HttpError(400, 'Name is required');
      patch.name = nextName;
    }
    if (b.age !== undefined) {
      const nextAge = Number(b.age);
      if (!Number.isInteger(nextAge) || nextAge < 18 || nextAge > 99) {
        throw new HttpError(400, 'Age must be between 18 and 99');
      }
      patch.age = nextAge;
    }
    if (b.gender !== undefined) {
      if (!GENDERS.includes(b.gender)) throw new HttpError(400, 'Invalid gender');
      patch.gender = b.gender;
    }
    if (b.preferredGender !== undefined) {
      if (!PREFS.includes(b.preferredGender)) throw new HttpError(400, 'Invalid preferred gender');
      patch.preferredGender = b.preferredGender;
    }
    if (b.neighbourhoodId !== undefined) {
      const hood = NEIGHBOURHOODS.find((n) => n.id === b.neighbourhoodId);
      if (!hood) throw new HttpError(400, 'Invalid neighbourhood');
      patch.city = hood.label;
      patch.latitude = hood.lat;
      patch.longitude = hood.lng;
    }
    if (b.occupation !== undefined) {
      patch.occupation = b.occupation ? String(b.occupation).trim().slice(0, 60) : null;
    }
    if (b.bio !== undefined) {
      patch.bio = b.bio ? String(b.bio).trim().slice(0, 280) : null;
    }
    if (b.matchRadiusKm !== undefined) patch.matchRadiusKm = clampRadius(b.matchRadiusKm);
    if (b.tasteVector !== undefined) patch.tasteVector = normaliseVector(b.tasteVector);

    const existing = await getUser(req.params.id);
    if (Object.keys(patch).length === 0) {
      return res.json({ user: publicUser(existing) });
    }
    const [u] = await getDb().update(users).set(patch).where(eq(users.id, req.params.id)).returning();
    res.json({ user: publicUser(u) });
  } catch (err) {
    next(err);
  }
});

export default router;
