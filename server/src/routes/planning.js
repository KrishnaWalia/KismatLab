import { Router } from 'express';
import { HttpError, midpointRestaurants, createConfirmedBooking, listUserBookings, resolvePair } from '../services/index.js';
import { weekendPlan, tripPlan } from '../lib/planner.js';

export const restaurantsRouter = Router();
export const bookingsRouter = Router();
export const plansRouter = Router();

// GET /api/restaurants/midpoint?matchId=&viewer=&radius=10
restaurantsRouter.get('/midpoint', async (req, res, next) => {
  try {
    if (!req.query.matchId) throw new HttpError(400, 'matchId is required');
    const radius = Math.min(25, Math.max(3, Number(req.query.radius) || 10));
    res.json(await midpointRestaurants(req.query.matchId, req.query.viewer, radius));
  } catch (err) {
    next(err);
  }
});

// GET /api/bookings/user/:userId — confirmed QR passes and pending date invites for user
bookingsRouter.get('/user/:userId', async (req, res, next) => {
  try {
    res.json(await listUserBookings(req.params.userId));
  } catch (err) {
    next(err);
  }
});

// POST /api/bookings — confirmed booking + unique SYNC-XXXX voucher
bookingsRouter.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await createConfirmedBooking(req.body || {}));
  } catch (err) {
    next(err);
  }
});

// GET /api/plans/:matchId/weekend?viewer=
plansRouter.get('/:matchId/weekend', async (req, res, next) => {
  try {
    const { me, partner } = await resolvePair(req.params.matchId, req.query.viewer);
    res.json(weekendPlan(me, partner));
  } catch (err) {
    next(err);
  }
});

// GET /api/plans/:matchId/trip?viewer=
plansRouter.get('/:matchId/trip', async (req, res, next) => {
  try {
    const { me, partner } = await resolvePair(req.params.matchId, req.query.viewer);
    res.json(tripPlan(me, partner));
  } catch (err) {
    next(err);
  }
});
