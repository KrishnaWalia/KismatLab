const PALETTES = [
  'from-[#FF3B5C] to-[#FF8A3D]',
  'from-[#FF3B5C] to-[#A855F7]',
  'from-[#10B981] to-[#CCFF00]',
  'from-[#6366F1] to-[#FF3B5C]',
  'from-[#F59E0B] to-[#FF3B5C]',
  'from-[#0EA5E9] to-[#10B981]',
];

const EDITORIAL_BACKDROPS = [
  'radial-gradient(circle at 80% 20%, rgba(255, 59, 92, 0.34), transparent 55%), radial-gradient(circle at 15% 85%, rgba(204, 255, 0, 0.16), transparent 50%), linear-gradient(135deg, #16161B 0%, #0E0E12 100%)',
  'radial-gradient(circle at 20% 25%, rgba(204, 255, 0, 0.22), transparent 52%), radial-gradient(circle at 85% 80%, rgba(255, 59, 92, 0.28), transparent 55%), linear-gradient(135deg, #17171D 0%, #0C0C10 100%)',
  'radial-gradient(circle at 75% 75%, rgba(16, 185, 129, 0.28), transparent 55%), radial-gradient(circle at 20% 20%, rgba(255, 59, 92, 0.26), transparent 50%), linear-gradient(135deg, #15151A 0%, #0B0B0D 100%)',
  'radial-gradient(circle at 50% 15%, rgba(255, 59, 92, 0.32), transparent 58%), radial-gradient(circle at 90% 85%, rgba(99, 102, 241, 0.24), transparent 50%), linear-gradient(135deg, #18181E 0%, #0C0C0F 100%)',
];

export function avatarTone(name = '') {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return PALETTES[hash % PALETTES.length];
}

export function editorialBackdrop(name = '') {
  const hash = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return EDITORIAL_BACKDROPS[hash % EDITORIAL_BACKDROPS.length];
}

export function initialsOf(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const CUISINE_LABELS = {
  cafe: 'Book Café',
  street_food: 'Street Food',
  fine_dining: 'Fine Dining',
  nightlife: 'Rooftop & Bar',
  vegetarian: 'Pure Veg',
  grill: 'Wood-Fired Grill',
};

export const CATEGORY_COLOR = {
  social: {
    pill: 'border-[#FF3B5C]/30 bg-[#FF3B5C]/10 text-[#FF6B84]',
    bar: '#FF3B5C',
  },
  food: {
    pill: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    bar: '#FF8A3D',
  },
  budget: {
    pill: 'border-[#CCFF00]/30 bg-[#CCFF00]/10 text-[#CCFF00]',
    bar: '#CCFF00',
  },
  travel: {
    pill: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
    bar: '#10B981',
  },
};
