/**
 * Single source of truth for site-wide constants.
 * Imported across components — keep contact/brand details here only.
 */
export const site = {
  name: 'Learners Academy',
  tagline: 'Online O & A Level Tuition',
  /** Canonical host — kept as .com.pk to preserve existing SEO. */
  domain: 'https://learnersacademy.com.pk',
  founded: 2016,
  location: 'Bahria Town, Lahore',
  country: 'PK',
  /** Structured postal address — used in JSON-LD (matches the WordPress LocalBusiness data). */
  address: {
    street: '63 Commercial, Umer Block, Main Boulevard, Bahria Town',
    locality: 'Lahore',
    region: 'Punjab',
    postalCode: '53720',
    country: 'Pakistan',
  },
  /** Both campuses (owner, 14 December 2026). `address` above is the Bahria Town one. */
  campuses: [
    { name: 'Bahria Town campus', address: '63 Commercial, Umer Block, Main Boulevard, Bahria Town, Lahore, Punjab 53720' },
    { name: 'Al-Kabir Town campus', address: 'Commercial 17/18, Block B, Al-Kabir Town, Lahore, Pakistan' },
  ],
  /** Approximate campus coordinates for LocalBusiness/Place schema. */
  geo: { lat: '31.3862971869072', lng: '74.1955190661404' },
  description:
    'Online tutoring portal providing a Virtual Learning Environment for IGCSE, O & A Level (Cambridge CAIE, Edexcel, AQA, OxfordAQA) and SAT students. Based in Bahria Town, Lahore since 2016.',
  contact: {
    phone: '+92 323 9149918',
    phoneHref: 'tel:+923239149918',
    email: 'nouman.ahmed@learnersacademy.pk',
    whatsapp: '923239149918',
  },
  social: {
    facebook: 'https://www.facebook.com/Learnersacademy.com.pk',
    instagram: 'https://www.instagram.com/learnersacademy.com.pk/',
  },
  pricing: {
    discounts: [
      { strong: '20% off', rest: 'on 3 or more subjects' },
      { strong: '10% off', rest: 'for up to 2 siblings' },
    ],
  },
} as const;

/**
 * Junior Campus — on-campus after-school classes for Grade 2–8.
 * Separate building from the main academy, so it keeps its own address, hours and fees.
 */
export const juniorCampus = {
  name: 'Learners Academy – Junior Campus',
  grades: 'Grade 2 to Grade 8',
  address: {
    street: '70 Commercial, Umer Block, Maj. Aziz Bhatti Ave E, Sector B, Bahria Town',
    locality: 'Lahore',
    region: 'Punjab',
    postalCode: '54000',
    country: 'Pakistan',
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Learners+Academy+-+Junior+Campus+Bahria+Town+Lahore',
  hours: { days: 'Monday to Friday', open: '14:00', close: '21:00', label: '2:00 PM – 9:00 PM' },
  fee: { perSubject: 15000, label: '₨15,000', multiDiscount: '20% off when you take 2 or more subjects' },
  subjects: ['Maths', 'English', 'Science', 'Urdu'],
} as const;

/**
 * Where enrolled families sign in. The two campuses have separate portals, and an account on one
 * does not open the other, so every "Portal Login" offers both.
 */
export const portals = [
  { label: 'IGCSE, O & A Level', href: 'https://portal.learnersacademy.com.pk/login' },
  { label: 'Junior Campus (Grade 2–8)', href: 'https://junior.learnersacademy.com.pk/login' },
] as const;

/** The general opening message, for pages with nothing more specific to say. */
const GENERAL_WHATSAPP_MESSAGE = "Hi! I'd like to ask about classes at Learners Academy.";

/** Pre-built WhatsApp deep link with a default message. */
export function whatsappLink(message = GENERAL_WHATSAPP_MESSAGE): string {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

/**
 * The message WhatsApp opens with from a page that does not set its own: the floating button on
 * every page, and the "Ask on WhatsApp" button in a page header. It is the first thing the office
 * reads, so it should say what the family was looking at.
 *
 * `path` is the page's address, e.g. '/pricing/' or '/blog/some-guide/'. Course and subject pages
 * pass their own message to the layout (naming the subject, level and board) and never reach this.
 */
export function whatsappMessageFor(path: string): string {
  if (path.startsWith('/pricing/')) return 'Hi! I have a question about your fees.';
  if (path.startsWith('/results/')) return "Hi! I've seen your results and would like to ask about classes.";
  // TODO(owner): your wording for the other pages that matter, one line each like the two above.
  return GENERAL_WHATSAPP_MESSAGE;
}

export type Site = typeof site;
