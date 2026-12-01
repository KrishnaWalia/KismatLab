// Data-access + domain services shared by REST routes and Socket.io handlers.
import { randomInt } from 'node:crypto';
import { eq, and, or, asc } from 'drizzle-orm';
import { getDb, query, schema } from '../db/client.js';
import { compatibilityPct, cosineSimilarity, sharedTags, categoryBreakdown } from '../lib/taste.js';
import { geoMidpoint, haversineKm } from '../lib/geo.js';
import { restaurantFit } from '../lib/planner.js';

const { users, matches, messages, partnerRestaurants, dateBookings } = schema;

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const clampRadius = (r) => Math.min(40, Math.max(30, Math.round(Number(r) || 35)));

export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id, name: u.name, email: u.email, profileCompleted: u.profileCompleted ?? true,
    age: u.age, gender: u.gender, preferredGender: u.preferredGender,
    city: u.city, latitude: u.latitude, longitude: u.longitude, matchRadiusKm: u.matchRadiusKm,
    tasteVector: u.tasteVector, occupation: u.occupation, bio: u.bio, isDemo: u.isDemo,
  };
}

export async function getUser(id) {
  const [u] = await getDb().select().from(users).where(eq(users.id, id));
  if (!u) throw new HttpError(404, 'User not found');
  return u;
}

export async function resolvePair(matchId, viewerId) {
  const [m] = await getDb().select().from(matches).where(eq(matches.id, matchId));
  if (!m) throw new HttpError(404, 'Match not found');
  const viewer = viewerId && [m.userAId, m.userBId].includes(viewerId) ? viewerId : m.userAId;
  const partnerId = viewer === m.userAId ? m.userBId : m.userAId;
  const [me, partner] = await Promise.all([getUser(viewer), getUser(partnerId)]);
  return { match: m, me, partner };
}

// ── Matching: SQL earthdistance radius + ±2 age filter + JS cosine ────
const MATCH_SQL = `
  SELECT c.id, c.name, c.age, c.gender, c.city, c.occupation, c.bio,
         c.latitude, c.longitude, c.taste_vector,
         earth_distance(ll_to_earth(u.latitude, u.longitude),
                        ll_to_earth(c.latitude, c.longitude)) / 1000.0 AS distance_km
  FROM users u
  JOIN users c ON c.id <> u.id
  WHERE u.id = $1
    AND c.profile_completed = TRUE
    AND (u.preferred_gender = 'everyone' OR c.gender = u.preferred_gender)
    AND c.age BETWEEN (u.age - 2) AND (u.age + 2)
    AND earth_box(ll_to_earth(u.latitude, u.longitude), $2 * 1000.0) @> ll_to_earth(c.latitude, c.longitude)
    AND earth_distance(ll_to_earth(u.latitude, u.longitude),
                       ll_to_earth(c.latitude, c.longitude)) / 1000.0 <= $2
  ORDER BY distance_km`;

// Age- & gender-eligible profiles excluded by radius filter (proof the geo-fence works)
const OUT_OF_RANGE_SQL = `
  SELECT c.id, c.name, c.age, c.city, c.latitude, c.longitude,
         earth_distance(ll_to_earth(u.latitude, u.longitude),
                        ll_to_earth(c.latitude, c.longitude)) / 1000.0 AS distance_km
  FROM users u
  JOIN users c ON c.id <> u.id
  WHERE u.id = $1
    AND c.profile_completed = TRUE
    AND (u.preferred_gender = 'everyone' OR c.gender = u.preferred_gender)
    AND c.age BETWEEN (u.age - 2) AND (u.age + 2)
    AND earth_distance(ll_to_earth(u.latitude, u.longitude),
                       ll_to_earth(c.latitude, c.longitude)) / 1000.0 > $2
  ORDER BY distance_km`;

// Local gender-eligible profiles inside radius excluded by strict ±2 age limit
const OUT_OF_AGE_SQL = `
  SELECT c.id, c.name, c.age, c.city, c.latitude, c.longitude,
         earth_distance(ll_to_earth(u.latitude, u.longitude),
                        ll_to_earth(c.latitude, c.longitude)) / 1000.0 AS distance_km
  FROM users u
  JOIN users c ON c.id <> u.id
  WHERE u.id = $1
    AND c.profile_completed = TRUE
    AND (u.preferred_gender = 'everyone' OR c.gender = u.preferred_gender)
    AND (c.age < (u.age - 2) OR c.age > (u.age + 2))
    AND earth_box(ll_to_earth(u.latitude, u.longitude), $2 * 1000.0) @> ll_to_earth(c.latitude, c.longitude)
    AND earth_distance(ll_to_earth(u.latitude, u.longitude),
                       ll_to_earth(c.latitude, c.longitude)) / 1000.0 <= $2
  ORDER BY distance_km`;

async function upsertMatch(userId, candidateId, score, distanceKm) {
  const db = getDb();
  const [existing] = await db.select().from(matches).where(
    or(
      and(eq(matches.userAId, userId), eq(matches.userBId, candidateId)),
      and(eq(matches.userAId, candidateId), eq(matches.userBId, userId)),
    ),
  );
  if (existing) {
    const [updated] = await db.update(matches)
      .set({ compatibilityScore: score, distanceKm })
      .where(eq(matches.id, existing.id))
      .returning();
    return updated;
  }
  const [created] = await db.insert(matches)
    .values({ userAId: userId, userBId: candidateId, compatibilityScore: score, distanceKm })
    .returning();
  return created;
}

export async function findMatches(userId, radiusParam) {
  const me = await getUser(userId);
  let radius = me.matchRadiusKm;
  if (radiusParam !== undefined) {
    radius = clampRadius(radiusParam);
    if (radius !== me.matchRadiusKm) {
      await getDb().update(users).set({ matchRadiusKm: radius }).where(eq(users.id, userId));
    }
  }

  const [inRange, outOfRange, outOfAge] = await Promise.all([
    query(MATCH_SQL, [userId, radius]),
    query(OUT_OF_RANGE_SQL, [userId, radius]),
    query(OUT_OF_AGE_SQL, [userId, radius]),
  ]);

  const ranked = inRange
    .map((c) => {
      const vec = c.taste_vector.map(Number);
      return {
        candidate: c,
        vec,
        cosine: +cosineSimilarity(me.tasteVector, vec).toFixed(3),
        score: compatibilityPct(me.tasteVector, vec),
        distanceKm: +Number(c.distance_km).toFixed(1),
      };
    })
    .sort((x, y) => y.score - x.score || x.distanceKm - y.distanceKm);

  const top = ranked.slice(0, 5);
  const results = [];
  for (const r of top) {
    const m = await upsertMatch(userId, r.candidate.id, r.score, r.distanceKm);
    results.push({
      matchId: m.id,
      dotsUnlocked: m.dotsUnlocked,
      status: m.status,
      compatibility: r.score,
      cosine: r.cosine,
      distanceKm: r.distanceKm,
      sharedTags: sharedTags(me.tasteVector, r.vec, 2),
      categories: categoryBreakdown(me.tasteVector, r.vec).map(({ key, label, sync }) => ({ key, label, sync })),
      profile: {
        id: r.candidate.id, name: r.candidate.name, age: r.candidate.age, gender: r.candidate.gender,
        city: r.candidate.city, latitude: r.candidate.latitude, longitude: r.candidate.longitude,
        occupation: r.candidate.occupation, bio: r.candidate.bio,
      },
    });
  }

  return {
    user: publicUser({ ...me, matchRadiusKm: radius }),
    radiusKm: radius,
    ageRange: { min: Math.max(18, me.age - 2), max: me.age + 2 },
    stats: {
      inRadius: inRange.length,
      shown: results.length,
      outOfRange: outOfRange.length,
      outOfAge: outOfAge.length,
    },
    matches: results,
    outOfRange: outOfRange.map((o) => ({
      id: o.id, name: o.name, age: o.age, city: o.city,
      latitude: o.latitude, longitude: o.longitude,
      distanceKm: +Number(o.distance_km).toFixed(1),
    })),
    outOfAge: outOfAge.map((o) => ({
      id: o.id, name: o.name, age: o.age, city: o.city,
      latitude: o.latitude, longitude: o.longitude,
      distanceKm: +Number(o.distance_km).toFixed(1),
    })),
  };
}

// ── Messages ────────────────────────────────────────────────────────────
export const serializeMessage = (m) => ({
  id: m.id, matchId: m.matchId, senderId: m.senderId, messageType: m.messageType,
  content: m.content, metadata: m.metadata || {}, createdAt: m.createdAt,
});

export async function createMessage({ matchId, senderId, messageType = 'text', content, metadata = {} }) {
  if (!content || !String(content).trim()) throw new HttpError(400, 'Message content is required');
  const [row] = await getDb().insert(messages)
    .values({ matchId, senderId, messageType, content: String(content).slice(0, 2000), metadata })
    .returning();
  return serializeMessage(row);
}

export async function listMessages(matchId) {
  const rows = await getDb().select().from(messages).where(eq(messages.matchId, matchId)).orderBy(asc(messages.createdAt));
  return rows.map(serializeMessage);
}

// ── Restaurants near the midpoint ───────────────────────────────────────
const RESTAURANTS_NEAR_SQL = `
  SELECT r.*, earth_distance(ll_to_earth($1, $2), ll_to_earth(r.latitude, r.longitude)) / 1000.0 AS distance_km
  FROM partner_restaurants r
  ORDER BY distance_km`;

export async function midpointRestaurants(matchId, viewerId, radiusKm = 10) {
  const { me, partner } = await resolvePair(matchId, viewerId);
  const mid = geoMidpoint(me.latitude, me.longitude, partner.latitude, partner.longitude);
  const rows = await query(RESTAURANTS_NEAR_SQL, [mid.latitude, mid.longitude]);

  const all = rows.map((r) => {
    const restaurant = {
      id: r.id, name: r.name, area: r.area, latitude: r.latitude, longitude: r.longitude,
      cuisineTag: r.cuisine_tag, budgetTier: r.budget_tier, discountOffer: r.discount_offer,
      promoPrefix: r.promo_prefix, description: r.description,
    };
    const distanceKm = +Number(r.distance_km).toFixed(1);
    const { fit, targetTier, reasons } = restaurantFit(restaurant, me, partner, distanceKm);
    return {
      ...restaurant, distanceKm, fit, reasons, targetTier,
      withinRadius: distanceKm <= radiusKm,
      fromMe: +haversineKm(me.latitude, me.longitude, r.latitude, r.longitude).toFixed(1),
      fromPartner: +haversineKm(partner.latitude, partner.longitude, r.latitude, r.longitude).toFixed(1),
    };
  });

  let list = all.filter((r) => r.withinRadius);
  const expanded = list.length < 3;
  if (expanded) list = all.slice(0, 3); // never a dead end: nearest 3 if <3 within 10 km
  list.sort((a, b) => b.fit - a.fit);

  return {
    midpoint: mid,
    radiusKm,
    expanded,
    meToMidKm: +haversineKm(me.latitude, me.longitude, mid.latitude, mid.longitude).toFixed(1),
    partnerToMidKm: +haversineKm(partner.latitude, partner.longitude, mid.latitude, mid.longitude).toFixed(1),
    targetTier: all[0]?.targetTier ?? 2,
    restaurants: list,
  };
}

// ── Bookings & vouchers ─────────────────────────────────────────────────
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function uniqueVoucher() {
  const db = getDb();
  for (let i = 0; i < 20; i++) {
    const code = 'SYNC-' + Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
    const [clash] = await db.select({ id: dateBookings.id }).from(dateBookings).where(eq(dateBookings.voucherCode, code));
    if (!clash) return code;
  }
  throw new HttpError(500, 'Could not allocate voucher code');
}

async function getRestaurant(id) {
  const [r] = await getDb().select().from(partnerRestaurants).where(eq(partnerRestaurants.id, id));
  if (!r) throw new HttpError(404, 'Restaurant not found');
  return r;
}

function passPayload(booking, restaurant, me, partner) {
  return {
    bookingId: booking.id,
    voucherCode: booking.voucherCode,
    restaurant: { id: restaurant.id, name: restaurant.name, area: restaurant.area },
    perk: restaurant.discountOffer,
    scheduledTime: booking.scheduledTime,
    guests: [me.name, partner.name],
    qrPayload: JSON.stringify({
      app: 'KismatLab', v: 1, code: booking.voucherCode, promo: `${restaurant.promoPrefix}-${booking.voucherCode.slice(5)}`,
      booking: booking.id, restaurant: restaurant.name, perk: restaurant.discountOffer, when: booking.scheduledTime, party: 2,
    }),
  };
}

export async function proposeDate({ matchId, senderId, restaurantId, scheduledTime }) {
  const { me, partner } = await resolvePair(matchId, senderId);
  const restaurant = await getRestaurant(restaurantId);
  const [booking] = await getDb().insert(dateBookings)
    .values({ matchId, restaurantId, scheduledTime, status: 'proposed' })
    .returning();
  return createMessage({
    matchId, senderId: me.id, messageType: 'date_invite',
    content: `${me.name} invited ${partner.name} to ${restaurant.name} · ${scheduledTime}`,
    metadata: {
      bookingId: booking.id, status: 'proposed', scheduledTime,
      restaurant: { id: restaurant.id, name: restaurant.name, area: restaurant.area, cuisineTag: restaurant.cuisineTag, budgetTier: restaurant.budgetTier },
      perk: restaurant.discountOffer, proposedBy: me.id,
    },
  });
}

export async function confirmBooking(bookingId) {
  const db = getDb();
  const [booking] = await db.select().from(dateBookings).where(eq(dateBookings.id, bookingId));
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (booking.status === 'confirmed') return booking;
  const voucherCode = await uniqueVoucher();
  const [updated] = await db.update(dateBookings)
    .set({ status: 'confirmed', voucherCode })
    .where(eq(dateBookings.id, bookingId))
    .returning();
  return updated;
}

/** Accept an invite card: confirm booking, generate voucher + QR payload, update the card. */
export async function acceptDateCard({ matchId, messageId, accepterId }) {
  const db = getDb();
  const [msg] = await db.select().from(messages).where(and(eq(messages.id, messageId), eq(messages.matchId, matchId)));
  if (!msg || msg.messageType !== 'date_invite') throw new HttpError(404, 'Invite not found');
  const booking = await confirmBooking(msg.metadata.bookingId);
  const restaurant = await getRestaurant(booking.restaurantId);
  const { me, partner } = await resolvePair(matchId, msg.senderId);
  const metadata = { ...msg.metadata, status: 'confirmed', acceptedBy: accepterId, acceptedAt: new Date().toISOString(), pass: passPayload(booking, restaurant, me, partner) };
  const [updated] = await db.update(messages).set({ metadata }).where(eq(messages.id, messageId)).returning();
  return serializeMessage(updated);
}

/** Direct REST booking (POST /api/bookings) — creates an already-confirmed booking. */
export async function createConfirmedBooking({ matchId, restaurantId, scheduledTime, viewerId }) {
  if (!matchId || !restaurantId || !scheduledTime) throw new HttpError(400, 'matchId, restaurantId and scheduledTime are required');
  const { me, partner } = await resolvePair(matchId, viewerId);
  const restaurant = await getRestaurant(restaurantId);
  const voucherCode = await uniqueVoucher();
  const [booking] = await getDb().insert(dateBookings)
    .values({ matchId, restaurantId, scheduledTime, voucherCode, status: 'confirmed' })
    .returning();
  return { booking, pass: passPayload(booking, restaurant, me, partner) };
}

function toVec(v) {
  if (Array.isArray(v)) return v.map(Number);
  if (typeof v === 'string') {
    return v
      .replace(/^\{|\}$/g, '')
      .split(',')
      .filter(Boolean)
      .map(Number);
  }
  return [];
}

/** Unlocked match threads with latest message summary for the Chats taskbar tab. */
export async function listUserChats(userId) {
  const me = await getUser(userId);
  const rows = await query(
    `
    SELECT m.id AS match_id, m.distance_km, m.dots_unlocked, m.intuition_score, m.status, m.created_at AS match_created_at,
           p.id AS partner_id, p.name, p.age, p.gender, p.city, p.latitude, p.longitude, p.occupation, p.bio, p.taste_vector,
           lm.content AS last_content, lm.message_type AS last_type, lm.created_at AS last_at, lm.sender_id AS last_sender_id,
           (SELECT COUNT(*)::int FROM messages msg WHERE msg.match_id = m.id) AS message_count
    FROM matches m
    JOIN users p ON p.id = CASE WHEN m.user_a_id = $1 THEN m.user_b_id ELSE m.user_a_id END
    LEFT JOIN LATERAL (
      SELECT content, message_type, created_at, sender_id
      FROM messages
      WHERE match_id = m.id
      ORDER BY created_at DESC
      LIMIT 1
    ) lm ON TRUE
    WHERE (m.user_a_id = $1 OR m.user_b_id = $1)
      AND m.dots_unlocked = TRUE
    ORDER BY COALESCE(lm.created_at, m.created_at) DESC
    `,
    [userId],
  );

  return {
    chats: (rows || []).map((row) => {
      const vec = toVec(row.taste_vector);
      return {
        matchId: row.match_id,
        dotsUnlocked: Boolean(row.dots_unlocked),
        status: row.status,
        compatibility: compatibilityPct(me.tasteVector, vec),
        distanceKm: +Number(row.distance_km || 0).toFixed(1),
        intuitionScore: row.intuition_score,
        messageCount: Number(row.message_count || 0),
        lastMessage: row.last_content
          ? {
              content: row.last_content,
              messageType: row.last_type,
              createdAt: row.last_at,
              senderId: row.last_sender_id,
            }
          : null,
        profile: {
          id: row.partner_id,
          name: row.name,
          age: row.age,
          gender: row.gender,
          city: row.city,
          latitude: row.latitude,
          longitude: row.longitude,
          occupation: row.occupation,
          bio: row.bio,
        },
      };
    }),
  };
}

/** Confirmed QR passes and proposed date invites for the Date Passes taskbar tab. */
export async function listUserBookings(userId) {
  const me = await getUser(userId);
  const rows = await query(
    `
    SELECT b.id AS booking_id, b.match_id, b.status, b.scheduled_time, b.voucher_code, b.created_at,
           r.id AS restaurant_id, r.name AS restaurant_name, r.area, r.cuisine_tag, r.budget_tier, r.discount_offer, r.promo_prefix,
           p.id AS partner_id, p.name AS partner_name, p.age AS partner_age, p.city AS partner_city, p.occupation AS partner_occupation
    FROM date_bookings b
    JOIN matches m ON m.id = b.match_id
    JOIN partner_restaurants r ON r.id = b.restaurant_id
    JOIN users p ON p.id = CASE WHEN m.user_a_id = $1 THEN m.user_b_id ELSE m.user_a_id END
    WHERE (m.user_a_id = $1 OR m.user_b_id = $1)
    ORDER BY b.created_at DESC
    `,
    [userId],
  );

  return {
    bookings: (rows || []).map((row) => {
      const bookingObj = {
        id: row.booking_id,
        restaurantId: row.restaurant_id,
        scheduledTime: row.scheduled_time,
        voucherCode: row.voucher_code,
      };
      const restaurantObj = {
        id: row.restaurant_id,
        name: row.restaurant_name,
        area: row.area,
        cuisineTag: row.cuisine_tag,
        budgetTier: row.budget_tier,
        discountOffer: row.discount_offer,
        promoPrefix: row.promo_prefix,
      };
      const partnerObj = {
        id: row.partner_id,
        name: row.partner_name,
        age: row.partner_age,
        city: row.partner_city,
        occupation: row.partner_occupation,
      };
      return {
        id: row.booking_id,
        matchId: row.match_id,
        status: row.status,
        scheduledTime: row.scheduled_time,
        voucherCode: row.voucher_code,
        createdAt: row.created_at,
        restaurant: {
          id: row.restaurant_id,
          name: row.restaurant_name,
          area: row.area,
          cuisineTag: row.cuisine_tag,
          budgetTier: row.budget_tier,
          discountOffer: row.discount_offer,
        },
        partner: partnerObj,
        pass:
          row.status === 'confirmed' && row.voucher_code
            ? passPayload(bookingObj, restaurantObj, me, partnerObj)
            : null,
      };
    }),
  };
}
