// Verify Neon / PostgreSQL connectivity, earthdistance extensions, and seed counts.
import { initDb, query, getDbHealth } from './client.js';

try {
  await initDb();
  const health = await getDbHealth();
  const [geo] = await query(
    `SELECT ROUND((earth_distance(ll_to_earth(30.741, 76.779), ll_to_earth(30.7046, 76.7179)) / 1000.0)::numeric, 2) AS km`,
  );

  console.log('✅  Database check passed');
  console.log(`   Engine     : ${health.db === 'neon' ? 'Neon Serverless PostgreSQL' : 'Local PGlite Fallback'}`);
  console.log(`   Host       : ${health.host}`);
  console.log(`   Version    : ${health.pgVersion}`);
  console.log(`   Extensions : ${health.extensions.join(', ')}`);
  console.log(`   Geo sanity : Sector 17 -> Phase 7 Mohali = ${geo.km} km`);
  console.log(
    `   Row counts : users=${health.counts.users}, restaurants=${health.counts.restaurants}, matches=${health.counts.matches}, messages=${health.counts.messages}`,
  );
  process.exit(0);
} catch (err) {
  console.error('❌  Database check failed:', err.message);
  process.exit(1);
}
