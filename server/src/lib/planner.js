// Weekend Blender, Dream Trip Blender and restaurant-fit scoring.
import { ACTIVITIES, DESTINATIONS } from '../data/planning.js';
import { average as avg } from './taste.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round100 = (n) => Math.round(n / 100) * 100;

// ── Energy profile ─────────────────────────────────────────────────────
// social (0), group (2), night-owl (3), packed itineraries (9), adrenaline (14)
export const energyOf = (v) => +avg([v[0], v[2], v[3], v[9], v[14]]).toFixed(1);

const SLOT_PATTERN = [
  { day: 'Saturday', slot: 'morning', offset: 0.5, role: 'Warm-up' },
  { day: 'Saturday', slot: 'afternoon', offset: 2.5, role: 'High-energy outing' },
  { day: 'Saturday', slot: 'evening', offset: -0.5, role: 'Wind-down' },
  { day: 'Sunday', slot: 'morning', offset: -2.5, role: 'Recharge' },
  { day: 'Sunday', slot: 'afternoon', offset: 1.0, role: 'Shared adventure' },
  { day: 'Sunday', slot: 'evening', offset: -2.0, role: 'Low-key close' },
];

export function weekendPlan(me, partner) {
  const eMe = energyOf(me.tasteVector);
  const ePartner = energyOf(partner.tasteVector);
  const blended = +((eMe + ePartner) / 2).toFixed(1);
  const costTarget = ((avg([me.tasteVector[8], partner.tasteVector[8]]) - 1) / 9) * 3;
  const used = new Set();

  const slots = SLOT_PATTERN.map((s, idx) => {
    const target = +clamp(blended + s.offset, 1, 10).toFixed(1);
    const candidates = ACTIVITIES.filter((a) => a.slots.includes(s.slot))
      .map((a) => ({ a, score: Math.abs(a.energy - target) + 0.6 * Math.abs(a.cost - costTarget) }))
      .sort((x, y) => x.score - y.score)
      .slice(0, 6)
      .map(({ a }) => {
        const dMe = Math.abs(a.energy - eMe);
        const dP = Math.abs(a.energy - ePartner);
        const leansTo = dMe + 1 < dP ? 'me' : dP + 1 < dMe ? 'partner' : 'both';
        return { ...a, leansTo, intensity: a.energy >= 7 ? 'High energy' : a.energy <= 3 ? 'Recharge' : 'Balanced' };
      });
    let defaultIndex = candidates.findIndex((c) => !used.has(c.id));
    if (defaultIndex < 0) defaultIndex = 0;
    used.add(candidates[defaultIndex].id);
    return { key: `${s.day}-${s.slot}`, ...s, target, candidates, defaultIndex, idx };
  });

  return { energy: { me: eMe, partner: ePartner, blended }, costTarget: +costTarget.toFixed(1), slots };
}

// ── Dream Trip Blender ─────────────────────────────────────────────────
const tripPrefs = (v) => ({
  terrain: v[11],
  luxury: avg([v[12], v[8]]),
  adventure: v[14],
  offbeat: v[13],
});

const fitFor = (p, d) =>
  clamp(Math.round(100 - (Math.abs(p.terrain - d.terrain) * 4 + Math.abs(p.luxury - d.luxury) * 3 +
    Math.abs(p.adventure - d.adventure) * 3 + Math.abs(p.offbeat - d.offbeat) * 2.5)), 5, 99);

export function tripPlan(me, partner) {
  const a = tripPrefs(me.tasteVector);
  const b = tripPrefs(partner.tasteVector);
  const couple = {
    terrain: (a.terrain + b.terrain) / 2,
    luxury: (a.luxury + b.luxury) / 2,
    adventure: (a.adventure + b.adventure) / 2,
    offbeat: (a.offbeat + b.offbeat) / 2,
  };
  const terrainConflict = Math.abs(a.terrain - b.terrain) >= 5;
  const foodIndulgence = avg([me.tasteVector[4], partner.tasteVector[4], me.tasteVector[7], partner.tasteVector[7]]);

  const ranked = DESTINATIONS.map((d) => {
    const fitMe = fitFor(a, d);
    const fitPartner = fitFor(b, d);
    const coupleFit = clamp(fitFor(couple, d) + (terrainConflict && d.hybrid ? 10 : 0), 5, 99);
    const fairness = Math.min(fitMe, fitPartner);
    const score = Math.round(0.5 * coupleFit + 0.5 * fairness);

    const stayPerNight = d.stay * (0.55 + couple.luxury / 10); // per room
    const stay = round100((stayPerNight * 2) / 2); // 2 nights, split by two
    const food = round100((700 + foodIndulgence * 120) * 3);
    const activities = round100(d.activities * (0.6 + couple.adventure / 10));
    const travel = round100(d.travel * (0.8 + couple.luxury / 25));
    const perPerson = stay + food + activities + travel;

    return {
      id: d.id, name: d.name, region: d.region, tagline: d.tagline, hybrid: d.hybrid,
      attributes: { terrain: d.terrain, luxury: d.luxury, adventure: d.adventure, offbeat: d.offbeat },
      score, fitMe, fitPartner, coupleFit, days: d.days,
      budget: { stay, food, activities, travel, perPerson, couple: perPerson * 2 },
    };
  }).sort((x, y) => y.score - x.score);

  const top = ranked[0];
  const why = [];
  if (terrainConflict) {
    why.push(`${me.name} leans ${a.terrain <= 5 ? 'mountains' : 'beaches'}, ${partner.name} leans ${b.terrain <= 5 ? 'mountains' : 'beaches'} — ${top.name} sits at terrain ${top.attributes.terrain}/10, right between you.`);
  } else {
    why.push(`You both lean ${couple.terrain <= 5 ? 'mountains' : 'coast'}, and ${top.name} delivers exactly that.`);
  }
  why.push(`Fairness check: ${top.fitMe}% fit for ${me.name}, ${top.fitPartner}% for ${partner.name} — no one carries the compromise alone.`);
  why.push(`Pace matched to a blended adventure level of ${couple.adventure.toFixed(1)}/10 and comfort level of ${couple.luxury.toFixed(1)}/10.`);

  return {
    prefs: { me: a, partner: b, couple },
    terrainConflict,
    recommendation: { ...top, why },
    alternatives: ranked.slice(1, 4),
  };
}

// ── Restaurant fit (budget tier + cuisine affinity + midpoint distance) ──
export function restaurantFit(r, me, partner, distanceKm) {
  const A = me.tasteVector, B = partner.tasteVector;
  const m = (i) => (A[i] + B[i]) / 2;
  const targetTier = clamp(1 + Math.round(((avg([m(8), m(4)]) - 1) / 9) * 2), 1, 3);
  const vegNeeded = Math.min(A[6], B[6]) <= 3;

  const affinity = {
    cafe: 11 - m(5),
    street_food: 11 - m(4),
    fine_dining: m(4),
    nightlife: m(5),
    vegetarian: 11 - m(6) + (vegNeeded ? 2 : 0),
    grill: m(6),
  }[r.cuisineTag] ?? 5;

  const fit = clamp(
    Math.round(100 - Math.abs(r.budgetTier - targetTier) * 14 - (10 - clamp(affinity, 1, 10)) * 4 - distanceKm * 1.2),
    35, 99,
  );

  const reasons = [];
  if (r.budgetTier === targetTier) reasons.push(`Matches your ${'₹'.repeat(targetTier)} budget`);
  if (affinity >= 6.5) {
    reasons.push({
      cafe: 'You both love coffee dates',
      street_food: 'Street-food lovers, both of you',
      fine_dining: 'Fits your fine-dining streak',
      nightlife: 'Matches your night-owl energy',
      vegetarian: 'Great veg-friendly menu',
      grill: 'For your experimental palates',
    }[r.cuisineTag]);
  }
  reasons.push(`${distanceKm.toFixed(1)} km from your midpoint`);
  return { fit, targetTier, reasons };
}
