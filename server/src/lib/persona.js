// Persona-driven reply simulator for single-device demos ("Simulate Partner Reply").
// Replies are grounded in the partner's actual taste_vector.

const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

const TOPICS = [
  { key: 'greeting', re: /\b(hi|hey|hello|hii+|namaste|sup|yo)\b/i },
  { key: 'date', re: /\b(date|meet|dinner|lunch|plan|free|tonight|tomorrow)\b/i },
  { key: 'food', re: /\b(food|eat|coffee|cafe|café|chai|restaurant|cuisine|veg|cocktail|drink|momos?)\b/i },
  { key: 'travel', re: /\b(travel|trip|mountain|beach|trek|goa|himachal|vacation|holiday|road ?trip)\b/i },
  { key: 'weekend', re: /\b(weekend|saturday|sunday|friday|chill|party)\b/i },
  { key: 'work', re: /\b(work|job|office|career|do you do)\b/i },
];

function topicReply(topic, p, userName) {
  const v = p.tasteVector;
  switch (topic) {
    case 'greeting':
      return [`Hey ${userName}! 😊 Okay, that Connect-the-Dots thing was weirdly accurate.`, `Hi ${userName}! Glad the dots lined up 😄 How's your day going?`];
    case 'date':
      return [
        `I'd love that! ${v[5] <= 4 ? 'A quiet café would be perfect for a first meet.' : 'Somewhere with good music and a view? 🌆'} Want to pick from the KismatLab partner spots?`,
        `Yes please 🙌 ${v[1] <= 4 ? 'Let’s lock a time so I can plan around it.' : 'I’m free most evenings — surprise me!'}`,
      ];
    case 'food':
      return [
        v[5] <= 4 ? 'Honestly I’m a café person — a corner table and a pour-over and I’m happy ☕' : 'I’m more of a late-dinner-then-cocktails person 🍸',
        v[4] <= 4 ? 'Street food > fancy places. Sector 22 momos are a personality trait.' : 'I do love a good tasting menu once in a while ✨',
        v[6] <= 3 ? 'I’m mostly veg, but I know all the best veg spots in town 🌱' : 'I’ll try literally anything once. Last week it was jackfruit biryani 😅',
      ];
    case 'travel':
      return [
        v[11] <= 4 ? 'Mountains, always. Give me a trail, a thermos and zero network 🏔️' : 'Beaches! Salt air fixes everything 🌊',
        v[12] <= 4 ? 'Road trips with a good playlist are my love language 🚗' : 'I won’t lie, I love a nice hotel with a view.',
        v[13] >= 7 ? 'The more offbeat the better — I like places with no Instagram tag yet.' : 'I have my favourite spots and I keep going back 😄',
      ];
    case 'weekend':
      return [
        v[0] <= 4 ? 'Ideal weekend: slow breakfast, long walk, movie at home 🍿' : 'Weekends are for friends, rooftops and staying out too late 🎶',
        v[9] >= 7 ? 'I usually pack my Saturdays — gym, brunch, errands, a hike…' : 'I protect my slow Sunday mornings fiercely 😌',
      ];
    case 'work':
      return [`I'm a ${(p.occupation || 'professional').toLowerCase()} — ${p.bio?.split('.')[0] || 'it keeps me busy'}. What about you?`];
    default:
      return null;
  }
}

const FALLBACKS = (p, userName) => [
  `Haha fair 😄 So ${userName}, what does your perfect Sunday look like?`,
  `I like that. ${p.bio?.split('.')[0] || 'Tell me more'}… that's very me, by the way.`,
  'Okay, tell me one thing that isn’t on your profile 👀',
  `Our compatibility report says we click on a few things — did you check the “Where You Click” card?`,
  'Mountains or beaches? This is a very important question.',
];

export function generatePartnerReply(partner, userName, lastUserMessage = '', turn = 0) {
  const text = lastUserMessage || '';
  const seed = hash(text) + turn;
  for (const t of TOPICS) {
    if (t.re.test(text)) {
      const opts = topicReply(t.key, partner, userName);
      if (opts) return pick(opts, seed);
    }
  }
  return pick(FALLBACKS(partner, userName), seed);
}

export function openingLine(partner, userName, intuitionScore) {
  if (intuitionScore >= 5) return `5/5?! Okay ${userName}, either you read my profile very carefully or this is fate 😄`;
  if (intuitionScore >= 3) return `Hey ${userName}! You got ${intuitionScore}/5 about me — not bad 😄 What gave it away?`;
  return `Hi ${userName}! Only ${intuitionScore}/5, so I guess I'm full of surprises 😉`;
}
