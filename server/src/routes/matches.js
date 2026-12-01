import { Router } from 'express';
import { eq, count } from 'drizzle-orm';
import { getDb, schema } from '../db/client.js';
import {
  buildQuiz, gradeAnswer, compatibilityPct, cosineSimilarity, categoryBreakdown,
  clicksAndCompromises, futureScope, sharedTags,
} from '../lib/taste.js';
import { geoMidpoint } from '../lib/geo.js';
import { generatePartnerReply, openingLine } from '../lib/persona.js';
import { HttpError, findMatches, listUserChats, resolvePair, publicUser, listMessages, createMessage, proposeDate, acceptDateCard } from '../services/index.js';

const { matches, messages } = schema;
const router = Router();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// GET /api/matches/:userId/chats — unlocked match threads with latest message summary
router.get('/:userId/chats', async (req, res, next) => {
  try {
    res.json(await listUserChats(req.params.userId));
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/:userId?radius=30..40 — top-5 geo-filtered, cosine-ranked matches
router.get('/:userId', async (req, res, next) => {
  try {
    res.json(await findMatches(req.params.userId, req.query.radius));
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/:matchId/quiz?viewer= — 5 prediction questions from the partner's vector
router.get('/:matchId/quiz', async (req, res, next) => {
  try {
    const { match, partner } = await resolvePair(req.params.matchId, req.query.viewer);
    res.json({
      matchId: match.id,
      dotsUnlocked: match.dotsUnlocked,
      partner: { id: partner.id, name: partner.name, age: partner.age, city: partner.city, occupation: partner.occupation, bio: partner.bio },
      questions: buildQuiz(partner.tasteVector, partner.name),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/:matchId/quiz/answer — grade a single guess (server keeps the answers)
router.post('/:matchId/quiz/answer', async (req, res, next) => {
  try {
    const { partner } = await resolvePair(req.params.matchId, req.body.viewerId);
    res.json(gradeAnswer(partner.tasteVector, Number(req.body.questionId), Number(req.body.choice)));
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/:matchId/unlock — requires all 5 answers; sets dots_unlocked = true
router.post('/:matchId/unlock', async (req, res, next) => {
  try {
    const { match, me, partner } = await resolvePair(req.params.matchId, req.body.viewerId);
    const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
    const quiz = buildQuiz(partner.tasteVector, partner.name);
    const answered = quiz.every((q) => answers.some((a) => Number(a.questionId) === q.questionId));
    if (!answered) throw new HttpError(400, 'Complete all 5 intuition questions to unlock');

    const score = quiz.reduce((s, q) => {
      const a = answers.find((x) => Number(x.questionId) === q.questionId);
      return s + (gradeAnswer(partner.tasteVector, q.questionId, a.choice).correct ? 1 : 0);
    }, 0);

    const db = getDb();
    const [updated] = await db.update(matches)
      .set({ dotsUnlocked: true, status: 'active', intuitionScore: score })
      .where(eq(matches.id, match.id))
      .returning();

    const [{ value: existing }] = await db.select({ value: count() }).from(messages).where(eq(messages.matchId, match.id));
    if (Number(existing) === 0) {
      const opener = await createMessage({ matchId: match.id, senderId: partner.id, content: openingLine(partner, me.name, score) });
      req.app.get('io')?.to(`match:${match.id}`).emit('new_message', opener);
    }
    res.json({ match: updated, intuitionScore: score });
  } catch (err) {
    next(err);
  }
});

// GET /api/matches/:matchId/report?viewer= — full compatibility & future-scope report
router.get('/:matchId/report', async (req, res, next) => {
  try {
    const { match, me, partner } = await resolvePair(req.params.matchId, req.query.viewer);
    const a = me.tasteVector, b = partner.tasteVector;
    res.json({
      match: {
        id: match.id, compatibility: compatibilityPct(a, b), cosine: +cosineSimilarity(a, b).toFixed(3),
        distanceKm: match.distanceKm, dotsUnlocked: match.dotsUnlocked, intuitionScore: match.intuitionScore, status: match.status,
      },
      me: publicUser(me),
      partner: publicUser(partner),
      sharedTags: sharedTags(a, b, 4),
      categories: categoryBreakdown(a, b),
      ...clicksAndCompromises(a, b),
      futureScope: futureScope(a, b, partner.name),
      midpoint: geoMidpoint(me.latitude, me.longitude, partner.latitude, partner.longitude),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:matchId/messages', async (req, res, next) => {
  try {
    res.json({ messages: await listMessages(req.params.matchId) });
  } catch (err) {
    next(err);
  }
});

// REST mirrors for serverless environments (Vercel) without persistent WebSockets
router.post('/:matchId/messages', async (req, res, next) => {
  try {
    const { senderId, content, messageType = 'text', metadata = {} } = req.body || {};
    const type = ['text', 'trip_plan'].includes(messageType) ? messageType : 'text';
    const message = await createMessage({ matchId: req.params.matchId, senderId, messageType: type, content, metadata });
    req.app.get('io')?.to(`match:${req.params.matchId}`).emit('new_message', message);
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

router.post('/:matchId/propose-date', async (req, res, next) => {
  try {
    const { senderId, restaurantId, scheduledTime } = req.body || {};
    const message = await proposeDate({ matchId: req.params.matchId, senderId, restaurantId, scheduledTime });
    req.app.get('io')?.to(`match:${req.params.matchId}`).emit('new_message', message);
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
});

router.post('/:matchId/accept-date', async (req, res, next) => {
  try {
    const { messageId, accepterId } = req.body || {};
    const message = await acceptDateCard({ matchId: req.params.matchId, messageId, accepterId });
    req.app.get('io')?.to(`match:${req.params.matchId}`).emit('message_updated', message);
    res.json({ message });
  } catch (err) {
    next(err);
  }
});

// POST /api/matches/:matchId/simulate-reply — single-device demo helper
router.post('/:matchId/simulate-reply', async (req, res, next) => {
  try {
    const { match, me, partner } = await resolvePair(req.params.matchId, req.body.viewerId);
    const io = req.app.get('io');
    const room = `match:${match.id}`;
    const history = await listMessages(match.id);
    const lastMine = [...history].reverse().find((m) => m.senderId === me.id && m.messageType === 'text');
    const turns = history.filter((m) => m.senderId === partner.id).length;

    io?.to(room).emit('typing', { matchId: match.id, userId: partner.id, isTyping: true });
    await sleep(900 + Math.random() * 900);
    const reply = await createMessage({
      matchId: match.id, senderId: partner.id,
      content: generatePartnerReply(partner, me.name, lastMine?.content, turns),
    });
    io?.to(room).emit('typing', { matchId: match.id, userId: partner.id, isTyping: false });
    io?.to(room).emit('new_message', reply);
    res.json({ message: reply });
  } catch (err) {
    next(err);
  }
});

export default router;
