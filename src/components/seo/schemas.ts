/**
 * JSON-LD builders. Each returns a plain object rendered by <JsonLd />.
 * Ported from the JSON-LD authored in the Claude Design prototypes.
 */
import { MARLBRIDGE_ORIGIN } from '../../data/marlbridge-links';
import { site, juniorCampusAddress } from '../../data/site';

export function educationalOrganization(opts?: {
  /** Only pass this on pages that actually display the reviews/rating —
   *  Google's guidelines treat review markup on pages without visible
   *  review content as spam, so the sitewide HomeLayout call must stay
   *  bare and only /results/ opts in. */
  aggregateRating?: { ratingValue: number; reviewCount: number; bestRating?: number };
  reviews?: {
    author: string;
    reviewBody: string;
    ratingValue: number;
    datePublished?: string;
  }[];
}) {
  const org: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['EducationalOrganization', 'LocalBusiness', 'Organization'],
    '@id': `${site.domain}/#organization`,
    name: site.name,
    alternateName: 'Learners Academy Online Tuition',
    description: site.description,
    url: site.domain,
    logo: {
      '@type': 'ImageObject',
      url: `${site.domain}/apple-touch-icon.png`,
      caption: site.name,
    },
    image: `${site.domain}/og/og-default.jpg`,
    telephone: site.contact.phone,
    email: site.contact.email,
    foundingDate: String(site.founded),
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    // The two main campuses, then the Junior Campus, a building of its own.
    // `address` and `geo` describe the Bahria Town campus.
    location: [...site.campuses, { name: 'Junior Campus', address: juniorCampusAddress }].map((c) => ({
      '@type': 'Place',
      name: `${site.name}, ${c.name}`,
      address: c.address,
    })),
    geo: {
      '@type': 'GeoCoordinates',
      latitude: site.geo.lat,
      longitude: site.geo.lng,
    },
    // Marlbridge is the flagship subsidiary; Learners Academy is the parent holding company (owner, 26 December 2026)
    subOrganization: { '@type': 'EducationalOrganization', name: 'Marlbridge', url: `${MARLBRIDGE_ORIGIN}/` },
    sameAs: [site.social.facebook, site.social.instagram, site.googleReviews.mapsUrl],
  };

  if (opts?.aggregateRating) {
    org.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: opts.aggregateRating.ratingValue,
      reviewCount: opts.aggregateRating.reviewCount,
      bestRating: opts.aggregateRating.bestRating ?? 5,
    };
  }

  if (opts?.reviews?.length) {
    org.review = opts.reviews.map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author },
      reviewBody: r.reviewBody,
      reviewRating: {
        '@type': 'Rating',
        ratingValue: r.ratingValue,
        bestRating: 5,
      },
      ...(r.datePublished ? { datePublished: r.datePublished } : {}),
    }));
  }

  return org;
}

export function course(opts: {
  name: string;
  description: string;
  url: string;
  /** Syllabus/specification code, only for a page about one exact syllabus. */
  courseCode?: string;
  /**
   * Fees shown ON THIS PAGE, in PKR. Pass them from the same data the page
   * renders so the markup can never disagree with what visitors see.
   */
  offers?: { price: number; description: string }[];
}) {
  const c: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': `${opts.url}#course`,
    name: opts.name,
    description: opts.description,
    url: opts.url,
    inLanguage: 'en',
    // Same @id as the sitewide organisation node (educationalOrganization()),
    // so search and answer engines join the course to one entity. Name and
    // url stay inline because not every layout emits that node.
    provider: {
      '@type': 'EducationalOrganization',
      '@id': `${site.domain}/#organization`,
      name: site.name,
      url: site.domain,
    },
    hasCourseInstance: [{ '@type': 'CourseInstance', courseMode: 'Online' }],
  };
  if (opts.courseCode) c.courseCode = opts.courseCode;
  if (opts.offers?.length) {
    c.offers = opts.offers.map((o) => ({
      '@type': 'Offer',
      price: String(o.price),
      priceCurrency: 'PKR',
      category: 'Paid',
      description: o.description,
      url: opts.url,
    }));
  }
  return c;
}

export function blogPosting(opts: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.title,
    description: opts.description,
    url: opts.url,
    mainEntityOfPage: opts.url,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified ?? opts.datePublished,
    // No post names a teacher as its writer or reviewer, so the academy is both author and
    // publisher. The @id is the sitewide organisation node (educationalOrganization()), so search
    // and answer engines join each guide to that one entity.
    author: {
      '@type': 'Organization',
      '@id': `${site.domain}/#organization`,
      name: site.name,
      url: site.domain,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${site.domain}/#organization`,
      name: site.name,
      url: site.domain,
      logo: { '@type': 'ImageObject', url: `${site.domain}/apple-touch-icon.png` },
    },
  };
}

export function faqPage(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}

export function breadcrumbList(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}
