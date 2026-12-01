// Seed script: `npm run seed` (from /server) → resets + seeds the database.
// The server also calls ensureSeeded() on boot, so an empty DB is never a dead end.
import { pathToFileURL } from 'node:url';
import { sql } from 'drizzle-orm';
import { initDb, getDb, dbMode, schema } from './client.js';
import { DEMO_USER, SEED_PROFILES, SEED_RESTAURANTS } from './seedData.js';

const emailFor = (name) => `${name.toLowerCase()}@kismatlab.demo`;

export async function seed({ reset = true } = {}) {
  await initDb();
  const db = getDb();

  if (reset) {
    await db.execute(sql`TRUNCATE date_bookings, messages, matches, partner_restaurants, users RESTART IDENTITY CASCADE`);
  }

  await db
    .insert(schema.users)
    .values([
      { ...DEMO_USER },
      ...SEED_PROFILES.map(({ outOfRange, ...p }) => ({ ...p, email: emailFor(p.name), matchRadiusKm: 35, isSeed: true })),
    ])
    .onConflictDoNothing();

  await db.insert(schema.partnerRestaurants).values(SEED_RESTAURANTS).onConflictDoNothing();

  const [{ count: userCount }] = (await db.execute(sql`SELECT COUNT(*)::int AS count FROM users`)).rows;
  const [{ count: restCount }] = (await db.execute(sql`SELECT COUNT(*)::int AS count FROM partner_restaurants`)).rows;
  return { userCount, restCount };
}

export async function ensureSeeded() {
  await initDb();
  const db = getDb();
  const { rows } = await db.execute(sql`SELECT COUNT(*)::int AS count FROM users WHERE is_seed = true`);
  if (rows[0].count === 0) {
    const res = await seed({ reset: false });
    console.log(`🌱  Seeded ${res.userCount} users and ${res.restCount} partner restaurants`);
  }
}

// Run directly: node src/db/seed.js
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed()
    .then(({ userCount, restCount }) => {
      console.log(`✅  [${dbMode()}] Seeded ${userCount} users (1 demo + ${SEED_PROFILES.length - 2} local + 2 out-of-range) and ${restCount} partner restaurants`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌  Seed failed:', err);
      process.exit(1);
    });
}
