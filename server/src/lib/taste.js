// ═══════════════════════════════════════════════════════════════════════
// Taste-vector maths: 15-point lifestyle test, cosine similarity, radar
// categories, shared tags, click/compromise analysis, future-scope outlook,
// and the "Connect the Dots" intuition quiz.
// ═══════════════════════════════════════════════════════════════════════

export const CATEGORIES = [
  { key: 'social', label: 'Social Energy' },
  { key: 'food', label: 'Food' },
  { key: 'budget', label: 'Budget' },
  { key: 'travel', label: 'Adventure' },
];

// radarSign: +1 → higher slider = higher axis value; −1 → inverted
// (e.g. "mountains & trekking" is the adventurous end of slider 11).
export const QUESTIONS = [
  { id: 0, category: 'social', left: 'Quiet nights in', right: 'Crowded social events', leftTag: 'Homebody', rightTag: 'Social butterfly', radarSign: 1,
    tip: 'Alternate weekends — one cozy night in, one night out with friends.',
    quiz: { prompt: (n) => `Friday night after a long week — where would ${n} rather be?`, left: 'Cozy movie marathon at home', right: 'A packed rooftop party' } },
  { id: 1, category: 'social', left: 'Carefully planned', right: 'Totally spontaneous', leftTag: 'Planner', rightTag: 'Spontaneous', radarSign: 1,
    tip: 'Plan the skeleton of the day, leave one slot open for spontaneity.',
    quiz: { prompt: (n) => `${n} has a free Saturday. What's more likely?`, left: 'A plan they made three days ago', right: 'Jumping in the car with zero plan' } },
  { id: 2, category: 'social', left: 'Deep one-on-one talks', right: 'Big group hangouts', leftTag: 'Deep talker', rightTag: 'Group energy', radarSign: 1,
    tip: 'Start dates one-on-one, then join friends for the last hour.',
    quiz: { prompt: (n) => `Which evening sounds more like ${n}?`, left: 'A long one-on-one chat over chai', right: 'A loud group game night' } },
  { id: 3, category: 'social', left: 'Early riser', right: 'Night owl', leftTag: 'Early riser', rightTag: 'Night owl', radarSign: 1,
    tip: 'Brunch dates are the sweet spot between sunrise and midnight.',
    quiz: { prompt: (n) => `It's 11:30 PM on a Saturday. Where is ${n}?`, left: 'Asleep — sunrise walk tomorrow', right: 'Just getting started' } },
  { id: 4, category: 'food', left: 'Street food stalls', right: 'Fine dining', leftTag: 'Street food lover', rightTag: 'Fine dining fan', radarSign: 1,
    tip: 'Trade off: chaat crawl one week, a tasting menu the next.',
    quiz: { prompt: (n) => `Would ${n} rather spend Sunday evening at…`, left: 'A bustling street food market', right: 'A candle-lit tasting menu' } },
  { id: 5, category: 'food', left: 'Coffee dates', right: 'Nightlife & cocktails', leftTag: 'Café hopper', rightTag: 'Nightlife', radarSign: 1,
    tip: 'Sunset slot: start at a café, end at a rooftop for one drink.',
    quiz: { prompt: (n) => `Would ${n} rather spend Sunday at…`, left: 'A quiet book café', right: 'A buzzing cocktail bar' } },
  { id: 6, category: 'food', left: 'Vegetarian & familiar', right: 'Experimental eater', leftTag: 'Veg-friendly', rightTag: 'Adventurous eater', radarSign: 1,
    tip: 'Pick places with a strong veg menu AND one wild special.',
    quiz: { prompt: (n) => `Handed an unfamiliar menu, ${n} would…`, left: 'Stick to a trusted veg favourite', right: 'Order the weirdest dish on it' } },
  { id: 7, category: 'food', left: 'Home-cooked meals', right: 'Eating out', leftTag: 'Home chef', rightTag: 'Always eating out', radarSign: 1,
    tip: 'Cook together on weeknights, explore a new spot on weekends.',
    quiz: { prompt: (n) => `What's ${n}'s weeknight dinner plan?`, left: 'Cooking something at home', right: 'Trying the new place in town' } },
  { id: 8, category: 'budget', left: 'Budget-conscious', right: 'Luxury splurge', leftTag: 'Smart spender', rightTag: 'Luxe lover', radarSign: 1,
    tip: 'Use partner perks — luxe experiences at a smart-spender price.',
    quiz: { prompt: (n) => `${n} gets a surprise bonus. They…`, left: 'Hunt for the best-value plan', right: 'Book the fancy upgrade' } },
  { id: 9, category: 'budget', left: 'Slow mornings', right: 'Packed itineraries', leftTag: 'Slow mornings', rightTag: 'Go-go-go', radarSign: 1,
    tip: 'Slow mornings, packed afternoons — everyone wins.',
    quiz: { prompt: (n) => `On vacation, ${n}'s mornings look like…`, left: 'Slow breakfast, no alarms', right: '6 AM start, five stops planned' } },
  { id: 10, category: 'budget', left: 'Saving for later', right: 'Spending on experiences', leftTag: 'Saver', rightTag: 'Experience-first', radarSign: 1,
    tip: 'Set a shared "experiences" budget each month and stick to it.',
    quiz: { prompt: (n) => `With ₹20k to spare, ${n} would…`, left: 'Put it straight into savings', right: 'Spend it on a concert + trip' } },
  { id: 11, category: 'travel', left: 'Mountains & trekking', right: 'Beaches & resorts', leftTag: 'Mountain soul', rightTag: 'Beach bum', radarSign: -1,
    tip: 'Coastal hill towns (Gokarna, Varkala) give you both.',
    quiz: { prompt: (n) => `Long weekend! ${n} would rather head to…`, left: 'A Himalayan trek', right: 'A beach shack in Goa' } },
  { id: 12, category: 'travel', left: 'Road trips & homestays', right: 'Flights & luxury stays', leftTag: 'Road tripper', rightTag: 'Luxury stays', radarSign: -1,
    tip: 'Road-trip there, splurge on one night at a boutique stay.',
    quiz: { prompt: (n) => `${n}'s ideal way to get there?`, left: 'A road trip with a playlist', right: 'A flight + boutique resort' } },
  { id: 13, category: 'travel', left: 'Familiar favourites', right: 'Off-the-beaten-path', leftTag: 'Comfort traveller', rightTag: 'Offbeat explorer', radarSign: 1,
    tip: 'Base yourselves somewhere known, take one offbeat day trip.',
    quiz: { prompt: (n) => `Picking a destination, ${n} prefers…`, left: 'A place they already love', right: "Somewhere no one's heard of" } },
  { id: 14, category: 'travel', left: 'Relaxed sightseeing', right: 'Adrenaline activities', leftTag: 'Easy sightseer', rightTag: 'Adrenaline junkie', radarSign: 1,
    tip: 'One adrenaline activity per trip, the rest at an easy pace.',
    quiz: { prompt: (n) => `On a trip, ${n} would rather…`, left: 'Stroll through old markets', right: 'Go river rafting or bungee jumping' } },
];

const MID = 5.5; // scale midpoint (1–10)
const avg = (xs) => xs.reduce((s, x) => s + x, 0) / (xs.length || 1);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function normaliseVector(v) {
  if (!Array.isArray(v) || v.length !== 15) throw new Error('taste_vector must contain exactly 15 scores');
  return v.map((x) => clamp(Math.round(Number(x) || MID), 1, 10));
}

/**
 * Cosine similarity on mean-centred vectors (x − 5.5).
 * Raw 1–10 vectors are all-positive so their cosine always sits in 0.85–1.0;
 * centring around the scale midpoint makes "opposite tastes" genuinely negative.
 */
export function cosineSimilarity(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] - MID, y = b[i] - MID;
    dot += x * y; na += x * x; nb += y * y;
  }
  if (!na || !nb) return 0;
  return dot / Math.sqrt(na * nb);
}

/** cosine ∈ [−1, 1] → compatibility % ∈ [0, 100] */
export function compatibilityPct(a, b) {
  return clamp(Math.round(((cosineSimilarity(a, b) + 1) / 2) * 100), 1, 99);
}

const idsFor = (cat) => QUESTIONS.filter((q) => q.category === cat).map((q) => q.id);

export function radarValue(v, cat) {
  return +avg(idsFor(cat).map((i) => (QUESTIONS[i].radarSign > 0 ? v[i] : 11 - v[i]))).toFixed(1);
}

export function categoryBreakdown(a, b) {
  return CATEGORIES.map(({ key, label }) => {
    const ids = idsFor(key);
    return {
      key, label,
      me: radarValue(a, key),
      partner: radarValue(b, key),
      sync: compatibilityPct(ids.map((i) => a[i]), ids.map((i) => b[i])),
    };
  });
}

export function tagsFor(v) {
  return QUESTIONS
    .map((q) => ({ q, ext: Math.abs(v[q.id] - MID), val: v[q.id] }))
    .filter((x) => x.val <= 3 || x.val >= 8)
    .sort((x, y) => y.ext - x.ext)
    .map((x) => (x.val <= 3 ? x.q.leftTag : x.q.rightTag));
}

export function sharedTags(a, b, limit = 2) {
  const tb = new Set(tagsFor(b));
  const shared = tagsFor(a).filter((t) => tb.has(t));
  if (shared.length < limit) {
    // fall back to the closest-agreeing sliders' lean
    const rows = QUESTIONS.map((q) => ({ q, d: Math.abs(a[q.id] - b[q.id]), m: (a[q.id] + b[q.id]) / 2 }))
      .sort((x, y) => x.d - y.d || Math.abs(y.m - MID) - Math.abs(x.m - MID));
    for (const r of rows) {
      const tag = r.m < MID ? r.q.leftTag : r.q.rightTag;
      if (!shared.includes(tag)) shared.push(tag);
      if (shared.length >= limit) break;
    }
  }
  return shared.slice(0, limit);
}

function lean(q, value) {
  if (value <= 4.5) return q.left;
  if (value >= 6.5) return q.right;
  return `Balanced: ${q.left.toLowerCase()} ↔ ${q.right.toLowerCase()}`;
}

export function clicksAndCompromises(a, b) {
  const rows = QUESTIONS.map((q) => ({
    id: q.id, category: q.category, left: q.left, right: q.right,
    me: a[q.id], partner: b[q.id], diff: Math.abs(a[q.id] - b[q.id]),
    ext: Math.abs((a[q.id] + b[q.id]) / 2 - MID),
  }));
  const clicks = [...rows]
    .sort((x, y) => x.diff - y.diff || y.ext - x.ext)
    .slice(0, 3)
    .map((r) => ({ ...r, headline: lean(QUESTIONS[r.id], (r.me + r.partner) / 2) }));
  const compromises = [...rows]
    .sort((x, y) => y.diff - x.diff || y.ext - x.ext)
    .slice(0, 3)
    .map((r) => ({ ...r, headline: `${QUESTIONS[r.id].left} vs ${QUESTIONS[r.id].right}`, tip: QUESTIONS[r.id].tip }));
  return { clicks, compromises };
}

function verdict(score) {
  if (score >= 85) return 'Effortless chemistry';
  if (score >= 72) return 'Strong foundation';
  if (score >= 58) return 'Workable with intent';
  return 'Opposites — plan deliberately';
}

export function futureScope(a, b, partnerName) {
  const cats = Object.fromEntries(categoryBreakdown(a, b).map((c) => [c.key, c.sync]));
  const m = (i) => (a[i] + b[i]) / 2;

  const firstDate = Math.round(cats.food * 0.6 + cats.social * 0.4);
  const dateIdea =
    m(5) <= 4.5 ? 'a slow coffee at a book café, then a walk'
      : m(5) >= 6.5 ? 'sunset drinks at a rooftop with live music'
        : 'an early dinner that rolls into dessert somewhere new';
  const foodIdea = m(4) <= 4.5 ? 'street-food' : m(4) >= 6.5 ? 'fine-dining' : 'mid-range';

  const weekend = Math.round(cats.social * 0.5 + cats.budget * 0.5);
  const energy = +avg([0, 2, 3, 9, 14].map((i) => m(i))).toFixed(1);

  const travel = Math.round(cats.travel * 0.65 + cats.budget * 0.35);
  const terrain = m(11);
  const terrainText = terrain <= 4.5 ? 'mountain-leaning' : terrain >= 6.5 ? 'beach-leaning' : 'split between hills and coast';

  return [
    {
      key: 'first_date', title: 'First Date Vibe', horizon: 'Week 1', score: firstDate, verdict: verdict(firstDate),
      detail: `Your food & social rhythms point to ${dateIdea}. Keep it ${foodIdea} — that's where you both feel at ease.`,
    },
    {
      key: 'six_month', title: '6-Month Weekend Compatibility', horizon: 'Month 6', score: weekend, verdict: verdict(weekend),
      detail: `Blended weekend energy is ${energy}/10 — expect ${energy >= 6.5 ? 'packed, social weekends with the occasional reset day' : energy <= 4.5 ? 'calm, cozy weekends with one planned outing' : 'a healthy mix of one big outing and one recharge day'}.`,
    },
    {
      key: 'long_term', title: 'Long-Term Travel Alignment', horizon: 'Year 1+', score: travel, verdict: verdict(travel),
      detail: `As a couple you're ${terrainText}. ${Math.abs(a[11] - b[11]) >= 5 ? `You and ${partnerName} pull in opposite directions on terrain, so coastal-hill getaways are your cheat code.` : `You agree on terrain, so trip planning should be easy.`}`,
    },
  ];
}

/** 5 prediction questions from the partner's most decisive sliders (≥1 per category). */
export function buildQuiz(partnerVector, partnerName) {
  const ranked = QUESTIONS.map((q) => ({ q, ext: Math.abs(partnerVector[q.id] - MID) }))
    .sort((x, y) => y.ext - x.ext || x.q.id - y.q.id);
  const picked = [];
  for (const cat of CATEGORIES.map((c) => c.key)) {
    const best = ranked.find((r) => r.q.category === cat && !picked.includes(r));
    if (best) picked.push(best);
  }
  for (const r of ranked) {
    if (picked.length >= 5) break;
    if (!picked.includes(r)) picked.push(r);
  }
  picked.sort((x, y) => y.ext - x.ext);
  return picked.slice(0, 5).map(({ q }) => ({
    questionId: q.id,
    category: q.category,
    prompt: q.quiz.prompt(partnerName),
    options: [q.quiz.left, q.quiz.right],
  }));
}

export function gradeAnswer(partnerVector, questionId, choice) {
  const q = QUESTIONS[questionId];
  const value = partnerVector[questionId];
  const correctIndex = value >= 6 ? 1 : 0;
  return {
    correct: Number(choice) === correctIndex,
    correctIndex,
    value,
    explanation: `Rated ${value}/10 toward "${value >= 6 ? q.right : q.left}".`,
  };
}

export const average = avg;
