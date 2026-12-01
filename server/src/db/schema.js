// Drizzle ORM schema — mirrors schema.sql (which additionally enables the
// `cube` + `earthdistance` extensions and the GiST geo index).
import {
  pgTable, uuid, text, integer, doublePrecision, boolean, timestamp, jsonb, unique, index,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash'),
  profileCompleted: boolean('profile_completed').notNull().default(true),
  age: integer('age').notNull(),
  gender: text('gender').notNull(), // male | female | non_binary
  preferredGender: text('preferred_gender').notNull(), // male | female | everyone
  city: text('city').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  matchRadiusKm: integer('match_radius_km').notNull().default(35), // 30–40
  tasteVector: integer('taste_vector').array().notNull(), // 15 × (1–10)
  occupation: text('occupation'),
  bio: text('bio'),
  isDemo: boolean('is_demo').notNull().default(false),
  isSeed: boolean('is_seed').notNull().default(false),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
);

export const matches = pgTable(
  'matches',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userAId: uuid('user_a_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    userBId: uuid('user_b_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    compatibilityScore: integer('compatibility_score').notNull(),
    distanceKm: doublePrecision('distance_km').notNull(),
    dotsUnlocked: boolean('dots_unlocked').notNull().default(false),
    intuitionScore: integer('intuition_score'),
    status: text('status').notNull().default('pending'), // pending | active
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [unique().on(t.userAId, t.userBId)],
);

export const partnerRestaurants = pgTable('partner_restaurants', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull().unique(),
  area: text('area').notNull(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  cuisineTag: text('cuisine_tag').notNull(),
  budgetTier: integer('budget_tier').notNull(), // 1–3
  discountOffer: text('discount_offer').notNull(),
  promoPrefix: text('promo_prefix').notNull(),
  description: text('description'),
});

export const messages = pgTable(
  'messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    matchId: uuid('match_id').notNull().references(() => matches.id, { onDelete: 'cascade' }),
    senderId: uuid('sender_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    messageType: text('message_type').notNull().default('text'), // text | date_invite | trip_plan
    content: text('content').notNull(),
    metadata: jsonb('metadata').notNull().default({}),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('messages_match_idx').on(t.matchId, t.createdAt)],
);

export const dateBookings = pgTable('date_bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  matchId: uuid('match_id').notNull().references(() => matches.id, { onDelete: 'cascade' }),
  restaurantId: uuid('restaurant_id').notNull().references(() => partnerRestaurants.id, { onDelete: 'cascade' }),
  scheduledTime: text('scheduled_time').notNull(),
  voucherCode: text('voucher_code').unique(),
  status: text('status').notNull().default('proposed'), // proposed | confirmed
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
