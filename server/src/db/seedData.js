// Seed data — Chandigarh Tricity (Chandigarh · Mohali · Panchkula) + outskirts.
// Distances in comments are measured from the demo user in Sector 17.

export const NEIGHBOURHOODS = [
  { id: 'chd-17', city: 'Chandigarh', label: 'Sector 17, Chandigarh', lat: 30.741, lng: 76.779 },
  { id: 'chd-35', city: 'Chandigarh', label: 'Sector 35, Chandigarh', lat: 30.7225, lng: 76.757 },
  { id: 'chd-8', city: 'Chandigarh', label: 'Sector 8, Chandigarh', lat: 30.7455, lng: 76.7985 },
  { id: 'moh-7', city: 'Mohali', label: 'Phase 7, Mohali', lat: 30.7046, lng: 76.7179 },
  { id: 'moh-70', city: 'Mohali', label: 'Sector 70, Mohali', lat: 30.6995, lng: 76.7115 },
  { id: 'pkl-20', city: 'Panchkula', label: 'Sector 20, Panchkula', lat: 30.669, lng: 76.858 },
  { id: 'pkl-5', city: 'Panchkula', label: 'Sector 5, Panchkula', lat: 30.6955, lng: 76.8545 },
  { id: 'zkp', city: 'Zirakpur', label: 'VIP Road, Zirakpur', lat: 30.6425, lng: 76.8173 },
];

export const DEMO_USER = {
  name: 'Rehaan',
  email: 'demo@kismatlab.app',
  age: 27,
  gender: 'male',
  preferredGender: 'female',
  city: 'Sector 17, Chandigarh',
  latitude: 30.741,
  longitude: 76.779,
  matchRadiusKm: 35,
  occupation: 'Product designer',
  bio: 'Weekday planner, weekend wanderer. Will trade a perfect filter coffee for a good mountain story.',
  tasteVector: [4, 6, 3, 6, 4, 3, 7, 6, 5, 4, 8, 4, 4, 7, 6],
  isDemo: true,
};

// prettier-ignore
export const SEED_PROFILES = [
  // ── Women ────────────────────────────────────────────────────────────
  { name: 'Ananya',  age: 26, gender: 'female', preferredGender: 'male', city: 'Phase 7, Mohali',           latitude: 30.7046, longitude: 76.7179, occupation: 'UX researcher',          bio: 'Book cafés, Sunday treks and recipes I found at 2 AM. Ask me about my chai rankings.',              tasteVector: [3, 6, 3, 6, 4, 3, 8, 6, 5, 4, 8, 3, 4, 8, 7] }, // ~8 km
  { name: 'Ishita',  age: 28, gender: 'female', preferredGender: 'male', city: 'Sector 20, Panchkula',      latitude: 30.669,  longitude: 76.858,  occupation: 'Paediatric doctor',      bio: 'Long shifts, longer walks. I like plans, but I like people who make me break them.',                  tasteVector: [5, 4, 4, 5, 5, 4, 6, 6, 6, 5, 7, 4, 5, 6, 5] }, // ~11 km
  { name: 'Zoya',    age: 25, gender: 'female', preferredGender: 'male', city: 'Landran, Mohali',           latitude: 30.692,  longitude: 76.67,   occupation: 'Startup analyst',        bio: 'Spreadsheets by day, salsa by night. Looking for a partner-in-crime for food festivals.',             tasteVector: [6, 7, 5, 7, 3, 6, 7, 7, 4, 6, 7, 5, 4, 6, 6] }, // ~11.5 km
  { name: 'Meher',   age: 25, gender: 'female', preferredGender: 'male', city: 'VIP Road, Zirakpur',        latitude: 30.6425, longitude: 76.8173, occupation: 'Content creator',        bio: 'Rooftops, playlists, last-minute Goa plans. If there is a party, I probably know the DJ.',            tasteVector: [9, 8, 8, 9, 3, 9, 8, 9, 7, 8, 9, 8, 6, 6, 8] }, // ~11.6 km
  { name: 'Riya',    age: 27, gender: 'female', preferredGender: 'male', city: 'Kharar',                    latitude: 30.746,  longitude: 76.646,  occupation: 'Primary school teacher', bio: 'Homebody with a garden. Early mornings, home-cooked rajma, and a very opinionated cat.',             tasteVector: [2, 3, 2, 2, 3, 2, 3, 3, 2, 3, 4, 3, 2, 3, 3] }, // ~12.7 km
  { name: 'Simran',  age: 29, gender: 'female', preferredGender: 'male', city: 'Kasauli',                   latitude: 30.898,  longitude: 76.965,  occupation: 'Boutique hotel manager', bio: 'Hospitality is my love language. Weekends are for hill-view brunches and good wine.',                 tasteVector: [6, 5, 5, 6, 8, 6, 7, 8, 9, 5, 8, 8, 9, 4, 4] }, // ~25 km
  { name: 'Tanvi',   age: 24, gender: 'female', preferredGender: 'male', city: 'Rajpura',                   latitude: 30.484,  longitude: 76.594,  occupation: 'Architect',              bio: 'I sketch old havelis and plan offbeat road trips. Spiti is my happy place.',                          tasteVector: [4, 7, 3, 5, 3, 4, 8, 5, 4, 6, 8, 2, 2, 9, 8] }, // ~33.5 km
  { name: 'Kavya',   age: 27, gender: 'female', preferredGender: 'male', city: 'Solan',                     latitude: 30.9045, longitude: 77.0967, occupation: 'Environmental scientist', bio: 'Pine forests > shopping malls. I will absolutely drag you on a 6 AM birding walk.',                   tasteVector: [3, 5, 3, 3, 3, 2, 6, 4, 3, 4, 7, 1, 1, 8, 8] }, // ~35.3 km
  // ── Men ──────────────────────────────────────────────────────────────
  { name: 'Aarav',     age: 27, gender: 'male', preferredGender: 'female', city: 'New Chandigarh',          latitude: 30.78,   longitude: 76.68,   occupation: 'Software engineer',      bio: 'Debugging code and dosa batter. Weekend plans usually involve a trail and a thermos.',               tasteVector: [4, 5, 3, 6, 4, 3, 7, 6, 5, 5, 8, 4, 4, 7, 6] }, // ~10 km
  { name: 'Kabir',     age: 29, gender: 'male', preferredGender: 'female', city: 'Pinjore',                 latitude: 30.798,  longitude: 76.918,  occupation: 'Indie musician',         bio: 'Gigs, late-night parathas and spontaneous road trips. I will write you a song (badly).',            tasteVector: [8, 9, 7, 9, 3, 9, 8, 8, 5, 6, 9, 6, 3, 7, 7] }, // ~14.5 km
  { name: 'Arjun',     age: 30, gender: 'male', preferredGender: 'female', city: 'Dera Bassi',              latitude: 30.587,  longitude: 76.843,  occupation: 'Chartered accountant',   bio: 'Calm, punctual and a surprisingly good home cook. Looking for someone to share Sunday lunches with.', tasteVector: [3, 2, 4, 2, 5, 3, 3, 3, 2, 6, 2, 5, 6, 2, 3] }, // ~18 km
  { name: 'Rohan',     age: 26, gender: 'male', preferredGender: 'female', city: 'Banur',                   latitude: 30.554,  longitude: 76.719,  occupation: 'Fitness coach',          bio: '5 AM runs, protein-packed thalis, and trekking every long weekend. Bring your best sneakers.',      tasteVector: [6, 6, 6, 3, 4, 4, 5, 4, 5, 8, 7, 2, 3, 7, 9] }, // ~21.5 km
  { name: 'Vikram',    age: 31, gender: 'male', preferredGender: 'female', city: 'Morni Hills',             latitude: 30.697,  longitude: 77.087,  occupation: 'Trekking startup founder', bio: 'Built a company so I could live in the mountains. Campfire cook, terrible singer.',               tasteVector: [3, 7, 3, 4, 2, 3, 8, 4, 3, 7, 8, 1, 1, 9, 10] }, // ~29.8 km
  { name: 'Dev',       age: 28, gender: 'male', preferredGender: 'female', city: 'Ropar',                   latitude: 30.966,  longitude: 76.533,  occupation: 'Product manager',        bio: 'I make roadmaps for a living and itineraries for fun. Riverside picnics are underrated.',            tasteVector: [5, 5, 4, 6, 6, 5, 7, 7, 6, 5, 7, 5, 6, 7, 5] }, // ~34.3 km
  { name: 'Siddharth', age: 32, gender: 'male', preferredGender: 'female', city: 'Fatehgarh Sahib',         latitude: 30.643,  longitude: 76.392,  occupation: 'Chef & restaurateur',    bio: 'I cook for 200 people a night. Cooking for one special person sounds nice.',                         tasteVector: [5, 6, 4, 7, 7, 6, 10, 9, 7, 5, 8, 6, 7, 8, 5] }, // ~38.5 km
  // ── Young-Adult Tricity Profiles (Ages 18–23) ─────────────────────────
  { name: 'Aanya',   age: 19, gender: 'female', preferredGender: 'male', city: 'Sector 15, Chandigarh',  latitude: 30.751,  longitude: 76.771,  occupation: 'Design student',        bio: 'Sketchbooks, iced lattes in Sector 15, and golden-hour cycling by Sukhna Lake.',                     tasteVector: [4, 6, 3, 6, 4, 3, 7, 6, 5, 5, 8, 4, 4, 7, 6] },
  { name: 'Diya',    age: 20, gender: 'female', preferredGender: 'male', city: 'Phase 5, Mohali',        latitude: 30.715,  longitude: 76.721,  occupation: 'CS undergrad',          bio: 'Hackathons, indie gigs, and discovering quiet waffle cafés with good lo-fi playlists.',               tasteVector: [5, 6, 4, 7, 3, 4, 8, 6, 5, 4, 8, 3, 4, 7, 7] },
  { name: 'Sana',    age: 21, gender: 'female', preferredGender: 'male', city: 'Sector 11, Panchkula',   latitude: 30.692,  longitude: 76.847,  occupation: 'Architecture student',  bio: 'Corbusier walks, film photography, and long late-night talks over masala chai.',                      tasteVector: [3, 5, 3, 5, 4, 3, 7, 5, 4, 4, 7, 3, 3, 8, 6] },
  { name: 'Myra',    age: 22, gender: 'female', preferredGender: 'male', city: 'Sector 35, Chandigarh',  latitude: 30.7225, longitude: 76.757,  occupation: 'Editorial photographer', bio: 'Chasing twilight on Morni trails or hunting the crispest momos in Chandigarh.',                     tasteVector: [6, 7, 5, 6, 5, 5, 8, 7, 6, 5, 8, 5, 5, 7, 7] },
  { name: 'Naina',   age: 23, gender: 'female', preferredGender: 'male', city: 'VIP Road, Zirakpur',     latitude: 30.6425, longitude: 76.8173, occupation: 'Brand strategist',      bio: 'Rooftop acoustic nights balanced with slow Sunday book-café mornings.',                              tasteVector: [7, 6, 5, 7, 6, 6, 7, 7, 6, 5, 7, 6, 6, 6, 6] },
  { name: 'Vihaan',  age: 19, gender: 'male', preferredGender: 'female', city: 'Sector 14, Chandigarh',  latitude: 30.758,  longitude: 76.768,  occupation: 'Engineering student',   bio: 'Campus basketball, cold brew loyalty, and spontaneous Kasauli sunset rides.',                          tasteVector: [5, 7, 4, 6, 4, 4, 7, 6, 5, 6, 8, 4, 4, 8, 7] },
  { name: 'Ishaan',  age: 20, gender: 'male', preferredGender: 'female', city: 'Phase 7, Mohali',        latitude: 30.7046, longitude: 76.7179, occupation: 'Music producer',        bio: 'Making synth beats till midnight and hunting hidden street-food gems on weekends.',                   tasteVector: [6, 7, 5, 7, 4, 5, 8, 6, 5, 5, 8, 5, 4, 7, 6] },
  { name: 'Reyansh', age: 21, gender: 'male', preferredGender: 'female', city: 'Sector 9, Panchkula',    latitude: 30.698,  longitude: 76.846,  occupation: 'Product intern',        bio: 'Equal parts spreadsheet planner and unplanned hill-drive enthusiast.',                                 tasteVector: [4, 5, 4, 6, 5, 4, 7, 6, 5, 6, 7, 4, 5, 7, 6] },
  { name: 'Vivaan',  age: 22, gender: 'male', preferredGender: 'female', city: 'Sector 22, Chandigarh',  latitude: 30.731,  longitude: 76.773,  occupation: 'Full-stack developer',  bio: 'Clean UI by day, trekking playlists and filter coffee with friends by night.',                         tasteVector: [5, 6, 4, 6, 5, 4, 7, 7, 5, 5, 8, 4, 5, 7, 6] },
  { name: 'Advait',  age: 23, gender: 'male', preferredGender: 'female', city: 'Kharar',                 latitude: 30.746,  longitude: 76.646,  occupation: 'Indie game designer',   bio: 'Sketching pixel worlds, board game nights, and quiet pine trails toward Solan.',                     tasteVector: [3, 6, 3, 5, 4, 3, 6, 5, 4, 5, 7, 3, 3, 8, 7] },
  // ── Outside every allowed radius (>45 km) — must ALWAYS be filtered out ─
  { name: 'Nidhi',     age: 26, gender: 'female', preferredGender: 'male', city: 'Shimla',                  latitude: 31.1048, longitude: 77.1734, occupation: 'Travel photographer',    bio: 'Mountain light, old bookstores, and long drives. (Geo-filter test: ~55 km away.)',                   tasteVector: [4, 6, 3, 6, 4, 3, 7, 6, 5, 4, 8, 3, 4, 8, 7], outOfRange: true }, // ~55 km
  { name: 'Karan',     age: 29, gender: 'male', preferredGender: 'female', city: 'Patiala',                 latitude: 30.3398, longitude: 76.3869, occupation: 'Corporate lawyer',       bio: 'Royal food, fast cars, faster arguments. (Geo-filter test: ~58 km away.)',                            tasteVector: [7, 4, 6, 7, 8, 7, 6, 8, 8, 5, 7, 9, 9, 4, 4], outOfRange: true }, // ~58 km
];

// prettier-ignore
export const SEED_RESTAURANTS = [
  { name: 'Kindle & Crema',        area: 'Sector 17, Chandigarh',      latitude: 30.74,   longitude: 76.782,  cuisineTag: 'cafe',        budgetTier: 2, discountOffer: 'Complimentary Dessert for Two',      promoPrefix: 'KCR', description: 'Book-lined café with single-origin pour-overs and window seats.' },
  { name: 'Sukhna Street Social',  area: 'Sector 6, Chandigarh',       latitude: 30.742,  longitude: 76.812,  cuisineTag: 'street_food', budgetTier: 1, discountOffer: '20% Off Total Bill',                 promoPrefix: 'SSS', description: 'Open-air chaat, momo and kulfi stalls by the lake.' },
  { name: 'The Saffron Ledger',    area: 'Sector 26, Chandigarh',      latitude: 30.728,  longitude: 76.805,  cuisineTag: 'fine_dining', budgetTier: 3, discountOffer: "Chef's Tasting Upgrade for Two",     promoPrefix: 'SAF', description: 'Modern North Indian tasting menus in a restored courtyard.' },
  { name: 'Neon Monsoon Rooftop',  area: 'Phase 3B2, Mohali',          latitude: 30.701,  longitude: 76.732,  cuisineTag: 'nightlife',   budgetTier: 3, discountOffer: 'Free Dessert & Mocktails for Two',   promoPrefix: 'NEO', description: 'Rooftop bar with live acoustic sets and skyline views.' },
  { name: 'Green Thali Co.',       area: 'Sector 35, Chandigarh',      latitude: 30.7225, longitude: 76.759,  cuisineTag: 'vegetarian',  budgetTier: 1, discountOffer: '15% Off + Free Starter',             promoPrefix: 'GTC', description: 'Seasonal, all-veg thalis from Punjab, Gujarat and the South.' },
  { name: 'Ember & Oak Grill',     area: 'VIP Road, Zirakpur',         latitude: 30.645,  longitude: 76.815,  cuisineTag: 'grill',       budgetTier: 2, discountOffer: '25% Off Weekday Dinners',            promoPrefix: 'EMB', description: 'Wood-fired grills, smoked paneer and experimental small plates.' },
  { name: 'Shivalik Terrace Café', area: 'Sector 5, Panchkula',        latitude: 30.695,  longitude: 76.855,  cuisineTag: 'cafe',        budgetTier: 2, discountOffer: 'Sunset Window Table + Free Dessert', promoPrefix: 'SHV', description: 'Hill-view terrace café — best at golden hour.' },
  { name: 'Lumière Bistro',        area: 'Industrial Area Ph 1, Chd',  latitude: 30.706,  longitude: 76.801,  cuisineTag: 'fine_dining', budgetTier: 3, discountOffer: '20% Off Total Bill',                 promoPrefix: 'LUM', description: 'European bistro with handmade pasta and a quiet wine room.' },
];
