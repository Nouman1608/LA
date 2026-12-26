/**
 * Single source of truth for site-wide constants.
 * Imported across components — keep contact/brand details here only.
 */
import { pkFees } from './pricing.ts';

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
    { name: 'Al-Kabir Town campus', address: 'Commercial 17/18, Block B, Al-Kabir Town, Lahore, Pakistan', page: '/al-kabir-town-campus/' },
  ],
  /** Opening hours of both campuses (owner, 16 December 2026). */
  campusHours: '9:00 AM to 9:00 PM',
  /** What both campuses offer (owner, 16 December 2026). */
  campusClasses: 'Aitchison entrance test preparation, classes for Grades 2–8, and IGCSE and A Level Chemistry, Physics, Maths, Computer Science and English',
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
  /** Sign-in pages of the school portal: Senior for the main academy, Junior for the Junior Campus */
  portal: {
    seniorLogin: 'https://portal.learnersacademy.com.pk/login',
    juniorLogin: 'https://junior.learnersacademy.com.pk/login',
  },
  social: {
    facebook: 'https://www.facebook.com/Learnersacademy.com.pk',
    instagram: 'https://www.instagram.com/learnersacademy.com.pk/',
  },
  /**
   * The Google Business Profile: the rating and count exactly as Google shows them, so anyone can
   * check them (audit 5.3.1). The one place for these figures: update both, and `checked`, when
   * Google's change. `profileUrl` opens the profile with all the reviews; `writeUrl` opens the
   * "write a review" box; `mapsUrl` is the same profile's permanent address, for search engines.
   */
  googleReviews: {
    rating: '4.7',
    count: 38,
    checked: '26 December 2026',
    profileUrl: 'https://g.page/r/CY7Oo82BPlnIEBM',
    writeUrl: 'https://g.page/r/CY7Oo82BPlnIEBM/review',
    mapsUrl: 'https://maps.google.com/?cid=14436638807734603406',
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
  /** 20% off from `discountFrom` subjects, the same as every other programme (owner, 26 December 2026; it was 2) */
  fee: { perSubject: 15000, label: '₨15,000', discountFrom: pkFees.juniorDiscountFrom },
  subjects: ['Maths', 'English', 'Science', 'Urdu'],
} as const;

/** One line, for the pages that list our campuses: a separate building from the Bahria Town campus (owner, 26 December 2026) */
export const juniorCampusAddress = `${juniorCampus.address.street}, ${juniorCampus.address.locality}`;

/** Pre-built WhatsApp deep link with a default message. */
export function whatsappLink(message = "Hi! I'd like to ask about classes at Learners Academy."): string {
  return `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

export type Site = typeof site;
