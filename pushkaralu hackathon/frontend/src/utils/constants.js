export const BRAND = {
  name: 'Pushkaralu Sahayak',
  subtitle: 'Multilingual AI Pilgrim Assistance System',
  event: 'Godavari Pushkaralu',
  logo: '/images/pushkara-emblem.svg',
};

export const SUPPORTED_LANGUAGES = [
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechCode: 'te-IN', color: 'bg-teal-50 text-teal-800 border-teal-200' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechCode: 'ta-IN', color: 'bg-sky-50 text-sky-800 border-sky-200' },
  { code: 'en', name: 'English', nativeName: 'English', speechCode: 'en-IN', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechCode: 'hi-IN', color: 'bg-orange-50 text-orange-800 border-orange-200' },
];

export function getLanguageMeta(code) {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) || {
    code: code || 'unknown',
    name: code ? code.toUpperCase() : 'Detecting...',
    nativeName: code || '—',
    speechCode: 'en-IN',
    color: 'bg-stone-100 text-stone-700 border-stone-200',
  };
}

export const KB_CATEGORIES = [
  'Bathing Ghats',
  'Ghat Timings',
  'Routes and Navigation',
  'Medical Camps',
  'Emergency Services',
  'Food Distribution Centres',
  'Accommodation Centres',
  'Drinking Water Facilities',
  'Public Toilets',
  'Parking Areas',
  'Bus and Railway Information',
  'Lost and Found',
  'Accessibility Facilities',
  'General Pushkaralu Information',
];

export const CROWD_STATUS_META = {
  low: { label: 'Low', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  normal: { label: 'Normal', badge: 'bg-teal-50 text-teal-700 border-teal-200' },
  moderate: { label: 'Moderate', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  high: { label: 'High Crowd', badge: 'bg-orange-100 text-orange-800 border-orange-200' },
  closed: { label: 'Closed', badge: 'bg-red-100 text-red-800 border-red-200' },
};

export const EMERGENCY_SERVICE_TYPES = [
  'Ambulance Services',
  'Medical Camps',
  'Hospitals',
  'Police Assistance',
  'River Rescue',
  'Other Emergency Services',
];

export function extractTelHref(contactStr) {
  if (!contactStr) return null;
  const match = String(contactStr).match(/(\+?\d[\d\s-]{2,}\d|\b\d{3,4}\b)/);
  if (!match) return null;
  const digits = match[0].replace(/[^\d+]/g, '');
  return digits.length >= 3 ? `tel:${digits}` : null;
}
